# SettingsService

[Documentation index](../../README.md)

- **Kind**: service
- **Source**: [`src/modules/settings/settings.module.ts`](../../../../src/modules/settings/settings.module.ts) (80 lines)
- **Classes covered**: `SettingsService`

## Purpose

`getAll` loads or creates in-memory default BusinessProfile and BusinessSetting rows for the org (not saved until update). `update` applies provided DTO fields to both entities and saves them.

## Notes

- No unique constraint on orgId for these tables; rows are created lazily on first save.
- Several stored fields are not consumed elsewhere: defaultDiscountPercent, invoicePrefix (invoice always `INV-`), currency, calendar, aiTone, vipThresholdToman, inactiveCustomerDays.
- Settings DTO has no range validation for percents and no email validation.

## Structure

## Class `SettingsService`

Source line 25 in `src/modules/settings/settings.module.ts` (80 lines in file).

**Decorators**: `@Injectable()`

**Constructor dependencies**: `Repository<BusinessProfile>`, `Repository<BusinessSetting>`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `getAll` | `(orgId: string)` | yes | public |  | 32 |
| `update` | `(dto: UpdateSettingsDto, orgId: string)` | yes | public |  | 42 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
