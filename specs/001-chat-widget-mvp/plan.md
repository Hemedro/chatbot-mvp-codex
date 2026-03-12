# Implementation Plan: Chat Widget MVP

**Branch**: `001-chat-widget-mvp` | **Date**: 2026-03-12 | **Spec**: [spec.md](/d:/BE/TEST2/specs/001-chat-widget-mvp/spec.md)
**Input**: Feature specification from `/specs/001-chat-widget-mvp/spec.md`

## Summary

Build a production-shaped chat MVP in a TypeScript monorepo with a backend-first
architecture. The implementation will deliver a Fastify-based chat API, a React
embeddable floating widget, staff SSO-protected transcript review, PostgreSQL
chat persistence, and a vector-retrieval abstraction backed initially by
Postgres `pgvector`. Token usage will stay low through a small-model default,
strict token budgets, retrieval only when needed, and an immediate fallback path
instead of expensive retries.

## Technical Context

**Language/Version**: TypeScript 5.8 on Node.js 22 LTS
**Primary Dependencies**: Fastify, React, Vite, OpenRouter OpenAI-compatible
client, Drizzle ORM, `pg`, `pgvector`, Zod
**Storage**: PostgreSQL for chat logs, session metadata, usage records, and
vector-backed knowledge retrieval
**Testing**: Vitest, Playwright, Supertest-compatible API integration tests
**Target Platform**: Web backend plus embeddable browser widget
**Project Type**: Monorepo
**Performance Goals**: p95 first response under 10 seconds, p95 transcript
review query under 2 seconds for 30-day retained data, token budget enforcement
on 100% of over-budget requests
**Constraints**: Backend-first delivery, low token cost, vector store behind an
abstraction, no fake features without tests, staff SSO for transcript review,
30-day retention, browser-local conversation resume
**Scale/Scope**: Single-tenant MVP, dozens of widget embeds, hundreds of
conversations per day, internal staff review only

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- `Spec-Driven Delivery`: Pass. The plan traces directly to the three approved
  user stories, clarified requirements, and success criteria in
  [spec.md](/d:/BE/TEST2/specs/001-chat-widget-mvp/spec.md).
- `Independently Testable Increments`: Pass. The plan preserves backend-first
  slices: chat session/message flow first, transcript review second, retrieval
  and token controls third, each with dedicated verification.
- `No Fake Features, Verification Required`: Pass. Each slice includes contract,
  integration, and end-to-end validation targets; no capability is marked done
  without executable tests.
- `Fixed Platform Constraints`: Pass. The design stays inside a TypeScript
  monorepo and uses OpenRouter, PostgreSQL chat logs, and a vector abstraction.
- `Cost-Aware Traceable Delivery`: Pass. The plan records concrete files,
  contracts, token-budget controls, and follow-on artifacts for implementation.

## Project Structure

### Documentation (this feature)

```text
specs/001-chat-widget-mvp/
|-- plan.md
|-- research.md
|-- data-model.md
|-- quickstart.md
|-- contracts/
|   `-- openapi.yaml
`-- tasks.md
```

### Source Code (repository root)

```text
apps/
|-- backend/
|   |-- src/
|   |   |-- api/
|   |   |-- auth/
|   |   |-- chat/
|   |   |-- llm/
|   |   |-- retrieval/
|   |   |-- storage/
|   |   `-- usage/
|   `-- tests/
|       |-- contract/
|       |-- integration/
|       `-- unit/
`-- widget/
    |-- src/
    |   |-- components/
    |   |-- embed/
    |   |-- hooks/
    |   `-- services/
    `-- tests/
        |-- integration/
        `-- unit/

packages/
|-- config/
|-- sdk/
`-- shared/
    |-- src/
    |   |-- contracts/
    |   |-- schemas/
    |   `-- types/
    `-- tests/
```

**Structure Decision**: Use `apps/backend` for the Fastify API and staff review
surface, `apps/widget` for the embeddable client, and `packages/shared` for
contract-safe schemas/types shared across both apps. This keeps the backend as
the primary source of truth while allowing the widget to stay thin and
replaceable.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| None | N/A | N/A |
