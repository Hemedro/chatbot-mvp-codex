# Feature Specification: Chat Widget MVP

**Feature Branch**: `001-chat-widget-mvp`
**Created**: 2026-03-12
**Status**: Draft
**Input**: User description: "Build a production-shaped MVP in a TypeScript
monorepo with a backend-first embeddable floating widget, OpenRouter-based
chat, PostgreSQL chat logs, vector store abstraction, low-cost token usage, and
no fake features without tests."

## Clarifications

### Session 2026-03-12

- Q: How should internal transcript review access be authenticated? -> A: Staff
  SSO login required.
- Q: How should a visitor conversation resume after refresh or reopen? -> A:
  Resume from browser on the same device.
- Q: How long should conversations be retained? -> A: Retain conversations for
  30 days.
- Q: What should happen when a reply would exceed the token budget? -> A:
  Return a fallback answer immediately.

## Scope Boundaries

- This MVP is production-shaped, meaning it uses real authentication, real
  persistence, real cost controls, and reviewable operational data rather than
  demo-only shortcuts.
- This MVP is intentionally limited to a single tenant, a single internal staff
  review team, and one embeddable floating widget surface.
- Visitor accounts, multi-tenant administration, human handoff workflows,
  advanced analytics dashboards, and localization are out of scope for this
  release.

## User Scenarios & Testing *(mandatory)*

Every user story MUST include enough detail to support independent validation.
If a story cannot be tested on its own, refine the slice before planning.
Stories for this repository MUST preserve a production-shaped MVP, backend-first
delivery order, and the embeddable floating widget integration path.

### User Story 1 - Start a Website Chat (Priority: P1)

A website visitor opens the floating widget, asks a question, and receives a
useful conversational response without leaving the page.

**Why this priority**: This is the core user value of the MVP. Without a working
visitor chat flow, the product does not exist.

**Independent Test**: Embed the widget on a test page, start a new conversation,
send a question, and verify that the visitor receives a response and the
conversation appears in the stored chat history.

**Acceptance Scenarios**:

1. **Given** a site visitor is on a page with the widget installed, **When**
   they open the widget and send their first message, **Then** the system starts
   a conversation, returns a response in the widget, and stores the exchange.
2. **Given** a site visitor already has an active conversation, **When** they
   send a follow-up message, **Then** the widget shows the new response within
   the same conversation history.
3. **Given** the service cannot generate a response, **When** the visitor sends
   a message, **Then** the widget shows a clear fallback message and preserves
   the submitted message in the conversation record.
4. **Given** a visitor refreshes the page or reopens the widget on the same
   device, **When** the prior conversation is still within the retention window,
   **Then** the widget restores that conversation history for continued use.
5. **Given** a visitor tries to resume a conversation after the 30-day
   retention window has expired, **When** they reopen the widget, **Then** the
   system starts a new conversation and does not restore expired transcript
   history.
6. **Given** a visitor submits a message while a prior reply is still pending,
   **When** the widget receives the second action, **Then** the widget prevents
   duplicate in-flight submission and tells the visitor to wait for the current
   reply state to finish.

---

### User Story 2 - Review Conversation History (Priority: P2)

A team member reviews stored conversations so they can monitor quality, inspect
customer questions, and confirm the product is working in production-like use.

**Why this priority**: A production-shaped MVP needs operational visibility into
real conversations, not just a front-end demo.

**Independent Test**: Generate at least one conversation through the widget and
verify that a team member can retrieve the stored conversation history with
message order, timestamps, and session-level context.

**Acceptance Scenarios**:

1. **Given** one or more visitor conversations exist, **When** a team member
   loads the conversation history view, **Then** they can see each conversation
   with host domain, conversation status, last activity time, and transcript
   availability.
2. **Given** a conversation contains both visitor and assistant messages,
   **When** a team member opens that conversation, **Then** they can distinguish
   message roles, review the full transcript, and inspect associated usage and
   retrieval details on the transcript detail view.
3. **Given** no retained conversations are available, **When** a team member
   loads the conversation history view, **Then** the system shows an explicit
   empty state explaining that no retained conversations are currently
   available.
4. **Given** a team member is not authenticated through staff SSO, **When**
   they request transcript review, **Then** the system blocks access and sends
   them to sign in rather than showing review data.

---

### User Story 3 - Control Retrieval and Cost Behavior (Priority: P3)

A product operator verifies that the assistant uses approved knowledge sources
through an abstraction layer and stays within the intended cost envelope for
routine conversations.

**Why this priority**: The MVP must be economically viable and able to evolve
its retrieval backend without reworking product behavior.

**Independent Test**: Run a conversation against a known knowledge source,
capture the retrieval path and usage records, and verify that token usage stays
within the defined budget for the test scenario.

**Acceptance Scenarios**:

1. **Given** approved knowledge content is available, **When** a visitor asks a
   relevant question, **Then** the assistant can use retrieved context to answer
   without exposing internal retrieval details to the visitor.
2. **Given** a conversation would exceed the configured token budget, **When**
   the assistant prepares a response, **Then** the system returns a fallback
   answer immediately and records that the budget control was triggered.
3. **Given** retrieval does not find useful approved knowledge content, **When**
   the assistant still needs to answer, **Then** the system returns a safe
   fallback answer without claiming unsupported sourced knowledge.

---

## Embed & Review Rules

- The widget is embedded with a host-page script and a minimal initialization
  payload containing a public widget identifier, the backend API base URL, and
  the host page URL or domain context.
- If no custom mount target is provided, the widget launches as a default
  floating control in the page corner.
- On first successful widget open, the system creates a browser session key,
  stores it in browser-local storage on the same device, and reuses it for
  resume until the conversation expires, is cleared, or storage is removed.
- Transcript review has two views only in the MVP:
  a conversation list view and a transcript detail view.
- The list view shows summary metadata only.
  The detail view shows full transcript content plus usage and retrieval
  details by default.

### Edge Cases

- A visitor closes and reopens the widget during an active conversation.
- A visitor refreshes the page after sending a message but before reading the
  response.
- A visitor sends repeated messages quickly before the prior response finishes.
- The response provider is temporarily unavailable when a message is submitted.
- PostgreSQL is unavailable when a new widget session or message should be
  stored.
- Staff SSO is unavailable when transcript review access is requested.
- Stored conversation history is requested for a conversation with partial or
  failed assistant replies.
- Retrieval returns no useful knowledge for a question that still needs a safe
  answer.
- Token cost for a response exceeds the configured budget threshold.
- A visitor asks a question whose answer would exceed the allowed token budget.
- A visitor tries to resume a conversation after the 30-day retention window.
- A conversation reaches the 30-day retention boundary and is no longer
  eligible for resume or review.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST provide an embeddable floating widget that lets a
  website visitor start, continue, and close a conversation without leaving the
  host page.
- **FR-001a**: The embeddable widget MUST support initialization with a public
  widget identifier, backend API base URL, and host page context, and it MUST
  default to a floating launcher when no custom mount target is supplied.
- **FR-002**: The system MUST create a persistent conversation record for each
  widget session and associate all messages with that conversation.
- **FR-002a**: The system MUST retain conversation records for 30 days from the
  most recent message timestamp.
- **FR-002b**: The system MUST generate a browser session key on first
  successful widget open, store it on the same browser and device, and reuse it
  to restore the matching conversation until the session expires or local
  storage is cleared.
- **FR-002c**: The system MUST treat conversations older than 30 days as
  expired, prevent further resume of those conversations, and remove them from
  normal transcript review after retention enforcement runs.
- **FR-003**: The system MUST return assistant responses inside the widget for
  both first-turn and follow-up questions.
- **FR-003a**: The system MUST resume an existing conversation for the same
  browser on the same device when the visitor refreshes or reopens the widget
  within the 30-day retention window.
- **FR-003b**: The system MUST start a new conversation instead of restoring an
  expired or unavailable prior conversation and MUST make that reset clear in
  the widget.
- **FR-003c**: The system MUST prevent more than one in-flight visitor message
  submission per conversation and MUST show a wait state while a reply is still
  pending.
- **FR-004**: The system MUST preserve submitted visitor messages even when a
  response cannot be generated.
- **FR-004a**: If the response provider is unavailable but the conversation can
  still be stored, the system MUST preserve the visitor message and return the
  standard fallback response instead of fabricating an answer.
- **FR-004b**: If PostgreSQL is unavailable, the system MUST not claim the
  conversation or message was stored and MUST show an explicit service
  unavailable state.
- **FR-005**: The system MUST allow an internal team member to review stored
  conversation transcripts in chronological order.
- **FR-005a**: The system MUST require staff SSO authentication before any
  internal team member can access transcript review capabilities.
- **FR-005b**: The transcript review list view MUST show retained conversations
  with host domain, status, last activity time, and whether a transcript detail
  view is available.
- **FR-005c**: The transcript detail view MUST show the full ordered transcript
  with message roles, timestamps, fallback state, and related usage and
  retrieval details by default.
- **FR-005d**: The transcript review list MUST show an explicit empty state when
  no retained conversations are available.
- **FR-005e**: Staff SSO review sessions MUST expire after at most 8 hours of
  inactivity, support explicit logout, and deny unauthenticated access without
  bypass behavior.
- **FR-006**: The system MUST run within a TypeScript monorepo and preserve a
  backend-first architecture with an embeddable floating widget.
- **FR-007**: The system MUST use OpenRouter for model calls and PostgreSQL for
  chat log storage.
- **FR-007a**: If OpenRouter is unavailable, the system MUST return the standard
  fallback response path rather than attempt a hidden alternate provider.
- **FR-007b**: If the staff identity provider is unavailable, the system MUST
  block transcript review access and show an explicit sign-in unavailable state.
- **FR-008**: The system MUST keep retrieval and vector store operations behind
  an abstraction so the backing provider can change without redefining product
  behavior.
- **FR-008a**: Approved knowledge content in the MVP MUST be limited to
  operator-curated FAQs, documents, and snippets loaded into the managed
  retrieval source list.
- **FR-008b**: If retrieval finds no useful approved knowledge content, the
  system MUST return a safe fallback response rather than imply unsupported
  sourced knowledge.
- **FR-009**: The system MUST define and enforce a low-cost token usage policy
  for routine conversations, including how budget overruns are handled and
  recorded.
- **FR-009a**: The low-cost token usage policy MUST use one small-model response
  attempt per visitor message, no paid retry escalation, and an explicit
  per-reply budget threshold that triggers immediate fallback when exceeded.
- **FR-009b**: The system MUST record whether a request stayed within budget or
  triggered fallback because of estimated or actual budget breach.
- **FR-009c**: The system MUST return a fallback answer immediately when a
  response would exceed the configured token budget instead of retrying with a
  more expensive flow.
- **FR-010**: The system MUST record the data needed to inspect whether
  retrieval was used and whether token-budget controls were triggered.
- **FR-010a**: Transcript detail review MUST include, by default, whether
  retrieval was used, which approved sources were referenced, the fallback
  reason if any, the model route, token counts, and budget outcome for each
  assistant turn where available.
- **FR-010b**: The system MUST emit reviewable operational records for provider
  failures, staff review access denials, retrieval usage, and token-budget
  events.
- **FR-011**: The system MUST provide a clear user-facing fallback response when
  the assistant cannot complete a reply.
- **FR-011a**: The standard fallback response MUST tell the visitor that the
  assistant could not answer right now, confirm their message was received when
  storage succeeded, avoid fabricated guidance, and invite them to try again
  later.
- **FR-012**: The system MUST not represent a feature as complete unless tests
  verify the claimed behavior.

### Glossary

- **Conversation Session**: The resumable browser-linked chat session that owns
  a transcript and expires after 30 days from the most recent message.
- **Message**: A single visitor, assistant, or system turn within a conversation
  session.
- **Chat Transcript**: The ordered collection of messages shown during review
  for one conversation session.
- **Transcript Review**: The staff-only list and detail views used to inspect
  retained conversations and their operational metadata.

### Key Entities *(include if feature involves data)*

- **Conversation Session**: A single visitor chat session associated with the
  host page, widget state, timestamps, and conversation status.
- **Message**: A single entry in a conversation transcript with role, content,
  timestamp, delivery status, and any usage or fallback markers.
- **Chat Transcript**: The ordered set of messages that makes up a conversation
  and is available for internal review.
- **Knowledge Source Reference**: A link between a conversation turn and the
  retrieved context used to answer it, without exposing internal implementation
  details to the visitor.
- **Usage Record**: A record of response-cost signals such as estimated token
  spend, budget threshold events, and fallback decisions.

## Requirement Mapping

- **User Story 1** covers FR-001 through FR-004b and FR-011 through FR-011a.
- **User Story 2** covers FR-005 through FR-005e and FR-010 through FR-010b.
- **User Story 3** covers FR-007 through FR-009b and FR-010 through FR-010b.
- **SC-001** validates first-turn latency for User Story 1.
- **SC-002** validates transcript review completeness and review quality for
  User Story 2.
- **SC-003** validates budget-triggered fallback behavior for User Story 3.
- **SC-004** validates the full widget flow from embedding to response delivery.

## Assumptions

- The MVP targets a single internal team that can review chat transcripts.
- Visitor access to the widget does not require the visitor to create an
  account.
- Internal review access uses staff SSO on a staff-only surface in the first
  release.
- Conversation history remains available for widget resume and staff review for
  30 days after the most recent message in the session.
- Single-tenant operation and staff-only review are intentional MVP scope
  boundaries, not hidden implementation shortcuts.
- Platform constraints mandated by the current project constitution are in scope
  for this feature and are treated as product requirements rather than optional
  implementation choices.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time visitor can open the widget, send a question, and
  receive an initial response in under 10 seconds in at least 95% of successful
  test runs.
- **SC-001a**: At least 95% of successful follow-up messages in an existing
  conversation receive a response or defined fallback state in under 10 seconds.
- **SC-002**: At least 95% of successful widget conversations are stored and can
  be reviewed by an internal team member as complete chronological transcripts
  with message roles, timestamps, fallback state, and usage metadata.
- **SC-002a**: At least 95% of transcript review list and detail loads complete
  in under 2 seconds for retained 30-day data in the MVP environment.
- **SC-003**: In scripted budget-control test scenarios, 100% of over-budget
  requests trigger the defined low-cost behavior, produce a recorded usage
  event, and avoid a second paid model attempt.
- **SC-004**: The MVP can be embedded on a host page and complete a full
  question-and-response flow without manual developer intervention in at least 9
  out of 10 acceptance test runs.
