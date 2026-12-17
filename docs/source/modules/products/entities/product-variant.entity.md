# ProductVariant entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/products/entities/product-variant.entity.ts`](../../../../../src/modules/products/entities/product-variant.entity.ts) (21 lines)

## Purpose

TypeORM entity for `product_variants` linked to Product. Not used by any service or controller.

## Structure

## Class `ProductVariant`

Source line 4 in `src/modules/products/entities/product-variant.entity.ts` (21 lines in file).

**Decorators**: `@Entity('product_variants')`

**Table**: `product_variants`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `name` | `string` | `@Column()` | `` |
| `sku` | `string` | `@Column({ unique: true })` | `` |
| `priceDelta` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `product` | `Product` | `@ManyToOne(() => Product, (p) => p.variants, { onDelete: 'CASCADE' })` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
