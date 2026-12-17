import { Body, Controller, Get, Injectable, Module, Post } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { IsOptional, IsString } from 'class-validator';
import { Repository } from 'typeorm';
import { CurrentUser, type CurrentUserData } from '../../common/decorators/current-user.decorator';
import { toJalaliDate } from '../../common/utils/jalali.util';
import { AiGatewayService } from '../ai/ai-gateway.service';
import { Invoice } from '../invoices/entities/invoice.entity';
import { Order } from '../orders/entities/order.entity';
import { Product } from '../products/entities/product.entity';
import { SubscriptionsService } from '../subscriptions/subscriptions.module';

export class OcrReceiptDto {
  @ApiProperty() @IsString() fileName!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() rawTextHint?: string;
}

export interface ChartAccountItem {
  code: string;
  name: string;
  category: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
  balance: number;
}

export interface JournalEntryView {
  id: string;
  date: string;
  reference: string;
  description: string;
  debitAccount: string;
  creditAccount: string;
  amount: number;
}

@Injectable()
export class AccountingService {
  constructor(
    @InjectRepository(Order) private readonly ordersRepo: Repository<Order>,
    @InjectRepository(Invoice) private readonly invoicesRepo: Repository<Invoice>,
    @InjectRepository(Product) private readonly productsRepo: Repository<Product>,
    private readonly aiGateway: AiGatewayService,
  ) {}

  async getOverview(orgId: string) {
    const [orders, invoices, products] = await Promise.all([
      this.ordersRepo.find({ where: { orgId }, order: { createdAt: 'DESC' } }),
      this.invoicesRepo.find({ where: { orgId }, order: { createdAt: 'DESC' } }),
      this.productsRepo.find({ where: { orgId } }),
    ]);

    const activeOrders = orders.filter((o) => o.orderStatus !== 'cancelled');
    const totalRevenue = activeOrders.reduce((s, o) => s + o.totalAmount, 0);
    const totalDiscounts = activeOrders.reduce((s, o) => s + o.discount, 0);
    const totalTax = activeOrders.reduce((s, o) => s + o.tax, 0);

    const productCostMap = new Map(products.map((p) => [p.id, p.purchasePrice]));
    const cogs = activeOrders.reduce(
      (sum, o) =>
        sum +
        (o.items ?? []).reduce(
          (iSum, item) => iSum + (productCostMap.get(item.productId) ?? Math.round(item.unitPrice * 0.7)) * item.quantity,
          0,
        ),
      0,
    );

    const cashInflow = invoices.reduce((s, i) => s + i.paidAmount, 0);
    const receivables = invoices.reduce((s, i) => s + Math.max(0, i.amount - i.paidAmount), 0);
    const inventoryAsset = products.reduce(
      (s, p) => s + (p.stockCentral + p.stockStore + p.stockOther) * p.purchasePrice,
      0,
    );
    const grossProfit = totalRevenue - cogs;

    const accounts: ChartAccountItem[] = [
      { code: '1010', name: 'صندوق و بانک', category: 'asset', balance: cashInflow },
      { code: '1100', name: 'حساب‌های دریافتنی (بدهکاران)', category: 'asset', balance: receivables },
      { code: '1200', name: 'موجودی کالا', category: 'asset', balance: inventoryAsset },
      { code: '2100', name: 'مالیات بر ارزش افزوده پرداختنی', category: 'liability', balance: totalTax },
      { code: '4010', name: 'درآمد فروش کالا', category: 'revenue', balance: totalRevenue },
      { code: '5010', name: 'بهای تمام‌شده کالای فروش‌رفته', category: 'expense', balance: cogs },
      { code: '5020', name: 'تخفیفات فروش', category: 'expense', balance: totalDiscounts },
    ];

    const journalEntries: JournalEntryView[] = [
      ...invoices.map((inv) => ({
        id: `je-inv-${inv.id}`,
        date: inv.issueDate,
        reference: inv.invoiceNumber,
        description: `ثبت فروش فاکتور ${inv.invoiceNumber} (${inv.customerName})`,
        debitAccount: '۱۱۰۰ - حساب‌های دریافتنی',
        creditAccount: '۴۰۱۰ - درآمد فروش کالا',
        amount: inv.amount,
      })),
      ...invoices
        .filter((inv) => inv.paidAmount > 0)
        .map((inv) => ({
          id: `je-pay-${inv.id}`,
          date: inv.issueDate,
          reference: `PAY-${inv.invoiceNumber}`,
          description: `دریافت وجه فاکتور ${inv.invoiceNumber}`,
          debitAccount: '۱۰۱۰ - صندوق و بانک',
          creditAccount: '۱۱۰۰ - حساب‌های دریافتنی',
          amount: inv.paidAmount,
        })),
    ];

    const receivableInvoices = invoices
      .filter((inv) => inv.amount > inv.paidAmount)
      .map((inv) => ({
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        customerName: inv.customerName,
        dueDate: inv.dueDate,
        total: inv.amount,
        paid: inv.paidAmount,
        remaining: inv.amount - inv.paidAmount,
        status: inv.paymentStatus,
      }));

    return {
      pnl: { totalRevenue, cogs, totalDiscounts, grossProfit, netProfit: grossProfit },
      cashFlow: { cashInflow, receivables, inventoryAsset },
      accounts,
      journalEntries,
      receivableInvoices,
      schemaNote: 'اسناد و گزارش‌ها به صورت خودکار از سفارش‌ها، فاکتورها و پرداخت‌های موجود محاسبه می‌شوند.',
    };
  }

  async extractReceiptOcr(dto: OcrReceiptDto) {
    const hint = dto.rawTextHint?.trim() || dto.fileName;
    const fallback = JSON.stringify({
      vendor: 'تأمین‌کننده نمونه',
      date: toJalaliDate(),
      items: [{ name: hint.slice(0, 40), quantity: 1, unitPrice: 2500000 }],
      totalAmount: 2500000,
    });

    const res = await this.aiGateway.completeChat(
      'Extract Persian receipt fields and return ONLY valid JSON with keys: vendor, date, items (array of {name, quantity, unitPrice}), totalAmount.',
      `Filename: ${dto.fileName}\nText: ${hint}`,
      async () => fallback,
    );

    try {
      const cleaned = res.reply.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleaned) as Record<string, unknown>;
      return { draft: parsed, provider: res.provider, autoPosted: false };
    } catch {
      return { draft: JSON.parse(fallback) as Record<string, unknown>, provider: 'rule-based', autoPosted: false };
    }
  }
}

@ApiTags('Accounting')
@Controller('accounting')
export class AccountingController {
  constructor(
    private readonly service: AccountingService,
    private readonly subscriptions: SubscriptionsService,
  ) {}

  @Get('overview')
  async getOverview(@CurrentUser() user: CurrentUserData) {
    await this.subscriptions.assertCanUseFeature(user.userId, user.role, 'accounting');
    return this.service.getOverview(user.orgId);
  }

  @Post('ocr')
  async ocrReceipt(@CurrentUser() user: CurrentUserData, @Body() dto: OcrReceiptDto) {
    await this.subscriptions.assertCanUseFeature(user.userId, user.role, 'ocr');
    return this.service.extractReceiptOcr(dto);
  }
}

@Module({
  controllers: [AccountingController],
  providers: [AccountingService],
})
export class AccountingModule {}
