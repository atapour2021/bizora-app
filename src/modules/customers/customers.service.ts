import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCustomerDto, UpdateCustomerDto } from './dto/customers.dto';
import { Customer } from './entities/customer.entity';

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customer) private readonly repo: Repository<Customer>,
  ) {}

  findAll(orgId: string, search?: string, type?: string): Promise<Customer[]> {
    const qb = this.repo
      .createQueryBuilder('c')
      .where('c.orgId = :orgId', { orgId })
      .orderBy('c.createdAt', 'DESC');
    if (search) {
      qb.andWhere('(LOWER(c.name) LIKE :q OR c.phone LIKE :q OR LOWER(c.email) LIKE :q)', {
        q: `%${search.toLowerCase()}%`,
      });
    }
    if (type && type !== 'all') {
      qb.andWhere('c.type = :type', { type });
    }
    return qb.getMany();
  }

  async findOne(id: string, orgId: string): Promise<Customer> {
    const customer = await this.repo.findOne({ where: { id, orgId } });
    if (!customer) throw new NotFoundException('مشتری یافت نشد.');
    return customer;
  }

  create(dto: CreateCustomerDto, orgId: string): Promise<Customer> {
    const customer = this.repo.create({
      ...dto,
      orgId,
      type: dto.type ?? 'new',
      status: 'active',
      notes: [],
    });
    return this.repo.save(customer);
  }

  async update(id: string, dto: UpdateCustomerDto, orgId: string): Promise<Customer> {
    const customer = await this.findOne(id, orgId);
    Object.assign(customer, dto);
    return this.repo.save(customer);
  }

  async addNote(id: string, note: string, orgId: string): Promise<Customer> {
    const customer = await this.findOne(id, orgId);
    customer.notes = [note, ...(customer.notes ?? [])];
    return this.repo.save(customer);
  }

  async remove(id: string, orgId: string): Promise<{ deleted: boolean }> {
    const customer = await this.findOne(id, orgId);
    await this.repo.remove(customer);
    return { deleted: true };
  }
}
