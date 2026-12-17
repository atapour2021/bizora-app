import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/role.entity';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly usersRepo: Repository<User>,
    @InjectRepository(Role) private readonly rolesRepo: Repository<Role>,
  ) {}

  async findByEmailWithPassword(email: string): Promise<User | null> {
    return this.usersRepo
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .addSelect('user.passwordHash')
      .where('LOWER(user.email) = LOWER(:email)', { email })
      .getOne();
  }

  async findById(id: string): Promise<User | null> {
    return this.usersRepo.findOne({ where: { id } });
  }

  async findAll(): Promise<User[]> {
    return this.usersRepo.find({ order: { createdAt: 'DESC' } });
  }

  async ensureRole(name: string, displayName: string): Promise<Role> {
    const existing = await this.rolesRepo.findOne({ where: { name } });
    if (existing) return existing;
    return this.rolesRepo.save(this.rolesRepo.create({ name, displayName }));
  }

  async createUser(params: {
    fullName: string;
    email: string;
    passwordHash: string;
    businessName?: string;
    roleName?: string;
  }): Promise<User> {
    const role = await this.ensureRole(
      params.roleName ?? 'manager',
      params.roleName === 'admin' ? 'مدیر کل' : 'مدیر فروشگاه',
    );
    const user = this.usersRepo.create({
      fullName: params.fullName,
      email: params.email.toLowerCase(),
      passwordHash: params.passwordHash,
      businessName: params.businessName,
      role,
    });
    const saved = await this.usersRepo.save(user);
    if (!saved.organizationId) {
      await this.usersRepo.update(saved.id, { organizationId: saved.id });
    }
    return (await this.findById(saved.id))!;
  }
}
