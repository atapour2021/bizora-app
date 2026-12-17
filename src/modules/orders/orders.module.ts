import { Body, Controller, Delete, Get, Module, Param, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser, type CurrentUserData } from '../../common/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { CreateOrderDto, UpdateOrderDto, UpdateOrderStatusDto } from './dto/orders.dto';
import { Order } from './entities/order.entity';
import { OrdersService } from './orders.service';

@ApiTags('Orders')
@Controller('orders')
export class OrdersController {
  constructor(private readonly service: OrdersService) {}

  @Get()
  findAll(@CurrentUser() user: CurrentUserData): Promise<Order[]> {
    return this.service.findAll(user.orgId);
  }

  @Get(':id')
  findOne(@CurrentUser() user: CurrentUserData, @Param('id') id: string): Promise<Order> {
    return this.service.findOne(id, user.orgId);
  }

  @Post()
  create(@CurrentUser() user: CurrentUserData, @Body() dto: CreateOrderDto): Promise<Order> {
    return this.service.create(dto, user.orgId);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: CurrentUserData,
    @Param('id') id: string,
    @Body() dto: UpdateOrderDto,
  ): Promise<Order> {
    return this.service.update(id, dto, user.orgId);
  }

  @Patch(':id/status')
  updateStatus(
    @CurrentUser() user: CurrentUserData,
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
  ): Promise<Order> {
    return this.service.updateStatus(id, dto, user.orgId);
  }

  @Roles('admin', 'manager')
  @Delete(':id')
  remove(@CurrentUser() user: CurrentUserData, @Param('id') id: string): Promise<{ deleted: boolean }> {
    return this.service.remove(id, user.orgId);
  }
}

@Module({
  controllers: [OrdersController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}
