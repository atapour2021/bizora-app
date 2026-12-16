import { Controller, Get, Injectable, Module } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BusinessRulesModule, BusinessRulesService } from '../business-rules/business-rules.module';
import { Customer } from '../customers/entities/customer.entity';
import { Order } from '../orders/entities/order.entity';
import { Product } from '../products/entities/product.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Order) private readonly ordersRepo: Repository<Order>,
    @InjectRepository(Product) private readonly productsRepo: Repository<Product>,
    @InjectRepository(Customer) private readonly customersRepo: Repository<Customer>,
    private readonly businessRules: BusinessRulesService,
  ) {}

  async getSummary() {
    const [orders, products, customers, insights] = await Promise.all([
      this.ordersRepo.find({ order: { createdAt: 'DESC' } }),
      this.productsRepo.find(),
      this.customersRepo.find({ order: { createdAt: 'DESC' } }),
      this.businessRules.evaluateInsights(),
    ]);

    const activeOrders = orders.filter((o) => o.orderStatus !== 'cancelled');
    const totalSales = activeOrders.reduce((s, o) => s + o.totalAmount, 0);
    const inventoryValue = products.reduce(
      (s, p) => s + (p.stockCentral + p.stockStore + p.stockOther) * p.purchasePrice,
      0,
    );

    return {
      totalSales,
      totalOrders: orders.length,
      totalCustomers: customers.length,
      inventoryValue,
      salesSeries: activeOrders
        .slice(0, 7)
        .reverse()
        .map((o) => ({ label: o.date, amount: Math.round(o.totalAmount / 1_000_000) })),
      recentOrders: orders.slice(0, 5),
      alertProducts: products.filter((p) => p.stockCentral + p.stockStore + p.stockOther <= p.minStock),
      topProducts: [...products].sort((a, b) => b.salesCount - a.salesCount).slice(0, 4),
      recentCustomers: customers.slice(0, 4),
      insights,
    };
  }
}

@ApiTags('Dashboard')
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly service: DashboardService) {}

  @Get('summary')
  getSummary() {
    return this.service.getSummary();
  }
}

@Module({
  imports: [BusinessRulesModule],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
