import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { toJalaliDate } from '../../common/utils/jalali.util';
import { calcOrderTotals } from '../../common/utils/money.util';
import { Customer } from '../customers/entities/customer.entity';
import { Product } from '../products/entities/product.entity';
import { BusinessSetting } from '../settings/entities/business-setting.entity';
import { CreateOrderDto, UpdateOrderDto, UpdateOrderStatusDto } from './dto/orders.dto';
import { Order, OrderStatus } from './entities/order.entity';
import { OrderTimeline } from './entities/order-timeline.entity';

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending_confirmation: ['processing', 'delivered', 'cancelled'],
  processing: ['shipped', 'delivered', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: ['delivered'],
  cancelled: ['cancelled'],
};

@Injectable()
export class OrdersService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Order) private readonly repo: Repository<Order>,
  ) {}

  findAll(): Promise<Order[]> {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.repo.findOne({ where: { id } });
    if (!order) throw new NotFoundException('سفارش یافت نشد.');
    return order;
  }

  async create(dto: CreateOrderDto): Promise<Order> {
    return this.dataSource.transaction(async (manager) => {
      const items = dto.items.map((i) => ({
        productId: i.productId,
        productName: i.productName,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        discount: i.discount ?? 0,
      }));
      const { tax, totalAmount } = calcOrderTotals(
        items,
        dto.discount ?? 0,
        dto.taxPercent ?? 0,
        dto.shipping ?? 0,
      );

      const orderDate = dto.date ?? toJalaliDate();
      const order = manager.create(Order, {
        orderNumber: `ORD-${Math.floor(4800 + Math.random() * 5000)}`,
        customerId: dto.customerId,
        customerName: dto.customerName,
        date: orderDate,
        channel: dto.channel ?? 'website',
        orderStatus: 'pending_confirmation',
        paymentStatus: 'unpaid',
        discount: dto.discount ?? 0,
        tax,
        shipping: dto.shipping ?? 0,
        totalAmount,
        notes: dto.notes,
        items,
        timeline: [{ status: 'ثبت سفارش', date: orderDate, note: 'سفارش جدید ثبت شد.' }],
      });

      const saved = await manager.save(Order, order);
      const settings = await manager.findOne(BusinessSetting, { where: {} });
      const allowNegative = settings?.allowNegativeStock ?? false;

      for (const item of items) {
        const prod = await manager.findOne(Product, { where: { id: item.productId } });
        if (prod) {
          const totalStock = prod.stockCentral + prod.stockStore + prod.stockOther;
          if (!allowNegative && totalStock < item.quantity) {
            throw new BadRequestException(`موجودی محصول «${prod.name}» کافی نیست.`);
          }
          prod.stockCentral = Math.max(0, prod.stockCentral - item.quantity);
          prod.salesCount += item.quantity;
          await manager.save(Product, prod);
        }
      }

      const customer = await manager.findOne(Customer, { where: { id: dto.customerId } });
      if (customer) {
        customer.ordersCount += 1;
        customer.totalPurchases += totalAmount;
        customer.lastPurchaseDate = saved.date;
        await manager.save(Customer, customer);
      }
      return saved;
    });
  }

  async update(id: string, dto: UpdateOrderDto): Promise<Order> {
    const order = await this.findOne(id);
    Object.assign(order, dto);
    return this.repo.save(order);
  }

  async updateStatus(id: string, dto: UpdateOrderStatusDto): Promise<Order> {
    const order = await this.findOne(id);
    const prevStatus = order.orderStatus;
    const allowed = ALLOWED_TRANSITIONS[prevStatus] ?? [];
    if (!allowed.includes(dto.status)) {
      throw new BadRequestException('تغییر وضعیت به حالت انتخاب‌شده مجاز نیست.');
    }
    order.orderStatus = dto.status;
    await this.repo.save(order);

    if (prevStatus !== 'cancelled' && dto.status === 'cancelled') {
      for (const item of order.items ?? []) {
        const prod = await this.dataSource.getRepository(Product).findOne({ where: { id: item.productId } });
        if (prod) {
          prod.stockCentral += item.quantity;
          prod.salesCount = Math.max(0, prod.salesCount - item.quantity);
          await this.dataSource.getRepository(Product).save(prod);
        }
      }
    }

    await this.dataSource.getRepository(OrderTimeline).save({
      order,
      status: dto.status,
      date: toJalaliDate(),
      note: dto.note ?? 'تغییر وضعیت سفارش',
    });
    return this.findOne(id);
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const order = await this.findOne(id);
    await this.repo.remove(order);
    return { deleted: true };
  }
}
