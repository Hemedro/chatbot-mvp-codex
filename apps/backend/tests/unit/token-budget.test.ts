import { describe, expect, it } from "vitest";
import { evaluateBudget } from "../../src/usage/token-budget.js";
import { defaultTokenBudgetPolicy } from "../../src/llm/model-policy.js";

describe("token budget policy", () => {
  it("keeps low-cost requests within budget", () => {
    const result = evaluateBudget({
      promptTokens: 100,
      completionTokens: 50,
      costPer1kTokensUsd: 0.002,
      policy: defaultTokenBudgetPolicy,
    });

    expect(result.withinBudget).toBe(true);
  });

  it("flags oversized requests as fallback-triggered", () => {
    const result = evaluateBudget({
      promptTokens: 5000,
      completionTokens: 1200,
      costPer1kTokensUsd: 0.01,
      policy: defaultTokenBudgetPolicy,
    });

    expect(result.withinBudget).toBe(false);
  });
});
