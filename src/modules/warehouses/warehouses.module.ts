import { Body, ConflictException, Controller, Get, Injectable, Module, Post } from '@nestjs/common';
import { ApiProperty, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { IsInt, IsString, Max, Min } from 'class-validator';
import { Repository } from 'typeorm';
import { CurrentUser, type CurrentUserData } from '../../common/decorators/current-user.decorator';
import { SubscriptionsService } from '../subscriptions/subscriptions.module';
import { Warehouse } from './entities/warehouse.entity';

export class CreateWarehouseDto {
  @ApiProperty() @IsString() name!: string;
  @ApiProperty() @IsString() location!: string;
  @ApiProperty() @IsString() manager!: string;
  @ApiProperty() @IsInt() @Min(0) @Max(100) capacityPercent!: number;
}

@Injectable()
export class WarehousesService {
  constructor(
    @InjectRepository(Warehouse) private readonly repo: Repository<Warehouse>,
  ) {}

  findAll(orgId: string): Promise<Warehouse[]> {
    return this.repo.find({ where: { orgId }, order: { createdAt: 'ASC' } });
  }

  async create(dto: CreateWarehouseDto, orgId: string): Promise<Warehouse> {
    const existing = await this.repo.findOne({ where: { name: dto.name, orgId } });
    if (existing) throw new ConflictException('انباری با این نام قبلاً ثبت شده است.');
    return this.repo.save(this.repo.create({ ...dto, orgId }));
  }
}

@ApiTags('Warehouses')
@Controller('warehouses')
export class WarehousesController {
  constructor(
    private readonly service: WarehousesService,
    private readonly subscriptions: SubscriptionsService,
  ) {}

  @Get()
  findAll(@CurrentUser() user: CurrentUserData): Promise<Warehouse[]> {
    return this.service.findAll(user.orgId);
  }

  @Post()
  async create(@CurrentUser() user: CurrentUserData, @Body() dto: CreateWarehouseDto): Promise<Warehouse> {
    const existing = await this.service.findAll(user.orgId);
    await this.subscriptions.assertCanCreateWarehouse(user.userId, user.role, existing.length);
    return this.service.create(dto, user.orgId);
  }
}

@Module({
  controllers: [WarehousesController],
  providers: [WarehousesService],
  exports: [WarehousesService],
})
export class WarehousesModule {}
