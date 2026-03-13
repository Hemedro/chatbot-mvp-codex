import { describe, expect, it } from "vitest";
import { createMessageResponseSchema } from "@chat-widget/shared/contracts/chat";

describe("usage metadata contract", () => {
  it("accepts assistant response payloads with usage metadata", () => {
    const now = new Date().toISOString();
    const payload = createMessageResponseSchema.parse({
      visitorMessage: {
        id: "d37287c4-7a03-49c3-af6f-2eb8d130f494",
        conversationSessionId: "9b1de4c6-0f16-4ce4-964d-df6341d22676",
        role: "visitor",
        content: "pricing faq",
        status: "accepted",
        createdAt: now,
        retrievalUsed: false,
        fallbackReason: "none",
      },
      assistantMessage: {
        id: "889d7569-beac-44ed-9535-1283f6a2fa2e",
        conversationSessionId: "9b1de4c6-0f16-4ce4-964d-df6341d22676",
        role: "assistant",
        content: "Pricing details are available.",
        status: "completed",
        createdAt: now,
        retrievalUsed: true,
        fallbackReason: "none",
      },
      usage: {
        provider: "openrouter",
        modelRoute: "openrouter/auto",
        promptTokens: 12,
        completionTokens: 24,
        estimatedCostUsd: 0.001,
        budgetThreshold: 400,
        budgetOutcome: "within_budget",
      },
    });

    expect(payload.assistantMessage.retrievalUsed).toBe(true);
  });
});
