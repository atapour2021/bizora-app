import { Body, Controller, Get, Injectable, Module, Post, Query } from '@nestjs/common';
import { ApiProperty, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { IsString } from 'class-validator';
import { Repository } from 'typeorm';
import { CurrentUser, type CurrentUserData } from '../../common/decorators/current-user.decorator';
import { Customer } from '../customers/entities/customer.entity';
import { Order } from '../orders/entities/order.entity';
import { Product } from '../products/entities/product.entity';

export class AskAnalyticsDto {
  @ApiProperty() @IsString() question!: string;
}

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Order) private readonly ordersRepo: Repository<Order>,
    @InjectRepository(Product) private readonly productsRepo: Repository<Product>,
    @InjectRepository(Customer) private readonly customersRepo: Repository<Customer>,
  ) {}

  async getSummary(orgId: string, range = '6m') {
    const [orders, products, customers] = await Promise.all([
      this.ordersRepo.find({ where: { orgId } }),
      this.productsRepo.find({ where: { orgId } }),
      this.customersRepo.find({ where: { orgId } }),
    ]);

    const activeOrders = orders.filter((o) => o.orderStatus !== 'cancelled');
    const revenue = activeOrders.reduce((s, o) => s + o.totalAmount, 0);
    const productCostMap = new Map(products.map((p) => [p.id, p.purchasePrice]));
    const cogs = activeOrders.reduce(
      (sum, o) =>
        sum +
        (o.items ?? []).reduce(
          (iSum, item) =>
            iSum + (productCostMap.get(item.productId) ?? Math.round(item.unitPrice * 0.7)) * item.quantity,
          0,
        ),
      0,
    );
    const netProfit = revenue - cogs;
    const profitMargin = revenue > 0 ? Math.round((netProfit / revenue) * 100) : 0;
    const avgOrderValue = activeOrders.length > 0 ? Math.round(revenue / activeOrders.length) : 0;

    const categoryTotals = new Map<string, number>();
    for (const p of products) {
      categoryTotals.set(p.category, (categoryTotals.get(p.category) ?? 0) + p.salesCount * p.sellingPrice);
    }

    const channelLabels: Record<string, string> = {
      website: 'وب‌سایت',
      instagram: 'اینستاگرام',
      ai_assistant: 'دستیار هوشمند',
      in_person: 'حضوری',
      phone: 'تلفنی',
    };
    const channelMap = new Map<string, { revenue: number; count: number }>();
    for (const o of activeOrders) {
      const ch = o.channel || 'website';
      const cur = channelMap.get(ch) ?? { revenue: 0, count: 0 };
      cur.revenue += o.totalAmount;
      cur.count += 1;
      channelMap.set(ch, cur);
    }
    const channelShare = Array.from(channelMap.entries()).map(([channel, stats]) => ({
      channel,
      label: channelLabels[channel] ?? channel,
      revenue: stats.revenue,
      count: stats.count,
      percent: revenue > 0 ? Math.round((stats.revenue / revenue) * 100) : 0,
    }));

    const now = new Date();
    const monthlySeries: Array<{ label: string; revenue: number; profit: number; orders: number }> = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const nextD = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const monthOrders = activeOrders.filter((o) => o.createdAt >= d && o.createdAt < nextD);
      const mRev = monthOrders.reduce((s, o) => s + o.totalAmount, 0);
      const mCogs = monthOrders.reduce(
        (sum, o) =>
          sum +
          (o.items ?? []).reduce(
            (iSum, item) =>
              iSum + (productCostMap.get(item.productId) ?? Math.round(item.unitPrice * 0.7)) * item.quantity,
            0,
          ),
        0,
      );
      monthlySeries.push({
        label: new Intl.DateTimeFormat('fa-IR', { month: 'long' }).format(d),
        revenue: mRev,
        profit: mRev - mCogs,
        orders: monthOrders.length,
      });
    }

    return {
      range,
      revenue,
      cogs,
      netProfit,
      profitMargin,
      avgOrderValue,
      ordersCount: orders.length,
      customersCount: customers.length,
      categoryShare: Array.from(categoryTotals.entries()).map(([name, y]) => ({ name, y })),
      topProducts: [...products].sort((a, b) => b.salesCount - a.salesCount).slice(0, 5),
      monthlySeries,
      channelShare,
    };
  }

  async answerQuestion(question: string, orgId: string): Promise<{ answer: string }> {
    const summary = await this.getSummary(orgId);
    const top = summary.topProducts[0];
    return {
      answer: `بر اساس داده‌های واقعی سیستم در پاسخ به «${question}»: مجموع درآمد فعال ${new Intl.NumberFormat('fa-IR').format(summary.revenue)} تومان از ${summary.ordersCount} سفارش است و پرفروش‌ترین محصول «${top?.name ?? '-'}» با ${top?.salesCount ?? 0} فروش می‌باشد.`,
    };
  }
}

@ApiTags('Analytics')
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly service: AnalyticsService) {}

  @Get('summary')
  getSummary(@CurrentUser() user: CurrentUserData, @Query('range') range?: string) {
    return this.service.getSummary(user.orgId, range);
  }

  @Post('ask')
  ask(@CurrentUser() user: CurrentUserData, @Body() dto: AskAnalyticsDto) {
    return this.service.answerQuestion(dto.question, user.orgId);
  }
}

@Module({
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
})
export class AnalyticsModule {}
