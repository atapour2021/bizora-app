import { BadRequestException, Body, Controller, Delete, Get, Injectable, Module, NotFoundException, Param, Post } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Type } from 'class-transformer';
import { IsArray, IsInt, IsOptional, IsString, Max, Min, ValidateNested } from 'class-validator';
import { Repository } from 'typeorm';
import { CurrentUser, type CurrentUserData } from '../../common/decorators/current-user.decorator';
import { calcPercentageAmount } from '../../common/utils/money.util';
import { Customer } from '../customers/entities/customer.entity';
import { Order } from '../orders/entities/order.entity';
import { OrdersModule } from '../orders/orders.module';
import { OrdersService } from '../orders/orders.service';
import { Product } from '../products/entities/product.entity';
import { Quotation } from './entities/quotation.entity';

export class QuotationItemDto {
  @ApiProperty() @IsString() productId!: string;
  @ApiProperty() @IsString() productName!: string;
  @ApiProperty() @IsInt() @Min(1) quantity!: number;
  @ApiProperty() @IsInt() @Min(0) unitPrice!: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) @Max(100) discountPercent?: number;
}

export class CreateQuotationDto {
  @ApiProperty() @IsString() customerId!: string;
  @ApiProperty() @IsString() customerName!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() issueDate?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() expiryDate?: string;
  @ApiProperty({ type: [QuotationItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuotationItemDto)
  items!: QuotationItemDto[];
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) taxPercent?: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) shippingCost?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() terms?: string;
}

export class DraftPromptDto {
  @ApiProperty() @IsString() prompt!: string;
}

@Injectable()
export class QuotationsService {
  constructor(
    @InjectRepository(Quotation) private readonly repo: Repository<Quotation>,
    @InjectRepository(Customer) private readonly customersRepo: Repository<Customer>,
    @InjectRepository(Product) private readonly productsRepo: Repository<Product>,
    private readonly ordersService: OrdersService,
  ) {}

  findAll(orgId: string): Promise<Quotation[]> {
    return this.repo.find({ where: { orgId }, order: { createdAt: 'DESC' } });
  }

  async findOne(id: string, orgId: string): Promise<Quotation> {
    const q = await this.repo.findOne({ where: { id, orgId } });
    if (!q) throw new NotFoundException('پیش‌فاکتور یافت نشد.');
    return q;
  }

  create(dto: CreateQuotationDto, orgId?: string): Promise<Quotation> {
    const subtotal = dto.items.reduce((sum, item) => {
      const line = item.quantity * item.unitPrice;
      const disc = calcPercentageAmount(line, item.discountPercent ?? 0);
      return sum + (line - disc);
    }, 0);
    const tax = calcPercentageAmount(subtotal, dto.taxPercent ?? 10);
    const totalAmount = subtotal + tax + (dto.shippingCost ?? 0);

    const quotation = this.repo.create({
      quotationNumber: `QT-${Math.floor(1200 + Math.random() * 5000)}`,
      customerId: dto.customerId,
      customerName: dto.customerName,
      issueDate: dto.issueDate ?? '۱۴۰۵/۰۹/۲۵',
      expiryDate: dto.expiryDate ?? '۱۴۰۵/۱۰/۰۵',
      status: 'pending',
      taxPercent: dto.taxPercent ?? 10,
      shippingCost: dto.shippingCost ?? 0,
      totalAmount,
      description: dto.description,
      terms: dto.terms,
      items: dto.items.map((i) => ({ ...i, discountPercent: i.discountPercent ?? 0 })),
    });
    return this.repo.save(quotation);
  }

  async duplicate(id: string, orgId: string): Promise<Quotation> {
    const orig = await this.findOne(id, orgId);
    return this.repo.save(
      this.repo.create({
        quotationNumber: `QT-${Math.floor(1200 + Math.random() * 5000)}`,
        customerId: orig.customerId,
        customerName: orig.customerName,
        issueDate: '۱۴۰۵/۰۹/۲۵',
        expiryDate: orig.expiryDate,
        status: 'draft',
        taxPercent: orig.taxPercent,
        shippingCost: orig.shippingCost,
        totalAmount: orig.totalAmount,
        description: orig.description,
        terms: orig.terms,
        items: orig.items.map((i) => ({
          productId: i.productId,
          productName: i.productName,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
          discountPercent: i.discountPercent,
        })),
      }),
    );
  }

  async convertToOrder(id: string, orgId: string): Promise<Order> {
    const qt = await this.findOne(id, orgId);
    if (qt.status === 'accepted') {
      throw new BadRequestException('این پیش‌فاکتور قبلاً به سفارش تبدیل شده است.');
    }
    if (qt.status === 'rejected' || qt.status === 'expired') {
      throw new BadRequestException('پیش‌فاکتور ردشده یا منقضی‌شده قابل تبدیل به سفارش نیست.');
    }
    const order = await this.ordersService.create(
      {
        customerId: qt.customerId,
        customerName: qt.customerName,
        channel: 'ai_assistant',
        items: qt.items.map((i) => ({
          productId: i.productId,
          productName: i.productName,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
          discount: calcPercentageAmount(i.quantity * i.unitPrice, i.discountPercent),
        })),
        taxPercent: qt.taxPercent,
        shipping: qt.shippingCost,
        notes: `تبدیل شده از پیش‌فاکتور ${qt.quotationNumber}`,
      },
      orgId,
    );
    qt.status = 'accepted';
    await this.repo.save(qt);
    return order;
  }

  private normalizeFa(text: string): string {
    return text
      .replace(/ي/g, 'ی')
      .replace(/ك/g, 'ک')
      .replace(/\u200c/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  async buildDeterministicDraft(prompt: string, orgId: string): Promise<{
    customerId: string;
    customerName: string;
    productId: string;
    productName: string;
    unitPrice: number;
    quantity: number;
    discountPercent: number;
    taxPercent: number;
    matched: { customer: boolean; product: boolean };
    note?: string;
  }> {
    const customers = await this.customersRepo.find({ where: { orgId } });
    const products = await this.productsRepo.find({ where: { orgId } });
    if (customers.length === 0 || products.length === 0) {
      throw new BadRequestException('برای تولید پیش‌نویس، حداقل یک مشتری و یک محصول باید ثبت شده باشد.');
    }

    const normPrompt = this.normalizeFa(prompt);
    const matchedCustomer = customers.find(
      (c) =>
        normPrompt.includes(this.normalizeFa(c.name)) ||
        (c.company && normPrompt.includes(this.normalizeFa(c.company))),
    );
    const matchedProduct = products.find(
      (p) =>
        normPrompt.includes(this.normalizeFa(p.name)) ||
        normPrompt.includes(this.normalizeFa(p.sku)) ||
        normPrompt.includes(this.normalizeFa(p.category)),
    );

    const customer = matchedCustomer ?? customers[0];
    const product = matchedProduct ?? products[0];

    const discMatch = prompt.match(/(\d+)\s*(?:%|٪|درصد)/);
    const discountPercent = discMatch ? Math.min(100, Math.max(0, parseInt(discMatch[1], 10))) : 0;

    const withoutDisc = discMatch ? prompt.replace(discMatch[0], ' ') : prompt;
    const qtyMatch = withoutDisc.match(/\d+/);
    const quantity = qtyMatch ? Math.max(1, parseInt(qtyMatch[0], 10)) : 1;

    const notes: string[] = [];
    if (!matchedCustomer) notes.push(`مشتری «${customer.name}» به عنوان پیش‌فرض انتخاب شد`);
    if (!matchedProduct) notes.push(`محصول «${product.name}» به عنوان پیش‌فرض انتخاب شد`);

    return {
      customerId: customer.id,
      customerName: customer.name,
      productId: product.id,
      productName: product.name,
      unitPrice: product.sellingPrice,
      quantity,
      discountPercent,
      taxPercent: 10,
      matched: { customer: Boolean(matchedCustomer), product: Boolean(matchedProduct) },
      ...(notes.length > 0 ? { note: notes.join('؛ ') } : {}),
    };
  }

  async remove(id: string, orgId: string): Promise<{ deleted: boolean }> {
    const qt = await this.findOne(id, orgId);
    await this.repo.remove(qt);
    return { deleted: true };
  }
}

@ApiTags('Quotations')
@Controller('quotations')
export class QuotationsController {
  constructor(private readonly service: QuotationsService) {}

  @Get() findAll(@CurrentUser() user: CurrentUserData): Promise<Quotation[]> {
    return this.service.findAll(user.orgId);
  }
  @Get(':id') findOne(@CurrentUser() user: CurrentUserData, @Param('id') id: string): Promise<Quotation> {
    return this.service.findOne(id, user.orgId);
  }
  @Post() create(@CurrentUser() user: CurrentUserData, @Body() dto: CreateQuotationDto): Promise<Quotation> {
    return this.service.create(dto, user.orgId);
  }
  @Post('ai-draft') aiDraft(@CurrentUser() user: CurrentUserData, @Body() dto: DraftPromptDto) {
    return this.service.buildDeterministicDraft(dto.prompt, user.orgId);
  }
  @Post(':id/duplicate') duplicate(@CurrentUser() user: CurrentUserData, @Param('id') id: string): Promise<Quotation> {
    return this.service.duplicate(id, user.orgId);
  }
  @Post(':id/convert') convert(@CurrentUser() user: CurrentUserData, @Param('id') id: string): Promise<Order> {
    return this.service.convertToOrder(id, user.orgId);
  }
  @Delete(':id') remove(@CurrentUser() user: CurrentUserData, @Param('id') id: string): Promise<{ deleted: boolean }> {
    return this.service.remove(id, user.orgId);
  }
}

@Module({
  imports: [OrdersModule],
  controllers: [QuotationsController],
  providers: [QuotationsService],
})
export class QuotationsModule {}
