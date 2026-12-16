import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Product } from '../products/entities/product.entity';
import { BusinessSetting } from '../settings/entities/business-setting.entity';
import { AdjustStockDto } from './dto/inventory.dto';
import { StockMovement } from './entities/stock-movement.entity';

@Injectable()
export class InventoryService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Product) private readonly productsRepo: Repository<Product>,
    @InjectRepository(StockMovement) private readonly movementsRepo: Repository<StockMovement>,
    @InjectRepository(BusinessSetting) private readonly settingsRepo: Repository<BusinessSetting>,
  ) {}

  findMovements(): Promise<StockMovement[]> {
    return this.movementsRepo.find({ order: { createdAt: 'DESC' } });
  }

  async adjustStock(dto: AdjustStockDto): Promise<Product> {
    const settings = await this.settingsRepo.findOne({ where: {} });
    const allowNegative = settings?.allowNegativeStock ?? false;

    return this.dataSource.transaction(async (manager) => {
      const product = await manager.findOne(Product, { where: { id: dto.productId } });
      if (!product) throw new NotFoundException('محصول یافت نشد.');

      const current =
        dto.warehouse === 'central'
          ? product.stockCentral
          : dto.warehouse === 'store'
            ? product.stockStore
            : product.stockOther;

      const next = current + dto.delta;
      if (!allowNegative && next < 0) {
        throw new BadRequestException('موجودی انبار نمی‌تواند منفی شود.');
      }

      if (dto.warehouse === 'central') product.stockCentral = next;
      else if (dto.warehouse === 'store') product.stockStore = next;
      else product.stockOther = next;

      const saved = await manager.save(Product, product);
      const whLabel =
        dto.warehouse === 'central' ? 'انبار مرکزی' : dto.warehouse === 'store' ? 'انبار فروشگاه' : 'انبار غرب';

      await manager.save(
        StockMovement,
        manager.create(StockMovement, {
          productId: product.id,
          productName: product.name,
          type: dto.delta >= 0 ? 'in' : 'out',
          quantity: Math.abs(dto.delta),
          sourceWarehouse: whLabel,
          destinationWarehouse: '-',
          date: '۱۴۰۵/۰۹/۲۵',
          user: 'سارا محمدی',
          description: dto.description ?? (dto.delta >= 0 ? 'افزایش موجودی' : 'کاهش موجودی'),
        }),
      );
      return saved;
    });
  }
}
