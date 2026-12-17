import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser, type CurrentUserData } from '../../common/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { CustomersService } from './customers.service';
import { AddCustomerNoteDto, CreateCustomerDto, UpdateCustomerDto } from './dto/customers.dto';
import { Customer } from './entities/customer.entity';

@ApiTags('Customers')
@Controller('customers')
export class CustomersController {
  constructor(private readonly service: CustomersService) {}

  @Get()
  findAll(
    @CurrentUser() user: CurrentUserData,
    @Query('search') search?: string,
    @Query('type') type?: string,
  ): Promise<Customer[]> {
    return this.service.findAll(user.orgId, search, type);
  }

  @Get(':id')
  findOne(@CurrentUser() user: CurrentUserData, @Param('id') id: string): Promise<Customer> {
    return this.service.findOne(id, user.orgId);
  }

  @Post()
  create(@CurrentUser() user: CurrentUserData, @Body() dto: CreateCustomerDto): Promise<Customer> {
    return this.service.create(dto, user.orgId);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: CurrentUserData,
    @Param('id') id: string,
    @Body() dto: UpdateCustomerDto,
  ): Promise<Customer> {
    return this.service.update(id, dto, user.orgId);
  }

  @Post(':id/notes')
  addNote(
    @CurrentUser() user: CurrentUserData,
    @Param('id') id: string,
    @Body() dto: AddCustomerNoteDto,
  ): Promise<Customer> {
    return this.service.addNote(id, dto.note, user.orgId);
  }

  @Roles('admin', 'manager')
  @Delete(':id')
  remove(@CurrentUser() user: CurrentUserData, @Param('id') id: string): Promise<{ deleted: boolean }> {
    return this.service.remove(id, user.orgId);
  }
}
