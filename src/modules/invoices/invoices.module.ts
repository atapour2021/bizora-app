import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Post,
} from '@nestjs/common';
import { ApiProperty, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { IsInt, IsString, Min } from 'class-validator';
import { Repository } from 'typeorm';
import { CurrentUser, type CurrentUserData } from '../../common/decorators/current-user.decorator';
import { toJalaliDate } from '../../common/utils/jalali.util';
import { Order } from '../orders/entities/order.entity';
import { Invoice } from './entities/invoice.entity';
import { Payment } from './entities/payment.entity';

export class RecordPaymentDto {
  @ApiProperty() @IsInt() @Min(1) amount!: number;
  @ApiProperty() @IsString() method!: string;
}

@Injectable()
export class InvoicesService {
  constructor(
    @InjectRepository(Invoice) private readonly repo: Repository<Invoice>,
    @InjectRepository(Order) private readonly ordersRepo: Repository<Order>,
    @InjectRepository(Payment) private readonly paymentsRepo: Repository<Payment>,
  ) {}

  findAll(orgId: string): Promise<Invoice[]> {
    return this.repo.find({ where: { orgId }, order: { createdAt: 'DESC' } });
  }

  async createFromOrder(orderId: string, orgId: string): Promise<Invoice> {
    const order = await this.ordersRepo.findOne({ where: { id: orderId, orgId } });
    if (!order) throw new NotFoundException('سفارش یافت نشد.');
    if (order.orderStatus === 'cancelled') {
      throw new BadRequestException('امکان صدور فاکتور برای سفارش لغوشده وجود ندارد.');
    }
    const existing = await this.repo.findOne({ where: { orderId: order.id, orgId } });
    if (existing) {
      throw new ConflictException('برای این سفارش قبلاً فاکتور صادر شده است.');
    }

    const now = new Date();
    const due = new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000);
    const inv = this.repo.create({
      orgId,
      invoiceNumber: `INV-${Math.floor(1000 + Math.random() * 9000)}`,
      orderId: order.id,
      customerName: order.customerName,
      issueDate: toJalaliDate(now),
      dueDate: toJalaliDate(due),
      amount: order.totalAmount,
      paidAmount: order.paymentStatus === 'paid' ? order.totalAmount : 0,
      status: order.paymentStatus === 'paid' ? 'paid' : 'issued',
      paymentStatus: order.paymentStatus,
      items: order.items.map((i) => ({
        description: i.productName,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
      })),
    });
    return this.repo.save(inv);
  }

  async recordPayment(id: string, dto: RecordPaymentDto, orgId: string): Promise<Invoice> {
    const inv = await this.repo.findOne({ where: { id, orgId } });
    if (!inv) throw new NotFoundException('فاکتور یافت نشد.');
    const remaining = inv.amount - inv.paidAmount;
    if (remaining <= 0 || inv.paymentStatus === 'paid') {
      throw new BadRequestException('این فاکتور قبلاً به طور کامل تسویه شده است.');
    }
    if (dto.amount < 1 || dto.amount > remaining) {
      throw new BadRequestException(`مبلغ پرداختی باید بین ۱ تا ${remaining} تومان باشد.`);
    }
    await this.paymentsRepo.save(
      this.paymentsRepo.create({
        invoice: inv,
        amount: dto.amount,
        method: dto.method,
        date: toJalaliDate(new Date()),
      }),
    );
    inv.paidAmount = inv.paidAmount + dto.amount;
    if (inv.paidAmount >= inv.amount) {
      inv.paymentStatus = 'paid';
      inv.status = 'paid';
    } else if (inv.paidAmount > 0) {
      inv.paymentStatus = 'partially_paid';
    }
    return this.repo.save(inv);
  }
}

@ApiTags('Invoices')
@Controller('invoices')
export class InvoicesController {
  constructor(private readonly service: InvoicesService) {}

  @Get() findAll(@CurrentUser() user: CurrentUserData): Promise<Invoice[]> {
    return this.service.findAll(user.orgId);
  }
  @Post('from-order/:orderId') createFromOrder(@CurrentUser() user: CurrentUserData, @Param('orderId') orderId: string): Promise<Invoice> {
    return this.service.createFromOrder(orderId, user.orgId);
  }
  @Post(':id/payments') recordPayment(@CurrentUser() user: CurrentUserData, @Param('id') id: string, @Body() dto: RecordPaymentDto): Promise<Invoice> {
    return this.service.recordPayment(id, dto, user.orgId);
  }
}

@Module({
  controllers: [InvoicesController],
  providers: [InvoicesService],
})
export class InvoicesModule {}
