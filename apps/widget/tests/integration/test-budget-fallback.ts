import { describe, expect, it } from "vitest";
import { FallbackBanner } from "../../src/components/fallback-banner.js";
import { renderToString } from "react-dom/server";
import { createElement } from "react";

describe("budget fallback UI", () => {
  it("renders fallback messaging when present", () => {
    const html = renderToString(
      createElement(FallbackBanner, {
        message: "I couldn't answer right now. Your message was received. Please try again later.",
      }),
    );

    expect(html).toContain("Please try again later");
  });
});
