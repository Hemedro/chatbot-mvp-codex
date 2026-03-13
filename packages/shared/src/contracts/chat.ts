import { z } from "zod";

export const createSessionRequestSchema = z.object({
  browserSessionKey: z.string().min(1),
  hostDomain: z.string().min(1),
  hostPageUrl: z.string().url(),
  customerKey: z.string().min(1).optional(),
});

export const createMessageRequestSchema = z.object({
  content: z.string().min(1),
});

export const conversationSessionSchema = z.object({
  id: z.string().uuid(),
  browserSessionKey: z.string().min(1),
  customerKey: z.string().min(1),
  status: z.enum(["active", "fallback_only", "closed", "expired"]),
  hostDomain: z.string().min(1),
  hostPageUrl: z.string().url(),
  startedAt: z.string().datetime(),
  lastMessageAt: z.string().datetime(),
  expiresAt: z.string().datetime(),
});

export const messageSchema = z.object({
  id: z.string().uuid(),
  conversationSessionId: z.string().uuid(),
  role: z.enum(["visitor", "assistant", "system"]),
  content: z.string().min(1),
  status: z.enum(["accepted", "completed", "fallback", "failed"]),
  createdAt: z.string().datetime(),
  retrievalUsed: z.boolean().default(false),
  fallbackReason: z.enum(["token_budget", "provider_unavailable", "safety", "none"]),
});

export const usageRecordSchema = z.object({
  provider: z.string(),
  modelRoute: z.string(),
  promptTokens: z.number().int().nonnegative(),
  completionTokens: z.number().int().nonnegative(),
  estimatedCostUsd: z.number().nonnegative(),
  budgetThreshold: z.number().nonnegative(),
  budgetOutcome: z.enum(["within_budget", "fallback_triggered"]),
});

export const sessionResponseSchema = z.object({
  session: conversationSessionSchema,
  messages: z.array(messageSchema),
});

export const createMessageResponseSchema = z.object({
  visitorMessage: messageSchema,
  assistantMessage: messageSchema,
  usage: usageRecordSchema,
});

export type CreateSessionRequest = z.infer<typeof createSessionRequestSchema>;
export type CreateMessageRequest = z.infer<typeof createMessageRequestSchema>;
export type ConversationSession = z.infer<typeof conversationSessionSchema>;
export type ChatMessage = z.infer<typeof messageSchema>;
export type UsageRecord = z.infer<typeof usageRecordSchema>;
export type SessionResponse = z.infer<typeof sessionResponseSchema>;
export type CreateMessageResponse = z.infer<typeof createMessageResponseSchema>;
