# GlobalHttpExceptionFilter

[Documentation index](../../README.md)

- **Kind**: filter
- **Source**: [`src/common/filters/http-exception.filter.ts`](../../../../src/common/filters/http-exception.filter.ts) (49 lines)

## Purpose

Global exception filter registered in `main.ts`. Shapes all errors as `{statusCode, timestamp, path, message}` and logs 5xx errors with stack.

## Notes

- Non-HttpException errors become 500 with a generic Persian message.

## Structure

## Class `GlobalHttpExceptionFilter`

Source line 11 in `src/common/filters/http-exception.filter.ts` (49 lines in file).

**Decorators**: `@Catch()`

**Inheritance**: `implements ExceptionFilter`

**Fields / properties**

| Name | TypeScript type | Decorators | Initializer / default |
|---|---|---|---|
| `logger` | `` |  | `new Logger(GlobalHttpExceptionFilter.name)` |

**Methods**

| Method | Signature | Async | Visibility | Decorators | Line |
|---|---|---|---|---|---|
| `catch` | `(exception: unknown, host: ArgumentsHost): void` | no | public |  | 15 |

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
