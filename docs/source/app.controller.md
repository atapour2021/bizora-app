# AppController

[Documentation index](./README.md)

- **Kind**: controller
- **Source**: [`src/app.controller.ts`](../../src/app.controller.ts) (15 lines)

## Purpose

Starter root controller. `GET /api/v1` returns the string "Hello World!".

## Notes

- No frontend consumer. Kept from the Nest starter.

## Structure

## Class `AppController`

Source line 5 in `src/app.controller.ts` (15 lines in file).

**Decorators**: `@Public()`, `@Controller()`

**Constructor dependencies**: `AppService`

**Routes** (base path: `/api/v1/`)

| HTTP | Full path | Handler | Guards / roles | Parameters | Returns | Line |
|---|---|---|---|---|---|---|
| GET | `/api/v1/` | `getHello` | authenticated (JWT) | `()` | `string` | 10 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
