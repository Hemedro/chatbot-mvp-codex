# Research: Chat Widget MVP

## Decision: Use Fastify for the backend API and staff review host

**Rationale**: Fastify keeps the backend lightweight, TypeScript-friendly, and
well-suited for a JSON API with clear validation boundaries. It supports the
backend-first requirement without forcing a full-stack framework into the widget
surface.

**Alternatives considered**:
- Express: familiar, but weaker type ergonomics and less structured validation.
- Next.js full-stack routes: useful for unified apps, but less clean for a
  backend-first API plus separately embeddable widget.

## Decision: Build the widget as a React app bundled with Vite

**Rationale**: React provides a maintainable UI model for the floating widget,
while Vite produces a small embeddable bundle with fast local iteration. This
keeps the widget isolated from backend concerns and easy to embed on arbitrary
host pages.

**Alternatives considered**:
- Vanilla TypeScript widget: smaller abstraction surface, but slower to evolve
  for stateful chat UI.
- Next.js frontend: not ideal for a portable embed script.

## Decision: Store chat data in PostgreSQL with Drizzle ORM and use `pgvector`
behind a retrieval interface

**Rationale**: PostgreSQL is already mandated for chat logs. Using `pgvector`
keeps the MVP infrastructure minimal while still allowing similarity search.
Wrapping retrieval behind an interface preserves the required vector-store
abstraction.

**Alternatives considered**:
- Dedicated vector database: more operational overhead for the MVP.
- No vector support initially: violates the required abstraction and delays user
  story 3.

## Decision: Use OIDC-based staff SSO for transcript review

**Rationale**: Staff SSO was clarified as a requirement. OIDC session-based auth
fits internal review access, centralizes identity, and avoids introducing
visitor accounts.

**Alternatives considered**:
- Shared admin password: lower security and poor auditability.
- Network-only access controls: too brittle for production-shaped operations.

## Decision: Use request/response chat with immediate low-cost fallback on
budget breach

**Rationale**: The spec requires immediate fallback rather than a more expensive
retry path. A non-streaming request/response flow is simpler to test, cheaper to
operate, and sufficient for the MVP latency target.

**Alternatives considered**:
- Streaming responses: richer UX, but more implementation complexity and test
  overhead.
- Automatic model downgrade retries: still increases cost and branching.

## Decision: Default to a small-model OpenRouter route with explicit token caps

**Rationale**: Low-cost operation is a constitutional constraint. A small-model
default, trimmed prompt context, retrieval only when needed, and explicit
per-request token ceilings produce predictable spend and clear fallback
conditions.

**Alternatives considered**:
- Large-model default: higher quality ceiling but too expensive for MVP.
- Unlimited token use with monitoring only: violates cost-control requirements.
