import type {
  ChatMessage,
  ConversationSession,
  UsageRecord,
} from "@chat-widget/shared/contracts/chat";
import type { KnowledgeSourceReferenceRecord } from "../repositories/knowledge-source-reference-repository.js";
import type { CustomerAccountRecord } from "../repositories/customer-account-repository.js";
import type { KnowledgeDocumentRecord } from "../repositories/knowledge-document-repository.js";
import type { StaffReviewerRecord } from "../repositories/staff-reviewer-repository.js";
import type { StaffUserRecord } from "../repositories/staff-user-repository.js";
import type { UsageRecordEntity } from "../repositories/usage-record-repository.js";

export interface ConversationListItem {
  id: string;
  hostDomain: string;
  lastMessageAt: string;
  status: ConversationSession["status"];
}

export interface ConversationDetail {
  session: ConversationSession;
  messages: ChatMessage[];
  usage: UsageRecordEntity[];
  references: Array<{
    messageId: string;
    items: KnowledgeSourceReferenceRecord[];
  }>;
}

export interface CustomerUsageSummary {
  conversationCount: number;
  messageCount: number;
  promptTokens: number;
  completionTokens: number;
  estimatedCostUsd: number;
}

export interface StorageAdapter {
  findSessionById(id: string): Promise<ConversationSession | null>;
  findActiveSessionByBrowserSessionKey(browserSessionKey: string): Promise<ConversationSession | null>;
  insertSession(entity: ConversationSession): Promise<ConversationSession>;
  touchSession(
    sessionId: string,
    status?: ConversationSession["status"],
    retentionDays?: number,
  ): Promise<ConversationSession | null>;
  listActiveSessionIds(): Promise<string[]>;

  findMessageById(id: string): Promise<ChatMessage | null>;
  insertMessage(entity: ChatMessage): Promise<ChatMessage>;
  listMessagesByConversationSessionId(conversationSessionId: string): Promise<ChatMessage[]>;

  createUsageRecord(input: Omit<UsageRecordEntity, "id" | "createdAt">): Promise<UsageRecordEntity>;
  listUsageRecordsByConversationSessionId(conversationSessionId: string): Promise<UsageRecordEntity[]>;

  createKnowledgeSourceReference(
    input: Omit<KnowledgeSourceReferenceRecord, "id" | "createdAt">,
  ): Promise<KnowledgeSourceReferenceRecord>;
  listKnowledgeSourceReferencesByMessageId(messageId: string): Promise<KnowledgeSourceReferenceRecord[]>;

  upsertStaffReviewer(session: { subject: string; email: string }): Promise<StaffReviewerRecord>;
  findStaffUserByEmail(email: string): Promise<StaffUserRecord | null>;
  insertStaffUser(input: Omit<StaffUserRecord, "id" | "createdAt" | "updatedAt">): Promise<StaffUserRecord>;
  findCustomerAccountById(id: string): Promise<CustomerAccountRecord | null>;
  findCustomerAccountByEmail(email: string): Promise<CustomerAccountRecord | null>;
  insertCustomerAccount(
    input: Omit<CustomerAccountRecord, "id" | "createdAt" | "updatedAt">,
  ): Promise<CustomerAccountRecord>;
  listKnowledgeDocuments(customerKey: string): Promise<KnowledgeDocumentRecord[]>;
  upsertKnowledgeDocument(
    input: Omit<KnowledgeDocumentRecord, "id" | "createdAt" | "updatedAt">,
  ): Promise<KnowledgeDocumentRecord>;
  deleteKnowledgeDocument(customerKey: string, documentId: string): Promise<boolean>;
  listConversationSummaries(sessionIds: string[]): Promise<ConversationListItem[]>;
  getConversationDetail(sessionId: string): Promise<ConversationDetail | null>;
  listConversationSummariesByCustomerKey(customerKey: string): Promise<ConversationListItem[]>;
  getConversationDetailByCustomerKey(
    customerKey: string,
    sessionId: string,
  ): Promise<ConversationDetail | null>;
  getUsageSummaryByCustomerKey(customerKey: string): Promise<CustomerUsageSummary>;
}

export type PersistedUsageRecord = UsageRecord;
