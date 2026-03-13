# Chat Widget MVP

Production-shaped MVP for an embeddable floating chat widget with:

- TypeScript monorepo structure
- Fastify backend
- React/Vite widget client
- Floating embeddable launcher icon
- OpenRouter-backed chat responses
- PostgreSQL-backed chat and review data
- Customer-scoped retrieval grounded in approved knowledge documents
- Customer self-serve dashboard for signup, embed code, chat history, usage, and RAG management
- Staff transcript review

## Workspace commands

```bash
pnpm install
pnpm lint
pnpm test
pnpm --filter backend dev
pnpm --filter widget dev
```

## Local runtime setup

Copy [.env.example](d:\BE\TEST2\.env.example) to `.env` or export the variables in your shell before running the apps.

- `DATABASE_URL` points at the PostgreSQL instance used for chat logs and transcript review
- `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` configure the LLM route
- `STAFF_SESSION_SECRET` signs the staff-session cookie
- `CUSTOMER_SESSION_SECRET` signs customer dashboard sessions
- `VITE_API_BASE_URL` points the local widget host page at the backend
- `VITE_CUSTOMER_KEY` scopes retrieval to a customer knowledge set
- `PUBLIC_API_BASE_URL` and `PUBLIC_WIDGET_SCRIPT_URL` let the dashboard generate production-ready embed snippets
- `DEFAULT_ALLOWED_EMBED_DOMAINS` is the initial allowlist shown in the dashboard for hosted widget installs

Important: the browser should not call OpenRouter directly or store provider keys. The backend owns the OpenRouter key and meters usage per customer using `customer_key`.

Staff transcript review now uses database-backed email/password login. Store only password hashes in `staff_users`; do not store plain-text passwords.

Create a local staff account for testing with:

```bash
pnpm --filter @chat-widget/backend create:staff-user --email staff@example.com --password change-me --name "Test Staff"
```

Ingest customer knowledge for RAG with:

```bash
pnpm --filter @chat-widget/backend ingest:knowledge --customer acme --title "Pricing and onboarding" --source-key pricing-onboarding --content "Acme plans include onboarding, Slack support, and a 14-day pilot." --tags pricing,onboarding,support
```

If `DATABASE_URL` is omitted, the backend falls back to in-memory persistence for local development and test runs. Set `DATABASE_URL` and run `pnpm --filter backend db:migrate` to enable PostgreSQL-backed persistence.

To verify the Postgres-backed path specifically, run:

```bash
pnpm --filter backend test:postgres
```

The widget host page now lives at `apps/widget/index.html`, so `pnpm --filter widget dev` serves a concrete local demo page instead of just library code.

When both apps are running, open the Vite page, create a customer account, and use the dashboard to:
- copy the embeddable widget snippet
- confirm the script URL and API base URL that customers will use in production
- review customer chat history
- inspect which knowledge documents were used for an assistant reply
- inspect tenant-scoped token usage
- upload or paste RAG knowledge documents
- edit or delete uploaded knowledge documents
- preview the floating widget with the current tenant config

Customer login now has basic brute-force protection. After repeated failed login attempts for the same email/IP pair, the backend temporarily returns `429 customer_auth_rate_limited`.

The widget now renders as a floating launcher/panel and exposes `window.ChatWidgetMvp.bootstrap(...)` for host-page embedding.

## Feature docs

- Spec: `specs/001-chat-widget-mvp/spec.md`
- Plan: `specs/001-chat-widget-mvp/plan.md`
- Tasks: `specs/001-chat-widget-mvp/tasks.md`
- Quickstart: `specs/001-chat-widget-mvp/quickstart.md`
