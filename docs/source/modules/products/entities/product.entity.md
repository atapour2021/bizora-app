# Product entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/products/entities/product.entity.ts`](../../../../../src/modules/products/entities/product.entity.ts) (74 lines)

## Purpose

TypeORM entity for `products`: org-scoped product data, purchase/selling prices, min stock, stock counters (`stockCentral`, `stockStore`, `stockOther`), active flag, image URL, sales count, and optional category entity relation.

## Structure

## Class `Product`

Source line 14 in `src/modules/products/entities/product.entity.ts` (74 lines in file).

**Decorators**: `@Entity('products')`

**Table**: `products`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `orgId` | `string` | `@Index()` `@Column({ nullable: true })` | `` |
| `name` | `string` | `@Column()` | `` |
| `sku` | `string` | `@Column()` | `` |
| `category` | `string` | `@Column({ default: 'عمومی' })` | `` |
| `categoryEntity` | `ProductCategory` | `@ManyToOne(() => ProductCategory, (c) => c.products, { nullable: true, onDelete: 'SET NULL' })` | `` |
| `description` | `string` | `@Column({ default: '' })` | `` |
| `purchasePrice` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `sellingPrice` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `minStock` | `number` | `@Column({ type: 'integer', default: 5 })` | `` |
| `stockCentral` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `stockStore` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `stockOther` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `active` | `boolean` | `@Column({ default: true })` | `` |
| `imageUrl` | `string` | `@Column({ default: 'assets/icon/favicon.png' })` | `` |
| `salesCount` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `variants` | `ProductVariant[]` | `@OneToMany(() => ProductVariant, (v) => v.product, { cascade: true })` | `` |
| `createdAt` | `Date` | `@CreateDateColumn()` | `` |
| `updatedAt` | `Date` | `@UpdateDateColumn()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
