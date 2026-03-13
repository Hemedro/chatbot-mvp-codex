# Quickstart: Chat Widget MVP

## Prerequisites

- Node.js 22 LTS
- `pnpm` 10+
- PostgreSQL 16 with `pgvector` enabled
- An OpenRouter API key
- A staff user record in PostgreSQL with a hashed password
- Customer knowledge content to ingest for RAG-backed answers

## Environment

Start from [.env.example](/d:/BE/TEST2/.env.example). Create local environment files for the backend and widget with at least:

```text
OPENROUTER_API_KEY=
OPENROUTER_MODEL=
DATABASE_URL=
STAFF_SESSION_SECRET=
CUSTOMER_SESSION_SECRET=
CHAT_RETENTION_DAYS=30
VITE_API_BASE_URL=http://localhost:3000
VITE_CUSTOMER_KEY=acme
PUBLIC_API_BASE_URL=https://api.yourservice.com
PUBLIC_WIDGET_SCRIPT_URL=https://cdn.yourservice.com/widget.js
DEFAULT_ALLOWED_EMBED_DOMAINS=example.com,*.example.com
```

## Install

```bash
pnpm install
```

## Run database setup

```bash
pnpm --filter backend db:migrate
pnpm --filter @chat-widget/backend create:staff-user --email staff@example.com --password change-me --name "Test Staff"
pnpm --filter @chat-widget/backend ingest:knowledge --customer acme --title "Pricing and onboarding" --source-key pricing-onboarding --content "Acme plans include onboarding, Slack support, and a 14-day pilot." --tags pricing,onboarding,support
```

## Start local development

```bash
pnpm --filter backend dev
pnpm --filter widget dev
```

## Validate the customer portal flow

1. Open the Vite page and create a customer account.
2. Confirm the dashboard shows a generated `customerKey`, `widgetId`, embed snippet, and zeroed usage.
3. Confirm the dashboard embed config shows the script URL and API base URL you expect customers to use.
4. Upload or paste a RAG document in the dashboard.
5. Use the floating widget preview and ask a customer-specific question.
6. Refresh the page and verify the same browser resumes the conversation.
7. Confirm the dashboard conversation history, retrieved knowledge references, and token usage update for that customer.
8. Optionally sign in as staff and verify the transcript review view still works.

## Validation status

- Setup, foundational scaffolding, and User Story 1 through User Story 3 code
  scaffolds are present in the workspace.
- Automated checks currently pass: `pnpm typecheck`, `pnpm lint`, and `pnpm test`.
- The widget now has a local Vite host page for manual validation.
- The widget is rendered as a floating launcher that can also be bootstrapped from `window.ChatWidgetMvp.bootstrap(...)`.
- PostgreSQL-backed persistence is available when `DATABASE_URL` is set and the migration is applied.
- Real OpenRouter execution is wired and verified locally when `OPENROUTER_API_KEY` is set, and retrieval can be scoped by `customerKey`.
- The customer portal now supports self-serve signup/login, embed snippet generation, conversation history, token usage, and RAG document management.
- Staff auth now uses database-backed email/password login plus signed session cookies.
- Customer auth now has basic login throttling after repeated failed attempts.

## Required checks before merge

```bash
pnpm lint
pnpm test
pnpm --filter backend test:integration
pnpm --filter backend test:postgres
pnpm --filter widget test:e2e
```
