import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { toJalaliDate } from '../../common/utils/jalali.util';
import { calcOrderTotals } from '../../common/utils/money.util';
import { Customer } from '../customers/entities/customer.entity';
import { Product } from '../products/entities/product.entity';
import { BusinessSetting } from '../settings/entities/business-setting.entity';
import { CreateOrderDto, OrderItemDto, UpdateOrderDto, UpdateOrderStatusDto } from './dto/orders.dto';
import { Order, OrderStatus } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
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

  findAll(orgId: string): Promise<Order[]> {
    return this.repo.find({ where: { orgId }, order: { createdAt: 'DESC' } });
  }

  async findOne(id: string, orgId: string): Promise<Order> {
    const order = await this.repo.findOne({ where: { id, orgId } });
    if (!order) throw new NotFoundException('سفارش یافت نشد.');
    return order;
  }

  private async generateOrderNumber(manager: EntityManager, orgId?: string): Promise<string> {
    for (let attempt = 0; attempt < 10; attempt++) {
      const candidate = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
      const exists = await manager.findOne(Order, {
        where: orgId ? { orderNumber: candidate, orgId } : { orderNumber: candidate },
      });
      if (!exists) return candidate;
    }
    return `ORD-${Date.now().toString().slice(-6)}`;
  }

  private async resolveAndReserveItems(
    manager: EntityManager,
    rawItems: OrderItemDto[],
    orgId: string | undefined,
    allowNegative: boolean,
  ) {
    if (!rawItems || rawItems.length === 0) {
      throw new BadRequestException('سفارش باید حداقل یک قلم کالا داشته باشد.');
    }

    const resolved: Array<{
      productId: string;
      productName: string;
      quantity: number;
      unitPrice: number;
      discount: number;
    }> = [];

    for (const item of rawItems) {
      const product = await manager.findOne(Product, {
        where: orgId ? { id: item.productId, orgId } : { id: item.productId },
      });
      if (!product) {
        throw new BadRequestException(`محصول «${item.productName || item.productId}» یافت نشد.`);
      }
      const lineAmount = item.quantity * product.sellingPrice;
      const discount = item.discount ?? 0;
      if (discount > lineAmount) {
        throw new BadRequestException(`تخفیف ردیف «${product.name}» نمی‌تواند بیشتر از مبلغ ردیف باشد.`);
      }
      const totalStock = product.stockCentral + product.stockStore + product.stockOther;
      if (!allowNegative && totalStock < item.quantity) {
        throw new BadRequestException(`موجودی محصول «${product.name}» کافی نیست.`);
      }

      let rem = item.quantity;
      const takeCentral = Math.min(product.stockCentral, rem);
      product.stockCentral -= takeCentral;
      rem -= takeCentral;
      const takeStore = Math.min(product.stockStore, rem);
      product.stockStore -= takeStore;
      rem -= takeStore;
      product.stockOther -= rem;
      product.salesCount += item.quantity;
      await manager.save(Product, product);

      resolved.push({
        productId: product.id,
        productName: product.name,
        quantity: item.quantity,
        unitPrice: product.sellingPrice,
        discount,
      });
    }
    return resolved;
  }

  private async restoreItemsStock(manager: EntityManager, items: OrderItem[], orgId?: string): Promise<void> {
    for (const item of items) {
      const product = await manager.findOne(Product, {
        where: orgId ? { id: item.productId, orgId } : { id: item.productId },
      });
      if (product) {
        product.stockCentral += item.quantity;
        product.salesCount = Math.max(0, product.salesCount - item.quantity);
        await manager.save(Product, product);
      }
    }
  }

  async create(dto: CreateOrderDto, orgId?: string): Promise<Order> {
    return this.dataSource.transaction(async (manager) => {
      const customer = await manager.findOne(Customer, {
        where: orgId ? { id: dto.customerId, orgId } : { id: dto.customerId },
      });
      if (!customer) {
        throw new NotFoundException('مشتری یافت نشد.');
      }

      const settings = await manager.findOne(BusinessSetting, {
        where: orgId ? { orgId } : {},
      });
      const allowNegative = settings?.allowNegativeStock ?? false;

      const items = await this.resolveAndReserveItems(manager, dto.items, orgId, allowNegative);
      const discount = dto.discount ?? 0;
      const shipping = dto.shipping ?? 0;
      const totals = calcOrderTotals(
        items,
        discount,
        dto.taxPercent ?? settings?.defaultTaxPercent ?? 10,
        shipping,
      );

      const orderDate = dto.date?.trim() || toJalaliDate(new Date());
      const orderNumber = await this.generateOrderNumber(manager, orgId);

      const order = manager.create(Order, {
        orgId,
        orderNumber,
        customerId: customer.id,
        customerName: customer.name,
        date: orderDate,
        channel: dto.channel ?? 'website',
        orderStatus: 'pending_confirmation',
        paymentStatus: 'unpaid',
        discount,
        tax: totals.tax,
        shipping,
        totalAmount: totals.totalAmount,
        notes: dto.notes,
        items,
        timeline: [{ status: 'pending_confirmation', note: 'سفارش ثبت شد' }],
      });

      const saved = await manager.save(Order, order);

      customer.ordersCount += 1;
      customer.totalPurchases += totals.totalAmount;
      customer.lastPurchaseDate = orderDate;
      await manager.save(Customer, customer);

      return saved;
    });
  }

  async update(id: string, dto: UpdateOrderDto, orgId: string): Promise<Order> {
    return this.dataSource.transaction(async (manager) => {
      const order = await manager.findOne(Order, { where: { id, orgId } });
      if (!order) throw new NotFoundException('سفارش یافت نشد.');
      if (order.orderStatus === 'cancelled') {
        throw new BadRequestException('سفارش لغوشده قابل ویرایش نیست.');
      }

      const settings = await manager.findOne(BusinessSetting, { where: { orgId } });
      const allowNegative = settings?.allowNegativeStock ?? false;

      const oldTotal = order.totalAmount;
      const oldCustomerId = order.customerId;

      if (dto.customerId && dto.customerId !== order.customerId) {
        const newCustomer = await manager.findOne(Customer, { where: { id: dto.customerId, orgId } });
        if (!newCustomer) throw new NotFoundException('مشتری جدید یافت نشد.');
        order.customerId = newCustomer.id;
        order.customerName = newCustomer.name;
      }

      let currentItems = order.items;
      if (dto.items) {
        await this.restoreItemsStock(manager, order.items, orgId);
        await manager.delete(OrderItem, { order: { id: order.id } });
        const newItems = await this.resolveAndReserveItems(manager, dto.items, orgId, allowNegative);
        order.items = newItems.map((i) => manager.create(OrderItem, { ...i, order }));
        currentItems = order.items;
      }

      const discount = dto.discount ?? order.discount;
      const shipping = dto.shipping ?? order.shipping;
      const taxPercent = dto.taxPercent ?? settings?.defaultTaxPercent ?? 10;
      const totals = calcOrderTotals(currentItems, discount, taxPercent, shipping);

      order.discount = discount;
      order.tax = totals.tax;
      order.shipping = shipping;
      order.totalAmount = totals.totalAmount;
      if (dto.channel !== undefined) order.channel = dto.channel;
      if (dto.paymentStatus !== undefined) order.paymentStatus = dto.paymentStatus;
      if (dto.notes !== undefined) order.notes = dto.notes;

      const saved = await manager.save(Order, order);

      if (oldCustomerId === order.customerId) {
        const customer = await manager.findOne(Customer, { where: { id: order.customerId, orgId } });
        if (customer) {
          customer.totalPurchases = Math.max(0, customer.totalPurchases - oldTotal + saved.totalAmount);
          await manager.save(Customer, customer);
        }
      } else {
        const oldCust = await manager.findOne(Customer, { where: { id: oldCustomerId, orgId } });
        if (oldCust) {
          oldCust.ordersCount = Math.max(0, oldCust.ordersCount - 1);
          oldCust.totalPurchases = Math.max(0, oldCust.totalPurchases - oldTotal);
          await manager.save(Customer, oldCust);
        }
        const newCust = await manager.findOne(Customer, { where: { id: order.customerId, orgId } });
        if (newCust) {
          newCust.ordersCount += 1;
          newCust.totalPurchases += saved.totalAmount;
          await manager.save(Customer, newCust);
        }
      }

      return saved;
    });
  }

  async updateStatus(id: string, dto: UpdateOrderStatusDto, orgId: string): Promise<Order> {
    const order = await this.findOne(id, orgId);
    const allowed = ALLOWED_TRANSITIONS[order.orderStatus] ?? [];
    if (!allowed.includes(dto.status)) {
      throw new BadRequestException(`تغییر وضعیت از ${order.orderStatus} به ${dto.status} مجاز نیست.`);
    }

    return this.dataSource.transaction(async (manager) => {
      if (dto.status === 'cancelled' && order.orderStatus !== 'cancelled') {
        await this.restoreItemsStock(manager, order.items, orgId);
        const customer = await manager.findOne(Customer, { where: { id: order.customerId, orgId } });
        if (customer) {
          customer.ordersCount = Math.max(0, customer.ordersCount - 1);
          customer.totalPurchases = Math.max(0, customer.totalPurchases - order.totalAmount);
          await manager.save(Customer, customer);
        }
      }

      order.orderStatus = dto.status;
      await manager.save(Order, order);
      await manager.save(
        OrderTimeline,
        manager.create(OrderTimeline, {
          order,
          status: dto.status,
          timestamp: toJalaliDate(new Date()),
          note: dto.note ?? `تغییر وضعیت به ${dto.status}`,
        }),
      );
      return this.findOne(id, orgId);
    });
  }

  async remove(id: string, orgId: string): Promise<{ deleted: boolean }> {
    const order = await this.findOne(id, orgId);
    return this.dataSource.transaction(async (manager) => {
      if (order.orderStatus !== 'cancelled') {
        await this.restoreItemsStock(manager, order.items, orgId);
        const customer = await manager.findOne(Customer, { where: { id: order.customerId, orgId } });
        if (customer) {
          customer.ordersCount = Math.max(0, customer.ordersCount - 1);
          customer.totalPurchases = Math.max(0, customer.totalPurchases - order.totalAmount);
          await manager.save(Customer, customer);
        }
      }
      await manager.remove(Order, order);
      return { deleted: true };
    });
  }
}
