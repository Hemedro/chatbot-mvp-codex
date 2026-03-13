import { randomUUID } from "node:crypto";
import type {
  ChatMessage,
  ConversationSession,
} from "@chat-widget/shared/contracts/chat";
import type { StorageAdapter } from "./types.js";
import type { CustomerAccountRecord } from "../repositories/customer-account-repository.js";
import type { KnowledgeDocumentRecord } from "../repositories/knowledge-document-repository.js";
import type { KnowledgeSourceReferenceRecord } from "../repositories/knowledge-source-reference-repository.js";
import type { StaffReviewerRecord } from "../repositories/staff-reviewer-repository.js";
import type { StaffUserRecord } from "../repositories/staff-user-repository.js";
import type { UsageRecordEntity } from "../repositories/usage-record-repository.js";

const sessions = new Map<string, ConversationSession>();
const sessionsByBrowserKey = new Map<string, string>();
const messagesBySessionId = new Map<string, ChatMessage[]>();
const usageByConversationId = new Map<string, UsageRecordEntity[]>();
const referencesByMessageId = new Map<string, KnowledgeSourceReferenceRecord[]>();
const reviewers = new Map<string, StaffReviewerRecord>();
const staffUsersByEmail = new Map<string, StaffUserRecord>();
const customerAccountsById = new Map<string, CustomerAccountRecord>();
const customerAccountsByEmail = new Map<string, CustomerAccountRecord>();
const knowledgeDocumentsByCustomerKey = new Map<string, KnowledgeDocumentRecord[]>();

function buildExpiry(lastMessageAt: string, retentionDays = 30) {
  return new Date(
    Date.parse(lastMessageAt) + retentionDays * 24 * 60 * 60 * 1000,
  ).toISOString();
}

export class MemoryStorageAdapter implements StorageAdapter {
  async findSessionById(id: string): Promise<ConversationSession | null> {
    return sessions.get(id) ?? null;
  }

  async findActiveSessionByBrowserSessionKey(browserSessionKey: string): Promise<ConversationSession | null> {
    const sessionId = sessionsByBrowserKey.get(browserSessionKey);
    if (!sessionId) {
      return null;
    }

    const session = sessions.get(sessionId) ?? null;
    if (!session) {
      return null;
    }

    if (Date.now() > Date.parse(session.expiresAt)) {
      const expiredSession = { ...session, status: "expired" as const };
      sessions.set(expiredSession.id, expiredSession);
      return null;
    }

    return session;
  }

  async insertSession(entity: ConversationSession): Promise<ConversationSession> {
    sessions.set(entity.id, entity);
    sessionsByBrowserKey.set(entity.browserSessionKey, entity.id);
    return entity;
  }

  async touchSession(
    sessionId: string,
    status?: ConversationSession["status"],
    retentionDays = 30,
  ) {
    const session = sessions.get(sessionId);
    if (!session) {
      return null;
    }

    const now = new Date().toISOString();
    const updated: ConversationSession = {
      ...session,
      status: status ?? session.status,
      lastMessageAt: now,
      expiresAt: buildExpiry(now, retentionDays),
    };
    sessions.set(updated.id, updated);
    return updated;
  }

  async listActiveSessionIds() {
    return [...sessions.values()]
      .filter((session) => session.status !== "expired")
      .map((session) => session.id);
  }

  async findMessageById(id: string): Promise<ChatMessage | null> {
    for (const messages of messagesBySessionId.values()) {
      const message = messages.find((candidate) => candidate.id === id);
      if (message) {
        return message;
      }
    }

    return null;
  }

  async insertMessage(entity: ChatMessage): Promise<ChatMessage> {
    const current = messagesBySessionId.get(entity.conversationSessionId) ?? [];
    current.push(entity);
    messagesBySessionId.set(entity.conversationSessionId, current);
    return entity;
  }

  async listMessagesByConversationSessionId(conversationSessionId: string) {
    return [...(messagesBySessionId.get(conversationSessionId) ?? [])];
  }

  async createUsageRecord(input: Omit<UsageRecordEntity, "id" | "createdAt">) {
    const record: UsageRecordEntity = {
      ...input,
      id: randomUUID(),
      createdAt: new Date().toISOString(),
    };
    const current = usageByConversationId.get(record.conversationSessionId) ?? [];
    current.push(record);
    usageByConversationId.set(record.conversationSessionId, current);
    return record;
  }

  async listUsageRecordsByConversationSessionId(conversationSessionId: string) {
    return [...(usageByConversationId.get(conversationSessionId) ?? [])];
  }

  async createKnowledgeSourceReference(
    input: Omit<KnowledgeSourceReferenceRecord, "id" | "createdAt">,
  ) {
    const record: KnowledgeSourceReferenceRecord = {
      ...input,
      id: randomUUID(),
      createdAt: new Date().toISOString(),
    };
    const current = referencesByMessageId.get(record.messageId) ?? [];
    current.push(record);
    referencesByMessageId.set(record.messageId, current);
    return record;
  }

  async listKnowledgeSourceReferencesByMessageId(messageId: string) {
    return [...(referencesByMessageId.get(messageId) ?? [])];
  }

  async upsertStaffReviewer(session: { subject: string; email: string }) {
    const existing = reviewers.get(session.subject);
    if (existing) {
      const updated = {
        ...existing,
        lastLoginAt: new Date().toISOString(),
      };
      reviewers.set(updated.ssoSubject, updated);
      return updated;
    }

    const created: StaffReviewerRecord = {
      id: randomUUID(),
      ssoSubject: session.subject,
      email: session.email,
      displayName: session.email.split("@")[0],
      lastLoginAt: new Date().toISOString(),
    };
    reviewers.set(created.ssoSubject, created);
    return created;
  }

  async findStaffUserByEmail(email: string) {
    return staffUsersByEmail.get(email) ?? null;
  }

  async insertStaffUser(input: Omit<StaffUserRecord, "id" | "createdAt" | "updatedAt">) {
    const now = new Date().toISOString();
    const record: StaffUserRecord = {
      id: randomUUID(),
      createdAt: now,
      updatedAt: now,
      ...input,
    };
    staffUsersByEmail.set(record.email, record);
    return record;
  }

  async findCustomerAccountById(id: string) {
    return customerAccountsById.get(id) ?? null;
  }

  async findCustomerAccountByEmail(email: string) {
    return customerAccountsByEmail.get(email) ?? null;
  }

  async insertCustomerAccount(input: Omit<CustomerAccountRecord, "id" | "createdAt" | "updatedAt">) {
    const existing = customerAccountsByEmail.get(input.email);
    const now = new Date().toISOString();
    const record: CustomerAccountRecord = existing
      ? {
          ...existing,
          ...input,
          updatedAt: now,
        }
      : {
          id: randomUUID(),
          createdAt: now,
          updatedAt: now,
          ...input,
        };
    customerAccountsById.set(record.id, record);
    customerAccountsByEmail.set(record.email, record);
    return record;
  }

  async listKnowledgeDocuments(customerKey: string) {
    return [...(knowledgeDocumentsByCustomerKey.get(customerKey) ?? [])];
  }

  async upsertKnowledgeDocument(
    input: Omit<KnowledgeDocumentRecord, "id" | "createdAt" | "updatedAt">,
  ) {
    const current = knowledgeDocumentsByCustomerKey.get(input.customerKey) ?? [];
    const existing = current.find((item) => item.sourceKey === input.sourceKey);
    const now = new Date().toISOString();
    const record: KnowledgeDocumentRecord = existing
      ? {
          ...existing,
          ...input,
          updatedAt: now,
        }
      : {
          id: randomUUID(),
          createdAt: now,
          updatedAt: now,
          ...input,
        };
    const next = current.filter((item) => item.sourceKey !== input.sourceKey);
    next.unshift(record);
    knowledgeDocumentsByCustomerKey.set(input.customerKey, next);
    return record;
  }

  async deleteKnowledgeDocument(customerKey: string, documentId: string) {
    const current = knowledgeDocumentsByCustomerKey.get(customerKey) ?? [];
    const next = current.filter((item) => item.id !== documentId);
    if (next.length === current.length) {
      return false;
    }

    knowledgeDocumentsByCustomerKey.set(customerKey, next);
    return true;
  }

  async listConversationSummaries(sessionIds: string[]) {
    const items = await Promise.all(
      sessionIds.map(async (sessionId) => {
        const session = await this.findSessionById(sessionId);
        if (!session || session.status === "expired") {
          return null;
        }

        return {
          id: session.id,
          hostDomain: session.hostDomain,
          lastMessageAt: session.lastMessageAt,
          status: session.status,
        };
      }),
    );

    return items.filter((item) => item !== null);
  }

  async getConversationDetail(sessionId: string) {
    const session = await this.findSessionById(sessionId);
    if (!session || session.status === "expired") {
      return null;
    }

    const messages = await this.listMessagesByConversationSessionId(sessionId);
    const usage = await this.listUsageRecordsByConversationSessionId(sessionId);
    const references = await Promise.all(
      messages.map(async (message) => ({
        messageId: message.id,
        items: await this.listKnowledgeSourceReferencesByMessageId(message.id),
      })),
    );

    return {
      session,
      messages,
      usage,
      references,
    };
  }

  async listConversationSummariesByCustomerKey(customerKey: string) {
    return [...sessions.values()]
      .filter((session) => session.customerKey === customerKey && session.status !== "expired")
      .sort((left, right) => Date.parse(right.lastMessageAt) - Date.parse(left.lastMessageAt))
      .map((session) => ({
        id: session.id,
        hostDomain: session.hostDomain,
        lastMessageAt: session.lastMessageAt,
        status: session.status,
      }));
  }

  async getConversationDetailByCustomerKey(customerKey: string, sessionId: string) {
    const detail = await this.getConversationDetail(sessionId);
    if (!detail || detail.session.customerKey !== customerKey) {
      return null;
    }

    return detail;
  }

  async getUsageSummaryByCustomerKey(customerKey: string) {
    const customerSessions = [...sessions.values()].filter(
      (session) => session.customerKey === customerKey,
    );
    const conversationCount = customerSessions.length;
    const customerSessionIds = new Set(customerSessions.map((session) => session.id));
    const usageRecords = [...usageByConversationId.entries()]
      .filter(([sessionId]) => customerSessionIds.has(sessionId))
      .flatMap(([, records]) => records);
    const messageCount = [...messagesBySessionId.entries()]
      .filter(([sessionId]) => customerSessionIds.has(sessionId))
      .reduce((sum, [, records]) => sum + records.length, 0);

    return {
      conversationCount,
      messageCount,
      promptTokens: usageRecords.reduce((sum, record) => sum + record.promptTokens, 0),
      completionTokens: usageRecords.reduce((sum, record) => sum + record.completionTokens, 0),
      estimatedCostUsd: Number(
        usageRecords.reduce((sum, record) => sum + record.estimatedCostUsd, 0).toFixed(4),
      ),
    };
  }
}
