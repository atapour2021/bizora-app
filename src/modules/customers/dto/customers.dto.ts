import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsIn, IsOptional, IsString } from 'class-validator';

export class CreateCustomerDto {
  @ApiProperty() @IsString() name!: string;
  @ApiProperty() @IsString() phone!: string;
  @ApiProperty() @IsEmail() email!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() company?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() address?: string;
  @ApiPropertyOptional() @IsOptional() @IsIn(['vip', 'regular', 'new', 'wholesale', 'inactive']) type?: 'vip' | 'regular' | 'new' | 'wholesale' | 'inactive';
}

export class UpdateCustomerDto {
  @ApiPropertyOptional() @IsOptional() @IsString() name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() phone?: string;
  @ApiPropertyOptional() @IsOptional() @IsEmail() email?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() company?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() address?: string;
  @ApiPropertyOptional() @IsOptional() @IsIn(['vip', 'regular', 'new', 'wholesale', 'inactive']) type?: 'vip' | 'regular' | 'new' | 'wholesale' | 'inactive';
  @ApiPropertyOptional() @IsOptional() @IsIn(['active', 'inactive']) status?: 'active' | 'inactive';
}

export class AddCustomerNoteDto {
  @ApiProperty() @IsString() note!: string;
}
