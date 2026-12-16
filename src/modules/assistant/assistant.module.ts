import { Body, Controller, Get, Injectable, Module, Post } from '@nestjs/common';
import { ApiProperty, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { IsString } from 'class-validator';
import { Repository } from 'typeorm';
import { AiGatewayService } from '../ai/ai-gateway.service';
import { Customer } from '../customers/entities/customer.entity';
import { Invoice } from '../invoices/entities/invoice.entity';
import { Order } from '../orders/entities/order.entity';
import { Product } from '../products/entities/product.entity';

export class AssistantChatDto {
  @ApiProperty() @IsString() message!: string;
}

export interface AssistantProvider {
  respond(message: string): Promise<string>;
}

@Injectable()
export class RuleBasedAssistantProvider implements AssistantProvider {
  constructor(
    @InjectRepository(Order) private readonly ordersRepo: Repository<Order>,
    @InjectRepository(Product) private readonly productsRepo: Repository<Product>,
    @InjectRepository(Customer) private readonly customersRepo: Repository<Customer>,
    @InjectRepository(Invoice) private readonly invoicesRepo: Repository<Invoice>,
  ) {}

  async respond(message: string): Promise<string> {
    const q = message.toLowerCase();

    if (q.includes('موجودی') || q.includes('انبار') || q.includes('stock')) {
      const products = await this.productsRepo.find();
      const low = products.filter((p) => p.stockCentral + p.stockStore + p.stockOther <= p.minStock);
      if (low.length === 0) return 'تمام محصولات دارای موجودی کافی هستند.';
      return `محصولات با کمبود موجودی (${low.length} مورد): ${low.map((p) => `${p.name} (موجودی: ${p.stockCentral + p.stockStore + p.stockOther})`).join('، ')}.`;
    }

    if (q.includes('فاکتور') || q.includes('پرداخت') || q.includes('invoice')) {
      const unpaid = await this.invoicesRepo.find({ where: { paymentStatus: 'unpaid' } });
      return unpaid.length === 0
        ? 'در حال حاضر فاکتور پرداخت‌نشده‌ای وجود ندارد.'
        : `تعداد ${unpaid.length} فاکتور پرداخت‌نشده ثبت شده است: ${unpaid.map((i) => i.invoiceNumber).join('، ')}.`;
    }

    if (q.includes('مشتری') || q.includes('customer')) {
      const customers = await this.customersRepo.find({ order: { totalPurchases: 'DESC' } });
      const top = customers.slice(0, 3);
      return `مشتریان برتر بر اساس مجموع خرید: ${top.map((c) => `${c.name} (${new Intl.NumberFormat('fa-IR').format(c.totalPurchases)} تومان)`).join('، ')}.`;
    }

    if (q.includes('پرفروش') || q.includes('محصول') || q.includes('سود') || q.includes('product')) {
      const products = await this.productsRepo.find({ order: { salesCount: 'DESC' } });
      const top = products.slice(0, 3);
      return `پرفروش‌ترین محصولات: ${top.map((p) => `${p.name} (${p.salesCount} فروش)`).join('، ')}.`;
    }

    const orders = await this.ordersRepo.find();
    const total = orders.filter((o) => o.orderStatus !== 'cancelled').reduce((s, o) => s + o.totalAmount, 0);
    return `مجموع فروش ثبت‌شده در سیستم ${new Intl.NumberFormat('fa-IR').format(total)} تومان از ${orders.length} سفارش است.`;
  }
}

@ApiTags('Assistant')
@Controller('assistant')
export class AssistantController {
  constructor(
    private readonly provider: RuleBasedAssistantProvider,
    private readonly aiGateway: AiGatewayService,
  ) {}

  @Get('suggestions')
  suggestions(): string[] {
    return [
      'فروش این ماه چقدر بوده؟',
      'پرفروش‌ترین محصولات من کدام‌اند؟',
      'کدام محصولات موجودی کمی دارند؟',
      'مشتریان برتر من چه کسانی هستند؟',
      'فاکتورهای پرداخت‌نشده را نمایش بده.',
    ];
  }

  @Post('chat')
  async chat(@Body() dto: AssistantChatDto): Promise<{ reply: string; provider: 'ai' | 'rule-based' }> {
    const contextSummary = await this.provider.respond(dto.message);
    return this.aiGateway.completeChat(
      `شما دستیار هوشمند بیزورا هستید. پاسخ را به فارسی دقیق و کوتاه و فقط بر اساس این داده‌های واقعی بنویسید:\n${contextSummary}`,
      dto.message,
      async () => contextSummary,
    );
  }
}

@Module({
  controllers: [AssistantController],
  providers: [RuleBasedAssistantProvider],
})
export class AssistantModule {}
