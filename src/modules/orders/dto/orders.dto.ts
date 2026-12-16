import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsIn, IsInt, IsOptional, IsString, Min, ValidateNested } from 'class-validator';
import type { OrderStatus, PaymentStatus, SalesChannel } from '../entities/order.entity';

export class OrderItemDto {
  @ApiProperty() @IsString() productId!: string;
  @ApiProperty() @IsString() productName!: string;
  @ApiProperty() @IsInt() @Min(1) quantity!: number;
  @ApiProperty() @IsInt() @Min(0) unitPrice!: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) discount?: number;
}

export class CreateOrderDto {
  @ApiProperty() @IsString() customerId!: string;
  @ApiProperty() @IsString() customerName!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() date?: string;
  @ApiPropertyOptional() @IsOptional() @IsIn(['website', 'instagram', 'ai_assistant', 'in_person', 'phone']) channel?: SalesChannel;
  @ApiProperty({ type: [OrderItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items!: OrderItemDto[];
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) discount?: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) taxPercent?: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) shipping?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() notes?: string;
}

export class UpdateOrderStatusDto {
  @ApiProperty() @IsIn(['pending_confirmation', 'processing', 'shipped', 'delivered', 'cancelled']) status!: OrderStatus;
  @ApiPropertyOptional() @IsOptional() @IsString() note?: string;
}

export class UpdateOrderDto {
  @ApiPropertyOptional() @IsOptional() @IsString() customerId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() customerName?: string;
  @ApiPropertyOptional() @IsOptional() @IsIn(['website', 'instagram', 'ai_assistant', 'in_person', 'phone']) channel?: SalesChannel;
  @ApiPropertyOptional() @IsOptional() @IsIn(['paid', 'partially_paid', 'unpaid', 'refunded']) paymentStatus?: PaymentStatus;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) discount?: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) shipping?: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) totalAmount?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() notes?: string;
}
