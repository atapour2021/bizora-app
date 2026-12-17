import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { mkdirSync } from 'fs';
import { dirname } from 'path';
import { RefreshToken } from '../modules/auth/entities/refresh-token.entity';
import { ContentRecord } from '../modules/content-studio/entities/content-record.entity';
import { CustomerAddress } from '../modules/customers/entities/customer-address.entity';
import { CustomerContact } from '../modules/customers/entities/customer-contact.entity';
import { Customer } from '../modules/customers/entities/customer.entity';
import { StockMovement } from '../modules/inventory/entities/stock-movement.entity';
import { Stock } from '../modules/inventory/entities/stock.entity';
import { InvoiceItem } from '../modules/invoices/entities/invoice-item.entity';
import { Invoice } from '../modules/invoices/entities/invoice.entity';
import { Payment } from '../modules/invoices/entities/payment.entity';
import { NotificationPreference } from '../modules/notifications/entities/notification-preference.entity';
import { Notification } from '../modules/notifications/entities/notification.entity';
import { OrderItem } from '../modules/orders/entities/order-item.entity';
import { OrderTimeline } from '../modules/orders/entities/order-timeline.entity';
import { Order } from '../modules/orders/entities/order.entity';
import { ProductCategory } from '../modules/products/entities/product-category.entity';
import { ProductVariant } from '../modules/products/entities/product-variant.entity';
import { Product } from '../modules/products/entities/product.entity';
import { QuotationItem } from '../modules/quotations/entities/quotation-item.entity';
import { Quotation } from '../modules/quotations/entities/quotation.entity';
import { BusinessProfile } from '../modules/settings/entities/business-profile.entity';
import { BusinessSetting } from '../modules/settings/entities/business-setting.entity';
import { AiUsageLog } from '../modules/subscriptions/entities/ai-usage-log.entity';
import { Plan } from '../modules/subscriptions/entities/plan.entity';
import { UserSubscription } from '../modules/subscriptions/entities/user-subscription.entity';
import { WalletTransaction } from '../modules/subscriptions/entities/wallet-transaction.entity';
import { Wallet } from '../modules/subscriptions/entities/wallet.entity';
import { Role } from '../modules/users/entities/role.entity';
import { User } from '../modules/users/entities/user.entity';
import { UsersModule } from '../modules/users/users.module';
import { Warehouse } from '../modules/warehouses/entities/warehouse.entity';
import { SeedService } from './seed.service';

const ALL_ENTITIES = [
  Role,
  User,
  RefreshToken,
  Customer,
  CustomerAddress,
  CustomerContact,
  ProductCategory,
  Product,
  ProductVariant,
  Warehouse,
  Stock,
  StockMovement,
  Order,
  OrderItem,
  OrderTimeline,
  Quotation,
  QuotationItem,
  Invoice,
  InvoiceItem,
  Payment,
  Notification,
  NotificationPreference,
  BusinessProfile,
  BusinessSetting,
  ContentRecord,
  Plan,
  UserSubscription,
  AiUsageLog,
  Wallet,
  WalletTransaction,
];

@Global()
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService): TypeOrmModuleOptions => {
        const dbPath = config.get<string>('DATABASE_PATH', 'data/bizora.sqlite');
        mkdirSync(dirname(dbPath), { recursive: true });
        return {
          type: 'better-sqlite3',
          database: dbPath,
          entities: ALL_ENTITIES,
          synchronize: true,
        };
      },
    }),
    TypeOrmModule.forFeature(ALL_ENTITIES),
    UsersModule,
  ],
  providers: [SeedService],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
