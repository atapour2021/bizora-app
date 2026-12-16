import { Body, Controller, Get, Injectable, Module, NotFoundException, Param, Post } from '@nestjs/common';
import { ApiProperty, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { IsInt, IsString, Min } from 'class-validator';
import { Repository } from 'typeorm';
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

  findAll(): Promise<Invoice[]> {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  async createFromOrder(orderId: string): Promise<Invoice> {
    const order = await this.ordersRepo.findOne({ where: { id: orderId } });
    if (!order) throw new NotFoundException('سفارش یافت نشد.');
    const inv = this.repo.create({
      invoiceNumber: `INV-${Math.floor(9000 + Math.random() * 9000)}`,
      orderId: order.id,
      customerName: order.customerName,
      issueDate: '۱۴۰۵/۰۹/۲۵',
      dueDate: '۱۴۰۵/۱۰/۰۵',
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

  async recordPayment(id: string, dto: RecordPaymentDto): Promise<Invoice> {
    const inv = await this.repo.findOne({ where: { id } });
    if (!inv) throw new NotFoundException('فاکتور یافت نشد.');
    await this.paymentsRepo.save(
      this.paymentsRepo.create({
        invoice: inv,
        amount: dto.amount,
        method: dto.method,
        date: '۱۴۰۵/۰۹/۲۵',
      }),
    );
    inv.paidAmount = Math.min(inv.amount, inv.paidAmount + dto.amount);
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

  @Get() findAll(): Promise<Invoice[]> { return this.service.findAll(); }
  @Post('from-order/:orderId') createFromOrder(@Param('orderId') orderId: string): Promise<Invoice> {
    return this.service.createFromOrder(orderId);
  }
  @Post(':id/payments') recordPayment(@Param('id') id: string, @Body() dto: RecordPaymentDto): Promise<Invoice> {
    return this.service.recordPayment(id, dto);
  }
}

@Module({
  controllers: [InvoicesController],
  providers: [InvoicesService],
})
export class InvoicesModule {}
