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

  findAll(search?: string): Promise<Product[]> {
    const qb = this.repo.createQueryBuilder('p').orderBy('p.createdAt', 'DESC');
    if (search) {
      qb.andWhere('(LOWER(p.name) LIKE :q OR LOWER(p.sku) LIKE :q)', {
        q: `%${search.toLowerCase()}%`,
      });
    }
    return qb.getMany();
  }

  async findOne(id: string): Promise<Product> {
    const p = await this.repo.findOne({ where: { id } });
    if (!p) throw new NotFoundException('محصول یافت نشد.');
    return p;
  }

  async create(dto: CreateProductDto): Promise<Product> {
    const existing = await this.repo.findOne({ where: { sku: dto.sku } });
    if (existing) throw new ConflictException('کد کالا (SKU) تکراری است.');
    return this.repo.save(this.repo.create(dto));
  }

  async update(id: string, dto: UpdateProductDto): Promise<Product> {
    const product = await this.findOne(id);
    if (dto.sku && dto.sku !== product.sku) {
      const dup = await this.repo.findOne({ where: { sku: dto.sku } });
      if (dup) throw new ConflictException('کد کالا (SKU) تکراری است.');
    }
    Object.assign(product, dto);
    return this.repo.save(product);
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const product = await this.findOne(id);
    await this.repo.remove(product);
    return { deleted: true };
  }
}
