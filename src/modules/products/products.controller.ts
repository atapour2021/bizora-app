import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser, type CurrentUserData } from '../../common/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { SubscriptionsService } from '../subscriptions/subscriptions.module';
import { CreateProductDto, UpdateProductDto } from './dto/products.dto';
import { Product } from './entities/product.entity';
import { ProductsService } from './products.service';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(
    private readonly service: ProductsService,
    private readonly subscriptions: SubscriptionsService,
  ) {}

  @Get()
  findAll(@CurrentUser() user: CurrentUserData, @Query('search') search?: string): Promise<Product[]> {
    return this.service.findAll(user.orgId, search);
  }

  @Get(':id')
  findOne(@CurrentUser() user: CurrentUserData, @Param('id') id: string): Promise<Product> {
    return this.service.findOne(id, user.orgId);
  }

  @Post()
  async create(@CurrentUser() user: CurrentUserData, @Body() dto: CreateProductDto): Promise<Product> {
    const existing = await this.service.findAll(user.orgId);
    await this.subscriptions.assertCanCreateProduct(user.userId, user.role, existing.length);
    return this.service.create(dto, user.orgId);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: CurrentUserData,
    @Param('id') id: string,
    @Body() dto: UpdateProductDto,
  ): Promise<Product> {
    return this.service.update(id, dto, user.orgId);
  }

  @Roles('admin', 'manager')
  @Delete(':id')
  remove(@CurrentUser() user: CurrentUserData, @Param('id') id: string): Promise<{ deleted: boolean }> {
    return this.service.remove(id, user.orgId);
  }
}
