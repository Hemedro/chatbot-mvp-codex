import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../src/app.js";

describe("retrieval and budget control", () => {
  const app = buildApp();

  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("records retrieval-backed answers", async () => {
    const session = await app.inject({
      method: "POST",
      url: "/api/widget/sessions",
      payload: {
        browserSessionKey: `retrieval-${randomUUID()}`,
        hostDomain: "example.com",
        hostPageUrl: "https://example.com/pricing",
      },
    });

    const response = await app.inject({
      method: "POST",
      url: `/api/widget/sessions/${session.json().session.id}/messages`,
      payload: {
        content: "pricing faq",
      },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json().assistantMessage.retrievalUsed).toBe(true);
  });

  it("triggers immediate fallback when the budget is exceeded", async () => {
    const session = await app.inject({
      method: "POST",
      url: "/api/widget/sessions",
      payload: {
        browserSessionKey: `budget-${randomUUID()}`,
        hostDomain: "example.com",
        hostPageUrl: "https://example.com/support",
      },
    });

    const oversizedPrompt = "token ".repeat(2000);
    const response = await app.inject({
      method: "POST",
      url: `/api/widget/sessions/${session.json().session.id}/messages`,
      payload: {
        content: oversizedPrompt,
      },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json().assistantMessage.status).toBe("fallback");
    expect(response.json().usage.budgetOutcome).toBe("fallback_triggered");
  });
});
