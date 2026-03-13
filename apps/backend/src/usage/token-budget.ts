import type { TokenBudgetPolicy } from "../llm/model-policy.js";

export interface BudgetEvaluation {
  withinBudget: boolean;
  estimatedCostUsd: number;
}

export function evaluateBudget(input: {
  promptTokens: number;
  completionTokens: number;
  costPer1kTokensUsd: number;
  policy: TokenBudgetPolicy;
}): BudgetEvaluation {
  const estimatedCostUsd =
    ((input.promptTokens + input.completionTokens) / 1000) * input.costPer1kTokensUsd;

  return {
    withinBudget:
      input.promptTokens <= input.policy.maxPromptTokens &&
      input.completionTokens <= input.policy.maxCompletionTokens &&
      estimatedCostUsd <= input.policy.maxEstimatedCostUsd,
    estimatedCostUsd,
  };
}
