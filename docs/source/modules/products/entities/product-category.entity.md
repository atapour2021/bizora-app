# ProductCategory entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/products/entities/product-category.entity.ts`](../../../../../src/modules/products/entities/product-category.entity.ts) (18 lines)

## Purpose

TypeORM entity for `product_categories`. Products store a string category and an optional relation; the API never writes categories (only seed may create them).

## Structure

## Class `ProductCategory`

Source line 4 in `src/modules/products/entities/product-category.entity.ts` (18 lines in file).

**Decorators**: `@Entity('product_categories')`

**Table**: `product_categories`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `name` | `string` | `@Column({ unique: true })` | `` |
| `description` | `string` | `@Column({ nullable: true })` | `` |
| `products` | `Product[]` | `@OneToMany(() => Product, (p) => p.categoryEntity)` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
