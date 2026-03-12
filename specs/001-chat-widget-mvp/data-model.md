# Data Model: Chat Widget MVP

## ConversationSession

**Purpose**: Represents one visitor conversation that the widget can resume for
up to 30 days and that staff can review.

**Fields**:
- `id`: UUID, primary identifier
- `browserSessionKey`: string, stable browser-side resume key
- `status`: enum (`active`, `fallback_only`, `closed`, `expired`)
- `hostDomain`: string
- `hostPageUrl`: string
- `startedAt`: timestamp
- `lastMessageAt`: timestamp
- `expiresAt`: timestamp
- `lastMessageId`: UUID, nullable

**Validation rules**:
- `browserSessionKey` must be present for resumable widget sessions.
- `expiresAt` must equal `lastMessageAt + 30 days`.
- `status=expired` forbids new message writes.

**Relationships**:
- One `ConversationSession` has many `Message` records.
- One `ConversationSession` has many `UsageRecord` records.

**State transitions**:
- `active -> fallback_only` when token budget or upstream availability prevents
  normal assistant completion but session remains open.
- `active|fallback_only -> closed` when session is explicitly ended.
- `active|fallback_only|closed -> expired` when the retention window is reached.

## Message

**Purpose**: Stores each user or assistant turn in the transcript.

**Fields**:
- `id`: UUID
- `conversationSessionId`: UUID, foreign key
- `role`: enum (`visitor`, `assistant`, `system`)
- `content`: text
- `status`: enum (`accepted`, `completed`, `fallback`, `failed`)
- `createdAt`: timestamp
- `replyToMessageId`: UUID, nullable
- `retrievalUsed`: boolean
- `fallbackReason`: enum (`token_budget`, `provider_unavailable`, `safety`, `none`)

**Validation rules**:
- `content` cannot be empty.
- `fallbackReason` must be non-`none` when `status=fallback`.
- `retrievalUsed=true` requires at least one linked `KnowledgeSourceReference`.

**Relationships**:
- Many `Message` records belong to one `ConversationSession`.
- One `Message` may have many `KnowledgeSourceReference` records.
- One `Message` may have one or more `UsageRecord` records associated with its
  generation path.

## KnowledgeSourceReference

**Purpose**: Records which retrieved context informed an assistant turn.

**Fields**:
- `id`: UUID
- `messageId`: UUID, foreign key
- `sourceType`: enum (`document`, `faq`, `snippet`)
- `sourceKey`: string
- `matchScore`: decimal
- `excerpt`: text
- `createdAt`: timestamp

**Validation rules**:
- `matchScore` must be between `0` and `1`.
- `excerpt` should be capped to a safe review length.

**Relationships**:
- Many `KnowledgeSourceReference` records belong to one `Message`.

## UsageRecord

**Purpose**: Tracks cost-control and operational signals for assistant
generation attempts.

**Fields**:
- `id`: UUID
- `conversationSessionId`: UUID, foreign key
- `messageId`: UUID, nullable foreign key
- `provider`: string
- `modelRoute`: string
- `promptTokens`: integer
- `completionTokens`: integer
- `estimatedCostUsd`: decimal
- `budgetThreshold`: integer
- `budgetOutcome`: enum (`within_budget`, `fallback_triggered`)
- `createdAt`: timestamp

**Validation rules**:
- Token counts must be `>= 0`.
- `budgetOutcome=fallback_triggered` requires `estimatedCostUsd` or token totals
  showing threshold breach.

**Relationships**:
- Many `UsageRecord` records belong to one `ConversationSession`.
- `UsageRecord` may reference the assistant `Message` it describes.

## StaffReviewer

**Purpose**: Represents an authenticated internal user who can inspect
transcripts.

**Fields**:
- `id`: UUID
- `ssoSubject`: string, unique
- `email`: string
- `displayName`: string
- `lastLoginAt`: timestamp

**Validation rules**:
- `ssoSubject` must be unique.
- `email` must match the approved internal domain policy.

**Relationships**:
- `StaffReviewer` accesses `ConversationSession` records through read-only audit
  flows rather than direct ownership.
