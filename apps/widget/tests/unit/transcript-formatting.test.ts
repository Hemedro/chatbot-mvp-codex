import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TranscriptDetail } from "../../src/components/admin/transcript-detail.js";

describe("transcript formatting", () => {
  it("shows fallback reason inline for transcript review", () => {
    const html = renderToString(
      createElement(TranscriptDetail, {
        messages: [
          {
            id: "message-1",
            role: "assistant",
            content: "Fallback response",
            fallbackReason: "provider_unavailable",
          },
        ],
        usage: [],
      }),
    );

    expect(html).toContain("provider_unavailable");
  });
});
