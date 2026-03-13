import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { App } from "../../src/app.js";

describe("widget app shell", () => {
  it("renders the local validation host page", () => {
    const html = renderToString(createElement(App));

    expect(html).toContain("Launch your embeddable AI chat");
    expect(html).toContain("Create a customer account");
    expect(html).toContain("Preview widget");
  });
});
