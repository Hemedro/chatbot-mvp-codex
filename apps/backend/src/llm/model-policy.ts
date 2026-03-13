export interface TokenBudgetPolicy {
  maxPromptTokens: number;
  maxCompletionTokens: number;
  maxEstimatedCostUsd: number;
}

export const defaultTokenBudgetPolicy: TokenBudgetPolicy = {
  maxPromptTokens: 2000,
  maxCompletionTokens: 400,
  maxEstimatedCostUsd: 0.01,
};
