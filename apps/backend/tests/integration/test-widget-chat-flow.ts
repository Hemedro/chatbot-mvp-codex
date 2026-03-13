import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../src/app.js";

describe("widget chat flow", () => {
  const app = buildApp();

  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("creates and restores sessions", async () => {
    const createResponse = await app.inject({
      method: "POST",
      url: "/api/widget/sessions",
      payload: {
        browserSessionKey: `chat-browser-${randomUUID()}`,
        hostDomain: "example.com",
        hostPageUrl: "https://example.com/help",
      },
    });

    expect(createResponse.statusCode).toBe(201);

    const created = createResponse.json();
    const restoreResponse = await app.inject({
      method: "POST",
      url: "/api/widget/sessions",
      payload: {
        browserSessionKey: created.session.browserSessionKey,
        hostDomain: "example.com",
        hostPageUrl: "https://example.com/help",
      },
    });

    expect(restoreResponse.statusCode).toBe(201);
    expect(restoreResponse.json().session.id).toBe(created.session.id);
  });

  it("creates visitor and assistant messages", async () => {
    const session = await app.inject({
      method: "POST",
      url: "/api/widget/sessions",
      payload: {
        browserSessionKey: `chat-browser-${randomUUID()}`,
        hostDomain: "example.com",
        hostPageUrl: "https://example.com/pricing",
      },
    });

    const response = await app.inject({
      method: "POST",
      url: `/api/widget/sessions/${session.json().session.id}/messages`,
      payload: {
        content: "Can you help me?",
      },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json().assistantMessage.role).toBe("assistant");
  });
});
