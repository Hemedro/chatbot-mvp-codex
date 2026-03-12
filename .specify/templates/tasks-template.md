---

description: "Task list template for feature implementation"
---

# Tasks: [FEATURE NAME]

**Input**: Design documents from `/specs/[###-feature-name]/`
**Prerequisites**: plan.md (required), spec.md (required for user stories),
research.md, data-model.md, contracts/

**Tests**: Include the test and validation tasks required to prove each user
story works independently. Omit a test task only when the plan documents why no
automated test is possible.

**Organization**: Tasks are grouped by user story to enable independent
implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Backend app**: `apps/backend/src/`, `apps/backend/tests/`
- **Widget app**: `apps/widget/src/`, `apps/widget/tests/`
- **Shared packages**: `packages/<name>/src/`
- Paths shown below should be adjusted to the concrete monorepo layout in
  `plan.md`

<!--
  IMPORTANT: The tasks below are SAMPLE TASKS for illustration purposes only.

  The /speckit.tasks command MUST replace these with actual tasks based on:
  - User stories from spec.md
  - Feature requirements from plan.md
  - Entities from data-model.md
  - Endpoints from contracts/

  Tasks MUST be organized by user story so each story can be:
  - Implemented independently
  - Tested independently
  - Delivered as an MVP increment

  DO NOT keep these sample tasks in the generated tasks.md file.
-->

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Create project structure per implementation plan
- [ ] T002 Initialize TypeScript monorepo workspace and shared tooling
- [ ] T003 [P] Configure linting and formatting tools

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can
be implemented

**CRITICAL**: No user story work can begin until this phase is complete

Examples of foundational tasks (adjust based on your project):

- [ ] T004 Setup database schema and migrations framework
- [ ] T005 [P] Implement authentication/authorization framework
- [ ] T006 [P] Setup API routing and middleware structure
- [ ] T007 Create OpenRouter client integration and token-budget controls
- [ ] T008 Create PostgreSQL chat log persistence layer
- [ ] T009 Create vector store abstraction and provider interface
- [ ] T010 Setup widget embed shell and backend API contract
- [ ] T011 Configure error handling, logging, and environment management

**Checkpoint**: Foundation ready; user story implementation can now begin in
parallel

---

## Phase 3: User Story 1 - [Title] (Priority: P1) MVP

**Goal**: [Brief description of what this story delivers]

**Independent Test**: [How to verify this story works on its own]

### Tests for User Story 1

> **NOTE**: Write these tests FIRST and ensure they fail before implementation

- [ ] T012 [P] [US1] Contract test for [endpoint] in
  apps/backend/tests/contract/test-[name].ts
- [ ] T013 [P] [US1] Integration test for [user journey] in
  apps/backend/tests/integration/test-[name].ts

### Implementation for User Story 1

- [ ] T014 [P] [US1] Create [Entity1] model in
  apps/backend/src/models/[entity1].ts
- [ ] T015 [P] [US1] Create [Entity2] model in
  apps/backend/src/models/[entity2].ts
- [ ] T016 [US1] Implement [Service] in apps/backend/src/services/[service].ts
- [ ] T017 [US1] Implement [endpoint/feature] in
  apps/backend/src/[location]/[file].ts
- [ ] T018 [US1] Add validation and error handling
- [ ] T019 [US1] Add logging for user story 1 operations

**Checkpoint**: User Story 1 should now be fully functional and independently
testable

---

## Phase 4: User Story 2 - [Title] (Priority: P2)

**Goal**: [Brief description of what this story delivers]

**Independent Test**: [How to verify this story works on its own]

### Tests for User Story 2

- [ ] T020 [P] [US2] Contract test for [endpoint] in
  apps/backend/tests/contract/test-[name].ts
- [ ] T021 [P] [US2] Integration test for [user journey] in
  apps/backend/tests/integration/test-[name].ts

### Implementation for User Story 2

- [ ] T022 [P] [US2] Create [Entity] model in
  apps/backend/src/models/[entity].ts
- [ ] T023 [US2] Implement [Service] in apps/backend/src/services/[service].ts
- [ ] T024 [US2] Implement [endpoint/feature] in
  apps/backend/src/[location]/[file].ts
- [ ] T025 [US2] Integrate with User Story 1 components (if needed)

**Checkpoint**: User Stories 1 and 2 should both work independently

---

## Phase 5: User Story 3 - [Title] (Priority: P3)

**Goal**: [Brief description of what this story delivers]

**Independent Test**: [How to verify this story works on its own]

### Tests for User Story 3

- [ ] T026 [P] [US3] Contract test for [endpoint] in
  apps/backend/tests/contract/test-[name].ts
- [ ] T027 [P] [US3] Integration test for [user journey] in
  apps/backend/tests/integration/test-[name].ts

### Implementation for User Story 3

- [ ] T028 [P] [US3] Create [Entity] model in
  apps/backend/src/models/[entity].ts
- [ ] T029 [US3] Implement [Service] in apps/backend/src/services/[service].ts
- [ ] T030 [US3] Implement [endpoint/feature] in
  apps/backend/src/[location]/[file].ts

**Checkpoint**: All user stories should now be independently functional

---

[Add more user story phases as needed, following the same pattern]

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] TXXX [P] Documentation updates in docs/
- [ ] TXXX Code cleanup and refactoring
- [ ] TXXX Performance optimization across all stories
- [ ] TXXX [P] Additional unit tests in apps/backend/tests/unit/ or
  apps/widget/tests/unit/
- [ ] TXXX Security hardening
- [ ] TXXX Run quickstart.md validation

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies; can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion; blocks all user
  stories
- **User Stories (Phase 3+)**: Depend on Foundational completion and can then
  proceed in parallel or in priority order
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational; no dependencies on other
  stories
- **User Story 2 (P2)**: Can start after Foundational; may integrate with US1
  but should remain independently testable
- **User Story 3 (P3)**: Can start after Foundational; may integrate with
  earlier stories but should remain independently testable

### Within Each User Story

- Tests required to validate the story MUST be written and fail before
  implementation
- Models before services
- Services before endpoints
- Core implementation before integration
- Story complete before moving to the next priority

### Parallel Opportunities

- All Setup tasks marked `[P]` can run in parallel
- All Foundational tasks marked `[P]` can run in parallel within Phase 2
- Once Foundational is complete, different user stories can proceed in parallel
- Tests for a user story marked `[P]` can run in parallel
- Models within a story marked `[P]` can run in parallel

---

## Parallel Example: User Story 1

```text
Task: "Contract test for [endpoint] in apps/backend/tests/contract/test-[name].ts"
Task: "Integration test for [user journey] in apps/backend/tests/integration/test-[name].ts"
Task: "Create [Entity1] model in apps/backend/src/models/[entity1].ts"
Task: "Create [Entity2] model in apps/backend/src/models/[entity2].ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. Stop and validate User Story 1 independently
5. Deploy or demo if ready

### Incremental Delivery

1. Complete Setup and Foundational
2. Add User Story 1, test independently, deploy or demo
3. Add User Story 2, test independently, deploy or demo
4. Add User Story 3, test independently, deploy or demo
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

1. Team completes Setup and Foundational together
2. Once Foundational is done:
   Developer A: User Story 1
   Developer B: User Story 2
   Developer C: User Story 3
3. Stories complete and integrate independently

---

## Notes

- `[P]` tasks are different files with no dependencies
- `[Story]` labels map tasks to specific user stories for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing
- Document any validation gap the same day it is discovered
- Commit after each task or logical group
- Stop at checkpoints to validate the story independently
- Avoid vague tasks, same-file conflicts, and cross-story dependencies that
  break independence
