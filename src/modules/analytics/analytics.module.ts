import { Body, Controller, Get, Injectable, Module, Post, Query } from '@nestjs/common';
import { ApiProperty, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { IsString } from 'class-validator';
import { Repository } from 'typeorm';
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

  async getSummary(range = '6m') {
    const [orders, products, customers] = await Promise.all([
      this.ordersRepo.find(),
      this.productsRepo.find(),
      this.customersRepo.find(),
    ]);

    const activeOrders = orders.filter((o) => o.orderStatus !== 'cancelled');
    const revenue = activeOrders.reduce((s, o) => s + o.totalAmount, 0);
    const avgOrderValue = activeOrders.length > 0 ? Math.round(revenue / activeOrders.length) : 0;

    const categoryTotals = new Map<string, number>();
    for (const p of products) {
      categoryTotals.set(p.category, (categoryTotals.get(p.category) ?? 0) + p.salesCount * p.sellingPrice);
    }

    return {
      range,
      revenue,
      netProfit: Math.round(revenue * 0.18),
      profitMargin: 18,
      avgOrderValue,
      ordersCount: orders.length,
      customersCount: customers.length,
      categoryShare: Array.from(categoryTotals.entries()).map(([name, y]) => ({ name, y })),
      topProducts: [...products].sort((a, b) => b.salesCount - a.salesCount).slice(0, 5),
    };
  }

  async answerQuestion(question: string): Promise<{ answer: string }> {
    const summary = await this.getSummary();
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
  getSummary(@Query('range') range?: string) {
    return this.service.getSummary(range);
  }

  @Post('ask')
  ask(@Body() dto: AskAnalyticsDto) {
    return this.service.answerQuestion(dto.question);
  }
}

@Module({
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
})
export class AnalyticsModule {}
