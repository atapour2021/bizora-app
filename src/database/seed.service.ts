import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { Customer } from '../modules/customers/entities/customer.entity';
import { Invoice } from '../modules/invoices/entities/invoice.entity';
import { StockMovement } from '../modules/inventory/entities/stock-movement.entity';
import { NotificationPreference } from '../modules/notifications/entities/notification-preference.entity';
import { Notification } from '../modules/notifications/entities/notification.entity';
import { Order } from '../modules/orders/entities/order.entity';
import { ProductCategory } from '../modules/products/entities/product-category.entity';
import { Product } from '../modules/products/entities/product.entity';
import { Quotation } from '../modules/quotations/entities/quotation.entity';
import { BusinessProfile } from '../modules/settings/entities/business-profile.entity';
import { BusinessSetting } from '../modules/settings/entities/business-setting.entity';
import { UsersService } from '../modules/users/users.service';
import { Warehouse } from '../modules/warehouses/entities/warehouse.entity';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
    @InjectRepository(Customer) private readonly customersRepo: Repository<Customer>,
    @InjectRepository(ProductCategory) private readonly categoriesRepo: Repository<ProductCategory>,
    @InjectRepository(Product) private readonly productsRepo: Repository<Product>,
    @InjectRepository(Warehouse) private readonly warehousesRepo: Repository<Warehouse>,
    @InjectRepository(StockMovement) private readonly movementsRepo: Repository<StockMovement>,
    @InjectRepository(Order) private readonly ordersRepo: Repository<Order>,
    @InjectRepository(Quotation) private readonly quotationsRepo: Repository<Quotation>,
    @InjectRepository(Invoice) private readonly invoicesRepo: Repository<Invoice>,
    @InjectRepository(Notification) private readonly notificationsRepo: Repository<Notification>,
    @InjectRepository(NotificationPreference) private readonly notifPrefRepo: Repository<NotificationPreference>,
    @InjectRepository(BusinessProfile) private readonly profileRepo: Repository<BusinessProfile>,
    @InjectRepository(BusinessSetting) private readonly settingsRepo: Repository<BusinessSetting>,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.seedBootstrapAdmin();

    const isProd = this.configService.get<string>('NODE_ENV') === 'production';
    const seedDemo = this.configService.get<string>('SEED_DEMO') === 'true';
    if (isProd && !seedDemo) {
      return;
    }

    await this.seedUsers();
    await this.backfillOrgIds();
    await this.seedSettings();
    await this.seedCustomers();
    await this.seedProductsAndWarehouses();
    await this.seedOrdersQuotationsInvoices();
    await this.seedNotifications();
  }

  private async seedBootstrapAdmin(): Promise<void> {
    const email = this.configService.get<string>('ADMIN_EMAIL')?.trim();
    const password = this.configService.get<string>('ADMIN_PASSWORD');
    if (!email || !password) return;

    const existing = await this.usersService.findByEmailWithPassword(email);
    if (!existing) {
      const hash = await bcrypt.hash(password, 10);
      await this.usersService.createUser({
        fullName: 'مدیر سیستم',
        email,
        passwordHash: hash,
        businessName: 'Bizora',
        roleName: 'admin',
      });
      this.logger.log(`Seeded bootstrap admin user: ${email}`);
    }
  }

  private async backfillOrgIds(): Promise<void> {
    const admin = await this.usersService.findByEmailWithPassword('sara@bizora.ai');
    if (!admin) return;
    const orgId = admin.organizationId || admin.id;
    const repos = [
      this.customersRepo,
      this.productsRepo,
      this.warehousesRepo,
      this.movementsRepo,
      this.ordersRepo,
      this.quotationsRepo,
      this.invoicesRepo,
      this.notificationsRepo,
      this.notifPrefRepo,
      this.profileRepo,
      this.settingsRepo,
    ];
    for (const repo of repos) {
      await repo
        .createQueryBuilder()
        .update()
        .set({ orgId } as never)
        .where('orgId IS NULL')
        .execute();
    }
  }

  private async seedUsers(): Promise<void> {
    const adminEmail = 'sara@bizora.ai';
    const existing = await this.usersService.findByEmailWithPassword(adminEmail);
    if (!existing) {
      const hash = await bcrypt.hash('123456', 10);
      await this.usersService.createUser({
        fullName: 'سارا محمدی',
        email: adminEmail,
        passwordHash: hash,
        businessName: 'فروشگاه دیجی‌آرتا',
        roleName: 'admin',
      });
      this.logger.log('Seeded default admin user: sara@bizora.ai');
    }
  }

  private async seedSettings(): Promise<void> {
    if ((await this.profileRepo.count()) === 0) {
      await this.profileRepo.save(this.profileRepo.create({}));
    }
    if ((await this.settingsRepo.count()) === 0) {
      await this.settingsRepo.save(this.settingsRepo.create({}));
    }
    if ((await this.notifPrefRepo.count()) === 0) {
      await this.notifPrefRepo.save(this.notifPrefRepo.create({}));
    }
  }

  private async seedCustomers(): Promise<void> {
    if ((await this.customersRepo.count()) > 0) return;
    await this.customersRepo.save([
      this.customersRepo.create({
        name: 'شرکت فناوری آرتا',
        phone: '09123456789',
        email: 'info@artatech.ir',
        company: 'فناوری آرتا',
        address: 'تهران، خیابان ولیعصر، پلاک ۱۲۴',
        type: 'vip',
        status: 'active',
        totalPurchases: 185000000,
        ordersCount: 14,
        lastPurchaseDate: '۱۴۰۵/۰۹/۲۳',
        registrationDate: '۱۴۰۴/۰۲/۱۰',
        notes: ['مشتری وفادار با خرید ماهانه منظم'],
      }),
      this.customersRepo.create({
        name: 'مهرداد کریمی',
        phone: '09127654321',
        email: 'm.karimi@gmail.com',
        type: 'regular',
        status: 'active',
        totalPurchases: 42500000,
        ordersCount: 5,
        lastPurchaseDate: '۱۴۰۵/۰۹/۲۰',
        registrationDate: '۱۴۰۴/۰۶/۱۵',
        notes: [],
      }),
      this.customersRepo.create({
        name: 'فروشگاه آنلاین نوین',
        phone: '09351112233',
        email: 'sales@novinstore.ir',
        company: 'نوین تجارت',
        type: 'wholesale',
        status: 'active',
        totalPurchases: 312000000,
        ordersCount: 22,
        lastPurchaseDate: '۱۴۰۵/۰۹/۲۴',
        registrationDate: '۱۴۰۳/۱۱/۰۱',
        notes: ['تخفیف ۵٪ همکاری عمده'],
      }),
      this.customersRepo.create({
        name: 'نگار حسینی',
        phone: '09198887766',
        email: 'negar.h@yahoo.com',
        type: 'new',
        status: 'active',
        totalPurchases: 12800000,
        ordersCount: 1,
        lastPurchaseDate: '۱۴۰۵/۰۹/۲۵',
        registrationDate: '۱۴۰۵/۰۹/۲۵',
        notes: [],
      }),
    ]);
  }

  private async seedProductsAndWarehouses(): Promise<void> {
    if ((await this.warehousesRepo.count()) === 0) {
      await this.warehousesRepo.save([
        this.warehousesRepo.create({ name: 'انبار مرکزی', location: 'تهران، جاده مخصوص', manager: 'رضا احمدی', capacityPercent: 72 }),
        this.warehousesRepo.create({ name: 'انبار فروشگاه', location: 'تهران، خیابان ولیعصر', manager: 'سارا محمدی', capacityPercent: 54 }),
        this.warehousesRepo.create({ name: 'انبار غرب', location: 'کرج، منطقه ویژه', manager: 'امیرحسین نادری', capacityPercent: 35 }),
      ]);
    }
    if ((await this.productsRepo.count()) > 0) return;

    const catLaptop = await this.categoriesRepo.save(this.categoriesRepo.create({ name: 'لپ‌تاپ و کامپیوتر' }));
    const catAcc = await this.categoriesRepo.save(this.categoriesRepo.create({ name: 'لوازم جانبی' }));
    const catWear = await this.categoriesRepo.save(this.categoriesRepo.create({ name: 'گجت پوشیدنی' }));

    const savedProducts = await this.productsRepo.save([
      this.productsRepo.create({
        name: 'لپ‌تاپ مهندسی Pro 15',
        sku: 'LP-1501',
        category: catLaptop.name,
        categoryEntity: catLaptop,
        description: 'لپ‌تاپ حرفه‌ای با پردازنده نسل جدید و ۱۶ گیگابایت رم',
        purchasePrice: 48000000,
        sellingPrice: 56500000,
        minStock: 5,
        stockCentral: 12,
        stockStore: 4,
        stockOther: 2,
        salesCount: 48,
      }),
      this.productsRepo.create({
        name: 'هدفون بی‌سیم نویزکنسلینگ',
        sku: 'HD-204',
        category: catAcc.name,
        categoryEntity: catAcc,
        description: 'هدفون با حذف نویز فعال و باتری ۳۰ ساعته',
        purchasePrice: 4200000,
        sellingPrice: 5900000,
        minStock: 10,
        stockCentral: 3,
        stockStore: 2,
        stockOther: 0,
        salesCount: 134,
      }),
      this.productsRepo.create({
        name: 'ساعت هوشمند سری ۹',
        sku: 'SW-900',
        category: catWear.name,
        categoryEntity: catWear,
        description: 'ساعت هوشمند ضدآب با سنسور سلامت',
        purchasePrice: 9500000,
        sellingPrice: 12800000,
        minStock: 8,
        stockCentral: 4,
        stockStore: 1,
        stockOther: 0,
        salesCount: 89,
      }),
      this.productsRepo.create({
        name: 'کیبورد مکانیکال بی‌سیم',
        sku: 'KB-310',
        category: catAcc.name,
        categoryEntity: catAcc,
        description: 'کیبورد مکانیکال با نورپردازی RGB و اتصال بلوتوث',
        purchasePrice: 2800000,
        sellingPrice: 3950000,
        minStock: 6,
        stockCentral: 0,
        stockStore: 0,
        stockOther: 0,
        salesCount: 64,
      }),
    ]);

    await this.movementsRepo.save([
      this.movementsRepo.create({
        productId: savedProducts[0].id,
        productName: savedProducts[0].name,
        type: 'in',
        quantity: 10,
        sourceWarehouse: 'تأمین‌کننده',
        destinationWarehouse: 'انبار مرکزی',
        date: '۱۴۰۵/۰۹/۲۰',
        user: 'رضا احمدی',
        description: 'ورود محموله جدید',
      }),
      this.movementsRepo.create({
        productId: savedProducts[1].id,
        productName: savedProducts[1].name,
        type: 'transfer',
        quantity: 5,
        sourceWarehouse: 'انبار مرکزی',
        destinationWarehouse: 'انبار فروشگاه',
        date: '۱۴۰۵/۰۹/۲۲',
        user: 'سارا محمدی',
        description: 'تأمین موجودی ویترین فروشگاه',
      }),
    ]);
  }

  private async seedOrdersQuotationsInvoices(): Promise<void> {
    if ((await this.ordersRepo.count()) > 0) return;
    const customers = await this.customersRepo.find();
    const products = await this.productsRepo.find();
    if (customers.length === 0 || products.length === 0) return;

    const o1 = await this.ordersRepo.save(
      this.ordersRepo.create({
        orderNumber: 'ORD-4821',
        customerId: customers[0].id,
        customerName: customers[0].name,
        date: '۱۴۰۵/۰۹/۲۵',
        channel: 'website',
        orderStatus: 'delivered',
        paymentStatus: 'paid',
        discount: 3000000,
        tax: 0,
        shipping: 0,
        totalAmount: 110000000,
        items: [
          {
            productId: products[0].id,
            productName: products[0].name,
            quantity: 2,
            unitPrice: products[0].sellingPrice,
            discount: 3000000,
          },
        ],
        timeline: [{ status: 'تحویل شده', date: '۱۴۰۵/۰۹/۲۵', note: 'تحویل به مشتری' }],
      }),
    );

    await this.ordersRepo.save(
      this.ordersRepo.create({
        orderNumber: 'ORD-4820',
        customerId: customers[1].id,
        customerName: customers[1].name,
        date: '۱۴۰۵/۰۹/۲۴',
        channel: 'instagram',
        orderStatus: 'processing',
        paymentStatus: 'paid',
        discount: 0,
        tax: 0,
        shipping: 150000,
        totalAmount: 11950000,
        items: [
          {
            productId: products[1].id,
            productName: products[1].name,
            quantity: 2,
            unitPrice: products[1].sellingPrice,
            discount: 0,
          },
        ],
        timeline: [{ status: 'در حال پردازش', date: '۱۴۰۵/۰۹/۲۴', note: 'در حال بسته‌بندی' }],
      }),
    );

    await this.ordersRepo.save(
      this.ordersRepo.create({
        orderNumber: 'ORD-4819',
        customerId: customers[3].id,
        customerName: customers[3].name,
        date: '۱۴۰۵/۰۹/۲۳',
        channel: 'ai_assistant',
        orderStatus: 'pending_confirmation',
        paymentStatus: 'unpaid',
        discount: 0,
        tax: 0,
        shipping: 0,
        totalAmount: 12800000,
        items: [
          {
            productId: products[2].id,
            productName: products[2].name,
            quantity: 1,
            unitPrice: products[2].sellingPrice,
            discount: 0,
          },
        ],
        timeline: [{ status: 'در انتظار تایید', date: '۱۴۰۵/۰۹/۲۳', note: 'ثبت توسط دستیار هوشمند' }],
      }),
    );

    await this.quotationsRepo.save(
      this.quotationsRepo.create({
        quotationNumber: 'QT-1240',
        customerId: customers[2].id,
        customerName: customers[2].name,
        issueDate: '۱۴۰۵/۰۹/۲۲',
        expiryDate: '۱۴۰۵/۱۰/۰۲',
        status: 'pending',
        taxPercent: 10,
        shippingCost: 0,
        totalAmount: 295212500,
        description: 'پیشنهاد فروش ویژه همکاری',
        terms: 'اعتبار پیش‌فاکتور ۱۰ روز کاری است.',
        items: [
          {
            productId: products[0].id,
            productName: products[0].name,
            quantity: 5,
            unitPrice: products[0].sellingPrice,
            discountPercent: 5,
          },
        ],
      }),
    );

    await this.invoicesRepo.save(
      this.invoicesRepo.create({
        invoiceNumber: 'INV-9041',
        orderId: o1.id,
        customerName: o1.customerName,
        issueDate: '۱۴۰۵/۰۹/۲۵',
        dueDate: '۱۴۰۵/۱۰/۰۵',
        amount: o1.totalAmount,
        paidAmount: o1.totalAmount,
        status: 'paid',
        paymentStatus: 'paid',
        items: [{ description: products[0].name, quantity: 2, unitPrice: products[0].sellingPrice }],
        payments: [{ amount: o1.totalAmount, method: 'transfer', date: '۱۴۰۵/۰۹/۲۵' }],
      }),
    );
  }

  private async seedNotifications(): Promise<void> {
    if ((await this.notificationsRepo.count()) > 0) return;
    await this.notificationsRepo.save([
      this.notificationsRepo.create({
        title: 'سفارش جدید ثبت شد',
        description: 'سفارش ORD-4821 به مبلغ ۱۱۰,۰۰۰,۰۰۰ تومان ثبت گردید.',
        time: '۵ دقیقه پیش',
        read: false,
        icon: 'shopping_bag',
      }),
      this.notificationsRepo.create({
        title: 'هشدار موجودی انبار',
        description: 'موجودی ۳ محصول در آستانه اتمام است.',
        time: '۲۵ دقیقه پیش',
        read: false,
        icon: 'inventory_2',
      }),
    ]);
  }
}
