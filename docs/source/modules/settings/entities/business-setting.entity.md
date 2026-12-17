# BusinessSetting entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/settings/entities/business-setting.entity.ts`](../../../../../src/modules/settings/entities/business-setting.entity.ts) (39 lines)

## Purpose

TypeORM entity for `business_settings`: org-scoped defaults for currency, calendar, tax percent, discount percent, negative stock, invoice prefix, AI tone, VIP threshold, and inactive customer days.

## Structure

## Class `BusinessSetting`

Source line 3 in `src/modules/settings/entities/business-setting.entity.ts` (39 lines in file).

**Decorators**: `@Entity('business_settings')`

**Table**: `business_settings`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `orgId` | `string` | `@Index()` `@Column({ nullable: true })` | `` |
| `currency` | `string` | `@Column({ default: 'toman' })` | `` |
| `calendar` | `string` | `@Column({ default: 'jalali' })` | `` |
| `defaultTaxPercent` | `number` | `@Column({ type: 'integer', default: 10 })` | `` |
| `defaultDiscountPercent` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `allowNegativeStock` | `boolean` | `@Column({ default: false })` | `` |
| `invoicePrefix` | `string` | `@Column({ default: 'INV' })` | `` |
| `aiTone` | `string` | `@Column({ default: 'pro' })` | `` |
| `vipThresholdToman` | `number` | `@Column({ type: 'integer', default: 50000000 })` | `` |
| `inactiveCustomerDays` | `number` | `@Column({ type: 'integer', default: 45 })` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
