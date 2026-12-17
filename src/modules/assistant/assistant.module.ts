import { Body, Controller, Get, Injectable, Module, Post, Res } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Type } from 'class-transformer';
import { IsArray, IsIn, IsOptional, IsString, ValidateNested } from 'class-validator';
import type { Response } from 'express';
import { Repository } from 'typeorm';
import { CurrentUser, type CurrentUserData } from '../../common/decorators/current-user.decorator';
import { AiGatewayService } from '../ai/ai-gateway.service';
import type { AiChatMessage, AiUsageStats } from '../ai/ai-gateway.service';
import { Customer } from '../customers/entities/customer.entity';
import { Invoice } from '../invoices/entities/invoice.entity';
import { Order } from '../orders/entities/order.entity';
import { Product } from '../products/entities/product.entity';
import { SubscriptionsService } from '../subscriptions/subscriptions.module';

export class HistoryItemDto {
  @ApiProperty({ enum: ['user', 'assistant'] })
  @IsIn(['user', 'assistant'])
  role!: 'user' | 'assistant';

  @ApiProperty()
  @IsString()
  content!: string;
}

export class AssistantChatDto {
  @ApiProperty() @IsString() message!: string;

  @ApiPropertyOptional({ type: [HistoryItemDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => HistoryItemDto)
  history?: HistoryItemDto[];
}

export interface PendingAssistantAction {
  type: 'create_draft_quotation' | 'create_draft_order';
  label: string;
  payload: {
    customerId: string;
    customerName: string;
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    discountPercent: number;
  };
}

export interface AssistantResponse {
  reply: string;
  provider: 'ai' | 'rule-based';
  toolsUsed: string[];
  pendingAction?: PendingAssistantAction;
}

@Injectable()
export class RuleBasedAssistantProvider {
  constructor(
    @InjectRepository(Order) private readonly ordersRepo: Repository<Order>,
    @InjectRepository(Product) private readonly productsRepo: Repository<Product>,
    @InjectRepository(Customer) private readonly customersRepo: Repository<Customer>,
    @InjectRepository(Invoice) private readonly invoicesRepo: Repository<Invoice>,
  ) {}

  private normalizeFa(text: string): string {
    return text
      .replace(/ي/g, 'ی')
      .replace(/ك/g, 'ک')
      .replace(/\u200c/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  private matchEntities(
    message: string,
    customers: Customer[],
    products: Product[],
  ): { customer?: Customer; product?: Product; note: string } {
    const norm = this.normalizeFa(message);
    const matchedCust = customers.find(
      (c) => norm.includes(this.normalizeFa(c.name)) || (c.company && norm.includes(this.normalizeFa(c.company))),
    );
    const matchedProd = products.find(
      (p) =>
        norm.includes(this.normalizeFa(p.name)) ||
        norm.includes(this.normalizeFa(p.sku)) ||
        norm.includes(this.normalizeFa(p.category)),
    );
    const customer = matchedCust ?? customers[0];
    const product = matchedProd ?? products[0];
    const notes: string[] = [];
    if (!matchedCust && customer) notes.push(`مشتری «${customer.name}» به صورت پیش‌فرض انتخاب شد`);
    if (!matchedProd && product) notes.push(`محصول «${product.name}» به صورت پیش‌فرض انتخاب شد`);
    return { customer, product, note: notes.length ? ` (${notes.join('؛ ')})` : '' };
  }

  async executeTools(message: string, orgId: string): Promise<{
    context: string;
    toolsUsed: string[];
    pendingAction?: PendingAssistantAction;
  }> {
    const q = message.toLowerCase();
    const toolsUsed: string[] = [];

    if (q.includes('پیش‌فاکتور') || q.includes('پیش فاکتور') || q.includes('quotation')) {
      toolsUsed.push('propose_draft_quotation');
      const customers = await this.customersRepo.find({ where: { orgId } });
      const products = await this.productsRepo.find({ where: { orgId } });
      const numMatch = message.match(/\d+/);
      const quantity = numMatch ? Math.max(1, parseInt(numMatch[0], 10)) : 2;
      const { customer, product, note } = this.matchEntities(message, customers, products);
      if (customer && product) {
        return {
          toolsUsed,
          context: `پیشنهاد پیش‌فاکتور برای ${customer.name} شامل ${quantity} عدد ${product.name} آماده تایید است.${note}`,
          pendingAction: {
            type: 'create_draft_quotation',
            label: `ثبت پیش‌فاکتور (${quantity} عدد ${product.name})`,
            payload: {
              customerId: customer.id,
              customerName: customer.name,
              productId: product.id,
              productName: product.name,
              quantity,
              unitPrice: product.sellingPrice,
              discountPercent: q.includes('تخفیف') ? 5 : 0,
            },
          },
        };
      }
    }

    if (q.includes('سفارش جدید') || q.includes('ثبت سفارش')) {
      toolsUsed.push('propose_draft_order');
      const customers = await this.customersRepo.find({ where: { orgId } });
      const products = await this.productsRepo.find({ where: { orgId } });
      const numMatch = message.match(/\d+/);
      const quantity = numMatch ? Math.max(1, parseInt(numMatch[0], 10)) : 1;
      const { customer, product, note } = this.matchEntities(message, customers, products);
      if (customer && product) {
        return {
          toolsUsed,
          context: `پیشنهاد ثبت سفارش جدید برای ${customer.name} (${quantity} عدد ${product.name}) آماده تایید است.${note}`,
          pendingAction: {
            type: 'create_draft_order',
            label: `ثبت سفارش برای ${customer.name}`,
            payload: {
              customerId: customer.id,
              customerName: customer.name,
              productId: product.id,
              productName: product.name,
              quantity,
              unitPrice: product.sellingPrice,
              discountPercent: 0,
            },
          },
        };
      }
    }

    if (q.includes('موجودی') || q.includes('انبار') || q.includes('stock')) {
      toolsUsed.push('get_low_stock_products');
      const products = await this.productsRepo.find({ where: { orgId } });
      const low = products.filter((p) => p.stockCentral + p.stockStore + p.stockOther <= p.minStock);
      const context =
        low.length === 0
          ? 'تمام محصولات دارای موجودی کافی هستند.'
          : `محصولات با کمبود موجودی (${low.length} مورد): ${low.map((p) => `${p.name} (موجودی: ${p.stockCentral + p.stockStore + p.stockOther})`).join('، ')}.`;
      return { context, toolsUsed };
    }

    if (q.includes('فاکتور') || q.includes('پرداخت') || q.includes('invoice')) {
      toolsUsed.push('get_unpaid_invoices');
      const unpaid = await this.invoicesRepo.find({ where: { orgId, paymentStatus: 'unpaid' } });
      const context =
        unpaid.length === 0
          ? 'در حال حاضر فاکتور پرداخت‌نشده‌ای وجود ندارد.'
          : `تعداد ${unpaid.length} فاکتور پرداخت‌نشده ثبت شده است: ${unpaid.map((i) => i.invoiceNumber).join('، ')}.`;
      return { context, toolsUsed };
    }

    if (q.includes('مشتری') || q.includes('customer')) {
      toolsUsed.push('get_top_customers');
      const customers = await this.customersRepo.find({ where: { orgId }, order: { totalPurchases: 'DESC' } });
      const top = customers.slice(0, 3);
      return {
        toolsUsed,
        context: `مشتریان برتر بر اساس مجموع خرید: ${top.map((c) => `${c.name} (${new Intl.NumberFormat('fa-IR').format(c.totalPurchases)} تومان)`).join('، ')}.`,
      };
    }

    if (q.includes('پرفروش') || q.includes('محصول') || q.includes('سود') || q.includes('product')) {
      toolsUsed.push('get_top_products');
      const products = await this.productsRepo.find({ where: { orgId }, order: { salesCount: 'DESC' } });
      const top = products.slice(0, 3);
      return {
        toolsUsed,
        context: `پرفروش‌ترین محصولات: ${top.map((p) => `${p.name} (${p.salesCount} فروش)`).join('، ')}.`,
      };
    }

    toolsUsed.push('get_sales_summary');
    const orders = await this.ordersRepo.find({ where: { orgId } });
    const total = orders.filter((o) => o.orderStatus !== 'cancelled').reduce((s, o) => s + o.totalAmount, 0);
    return {
      toolsUsed,
      context: `مجموع فروش ثبت‌شده در سیستم ${new Intl.NumberFormat('fa-IR').format(total)} تومان از ${orders.length} سفارش است.`,
    };
  }
}

@ApiTags('Assistant')
@Controller('assistant')
export class AssistantController {
  constructor(
    private readonly provider: RuleBasedAssistantProvider,
    private readonly aiGateway: AiGatewayService,
    private readonly subscriptions: SubscriptionsService,
  ) {}

  @Get('suggestions')
  suggestions(): string[] {
    return [
      'فروش این ماه چقدر بوده؟',
      'پرفروش‌ترین محصولات من کدام‌اند؟',
      'کدام محصولات موجودی کمی دارند؟',
      'مشتریان برتر من چه کسانی هستند؟',
      'فاکتورهای پرداخت‌نشده را نمایش بده.',
      'یک پیش‌فاکتور برای ۲ محصول ایجاد کن',
    ];
  }

  @Get('usage')
  usage(): AiUsageStats {
    return this.aiGateway.getUsageStats();
  }

  @Post('chat')
  async chat(
    @CurrentUser() user: CurrentUserData,
    @Body() dto: AssistantChatDto,
  ): Promise<AssistantResponse> {
    await this.subscriptions.assertCanUseAi(user.userId, user.role, false);
    const { context, toolsUsed, pendingAction } = await this.provider.executeTools(dto.message, user.orgId);
    const result = await this.aiGateway.completeChat(
      `شما دستیار هوشمند بیزورا هستید. پاسخ را به فارسی دقیق، کوتاه و فقط بر اساس این داده‌های واقعی بنویسید:\n${context}`,
      dto.message,
      async () => context,
    );
    await this.subscriptions.recordUsage(
      user.userId,
      user.role,
      'assistant',
      result.provider,
      Math.max(120, Math.round((dto.message.length + result.reply.length) / 3)),
      false,
    );
    return {
      reply: result.reply,
      provider: result.provider,
      toolsUsed,
      pendingAction,
    };
  }

  @Post('stream')
  async stream(
    @CurrentUser() user: CurrentUserData,
    @Body() dto: AssistantChatDto,
    @Res() res: Response,
  ): Promise<void> {
    await this.subscriptions.assertCanUseAi(user.userId, user.role, false);
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const writeEvent = (event: string, data: unknown) => {
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    const { context, toolsUsed, pendingAction } = await this.provider.executeTools(dto.message, user.orgId);
    writeEvent('meta', { toolsUsed, pendingAction });

    const trimmedHistory: AiChatMessage[] = (dto.history ?? [])
      .slice(-8)
      .map((h) => ({ role: h.role, content: h.content }));

    const messages: AiChatMessage[] = [
      {
        role: 'system',
        content: `شما دستیار هوشمند بیزورا هستید. پاسخ را به فارسی، واضح، کوتاه و با قالب Markdown بنویسید و فقط از این داده‌های واقعی پایگاه داده استفاده کنید:\n${context}`,
      },
      ...trimmedHistory,
      { role: 'user', content: dto.message },
    ];

    const result = await this.aiGateway.streamChat(
      messages,
      (delta) => writeEvent('chunk', { delta }),
      async () => context,
    );

    await this.subscriptions.recordUsage(
      user.userId,
      user.role,
      'assistant',
      result.provider,
      Math.max(120, Math.round((dto.message.length + result.fullText.length) / 3)),
      false,
    );
    writeEvent('done', { provider: result.provider, fullText: result.fullText });
    res.end();
  }
}

@Module({
  controllers: [AssistantController],
  providers: [RuleBasedAssistantProvider],
})
export class AssistantModule {}
