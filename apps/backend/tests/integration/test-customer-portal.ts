import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../src/app.js";

describe("customer portal", () => {
  const app = buildApp();

  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("signs up a customer and returns a dashboard with embed config", async () => {
    const email = `owner-${randomUUID()}@example.com`;
    const signup = await app.inject({
      method: "POST",
      url: "/api/customer/auth/signup",
      payload: {
        companyName: "Acme Support",
        email,
        password: "customer-pass",
      },
    });

    expect(signup.statusCode).toBe(201);
    expect(signup.json().customerKey).toContain("acme-support");

    const dashboard = await app.inject({
      method: "GET",
      url: "/api/customer/dashboard",
      headers: {
        cookie: signup.headers["set-cookie"] as string,
      },
    });

    expect(dashboard.statusCode).toBe(200);
    expect(dashboard.json().embedSnippet).toContain("window.ChatWidgetMvp?.bootstrap");
    expect(dashboard.json().session.email).toBe(email);
  });

  it("stores customer knowledge documents and limits conversations to that customer", async () => {
    const email = `beta-${randomUUID()}@example.com`;
    const signup = await app.inject({
      method: "POST",
      url: "/api/customer/auth/signup",
      payload: {
        companyName: "Beta Docs",
        email,
        password: "customer-pass",
      },
    });

    const cookie = signup.headers["set-cookie"] as string;
    const customerKey = signup.json().customerKey as string;

    const document = await app.inject({
      method: "POST",
      url: "/api/customer/knowledge-documents",
      headers: {
        cookie,
      },
      payload: {
        sourceType: "document",
        sourceKey: "onboarding-guide",
        title: "Onboarding guide",
        content: "Beta customers receive onboarding workshops and weekly check-ins.",
        tags: ["onboarding", "support"],
      },
    });

    expect(document.statusCode).toBe(201);
    expect(document.json().sourceKey).toBe("onboarding-guide");

    const updatedDocument = await app.inject({
      method: "POST",
      url: "/api/customer/knowledge-documents",
      headers: {
        cookie,
      },
      payload: {
        sourceType: "document",
        sourceKey: "refund-policy",
        title: "Refund policy",
        content:
          "Beta customers get a 21-day refund window on first purchases. Approved refunds are processed within 5 business days.",
        tags: ["refund", "billing", "policy"],
      },
    });

    expect(updatedDocument.statusCode).toBe(201);

    const session = await app.inject({
      method: "POST",
      url: "/api/widget/sessions",
      payload: {
        browserSessionKey: `customer-portal-${randomUUID()}`,
        customerKey,
        hostDomain: "beta.example.com",
        hostPageUrl: "https://beta.example.com/help",
      },
    });

    const conversationId = session.json().session.id as string;
    await app.inject({
      method: "POST",
      url: `/api/widget/sessions/${conversationId}/messages`,
      payload: {
        content: "What is the refund policy?",
      },
    });

    const dashboard = await app.inject({
      method: "GET",
      url: "/api/customer/dashboard",
      headers: {
        cookie,
      },
    });

    expect(dashboard.statusCode).toBe(200);
    expect(dashboard.json().knowledgeDocuments.length).toBeGreaterThan(0);
    expect(dashboard.json().conversations.some((item: { id: string }) => item.id === conversationId)).toBe(
      true,
    );

    const conversation = await app.inject({
      method: "GET",
      url: `/api/customer/conversations/${conversationId}`,
      headers: {
        cookie,
      },
    });

    expect(conversation.statusCode).toBe(200);
    expect(conversation.json().session.customerKey).toBe(customerKey);
    expect(conversation.json().messages.length).toBe(2);
    expect(conversation.json().messages[1].content).toContain("21-day");
    expect(conversation.json().references[1].items[0].sourceKey).toBe("refund-policy");
    expect(conversation.json().usage.length).toBeGreaterThan(0);
    expect(dashboard.json().embedConfig.widgetId).toBe(signup.json().widgetId);
    expect(dashboard.json().embedSnippet).toContain("script src=");

    const deleted = await app.inject({
      method: "DELETE",
      url: `/api/customer/knowledge-documents/${document.json().id}`,
      headers: {
        cookie,
      },
    });

    expect(deleted.statusCode).toBe(200);
    expect(deleted.json().deleted).toBe(true);
  });

  it("rate limits repeated failed customer logins", async () => {
    const email = `rate-limit-${randomUUID()}@example.com`;
    await app.inject({
      method: "POST",
      url: "/api/customer/auth/signup",
      payload: {
        companyName: "Lockout Test",
        email,
        password: "customer-pass",
      },
    });

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const response = await app.inject({
        method: "POST",
        url: "/api/customer/auth/login",
        payload: {
          email,
          password: "wrong-pass",
        },
      });

      expect(response.statusCode).toBe(401);
    }

    const locked = await app.inject({
      method: "POST",
      url: "/api/customer/auth/login",
      payload: {
        email,
        password: "wrong-pass",
      },
    });

    expect(locked.statusCode).toBe(429);
    expect(locked.json().error).toBe("customer_auth_rate_limited");
  });
});
