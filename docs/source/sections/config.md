# Backend configuration files

[Documentation index](../README.md)

- **Kind**: config
- **Source**: [`package.json`](../../../package.json) (89 lines)
- **Source**: [`tsconfig.json`](../../../tsconfig.json) (26 lines)
- **Source**: [`nest-cli.json`](../../../nest-cli.json) (9 lines)
- **Source**: [`.env.example`](../../../.env.example) (37 lines)
- **Source**: [`test/jest-e2e.json`](../../../test/jest-e2e.json) (13 lines)

## Purpose

Build, TypeScript, Jest, and environment configuration for the backend.

## Notes

- Scripts: `build` (`nest build`), `start`, `start:dev`, `start:prod`, `test`, `test:e2e`, `test:cov`, `lint`, `format`.
- Environment variable names: `NODE_ENV`, `PORT`, `HOST`, `CORS_ORIGIN`, `DATABASE_PATH`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN`, `AI_API_KEY`, `AI_API_URL`, `AI_CHAT_MODEL`, `AI_MODEL`, `AI_PREVIEW_MODEL`, `AI_VIDEO_MODEL`, `AI_TIMEOUT_MS`, `AI_PREVIEW_TIMEOUT_MS`, `SEED_DEMO`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ENABLE_SWAGGER`, `TRUST_PROXY`, `ALLOW_MANUAL_WALLET_CHARGE`.
- No secret values are copied here. The `.env` file is not part of this documentation.
- The frontend dev proxy targets port 3001 while the code default is 3000.

---

_Generated from source for documentation only. If this file and the source disagree, the source is correct._
