import { Controller, Get, Injectable, Module, OnModuleDestroy, OnModuleInit, Param, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CurrentUser, type CurrentUserData } from '../../common/decorators/current-user.decorator';
import { Invoice } from '../invoices/entities/invoice.entity';
import { Product } from '../products/entities/product.entity';
import { Quotation } from '../quotations/entities/quotation.entity';
import { Notification } from './entities/notification.entity';

@Injectable()
export class NotificationsService implements OnModuleInit, OnModuleDestroy {
  private timer: NodeJS.Timeout | null = null;

  constructor(
    @InjectRepository(Notification) private readonly repo: Repository<Notification>,
    @InjectRepository(Product) private readonly productsRepo: Repository<Product>,
    @InjectRepository(Invoice) private readonly invoicesRepo: Repository<Invoice>,
    @InjectRepository(Quotation) private readonly quotationsRepo: Repository<Quotation>,
  ) {}

  onModuleInit(): void {
    void this.evaluateBusinessAlerts();
    this.timer = setInterval(() => {
      void this.evaluateBusinessAlerts();
    }, 60 * 60 * 1000);
  }

  onModuleDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  findAll(orgId: string): Promise<Notification[]> {
    return this.repo.find({ where: { orgId }, order: { createdAt: 'DESC' } });
  }

  async markAsRead(id: string, orgId: string): Promise<{ success: boolean }> {
    await this.repo.update({ id, orgId }, { read: true });
    return { success: true };
  }

  async markAllAsRead(orgId: string): Promise<{ success: boolean }> {
    await this.repo.update({ orgId }, { read: true });
    return { success: true };
  }

  async evaluateBusinessAlerts(orgId?: string): Promise<{ created: number }> {
    let created = 0;
    const whereOrg = orgId ? { orgId } : {};
    const existingUnread = await this.repo.find({ where: { read: false, ...whereOrg } });
    const existingTitles = new Set(existingUnread.map((n) => n.title));

    const products = await this.productsRepo.find({ where: whereOrg });
    const lowStockCount = products.filter(
      (p) => p.stockCentral + p.stockStore + p.stockOther <= p.minStock,
    ).length;
    if (lowStockCount > 0 && !existingTitles.has('هشدار خودکار موجودی انبار')) {
      await this.repo.save(
        this.repo.create({
          orgId,
          title: 'هشدار خودکار موجودی انبار',
          description: `${lowStockCount} محصول کمتر از حداقل موجودی مجاز است.`,
          time: 'هم‌اکنون',
          read: false,
          icon: 'inventory_2',
        }),
      );
      created += 1;
    }

    const unpaidInvoices = await this.invoicesRepo.find({ where: { paymentStatus: 'unpaid', ...whereOrg } });
    if (unpaidInvoices.length > 0 && !existingTitles.has('فاکتورهای در انتظار تسویه')) {
      await this.repo.save(
        this.repo.create({
          orgId,
          title: 'فاکتورهای در انتظار تسویه',
          description: `${unpaidInvoices.length} فاکتور پرداخت‌نشده نیاز به پیگیری دارد.`,
          time: 'هم‌اکنون',
          read: false,
          icon: 'receipt_long',
        }),
      );
      created += 1;
    }

    const pendingQuotes = await this.quotationsRepo.find({ where: { status: 'pending', ...whereOrg } });
    if (pendingQuotes.length > 0 && !existingTitles.has('پیش‌فاکتورهای باز')) {
      await this.repo.save(
        this.repo.create({
          orgId,
          title: 'پیش‌فاکتورهای باز',
          description: `${pendingQuotes.length} پیش‌فاکتور در انتظار تایید مشتری است.`,
          time: 'هم‌اکنون',
          read: false,
          icon: 'assignment',
        }),
      );
      created += 1;
    }

    return { created };
  }
}

@ApiTags('Notifications')
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly service: NotificationsService) {}

  @Get() findAll(@CurrentUser() user: CurrentUserData): Promise<Notification[]> {
    return this.service.findAll(user.orgId);
  }
  @Post('evaluate') evaluate(@CurrentUser() user: CurrentUserData) {
    return this.service.evaluateBusinessAlerts(user.orgId);
  }
  @Patch(':id/read') markAsRead(@CurrentUser() user: CurrentUserData, @Param('id') id: string) {
    return this.service.markAsRead(id, user.orgId);
  }
  @Patch('read-all') markAllAsRead(@CurrentUser() user: CurrentUserData) {
    return this.service.markAllAsRead(user.orgId);
  }
}

@Module({
  controllers: [NotificationsController],
  providers: [NotificationsService],
})
export class NotificationsModule {}
