import { describe, expect, it } from "vitest";
import { conversationSummarySchema, transcriptUsageSchema } from "@chat-widget/shared/contracts/admin";

describe("admin conversation contract", () => {
  it("accepts conversation summary payloads", () => {
    const payload = conversationSummarySchema.parse({
      id: "6f7c7c4e-45db-4aa9-92d5-669eaf5e9358",
      hostDomain: "example.com",
      lastMessageAt: new Date().toISOString(),
      status: "active",
    });

    expect(payload.status).toBe("active");
  });

  it("accepts transcript usage payloads", () => {
    const payload = transcriptUsageSchema.parse({
      provider: "openrouter",
      modelRoute: "openrouter/auto",
      budgetOutcome: "within_budget",
    });

    expect(payload.provider).toBe("openrouter");
  });
});
