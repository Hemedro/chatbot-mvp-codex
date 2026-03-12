<!--
Sync Impact Report
- Version change: 1.0.0 -> 1.1.0
- Modified principles:
  - I. Spec-Driven Delivery -> I. Product-Shaped Spec-Driven Delivery
  - II. Independently Testable Increments -> II. Backend-First Independently Testable Increments
  - III. Verification Before Merge -> III. No Fake Features, Verification Required
  - IV. Minimal Complexity, Maximum Reuse -> IV. Fixed Platform Constraints
  - V. Traceable Documentation -> V. Cost-Aware Traceable Delivery
- Added sections:
  - Delivery Guardrails
  - Stack Constraints
- Removed sections:
  - None
- Templates requiring updates:
  - ✅ updated: .specify/templates/plan-template.md
  - ✅ updated: .specify/templates/spec-template.md
  - ✅ updated: .specify/templates/tasks-template.md
- Follow-up TODOs:
  - None
-->
# TEST2 Constitution

## Core Principles

### I. Product-Shaped Spec-Driven Delivery
Every material change MUST start from an approved specification, plan, and task
breakdown under `.specify/` when the work is larger than a trivial fix. The MVP
MUST be production-shaped: user stories, requirements, and success criteria MUST
describe real behavior that can survive beyond a demo. Plans MUST preserve the
declared product shape of a backend-first system with an embeddable floating
widget as the primary client surface.
Rationale: the repo uses Spec Kit artifacts as the execution contract, so
product shape has to be explicit before implementation starts.

### II. Backend-First Independently Testable Increments
Delivery MUST prioritize backend capabilities before widget polish or secondary
surfaces. Each user story MUST produce a slice that is independently testable
and demonstrable, with acceptance scenarios that prove the backend contract,
data flow, and widget integration path. Frontend-only work that lacks a working
backend path is out of bounds for the MVP.
Rationale: backend-first sequencing reduces rework and keeps the embeddable
widget anchored to stable APIs and data contracts.

### III. No Fake Features, Verification Required
No feature may be represented as complete unless it is backed by working
implementation and tests that validate the claimed behavior. Mocked, stubbed, or
simulated capability MAY be used only for isolated development and MUST be
labeled as non-production in specs, plans, and tasks until replaced. If a
feature cannot be tested, it MUST not be presented as done.
Rationale: fake capability destroys trust in MVP status and makes delivery
signals meaningless.

### IV. Fixed Platform Constraints
The repository MUST remain a monorepo and all application code MUST be
TypeScript. The architecture MUST support an embeddable floating widget, use
OpenRouter for LLM calls, use PostgreSQL for chat logs, and keep a vector store
abstraction so implementations can change without rewriting product logic. New
dependencies or abstractions MUST be justified in the plan and must not violate
these platform constraints.
Rationale: fixing core platform decisions early prevents spec churn and keeps
implementation aligned with the intended deployment model.

### V. Cost-Aware Traceable Delivery
Specifications, plans, tasks, and implementation notes MUST reference concrete
files, interfaces, validation steps, and operational assumptions. Features that
invoke LLMs MUST include a low-cost token usage strategy covering prompt scope,
model choice, request frequency, and fallback behavior. Material assumptions,
unresolved questions, and follow-up work MUST be written down where the next
contributor will encounter them.
Rationale: traceability keeps the monorepo maintainable, and explicit cost
controls prevent the MVP from becoming operationally non-viable.

## Delivery Guardrails

- Prefer small, reversible changes that preserve a working mainline.
- Keep implementation details out of the feature specification unless they are
  mandated constraints.
- Use exact file paths in plans and tasks.
- Record unresolved clarifications explicitly instead of silently guessing.
- Treat security, data handling, external interface changes, and token-cost
  regressions as requiring dedicated review and validation tasks.

## Stack Constraints

- Repository shape: monorepo.
- Language: TypeScript only for application code.
- Product sequence: backend-first.
- Client surface: embeddable floating widget.
- LLM provider path: OpenRouter.
- Persistence for chat logs: PostgreSQL.
- Retrieval layer: vector store behind an abstraction boundary.
- Operating model: optimize for low-cost token usage by default.

## Governance

This constitution supersedes conflicting local habits and informal workflow
preferences. Amendments require a documented change to this file, an explanation
of the version bump, and updates to any affected templates or guidance files in
the same change. Semantic versioning applies to the constitution itself: MAJOR
for incompatible governance changes or principle removals, MINOR for new
principles or materially expanded rules, and PATCH for clarifications that do
not change enforcement. Every review MUST confirm constitution compliance for
production-shaped scope, backend-first sequencing, test evidence, stack
constraints, token-cost controls, and documentation traceability.

**Version**: 1.1.0 | **Ratified**: 2026-03-12 | **Last Amended**: 2026-03-12
