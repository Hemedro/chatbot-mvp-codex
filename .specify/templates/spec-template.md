# Feature Specification: [FEATURE NAME]

**Feature Branch**: `[###-feature-name]`
**Created**: [DATE]
**Status**: Draft
**Input**: User description: "$ARGUMENTS"

## User Scenarios & Testing *(mandatory)*

<!--
  IMPORTANT: User stories should be PRIORITIZED as user journeys ordered by
  importance. Each user story/journey must be INDEPENDENTLY TESTABLE, meaning if
  you implement just ONE of them, you should still have a viable MVP that
  delivers value.

  Assign priorities (P1, P2, P3, etc.) to each story, where P1 is the most
  critical. Think of each story as a standalone slice of functionality that can
  be:
  - Developed independently
  - Tested independently
  - Deployed independently
  - Demonstrated to users independently
-->

Every user story MUST include enough detail to support independent validation.
If a story cannot be tested on its own, refine the slice before planning.
Stories for this repository MUST preserve a production-shaped MVP, backend-first
delivery order, and the embeddable floating widget integration path.

### User Story 1 - [Brief Title] (Priority: P1)

[Describe this user journey in plain language]

**Why this priority**: [Explain the value and why it has this priority level]

**Independent Test**: [Describe how this can be tested independently]

**Acceptance Scenarios**:

1. **Given** [initial state], **When** [action], **Then** [expected outcome]
2. **Given** [initial state], **When** [action], **Then** [expected outcome]

---

### User Story 2 - [Brief Title] (Priority: P2)

[Describe this user journey in plain language]

**Why this priority**: [Explain the value and why it has this priority level]

**Independent Test**: [Describe how this can be tested independently]

**Acceptance Scenarios**:

1. **Given** [initial state], **When** [action], **Then** [expected outcome]

---

### User Story 3 - [Brief Title] (Priority: P3)

[Describe this user journey in plain language]

**Why this priority**: [Explain the value and why it has this priority level]

**Independent Test**: [Describe how this can be tested independently]

**Acceptance Scenarios**:

1. **Given** [initial state], **When** [action], **Then** [expected outcome]

---

[Add more user stories as needed, each with an assigned priority]

### Edge Cases

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right edge cases.
-->

- What happens when [boundary condition]?
- How does system handle [error scenario]?
- What observable signal or error message confirms the failure was handled
  correctly?
- What happens when token cost exceeds budget or the selected LLM/provider path
  is unavailable?

## Requirements *(mandatory)*

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right functional requirements.
-->

### Functional Requirements

- **FR-001**: System MUST [specific capability]
- **FR-002**: System MUST [specific capability]
- **FR-003**: Users MUST be able to [key interaction]
- **FR-004**: System MUST [data requirement]
- **FR-005**: System MUST [behavior]
- **FR-006**: System MUST run within a TypeScript monorepo and preserve a
  backend-first architecture with an embeddable floating widget.
- **FR-007**: System MUST use OpenRouter for LLM calls and PostgreSQL for chat
  logs.
- **FR-008**: System MUST keep vector store operations behind an abstraction.
- **FR-009**: System MUST define how token usage is minimized and measured.
- **FR-010**: System MUST not mark any feature complete without tests proving
  the claimed behavior.

*Example of marking unclear requirements:*

- **FR-011**: System MUST authenticate users via
  [NEEDS CLARIFICATION: auth method not specified]
- **FR-012**: System MUST retain user data for
  [NEEDS CLARIFICATION: retention period not specified]

Only include requirements that can be validated. Move open questions into
`NEEDS CLARIFICATION` markers instead of assuming implementation details.

### Key Entities *(include if feature involves data)*

- **[Entity 1]**: [What it represents, key attributes without implementation]
- **[Entity 2]**: [What it represents, relationships to other entities]

## Success Criteria *(mandatory)*

<!--
  ACTION REQUIRED: Define measurable success criteria.
  These must be technology-agnostic and measurable.
-->

### Measurable Outcomes

- **SC-001**: [Measurable metric]
- **SC-002**: [Measurable metric]
- **SC-003**: [User or operator success metric]
- **SC-004**: [Business or operational metric]

Success criteria MUST be technology-agnostic, measurable, and tied to user
value or operational outcomes.
