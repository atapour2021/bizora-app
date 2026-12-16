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

  findAll(search?: string, type?: string): Promise<Customer[]> {
    const qb = this.repo.createQueryBuilder('c').orderBy('c.createdAt', 'DESC');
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

  async findOne(id: string): Promise<Customer> {
    const customer = await this.repo.findOne({ where: { id } });
    if (!customer) throw new NotFoundException('مشتری یافت نشد.');
    return customer;
  }

  create(dto: CreateCustomerDto): Promise<Customer> {
    const customer = this.repo.create({
      ...dto,
      type: dto.type ?? 'new',
      status: 'active',
      notes: [],
    });
    return this.repo.save(customer);
  }

  async update(id: string, dto: UpdateCustomerDto): Promise<Customer> {
    const customer = await this.findOne(id);
    Object.assign(customer, dto);
    return this.repo.save(customer);
  }

  async addNote(id: string, note: string): Promise<Customer> {
    const customer = await this.findOne(id);
    customer.notes = [note, ...(customer.notes ?? [])];
    return this.repo.save(customer);
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const customer = await this.findOne(id);
    await this.repo.remove(customer);
    return { deleted: true };
  }
}
