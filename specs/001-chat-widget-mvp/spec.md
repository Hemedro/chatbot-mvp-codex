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
   and its associated messages in chronological order.
2. **Given** a conversation contains both visitor and assistant messages,
   **When** a team member opens that conversation, **Then** they can distinguish
   message roles and review the full transcript.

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

---

### Edge Cases

- A visitor closes and reopens the widget during an active conversation.
- A visitor refreshes the page after sending a message but before reading the
  response.
- A visitor sends repeated messages quickly before the prior response finishes.
- The response provider is temporarily unavailable when a message is submitted.
- Stored conversation history is requested for a conversation with partial or
  failed assistant replies.
- Retrieval returns no useful knowledge for a question that still needs a safe
  answer.
- Token cost for a response exceeds the configured budget threshold.
- A visitor asks a question whose answer would exceed the allowed token budget.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST provide an embeddable floating widget that lets a
  website visitor start, continue, and close a conversation without leaving the
  host page.
- **FR-002**: The system MUST create a persistent conversation record for each
  widget session and associate all messages with that conversation.
- **FR-002a**: The system MUST retain conversation records for 30 days from the
  most recent message timestamp.
- **FR-003**: The system MUST return assistant responses inside the widget for
  both first-turn and follow-up questions.
- **FR-003a**: The system MUST resume an existing conversation for the same
  browser on the same device when the visitor refreshes or reopens the widget
  within the supported retention window.
- **FR-004**: The system MUST preserve submitted visitor messages even when a
  response cannot be generated.
- **FR-005**: The system MUST allow an internal team member to review stored
  conversation transcripts in chronological order.
- **FR-005a**: The system MUST require staff SSO authentication before any
  internal team member can access transcript review capabilities.
- **FR-006**: The system MUST run within a TypeScript monorepo and preserve a
  backend-first architecture with an embeddable floating widget.
- **FR-007**: The system MUST use OpenRouter for model calls and PostgreSQL for
  chat log storage.
- **FR-008**: The system MUST keep retrieval and vector store operations behind
  an abstraction so the backing provider can change without redefining product
  behavior.
- **FR-009**: The system MUST define and enforce a low-cost token usage policy
  for routine conversations, including how budget overruns are handled and
  recorded.
- **FR-009a**: The system MUST return a fallback answer immediately when a
  response would exceed the configured token budget instead of retrying with a
  more expensive flow.
- **FR-010**: The system MUST record the data needed to inspect whether
  retrieval was used and whether token-budget controls were triggered.
- **FR-011**: The system MUST provide a clear user-facing fallback response when
  the assistant cannot complete a reply.
- **FR-012**: The system MUST not represent a feature as complete unless tests
  verify the claimed behavior.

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

## Assumptions

- The MVP targets a single internal team that can review chat transcripts.
- Visitor access to the widget does not require the visitor to create an
  account.
- Internal review access uses staff SSO on a staff-only surface in the first
  release.
- Conversation history remains available for widget resume and staff review for
  30 days after the most recent message in the session.
- Platform constraints mandated by the current project constitution are in scope
  for this feature and are treated as product requirements rather than optional
  implementation choices.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time visitor can open the widget, send a question, and
  receive an initial response in under 10 seconds in at least 95% of successful
  test runs.
- **SC-002**: At least 95% of successful widget conversations are stored and can
  be reviewed as complete chronological transcripts by an internal team member.
- **SC-003**: In scripted budget-control test scenarios, 100% of over-budget
  requests trigger the defined low-cost behavior and produce a recorded usage
  event.
- **SC-004**: The MVP can be embedded on a host page and complete a full
  question-and-response flow without manual developer intervention in at least 9
  out of 10 acceptance test runs.
