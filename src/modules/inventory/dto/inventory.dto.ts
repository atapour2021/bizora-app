import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsInt, IsOptional, IsString } from 'class-validator';

export class AdjustStockDto {
  @ApiProperty() @IsString() productId!: string;
  @ApiProperty({ enum: ['central', 'store', 'other'] }) @IsIn(['central', 'store', 'other']) warehouse!: 'central' | 'store' | 'other';
  @ApiProperty() @IsInt() delta!: number;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
}
