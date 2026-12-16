import { Body, Controller, Delete, Get, Injectable, Module, Param, Post } from '@nestjs/common';
import { ApiProperty, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { IsString } from 'class-validator';
import { Repository } from 'typeorm';
import { ContentRecord } from './entities/content-record.entity';

export class GenerateContentDto {
  @ApiProperty() @IsString() type!: string;
  @ApiProperty() @IsString() topic!: string;
  @ApiProperty() @IsString() tone!: string;
}

@Injectable()
export class ContentStudioService {
  constructor(
    @InjectRepository(ContentRecord) private readonly repo: Repository<ContentRecord>,
  ) {}

  findHistory(): Promise<ContentRecord[]> {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  generate(dto: GenerateContentDto): Promise<ContentRecord> {
    const record = this.repo.create({
      type: dto.type,
      topic: dto.topic,
      tone: dto.tone,
      title: `${dto.type} برای ${dto.topic}`,
      body: `با ${dto.topic} تجربه‌ای متفاوت از کیفیت و کارایی داشته باشید. طراحی حرفه‌ای، قیمت رقابتی و پشتیبانی مطمئن با لحن ${dto.tone}.`,
      hashtags: '#بیزورا #فروش_هوشمند #خرید_مطمئن #کسب_و_کار',
      cta: 'همین حالا سفارش خود را ثبت کنید!',
    });
    return this.repo.save(record);
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    await this.repo.delete({ id });
    return { deleted: true };
  }
}

@ApiTags('Content Studio')
@Controller('content-studio')
export class ContentStudioController {
  constructor(private readonly service: ContentStudioService) {}

  @Get('history') findHistory(): Promise<ContentRecord[]> { return this.service.findHistory(); }
  @Post('generate') generate(@Body() dto: GenerateContentDto): Promise<ContentRecord> { return this.service.generate(dto); }
  @Delete(':id') remove(@Param('id') id: string): Promise<{ deleted: boolean }> { return this.service.remove(id); }
}

@Module({
  controllers: [ContentStudioController],
  providers: [ContentStudioService],
})
export class ContentStudioModule {}
