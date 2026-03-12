# Quickstart: Chat Widget MVP

## Prerequisites

- Node.js 22 LTS
- `pnpm` 10+
- PostgreSQL 16 with `pgvector` enabled
- An OpenRouter API key
- An OIDC-compatible staff identity provider test tenant

## Environment

Create local environment files for the backend and widget with at least:

```text
OPENROUTER_API_KEY=
OPENROUTER_MODEL=
DATABASE_URL=
STAFF_OIDC_ISSUER=
STAFF_OIDC_CLIENT_ID=
STAFF_OIDC_CLIENT_SECRET=
STAFF_OIDC_REDIRECT_URI=
CHAT_TOKEN_BUDGET=
CHAT_RETENTION_DAYS=30
```

## Install

```bash
pnpm install
```

## Run database setup

```bash
pnpm --filter backend db:migrate
pnpm --filter backend db:seed
```

## Start local development

```bash
pnpm --filter backend dev
pnpm --filter widget dev
```

## Validate the MVP flow

1. Start a new widget conversation from the local host page.
2. Send a first message and verify a response appears.
3. Refresh the page and verify the same browser resumes the conversation.
4. Sign in with staff SSO and review the stored transcript.
5. Trigger an over-budget request fixture and verify the system returns the
   fallback answer immediately.

## Required checks before merge

```bash
pnpm lint
pnpm test
pnpm --filter backend test:integration
pnpm --filter widget test:e2e
```
