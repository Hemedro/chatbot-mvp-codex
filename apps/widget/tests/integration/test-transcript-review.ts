import { describe, expect, it } from "vitest";
import { StaffLoginForm } from "../../src/components/admin/staff-login-form.js";
import { TranscriptDetail } from "../../src/components/admin/transcript-detail.js";
import { TranscriptList } from "../../src/components/admin/transcript-list.js";
import { renderToString } from "react-dom/server";
import { createElement } from "react";

describe("transcript review components", () => {
  it("renders empty transcript lists clearly", () => {
    const html = renderToString(
      createElement(TranscriptList, {
        items: [],
        onSelect: () => undefined,
      }),
    );

    expect(html).toContain("No retained conversations");
  });

  it("renders transcript detail with usage indicators", () => {
    const html = renderToString(
      createElement(TranscriptDetail, {
        messages: [
          {
            id: "1",
            role: "assistant",
            content: "Fallback response",
            fallbackReason: "token_budget",
          },
        ],
        usage: [
          {
            provider: "openrouter",
            modelRoute: "openrouter/auto",
            budgetOutcome: "fallback_triggered",
          },
        ],
      }),
    );

    expect(html).toContain("fallback_triggered");
  });

  it("renders a staff login form for transcript review access", () => {
    const html = renderToString(
      createElement(StaffLoginForm, {
        error: null,
        isSubmitting: false,
        onSubmit: async () => undefined,
      }),
    );

    expect(html).toContain("Email");
    expect(html).toContain("Password");
    expect(html).toContain("Sign in");
    expect(html).toContain("Use a staff account");
  });
});
