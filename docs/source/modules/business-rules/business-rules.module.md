# BusinessRulesModule

[Documentation index](../../README.md)

- **Kind**: module
- **Source**: [`src/modules/business-rules/business-rules.module.ts`](../../../../src/modules/business-rules/business-rules.module.ts) (123 lines)

## Purpose

Provides and exports `BusinessRulesService` and the `BusinessInsight` interface. Used by `DashboardModule` to build rule-based insights.

## Structure

**Interface `BusinessInsight`**

| Field | Type | Optional |
|---|---|---|
| `id` | `string` | no |
| `type` | `string` | no |
| `title` | `string` | no |
| `description` | `string` | no |
| `severity` | `'info' \| 'warning' \| 'success' \| 'danger'` | no |
| `actionLabel` | `string` | no |
| `actionRoute` | `string` | no |
| `icon` | `string` | no |

## Class `BusinessRulesService`

Source line 21 in `src/modules/business-rules/business-rules.module.ts` (123 lines in file).

**Decorators**: `@Injectable()`

**Constructor dependencies**: `Repository<Product>`, `Repository<Order>`, `Repository<Customer>`, `Repository<Invoice>`, `Repository<Quotation>`

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `evaluateInsights` | `(orgId: string): Promise<BusinessInsight[]>` | yes | public |  | 31 |

## Class `BusinessRulesModule`

Source line 118 in `src/modules/business-rules/business-rules.module.ts` (123 lines in file).

**Decorators**: 

**Module metadata**

```ts
{ providers: [BusinessRulesService], exports: [BusinessRulesService], }
```

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
