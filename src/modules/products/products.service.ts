import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProductDto, UpdateProductDto } from './dto/products.dto';
import { Product } from './entities/product.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private readonly repo: Repository<Product>,
  ) {}

  findAll(orgId: string, search?: string): Promise<Product[]> {
    const qb = this.repo
      .createQueryBuilder('p')
      .where('p.orgId = :orgId', { orgId })
      .orderBy('p.createdAt', 'DESC');
    if (search) {
      qb.andWhere('(LOWER(p.name) LIKE :q OR LOWER(p.sku) LIKE :q)', {
        q: `%${search.toLowerCase()}%`,
      });
    }
    return qb.getMany();
  }

  async findOne(id: string, orgId: string): Promise<Product> {
    const p = await this.repo.findOne({ where: { id, orgId } });
    if (!p) throw new NotFoundException('محصول یافت نشد.');
    return p;
  }

  async create(dto: CreateProductDto, orgId: string): Promise<Product> {
    const existing = await this.repo.findOne({ where: { sku: dto.sku, orgId } });
    if (existing) throw new ConflictException('کد کالا (SKU) تکراری است.');
    return this.repo.save(this.repo.create({ ...dto, orgId }));
  }

  async update(id: string, dto: UpdateProductDto, orgId: string): Promise<Product> {
    const product = await this.findOne(id, orgId);
    if (dto.sku && dto.sku !== product.sku) {
      const dup = await this.repo.findOne({ where: { sku: dto.sku, orgId } });
      if (dup) throw new ConflictException('کد کالا (SKU) تکراری است.');
    }
    Object.assign(product, dto);
    return this.repo.save(product);
  }

  async remove(id: string, orgId: string): Promise<{ deleted: boolean }> {
    const product = await this.findOne(id, orgId);
    await this.repo.remove(product);
    return { deleted: true };
  }
}
