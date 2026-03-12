# Implementation Plan: [FEATURE]

**Branch**: `[###-feature-name]` | **Date**: [DATE] | **Spec**: [link]
**Input**: Feature specification from `/specs/[###-feature-name]/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See
`.specify/templates/plan-template.md` for the execution workflow.

## Summary

[Extract from feature spec: primary requirement + technical approach from
research]

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: TypeScript [version]
**Primary Dependencies**: [e.g., Next.js, Fastify, OpenRouter SDK, pg]
**Storage**: PostgreSQL for chat logs
**Testing**: [e.g., vitest, playwright, integration tests]
**Target Platform**: Web backend plus embeddable browser widget
**Project Type**: Monorepo
**Performance Goals**: [domain-specific and token-budget goals]
**Constraints**: Backend-first delivery, low token cost, vector store behind an
abstraction, no fake features without tests
**Scale/Scope**: [expected tenants, conversations, widget embeds, or NEEDS
CLARIFICATION]

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- `Spec-Driven Delivery`: Confirm the plan traces back to approved user stories,
  requirements, success criteria, and the declared production-shaped MVP.
- `Independently Testable Increments`: Define the smallest deliverable slice for
  each user story, showing backend-first sequencing and widget integration.
- `No Fake Features, Verification Required`: List the exact commands, checks,
  and test coverage proving the feature is real; document any gaps immediately.
- `Fixed Platform Constraints`: Confirm the solution stays within a TypeScript
  monorepo, uses OpenRouter, PostgreSQL chat logs, and a vector store
  abstraction.
- `Cost-Aware Traceable Delivery`: Record file paths, contracts, and the
  low-cost token strategy so another contributor can continue without
  re-discovery.

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
|-- plan.md              # This file (/speckit.plan command output)
|-- research.md          # Phase 0 output (/speckit.plan command)
|-- data-model.md        # Phase 1 output (/speckit.plan command)
|-- quickstart.md        # Phase 1 output (/speckit.plan command)
|-- contracts/           # Phase 1 output (/speckit.plan command)
`-- tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)
<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Delete unused options and expand the chosen structure with
  real paths (e.g., apps/admin, packages/something). The delivered plan must
  not include Option labels.
-->

```text
apps/
|-- backend/
|   |-- src/
|   |   |-- api/
|   |   |-- services/
|   |   |-- llm/
|   |   |-- storage/
|   |   `-- vectors/
|   `-- tests/
`-- widget/
    |-- src/
    |   |-- components/
    |   |-- embed/
    |   `-- services/
    `-- tests/

packages/
|-- shared/
|-- config/
`-- sdk/
```

**Structure Decision**: [Document the selected structure and reference the real
directories captured above]

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |
