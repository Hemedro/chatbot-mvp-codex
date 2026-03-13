import { z } from "zod";
import { messageSchema } from "./chat.js";

export const knowledgeReferenceSchema = z.object({
  id: z.string().uuid(),
  messageId: z.string().uuid(),
  sourceType: z.enum(["document", "faq", "snippet"]),
  sourceKey: z.string().min(1),
  matchScore: z.number().nonnegative(),
  excerpt: z.string().min(1),
  createdAt: z.string().datetime(),
});

export const embedConfigSchema = z.object({
  apiBaseUrl: z.string().url(),
  scriptUrl: z.string().url(),
  widgetId: z.string().min(1),
  customerKey: z.string().min(1),
  allowedDomains: z.array(z.string().min(1)),
  environment: z.enum(["local", "production"]),
});

export const customerAuthInputSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const customerSignupInputSchema = customerAuthInputSchema.extend({
  companyName: z.string().min(2),
});

export const customerSessionSchema = z.object({
  accountId: z.string().uuid(),
  email: z.string().email(),
  companyName: z.string().min(1),
  customerKey: z.string().min(1),
  widgetId: z.string().min(1),
});

export const knowledgeDocumentSchema = z.object({
  id: z.string().uuid(),
  customerKey: z.string().min(1),
  sourceType: z.enum(["document", "faq", "snippet"]),
  sourceKey: z.string().min(1),
  title: z.string().min(1),
  content: z.string().min(1),
  tags: z.array(z.string()),
  isActive: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const upsertKnowledgeDocumentSchema = z.object({
  sourceType: z.enum(["document", "faq", "snippet"]).default("document"),
  sourceKey: z.string().min(1),
  title: z.string().min(1),
  content: z.string().min(1),
  tags: z.array(z.string()).default([]),
});

export const customerUsageSummarySchema = z.object({
  conversationCount: z.number().int().nonnegative(),
  messageCount: z.number().int().nonnegative(),
  promptTokens: z.number().int().nonnegative(),
  completionTokens: z.number().int().nonnegative(),
  estimatedCostUsd: z.number().nonnegative(),
});

export const customerConversationSummarySchema = z.object({
  id: z.string().uuid(),
  hostDomain: z.string().min(1),
  lastMessageAt: z.string().datetime(),
  status: z.enum(["active", "fallback_only", "closed", "expired"]),
});

export const customerConversationDetailSchema = z.object({
  session: z.object({
    id: z.string().uuid(),
    browserSessionKey: z.string().min(1),
    customerKey: z.string().min(1),
    status: z.enum(["active", "fallback_only", "closed", "expired"]),
    hostDomain: z.string().min(1),
    hostPageUrl: z.string().url(),
    startedAt: z.string().datetime(),
    lastMessageAt: z.string().datetime(),
    expiresAt: z.string().datetime(),
  }),
  messages: z.array(messageSchema),
  usage: z.array(
    z.object({
      id: z.string().uuid(),
      conversationSessionId: z.string().uuid(),
      messageId: z.string().uuid().nullable(),
      provider: z.string(),
      modelRoute: z.string(),
      promptTokens: z.number().int().nonnegative(),
      completionTokens: z.number().int().nonnegative(),
      estimatedCostUsd: z.number().nonnegative(),
      budgetThreshold: z.number().nonnegative(),
      budgetOutcome: z.enum(["within_budget", "fallback_triggered"]),
      createdAt: z.string().datetime(),
    }),
  ),
  references: z.array(
    z.object({
      messageId: z.string().uuid(),
      items: z.array(knowledgeReferenceSchema),
    }),
  ),
});

export const customerDashboardSchema = z.object({
  session: customerSessionSchema,
  usage: customerUsageSummarySchema,
  conversations: z.array(customerConversationSummarySchema),
  knowledgeDocuments: z.array(knowledgeDocumentSchema),
  embedConfig: embedConfigSchema,
  embedSnippet: z.string().min(1),
});

export const deleteKnowledgeDocumentResponseSchema = z.object({
  deleted: z.literal(true),
  documentId: z.string().uuid(),
});

export type CustomerAuthInput = z.infer<typeof customerAuthInputSchema>;
export type CustomerSignupInput = z.infer<typeof customerSignupInputSchema>;
export type CustomerSession = z.infer<typeof customerSessionSchema>;
export type KnowledgeDocument = z.infer<typeof knowledgeDocumentSchema>;
export type KnowledgeReference = z.infer<typeof knowledgeReferenceSchema>;
export type EmbedConfig = z.infer<typeof embedConfigSchema>;
export type UpsertKnowledgeDocumentInput = z.infer<typeof upsertKnowledgeDocumentSchema>;
export type CustomerUsageSummary = z.infer<typeof customerUsageSummarySchema>;
export type CustomerConversationSummary = z.infer<typeof customerConversationSummarySchema>;
export type CustomerConversationDetail = z.infer<typeof customerConversationDetailSchema>;
export type CustomerDashboard = z.infer<typeof customerDashboardSchema>;
export type DeleteKnowledgeDocumentResponse = z.infer<typeof deleteKnowledgeDocumentResponseSchema>;
