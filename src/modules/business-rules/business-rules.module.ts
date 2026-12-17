import { Injectable, Module } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from '../customers/entities/customer.entity';
import { Invoice } from '../invoices/entities/invoice.entity';
import { Order } from '../orders/entities/order.entity';
import { Product } from '../products/entities/product.entity';
import { Quotation } from '../quotations/entities/quotation.entity';

export interface BusinessInsight {
  id: string;
  type: string;
  title: string;
  description: string;
  severity: 'info' | 'warning' | 'success' | 'danger';
  actionLabel: string;
  actionRoute: string;
  icon: string;
}

@Injectable()
export class BusinessRulesService {
  constructor(
    @InjectRepository(Product) private readonly productsRepo: Repository<Product>,
    @InjectRepository(Order) private readonly ordersRepo: Repository<Order>,
    @InjectRepository(Customer) private readonly customersRepo: Repository<Customer>,
    @InjectRepository(Invoice) private readonly invoicesRepo: Repository<Invoice>,
    @InjectRepository(Quotation) private readonly quotationsRepo: Repository<Quotation>,
  ) {}

  async evaluateInsights(orgId: string): Promise<BusinessInsight[]> {
    const [products, orders, customers, invoices, quotations] = await Promise.all([
      this.productsRepo.find({ where: { orgId } }),
      this.ordersRepo.find({ where: { orgId } }),
      this.customersRepo.find({ where: { orgId } }),
      this.invoicesRepo.find({ where: { orgId } }),
      this.quotationsRepo.find({ where: { orgId } }),
    ]);

    const insights: BusinessInsight[] = [];

    const activeOrders = orders.filter((o) => o.orderStatus !== 'cancelled');
    if (activeOrders.length > 0) {
      insights.push({
        id: 'rule-sales-active',
        type: 'sales_growth',
        title: `ثبت ${activeOrders.length} سفارش فعال در سیستم`,
        description: 'روند فروش بر اساس داده‌های ثبت‌شده در پایگاه داده محاسبه شده است.',
        severity: 'success',
        actionLabel: 'مشاهده تحلیل',
        actionRoute: '/analytics',
        icon: 'trending_up',
      });
    }

    const lowStock = products.filter(
      (p) => p.stockCentral + p.stockStore + p.stockOther <= p.minStock,
    );
    if (lowStock.length > 0) {
      insights.push({
        id: 'rule-low-stock',
        type: 'low_stock',
        title: `موجودی ${lowStock.length} محصول در آستانه اتمام`,
        description: `کالاهایی مانند ${lowStock[0].name} کمتر از حداقل موجودی مجاز هستند.`,
        severity: 'warning',
        actionLabel: 'مدیریت انبار',
        actionRoute: '/inventory',
        icon: 'inventory_2',
      });
    }

    const unpaidInvoices = invoices.filter((i) => i.paymentStatus !== 'paid');
    if (unpaidInvoices.length > 0) {
      insights.push({
        id: 'rule-unpaid-invoices',
        type: 'overdue_invoice',
        title: `${unpaidInvoices.length} فاکتور در انتظار تسویه`,
        description: 'پیگیری فاکتورهای پرداخت‌نشده به بهبود جریان نقدینگی کمک می‌کند.',
        severity: 'danger',
        actionLabel: 'مشاهده فاکتورها',
        actionRoute: '/invoices',
        icon: 'receipt_long',
      });
    }

    const pendingQuotes = quotations.filter((q) => q.status === 'pending');
    if (pendingQuotes.length > 0) {
      insights.push({
        id: 'rule-pending-quotes',
        type: 'expiring_quotation',
        title: `${pendingQuotes.length} پیش‌فاکتور در انتظار تایید`,
        description: 'پیش‌فاکتورهای باز را می‌توان مستقیماً به سفارش تبدیل کرد.',
        severity: 'info',
        actionLabel: 'مشاهده پیش‌فاکتورها',
        actionRoute: '/quotations',
        icon: 'assignment',
      });
    }

    const vipCount = customers.filter((c) => c.type === 'vip').length;
    if (vipCount > 0) {
      insights.push({
        id: 'rule-vip-customers',
        type: 'customer_segment',
        title: `${vipCount} مشتری VIP فعال`,
        description: 'ارسال پیشنهادهای اختصاصی برای مشتریان VIP نرخ تکرار خرید را افزایش می‌دهد.',
        severity: 'info',
        actionLabel: 'مشاهده مشتریان',
        actionRoute: '/customers',
        icon: 'person_search',
      });
    }

    return insights;
  }
}

@Module({
  providers: [BusinessRulesService],
  exports: [BusinessRulesService],
})
export class BusinessRulesModule {}
