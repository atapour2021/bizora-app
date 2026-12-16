import { Body, Controller, Delete, Get, Injectable, Module, NotFoundException, Param, Post } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Type } from 'class-transformer';
import { IsArray, IsInt, IsOptional, IsString, Max, Min, ValidateNested } from 'class-validator';
import { Repository } from 'typeorm';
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

  findAll(): Promise<Quotation[]> {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<Quotation> {
    const q = await this.repo.findOne({ where: { id } });
    if (!q) throw new NotFoundException('پیش‌فاکتور یافت نشد.');
    return q;
  }

  create(dto: CreateQuotationDto): Promise<Quotation> {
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

  async duplicate(id: string): Promise<Quotation> {
    const orig = await this.findOne(id);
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

  async convertToOrder(id: string): Promise<Order> {
    const qt = await this.findOne(id);
    const order = await this.ordersService.create({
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
    });
    qt.status = 'accepted';
    await this.repo.save(qt);
    return order;
  }

  async buildDeterministicDraft(prompt: string): Promise<{
    customerId: string;
    productId: string;
    quantity: number;
    discountPercent: number;
    taxPercent: number;
  }> {
    const customers = await this.customersRepo.find();
    const products = await this.productsRepo.find();
    const numMatch = prompt.match(/\d+/);
    const quantity = numMatch ? Math.max(1, parseInt(numMatch[0], 10)) : 5;
    const discountPercent = prompt.includes('تخفیف') || prompt.includes('%') ? 5 : 0;
    return {
      customerId: customers[0]?.id ?? '',
      productId: products[0]?.id ?? '',
      quantity,
      discountPercent,
      taxPercent: 10,
    };
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const qt = await this.findOne(id);
    await this.repo.remove(qt);
    return { deleted: true };
  }
}

@ApiTags('Quotations')
@Controller('quotations')
export class QuotationsController {
  constructor(private readonly service: QuotationsService) {}

  @Get() findAll(): Promise<Quotation[]> { return this.service.findAll(); }
  @Get(':id') findOne(@Param('id') id: string): Promise<Quotation> { return this.service.findOne(id); }
  @Post() create(@Body() dto: CreateQuotationDto): Promise<Quotation> { return this.service.create(dto); }
  @Post('ai-draft') aiDraft(@Body() dto: DraftPromptDto) { return this.service.buildDeterministicDraft(dto.prompt); }
  @Post(':id/duplicate') duplicate(@Param('id') id: string): Promise<Quotation> { return this.service.duplicate(id); }
  @Post(':id/convert') convert(@Param('id') id: string): Promise<Order> { return this.service.convertToOrder(id); }
  @Delete(':id') remove(@Param('id') id: string): Promise<{ deleted: boolean }> { return this.service.remove(id); }
}

@Module({
  imports: [OrdersModule],
  controllers: [QuotationsController],
  providers: [QuotationsService],
})
export class QuotationsModule {}
