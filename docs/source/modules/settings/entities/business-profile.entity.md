# BusinessProfile entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/settings/entities/business-profile.entity.ts`](../../../../../src/modules/settings/entities/business-profile.entity.ts) (24 lines)

## Purpose

TypeORM entity for `business_profiles`: org-scoped business name, phone, email, and address.

## Structure

## Class `BusinessProfile`

Source line 3 in `src/modules/settings/entities/business-profile.entity.ts` (24 lines in file).

**Decorators**: `@Entity('business_profiles')`

**Table**: `business_profiles`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `orgId` | `string` | `@Index()` `@Column({ nullable: true })` | `` |
| `businessName` | `string` | `@Column({ default: 'فروشگاه دیجی‌آرتا' })` | `` |
| `phone` | `string` | `@Column({ default: '021-88776655' })` | `` |
| `email` | `string` | `@Column({ default: 'info@digiarta.ir' })` | `` |
| `address` | `string` | `@Column({ default: 'تهران، خیابان ولیعصر' })` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
