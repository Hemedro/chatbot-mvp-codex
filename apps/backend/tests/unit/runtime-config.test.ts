import { describe, expect, it } from "vitest";
import { loadBackendRuntimeConfig } from "../../src/config/runtime.js";

describe("loadBackendRuntimeConfig", () => {
  it("applies safe defaults for local development", () => {
    const config = loadBackendRuntimeConfig({});

    expect(config.port).toBe(3000);
    expect(config.databaseUrl).toBeNull();
    expect(config.openRouterApiKey).toBeNull();
    expect(config.openRouterModel).toBe("openrouter/auto");
    expect(config.chatRetentionDays).toBe(30);
  });

  it("normalizes configured values from the environment", () => {
    const config = loadBackendRuntimeConfig({
      PORT: "4010",
      DATABASE_URL: "postgres://user:pass@localhost:5432/chat_widget",
      OPENROUTER_API_KEY: "sk-or-demo",
      OPENROUTER_MODEL: "openai/gpt-4o-mini",
      CHAT_RETENTION_DAYS: "14",
      STAFF_OIDC_ISSUER: "https://issuer.example.com",
      STAFF_OIDC_CLIENT_ID: "staff-app",
      STAFF_OIDC_CLIENT_SECRET: "secret",
      STAFF_OIDC_REDIRECT_URI: "http://localhost:3000/api/auth/staff/callback",
    });

    expect(config.port).toBe(4010);
    expect(config.databaseUrl).toContain("chat_widget");
    expect(config.openRouterApiKey).toBe("sk-or-demo");
    expect(config.openRouterModel).toBe("openai/gpt-4o-mini");
    expect(config.chatRetentionDays).toBe(14);
    expect(config.staffOidcIssuer).toContain("issuer.example.com");
  });
});
