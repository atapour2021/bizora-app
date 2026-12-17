# AiUsageLog entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/subscriptions/entities/ai-usage-log.entity.ts`](../../../../../src/modules/subscriptions/entities/ai-usage-log.entity.ts) (26 lines)

## Purpose

TypeORM entity for `ai_usage_logs`: user id, module (`assistant`, `content_studio`, `ocr`, `analytics`), provider, recorded token count, and image flag.

## Structure

## Class `AiUsageLog`

Source line 3 in `src/modules/subscriptions/entities/ai-usage-log.entity.ts` (26 lines in file).

**Decorators**: `@Entity('ai_usage_logs')`

**Table**: `ai_usage_logs`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `userId` | `string` | `@Column()` | `` |
| `module` | `'assistant' \| 'content_studio' \| 'ocr' \| 'analytics'` | `@Column()` | `` |
| `provider` | `'ai' \| 'rule-based' \| 'fallback'` | `@Column({ default: 'rule-based' })` | `` |
| `totalTokens` | `number` | `@Column({ type: 'integer', default: 0 })` | `` |
| `isImage` | `boolean` | `@Column({ default: false })` | `` |
| `createdAt` | `Date` | `@CreateDateColumn()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
