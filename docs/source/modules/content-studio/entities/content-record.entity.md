# ContentRecord entity

[Documentation index](../../../README.md)

- **Kind**: entity
- **Source**: [`src/modules/content-studio/entities/content-record.entity.ts`](../../../../../src/modules/content-studio/entities/content-record.entity.ts) (36 lines)

## Purpose

TypeORM entity for `content_records`: org-scoped generated content (type, topic, tone, title, body, hashtags, cta). Only text records are stored.

## Structure

## Class `ContentRecord`

Source line 3 in `src/modules/content-studio/entities/content-record.entity.ts` (36 lines in file).

**Decorators**: `@Entity('content_records')`

**Table**: `content_records`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `id` | `string` | `@PrimaryGeneratedColumn('uuid')` | `` |
| `orgId` | `string` | `@Index()` `@Column({ nullable: true })` | `` |
| `type` | `string` | `@Column()` | `` |
| `topic` | `string` | `@Column()` | `` |
| `tone` | `string` | `@Column()` | `` |
| `title` | `string` | `@Column()` | `` |
| `body` | `string` | `@Column({ type: 'text' })` | `` |
| `hashtags` | `string` | `@Column()` | `` |
| `cta` | `string` | `@Column()` | `` |
| `createdAt` | `Date` | `@CreateDateColumn()` | `` |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
