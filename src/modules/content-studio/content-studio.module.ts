import { Body, Controller, Delete, Get, Injectable, Module, NotFoundException, Param, Patch, Post } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { Repository } from 'typeorm';
import { CurrentUser, type CurrentUserData } from '../../common/decorators/current-user.decorator';
import { AiGatewayService } from '../ai/ai-gateway.service';
import { Product } from '../products/entities/product.entity';
import { SubscriptionsService } from '../subscriptions/subscriptions.module';
import { ContentRecord } from './entities/content-record.entity';

export class GenerateContentDto {
  @ApiProperty() @IsString() type!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() productId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() topic?: string;
  @ApiProperty() @IsString() tone!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() targetAudience?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() campaignGoal?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() keywords?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() additionalInstructions?: string;
}

export class GenerateImageDto {
  @ApiPropertyOptional() @IsOptional() @IsString() productId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() prompt?: string;
}

export class GenerateBundleDto {
  @ApiProperty({ enum: ['text', 'image', 'video', 'text_image'] })
  @IsIn(['text', 'image', 'video', 'text_image'])
  mode!: 'text' | 'image' | 'video' | 'text_image';

  @ApiPropertyOptional() @IsOptional() @IsString() productId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() topic?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() campaignGoal?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() platform?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() tone?: string;
}

export class UpdateContentDto {
  @ApiPropertyOptional() @IsOptional() @IsString() title?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() body?: string;
}

@Injectable()
export class ContentStudioService {
  constructor(
    @InjectRepository(ContentRecord) private readonly repo: Repository<ContentRecord>,
    @InjectRepository(Product) private readonly productsRepo: Repository<Product>,
    private readonly aiGateway: AiGatewayService,
  ) {}

  findHistory(orgId: string): Promise<ContentRecord[]> {
    return this.repo.find({ where: { orgId }, order: { createdAt: 'DESC' } });
  }

  async generate(dto: GenerateContentDto, orgId: string): Promise<ContentRecord> {
    const product = dto.productId
      ? await this.productsRepo.findOne({ where: { id: dto.productId, orgId } })
      : null;

    const subject = product ? product.name : (dto.topic || 'محصول فروشگاه');
    const formattedPrice = product
      ? `${new Intl.NumberFormat('fa-IR').format(product.sellingPrice)} تومان`
      : '';

    const productContext = product
      ? [
          `نام محصول: ${product.name}`,
          `دسته‌بندی: ${product.category}`,
          `قیمت: ${formattedPrice}`,
          `توضیحات: ${product.description || '-'}`,
        ].join('\n')
      : `موضوع: ${subject}`;

    const fallbackText = product
      ? `**${product.name}** (${product.category}) با قیمت ${formattedPrice} انتخابی هوشمندانه برای ${dto.targetAudience || 'مشتریان حرفه‌ای'} است. ${product.description || ''} با لحن ${dto.tone}، همین حالا سفارش دهید!`
      : `با ${subject} تجربه‌ای متفاوت از کیفیت و کارایی داشته باشید. طراحی حرفه‌ای، قیمت رقابتی و پشتیبانی مطمئن با لحن ${dto.tone}.`;

    const systemPrompt = `شما یک متخصص بازاریابی محتوا و سئو (SEO) فارسی هستید. محتوای جذاب، ساختاریافته و بهینه برای کانال «${dto.type}» با لحن «${dto.tone}» تولید کنید.`;
    const userPrompt = [
      productContext,
      dto.targetAudience ? `مخاطب هدف: ${dto.targetAudience}` : '',
      dto.campaignGoal ? `هدف کمپین: ${dto.campaignGoal}` : '',
      dto.keywords ? `کلمات کلیدی سئو: ${dto.keywords}` : '',
      dto.additionalInstructions ? `توضیحات تکمیلی: ${dto.additionalInstructions}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const aiResult = await this.aiGateway.completeChat(
      systemPrompt,
      userPrompt,
      async () => fallbackText,
    );

    const record = this.repo.create({
      orgId,
      type: dto.type,
      topic: subject,
      tone: dto.tone,
      title: `${dto.type} برای ${subject}`,
      body: aiResult.reply,
      hashtags: `#بیزورا #فروش_هوشمند #${subject.replace(/\s+/g, '_')}`,
      cta: 'همین حالا سفارش خود را ثبت کنید!',
    });
    return this.repo.save(record);
  }

  async generateImage(dto: GenerateImageDto, orgId: string) {
    const product = dto.productId
      ? await this.productsRepo.findOne({ where: { id: dto.productId, orgId } })
      : null;

    const finalPrompt = product
      ? `Ultra-high-resolution studio commercial product photography for "${product.name}" (${product.category}). ${product.description || ''}. Soft studio lighting, sharp focus, clean luxury e-commerce background, 8k quality.`
      : dto.prompt || 'Modern SaaS e-commerce product banner';

    return this.aiGateway.generateImage(finalPrompt);
  }

  async generateBundle(dto: GenerateBundleDto, orgId: string) {
    const channel = dto.platform || 'اینستاگرام';
    const tone = dto.tone || 'حرفه‌ای و صمیمی';
    let record: ContentRecord | undefined;
    let imageUrl: string | undefined;
    let videoUrl: string | undefined;
    let videoStoryboard: string | undefined;

    if (dto.mode === 'text' || dto.mode === 'text_image') {
      record = await this.generate(
        {
          type: channel,
          productId: dto.productId,
          topic: dto.topic,
          tone,
          campaignGoal: dto.campaignGoal,
          additionalInstructions: dto.description,
        },
        orgId,
      );
    }

    if (dto.mode === 'image' || dto.mode === 'text_image') {
      const img = await this.generateImage(
        {
          productId: dto.productId,
          prompt: dto.topic || dto.description,
        },
        orgId,
      );
      imageUrl = img.imageUrl;
    }

    if (dto.mode === 'video') {
      const vid = await this.aiGateway.generateVideo(
        `تیزر تبلیغاتی برای ${dto.topic || 'محصول'} در ${channel}. هدف: ${dto.campaignGoal || 'افزایش فروش'}. ${dto.description || ''}`,
      );
      videoUrl = vid.videoUrl;
      videoStoryboard = vid.storyboard;
    }

    return { record, imageUrl, videoUrl, videoStoryboard };
  }

  async update(id: string, dto: UpdateContentDto, orgId: string): Promise<ContentRecord> {
    const record = await this.repo.findOne({ where: { id, orgId } });
    if (!record) throw new NotFoundException('محتوا یافت نشد.');
    if (dto.title !== undefined) record.title = dto.title;
    if (dto.body !== undefined) record.body = dto.body;
    return this.repo.save(record);
  }

  async remove(id: string, orgId: string): Promise<{ deleted: boolean }> {
    const res = await this.repo.delete({ id, orgId });
    if (!res.affected) throw new NotFoundException('محتوا یافت نشد.');
    return { deleted: true };
  }
}

@ApiTags('Content Studio')
@Controller('content-studio')
export class ContentStudioController {
  constructor(
    private readonly service: ContentStudioService,
    private readonly subscriptions: SubscriptionsService,
  ) {}

  @Get('history') findHistory(@CurrentUser() user: CurrentUserData): Promise<ContentRecord[]> {
    return this.service.findHistory(user.orgId);
  }

  @Post('generate')
  async generate(@CurrentUser() user: CurrentUserData, @Body() dto: GenerateContentDto): Promise<ContentRecord> {
    await this.subscriptions.assertCanUseAi(user.userId, user.role, false);
    const res = await this.service.generate(dto, user.orgId);
    await this.subscriptions.recordUsage(user.userId, user.role, 'content_studio', 'ai', 350, false);
    return res;
  }

  @Post('generate-image')
  async generateImage(@CurrentUser() user: CurrentUserData, @Body() dto: GenerateImageDto) {
    await this.subscriptions.assertCanUseAi(user.userId, user.role, true);
    const res = await this.service.generateImage(dto, user.orgId);
    await this.subscriptions.recordUsage(user.userId, user.role, 'content_studio', res.provider, 800, true);
    return res;
  }

  @Post('generate-bundle')
  async generateBundle(@CurrentUser() user: CurrentUserData, @Body() dto: GenerateBundleDto) {
    const isImage = dto.mode === 'image' || dto.mode === 'text_image';
    await this.subscriptions.assertCanUseAi(user.userId, user.role, isImage);
    const res = await this.service.generateBundle(dto, user.orgId);
    await this.subscriptions.recordUsage(user.userId, user.role, 'content_studio', 'ai', isImage ? 900 : 350, isImage);
    return res;
  }

  @Patch(':id')
  update(@CurrentUser() user: CurrentUserData, @Param('id') id: string, @Body() dto: UpdateContentDto): Promise<ContentRecord> {
    return this.service.update(id, dto, user.orgId);
  }

  @Delete(':id') remove(@CurrentUser() user: CurrentUserData, @Param('id') id: string): Promise<{ deleted: boolean }> {
    return this.service.remove(id, user.orgId);
  }
}

@Module({
  controllers: [ContentStudioController],
  providers: [ContentStudioService],
})
export class ContentStudioModule {}
