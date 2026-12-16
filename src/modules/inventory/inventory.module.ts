import { Body, Controller, Get, Module, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { Product } from '../products/entities/product.entity';
import { AdjustStockDto } from './dto/inventory.dto';
import { StockMovement } from './entities/stock-movement.entity';
import { InventoryService } from './inventory.service';

@ApiTags('Inventory')
@Controller('inventory')
export class InventoryController {
  constructor(private readonly service: InventoryService) {}

  @Get('movements')
  findMovements(): Promise<StockMovement[]> {
    return this.service.findMovements();
  }

  @Roles('admin', 'manager')
  @Post('adjust')
  adjust(@Body() dto: AdjustStockDto): Promise<Product> {
    return this.service.adjustStock(dto);
  }
}

@Module({
  controllers: [InventoryController],
  providers: [InventoryService],
  exports: [InventoryService],
})
export class InventoryModule {}
