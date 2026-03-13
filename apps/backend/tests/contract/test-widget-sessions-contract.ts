import { describe, expect, it } from "vitest";
import { createMessageRequestSchema, createSessionRequestSchema } from "@chat-widget/shared/contracts/chat";

describe("widget session contract", () => {
  it("accepts valid widget session creation input", () => {
    const payload = createSessionRequestSchema.parse({
      browserSessionKey: "browser-session-1",
      hostDomain: "example.com",
      hostPageUrl: "https://example.com/support",
    });

    expect(payload.hostDomain).toBe("example.com");
  });

  it("accepts valid widget message input", () => {
    const payload = createMessageRequestSchema.parse({
      content: "Hello world",
    });

    expect(payload.content).toBe("Hello world");
  });
});
