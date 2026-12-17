# Order DTOs

[Documentation index](../../../README.md)

- **Kind**: dto
- **Source**: [`src/modules/orders/dto/orders.dto.ts`](../../../../../src/modules/orders/dto/orders.dto.ts) (53 lines)

## Purpose

OrderItemDto, CreateOrderDto, UpdateOrderDto, and UpdateOrderStatusDto. Validators are listed in the generated fields table.

## Notes

- CreateOrderDto does not include `orderStatus`, `paymentStatus`, `tax`, or `totalAmount`; the frontend sends them and gets 400 (P1-1).
- CreateOrderDto requires `productName` and `unitPrice` per item even though the service overrides them from the product.

## Structure

## Class `OrderItemDto`

Source line 6 in `src/modules/orders/dto/orders.dto.ts` (53 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `productId` | `string` | `@ApiProperty()` `@IsString()` | `` |
| `productName` | `string` | `@ApiProperty()` `@IsString()` | `` |
| `quantity` | `number` | `@ApiProperty()` `@IsInt()` `@Min(1)` | `` |
| `unitPrice` | `number` | `@ApiProperty()` `@IsInt()` `@Min(0)` | `` |
| `discount` | `number` | `@ApiPropertyOptional()` `@IsOptional()` `@IsInt()` `@Min(0)` | `` |

## Class `CreateOrderDto`

Source line 14 in `src/modules/orders/dto/orders.dto.ts` (53 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `customerId` | `string` | `@ApiProperty()` `@IsString()` | `` |
| `customerName` | `string` | `@ApiProperty()` `@IsString()` | `` |
| `date` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `channel` | `SalesChannel` | `@ApiPropertyOptional()` `@IsOptional()` `@IsIn(['website', 'instagram', 'ai_assistant', 'in_person', 'phone'])` | `` |
| `items` | `OrderItemDto[]` | `@ApiProperty({ type: [OrderItemDto] })` `@IsArray()` `@ArrayMinSize(1)` `@ValidateNested({ each: true })` `@Type(() => OrderItemDto)` | `` |
| `discount` | `number` | `@ApiPropertyOptional()` `@IsOptional()` `@IsInt()` `@Min(0)` | `` |
| `taxPercent` | `number` | `@ApiPropertyOptional()` `@IsOptional()` `@IsInt()` `@Min(0)` | `` |
| `shipping` | `number` | `@ApiPropertyOptional()` `@IsOptional()` `@IsInt()` `@Min(0)` | `` |
| `notes` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |

## Class `UpdateOrderStatusDto`

Source line 31 in `src/modules/orders/dto/orders.dto.ts` (53 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `status` | `OrderStatus` | `@ApiProperty()` `@IsIn(['pending_confirmation', 'processing', 'shipped', 'delivered', 'cancelled'])` | `` |
| `note` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |

## Class `UpdateOrderDto`

Source line 36 in `src/modules/orders/dto/orders.dto.ts` (53 lines in file).

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `customerId` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `customerName` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |
| `channel` | `SalesChannel` | `@ApiPropertyOptional()` `@IsOptional()` `@IsIn(['website', 'instagram', 'ai_assistant', 'in_person', 'phone'])` | `` |
| `paymentStatus` | `PaymentStatus` | `@ApiPropertyOptional()` `@IsOptional()` `@IsIn(['paid', 'partially_paid', 'unpaid', 'refunded'])` | `` |
| `items` | `OrderItemDto[]` | `@ApiPropertyOptional({ type: [OrderItemDto] })` `@IsOptional()` `@IsArray()` `@ArrayMinSize(1)` `@ValidateNested({ each: true })` `@Type(() => OrderItemDto)` | `` |
| `discount` | `number` | `@ApiPropertyOptional()` `@IsOptional()` `@IsInt()` `@Min(0)` | `` |
| `taxPercent` | `number` | `@ApiPropertyOptional()` `@IsOptional()` `@IsInt()` `@Min(0)` | `` |
| `shipping` | `number` | `@ApiPropertyOptional()` `@IsOptional()` `@IsInt()` `@Min(0)` | `` |
| `notes` | `string` | `@ApiPropertyOptional()` `@IsOptional()` `@IsString()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
