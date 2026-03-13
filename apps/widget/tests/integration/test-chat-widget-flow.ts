import { describe, expect, it } from "vitest";
import { bootstrapWidget } from "../../src/embed/bootstrap.js";
import { loadBrowserSessionKey } from "../../src/services/session-storage.js";

describe("chat widget bootstrap", () => {
  it("creates a mount root and returns widget config", () => {
    const element = document.createElement("div");
    document.body.appendChild(element);

    const widget = bootstrapWidget({
      widgetId: "demo",
      apiBaseUrl: "https://api.example.com",
      customerKey: "acme",
      hostPageUrl: "https://example.com/help",
      mountElement: element,
    });

    expect(widget.config.widgetId).toBe("demo");
    expect(widget.config.customerKey).toBe("acme");
    expect(element.innerHTML).toContain("Open chat");
  });

  it("can persist browser session keys", () => {
    localStorage.setItem("chat-widget:session-key:acme", "abc123");
    expect(loadBrowserSessionKey("acme")).toBe("abc123");
    expect(loadBrowserSessionKey("other")).toBeNull();
  });
});
