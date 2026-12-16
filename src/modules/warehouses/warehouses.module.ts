import { Body, Controller, Get, Injectable, Module, Post } from '@nestjs/common';
import { ApiProperty, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { IsInt, IsString, Max, Min } from 'class-validator';
import { Repository } from 'typeorm';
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

  findAll(): Promise<Warehouse[]> {
    return this.repo.find({ order: { createdAt: 'ASC' } });
  }

  create(dto: CreateWarehouseDto): Promise<Warehouse> {
    return this.repo.save(this.repo.create(dto));
  }
}

@ApiTags('Warehouses')
@Controller('warehouses')
export class WarehousesController {
  constructor(private readonly service: WarehousesService) {}

  @Get()
  findAll(): Promise<Warehouse[]> {
    return this.service.findAll();
  }

  @Post()
  create(@Body() dto: CreateWarehouseDto): Promise<Warehouse> {
    return this.service.create(dto);
  }
}

@Module({
  controllers: [WarehousesController],
  providers: [WarehousesService],
  exports: [WarehousesService],
})
export class WarehousesModule {}
