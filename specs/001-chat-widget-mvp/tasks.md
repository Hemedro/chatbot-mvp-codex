---

description: "Task list for Chat Widget MVP implementation"
---

# Tasks: Chat Widget MVP

**Input**: Design documents from `/specs/001-chat-widget-mvp/`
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
- Paths below follow the monorepo structure defined in
  [plan.md](/d:/BE/TEST2/specs/001-chat-widget-mvp/plan.md)

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize the TypeScript monorepo and shared developer tooling

- [ ] T001 Create monorepo workspace manifests in `package.json`,
  `pnpm-workspace.yaml`, and `tsconfig.base.json`
- [ ] T002 Create app and package skeletons in `apps/backend/`, `apps/widget/`,
  `packages/shared/`, `packages/config/`, and `packages/sdk/`
- [ ] T003 [P] Configure repository linting and formatting in `.eslintrc.cjs`,
  `.prettierrc`, and `.editorconfig`
- [ ] T004 [P] Configure shared TypeScript and build settings in
  `packages/config/src/tsconfig/*.json` and root `turbo.json`
- [ ] T005 [P] Configure Vitest and Playwright workspace entry points in
  `vitest.workspace.ts` and `playwright.config.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish the backend, persistence, auth, and shared contract
infrastructure required by all user stories

**CRITICAL**: No user story work can begin until this phase is complete

- [ ] T006 Create shared Zod schemas and API types from the contract in
  `packages/shared/src/contracts/chat.ts` and
  `packages/shared/src/contracts/admin.ts`
- [ ] T007 [P] Set up Drizzle schema and PostgreSQL migrations for core entities
  in `apps/backend/src/storage/schema/*.ts` and
  `apps/backend/src/storage/migrations/*`
- [ ] T008 [P] Implement database client and repository base utilities in
  `apps/backend/src/storage/db.ts` and
  `apps/backend/src/storage/repositories/base-repository.ts`
- [ ] T009 [P] Implement OpenRouter client, model routing, and token-budget
  policy utilities in `apps/backend/src/llm/openrouter-client.ts`,
  `apps/backend/src/llm/model-policy.ts`, and
  `apps/backend/src/usage/token-budget.ts`
- [ ] T010 [P] Implement vector store abstraction and initial `pgvector`
  adapter in `apps/backend/src/retrieval/vector-store.ts` and
  `apps/backend/src/retrieval/providers/pgvector-store.ts`
- [ ] T011 [P] Implement staff OIDC session auth middleware in
  `apps/backend/src/auth/oidc.ts` and
  `apps/backend/src/auth/staff-session.ts`
- [ ] T012 Implement Fastify server bootstrap, plugin registration, and shared
  error handling in `apps/backend/src/server.ts`,
  `apps/backend/src/app.ts`, and `apps/backend/src/api/plugins/*.ts`
- [ ] T013 [P] Implement backend logging and usage event plumbing in
  `apps/backend/src/usage/usage-logger.ts` and
  `apps/backend/src/api/plugins/observability.ts`
- [ ] T014 [P] Implement widget embed bootstrap shell and API client foundation
  in `apps/widget/src/embed/bootstrap.ts`,
  `apps/widget/src/services/api-client.ts`, and
  `apps/widget/src/services/session-storage.ts`

**Checkpoint**: Foundation ready; user story implementation can now begin in
parallel

---

## Phase 3: User Story 1 - Start a Website Chat (Priority: P1) MVP

**Goal**: Let a visitor open the widget, start or resume a conversation, send a
message, receive a response or fallback, and persist the transcript

**Independent Test**: Embed the widget on a local test page, create or restore a
session, send first and follow-up messages, refresh the page, and confirm the
same browser sees the transcript and fallback handling

### Tests for User Story 1

> **NOTE**: Write these tests FIRST and ensure they fail before implementation

- [ ] T015 [P] [US1] Add contract tests for widget session and message endpoints
  in `apps/backend/tests/contract/test-widget-sessions-contract.ts`
- [ ] T016 [P] [US1] Add backend integration tests for conversation create,
  resume, fallback, and expiry behavior in
  `apps/backend/tests/integration/test-widget-chat-flow.ts`
- [ ] T017 [P] [US1] Add widget integration tests for open, send, refresh, and
  resume behavior in `apps/widget/tests/integration/test-chat-widget-flow.ts`

### Implementation for User Story 1

- [ ] T018 [P] [US1] Implement `ConversationSession` and `Message` repositories
  in `apps/backend/src/storage/repositories/conversation-session-repository.ts`
  and `apps/backend/src/storage/repositories/message-repository.ts`
- [ ] T019 [P] [US1] Implement chat session service in
  `apps/backend/src/chat/chat-session-service.ts`
- [ ] T020 [US1] Implement chat completion and fallback orchestration in
  `apps/backend/src/chat/chat-message-service.ts`
- [ ] T021 [US1] Implement widget session routes in
  `apps/backend/src/api/routes/widget-sessions.ts`
- [ ] T022 [US1] Implement widget message routes in
  `apps/backend/src/api/routes/widget-messages.ts`
- [ ] T023 [P] [US1] Implement widget state hooks and transcript UI in
  `apps/widget/src/hooks/use-chat-session.ts`,
  `apps/widget/src/components/chat-widget.tsx`, and
  `apps/widget/src/components/message-list.tsx`
- [ ] T024 [P] [US1] Implement widget composer and fallback presentation in
  `apps/widget/src/components/chat-composer.tsx` and
  `apps/widget/src/components/fallback-banner.tsx`
- [ ] T025 [US1] Implement browser resume storage and hydration logic in
  `apps/widget/src/services/session-storage.ts` and
  `apps/widget/src/embed/bootstrap.ts`

**Checkpoint**: User Story 1 should now be fully functional and independently
testable

---

## Phase 4: User Story 2 - Review Conversation History (Priority: P2)

**Goal**: Let staff reviewers authenticate with SSO and inspect retained
conversation transcripts and related usage details

**Independent Test**: Sign in as staff, list retained conversations, open one
transcript, and verify ordered messages plus associated usage metadata

### Tests for User Story 2

- [ ] T026 [P] [US2] Add contract tests for admin conversation endpoints in
  `apps/backend/tests/contract/test-admin-conversations-contract.ts`
- [ ] T027 [P] [US2] Add backend integration tests for staff-authenticated
  transcript review in
  `apps/backend/tests/integration/test-admin-transcript-review.ts`
- [ ] T028 [P] [US2] Add widget-or-admin UI integration tests for transcript
  listing and transcript detail states in
  `apps/widget/tests/integration/test-transcript-review.ts`

### Implementation for User Story 2

- [ ] T029 [P] [US2] Implement `StaffReviewer` and transcript query repository
  access in `apps/backend/src/storage/repositories/staff-reviewer-repository.ts`
  and `apps/backend/src/storage/repositories/transcript-query-repository.ts`
- [ ] T030 [US2] Implement transcript review service in
  `apps/backend/src/chat/transcript-review-service.ts`
- [ ] T031 [US2] Implement admin conversation routes with SSO protection in
  `apps/backend/src/api/routes/admin-conversations.ts`
- [ ] T032 [P] [US2] Implement staff transcript review page and table in
  `apps/widget/src/components/admin/transcript-list.tsx` and
  `apps/widget/src/components/admin/transcript-detail.tsx`
- [ ] T033 [US2] Integrate staff login/session handling for review flows in
  `apps/widget/src/services/staff-auth-client.ts` and
  `apps/widget/src/hooks/use-staff-session.ts`

**Checkpoint**: User Stories 1 and 2 should both work independently

---

## Phase 5: User Story 3 - Control Retrieval and Cost Behavior (Priority: P3)

**Goal**: Apply retrieval through an abstraction boundary and enforce immediate
fallback when a request exceeds the configured token budget

**Independent Test**: Seed retrievable knowledge, ask a relevant question,
confirm retrieval metadata is recorded, then trigger an over-budget request and
confirm immediate fallback plus usage event capture

### Tests for User Story 3

- [ ] T034 [P] [US3] Add contract tests for usage-aware message responses in
  `apps/backend/tests/contract/test-usage-metadata-contract.ts`
- [ ] T035 [P] [US3] Add backend integration tests for retrieval success and
  budget-triggered fallback in
  `apps/backend/tests/integration/test-retrieval-and-budget-control.ts`
- [ ] T036 [P] [US3] Add widget integration tests for retrieval-backed answers
  and over-budget fallback display in
  `apps/widget/tests/integration/test-budget-fallback.ts`

### Implementation for User Story 3

- [ ] T037 [P] [US3] Implement `KnowledgeSourceReference` and `UsageRecord`
  repositories in
  `apps/backend/src/storage/repositories/knowledge-source-reference-repository.ts`
  and `apps/backend/src/storage/repositories/usage-record-repository.ts`
- [ ] T038 [US3] Implement retrieval orchestration service in
  `apps/backend/src/retrieval/retrieval-service.ts`
- [ ] T039 [US3] Integrate retrieval and budget enforcement into chat response
  generation in `apps/backend/src/chat/chat-message-service.ts`
- [ ] T040 [US3] Implement knowledge source capture and usage event recording in
  `apps/backend/src/usage/usage-recorder.ts`
- [ ] T041 [P] [US3] Surface retrieval and usage indicators in staff review UI
  in `apps/widget/src/components/admin/transcript-detail.tsx`

**Checkpoint**: All user stories should now be independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Finalize documentation, quality gates, and cross-story hardening

- [ ] T042 [P] Document environment setup and local verification notes in
  `README.md` and `specs/001-chat-widget-mvp/quickstart.md`
- [ ] T043 Refine shared schemas and remove duplication across apps in
  `packages/shared/src/**` and `apps/backend/src/**`
- [ ] T044 [P] Add focused unit tests for token-budget policy, session expiry,
  and transcript formatting in `apps/backend/tests/unit/*.ts` and
  `apps/widget/tests/unit/*.ts`
- [ ] T045 Harden security and retention enforcement for staff review and purge
  behavior in `apps/backend/src/auth/*.ts` and
  `apps/backend/src/storage/jobs/*.ts`
- [ ] T046 Run quickstart validation and record any gaps in
  `specs/001-chat-widget-mvp/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies; can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion; blocks all user
  stories
- **User Story 1 (Phase 3)**: Depends on Foundational completion; defines the
  MVP chat flow
- **User Story 2 (Phase 4)**: Depends on Foundational completion and benefits
  from User Story 1 persistence flows, but remains independently testable once
  seeded with conversation data
- **User Story 3 (Phase 5)**: Depends on Foundational completion and extends
  User Story 1 chat generation, so it should follow the MVP slice
- **Polish (Phase 6)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational; no dependency on other
  stories
- **User Story 2 (P2)**: Can start after Foundational; uses persisted
  conversation data and staff auth but should not block User Story 1 delivery
- **User Story 3 (P3)**: Builds on the chat generation flow from User Story 1
  and should be implemented after that baseline exists

### Within Each User Story

- Tests required to validate the story MUST be written and fail before
  implementation
- Repository and model tasks precede services
- Services precede routes and UI integration
- Backend completion precedes widget wiring for each story
- Story completion and independent validation happen before moving to the next
  priority

### Parallel Opportunities

- `T003`, `T004`, and `T005` can run in parallel during setup
- `T007` through `T011` and `T013` through `T014` can run in parallel after the
  workspace exists
- Test tasks inside each story phase marked `[P]` can run in parallel
- Repository and UI component tasks in each story marked `[P]` can run in
  parallel when they touch different files

---

## Parallel Example: User Story 1

```text
Task: "Add contract tests for widget session and message endpoints in apps/backend/tests/contract/test-widget-sessions-contract.ts"
Task: "Add backend integration tests for conversation create, resume, fallback, and expiry behavior in apps/backend/tests/integration/test-widget-chat-flow.ts"
Task: "Add widget integration tests for open, send, refresh, and resume behavior in apps/widget/tests/integration/test-chat-widget-flow.ts"
Task: "Implement ConversationSession and Message repositories in apps/backend/src/storage/repositories/conversation-session-repository.ts and apps/backend/src/storage/repositories/message-repository.ts"
Task: "Implement widget state hooks and transcript UI in apps/widget/src/hooks/use-chat-session.ts, apps/widget/src/components/chat-widget.tsx, and apps/widget/src/components/message-list.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. Stop and validate User Story 1 independently
5. Demo the embeddable widget MVP on a local host page

### Incremental Delivery

1. Complete Setup and Foundational
2. Add User Story 1, validate visitor chat and browser resume
3. Add User Story 2, validate staff SSO transcript review
4. Add User Story 3, validate retrieval logging and budget fallback behavior
5. Finish cross-cutting hardening and quickstart validation

### Parallel Team Strategy

1. Team completes Setup and Foundational together
2. Once Foundational is done:
   Developer A: User Story 1 backend and widget chat flow
   Developer B: User Story 2 staff review and auth flows
   Developer C: User Story 3 retrieval and usage controls after User Story 1
   backend baseline lands
3. Integrate and validate each story independently before polish

---

## Notes

- `[P]` tasks are different files with no dependencies
- `[US1]`, `[US2]`, and `[US3]` labels map tasks to user stories for
  traceability
- Every story includes explicit automated verification tasks because the spec
  requires no fake features without tests
- Use exact file paths when expanding or splitting tasks during implementation
- Stop at each checkpoint and validate the story independently before moving on
