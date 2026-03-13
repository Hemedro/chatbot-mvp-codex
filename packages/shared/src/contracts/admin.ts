import { z } from "zod";

export const conversationSummarySchema = z.object({
  id: z.string().uuid(),
  hostDomain: z.string(),
  lastMessageAt: z.string(),
  status: z.enum(["active", "fallback_only", "closed", "expired"]),
});

export const transcriptUsageSchema = z.object({
  provider: z.string(),
  modelRoute: z.string(),
  budgetOutcome: z.enum(["within_budget", "fallback_triggered"]),
});
