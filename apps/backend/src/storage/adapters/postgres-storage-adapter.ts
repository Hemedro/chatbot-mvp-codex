import type { Pool } from "pg";
import type {
  ChatMessage,
  ConversationSession,
} from "@chat-widget/shared/contracts/chat";
import type { StorageAdapter } from "./types.js";
import type { CustomerAccountRecord } from "../repositories/customer-account-repository.js";
import type { KnowledgeDocumentRecord } from "../repositories/knowledge-document-repository.js";
import type { KnowledgeSourceReferenceRecord } from "../repositories/knowledge-source-reference-repository.js";
import type { UsageRecordEntity } from "../repositories/usage-record-repository.js";
import type { StaffUserRecord } from "../repositories/staff-user-repository.js";

function buildExpiry(lastMessageAt: string, retentionDays = 30) {
  return new Date(
    Date.parse(lastMessageAt) + retentionDays * 24 * 60 * 60 * 1000,
  ).toISOString();
}

function toConversationSession(row: Record<string, unknown>): ConversationSession {
  return {
    id: String(row.id),
    browserSessionKey: String(row.browser_session_key),
    customerKey: String(row.customer_key),
    status: row.status as ConversationSession["status"],
    hostDomain: String(row.host_domain),
    hostPageUrl: String(row.host_page_url),
    startedAt: new Date(String(row.started_at)).toISOString(),
    lastMessageAt: new Date(String(row.last_message_at)).toISOString(),
    expiresAt: new Date(String(row.expires_at)).toISOString(),
  };
}

function toChatMessage(row: Record<string, unknown>): ChatMessage {
  return {
    id: String(row.id),
    conversationSessionId: String(row.conversation_session_id),
    role: row.role as ChatMessage["role"],
    content: String(row.content),
    status: row.status as ChatMessage["status"],
    createdAt: new Date(String(row.created_at)).toISOString(),
    retrievalUsed: Boolean(row.retrieval_used),
    fallbackReason: row.fallback_reason as ChatMessage["fallbackReason"],
  };
}

function toUsageRecordEntity(row: Record<string, unknown>): UsageRecordEntity {
  return {
    id: String(row.id),
    conversationSessionId: String(row.conversation_session_id),
    messageId: row.message_id ? String(row.message_id) : null,
    provider: String(row.provider),
    modelRoute: String(row.model_route),
    promptTokens: Number(row.prompt_tokens),
    completionTokens: Number(row.completion_tokens),
    estimatedCostUsd: Number(row.estimated_cost_usd),
    budgetThreshold: Number(row.budget_threshold),
    budgetOutcome: row.budget_outcome as UsageRecordEntity["budgetOutcome"],
    createdAt: new Date(String(row.created_at)).toISOString(),
  };
}

function toKnowledgeReference(row: Record<string, unknown>): KnowledgeSourceReferenceRecord {
  return {
    id: String(row.id),
    messageId: String(row.message_id),
    sourceType: row.source_type as KnowledgeSourceReferenceRecord["sourceType"],
    sourceKey: String(row.source_key),
    matchScore: Number(row.match_score),
    excerpt: String(row.excerpt),
    createdAt: new Date(String(row.created_at)).toISOString(),
  };
}

function toCustomerAccountRecord(row: Record<string, unknown>): CustomerAccountRecord {
  return {
    id: String(row.id),
    email: String(row.email),
    passwordHash: String(row.password_hash),
    companyName: String(row.company_name),
    customerKey: String(row.customer_key),
    widgetId: String(row.widget_id),
    isActive: Boolean(row.is_active),
    createdAt: new Date(String(row.created_at)).toISOString(),
    updatedAt: new Date(String(row.updated_at)).toISOString(),
  };
}

function toKnowledgeDocumentRecord(row: Record<string, unknown>): KnowledgeDocumentRecord {
  return {
    id: String(row.id),
    customerKey: String(row.customer_key),
    sourceType: row.source_type as KnowledgeDocumentRecord["sourceType"],
    sourceKey: String(row.source_key),
    title: String(row.title),
    content: String(row.content),
    tags: Array.isArray(row.tags) ? row.tags.map((tag) => String(tag)) : [],
    isActive: Boolean(row.is_active),
    createdAt: new Date(String(row.created_at)).toISOString(),
    updatedAt: new Date(String(row.updated_at)).toISOString(),
  };
}

export class PostgresStorageAdapter implements StorageAdapter {
  constructor(private readonly pool: Pool) {}

  async findSessionById(id: string): Promise<ConversationSession | null> {
    const result = await this.pool.query(
      `select * from conversation_sessions where id = $1 limit 1`,
      [id],
    );
    return result.rowCount ? toConversationSession(result.rows[0]) : null;
  }

  async findActiveSessionByBrowserSessionKey(browserSessionKey: string) {
    const result = await this.pool.query(
      `select * from conversation_sessions
       where browser_session_key = $1
       and status != 'expired'
       and expires_at > now()
       order by last_message_at desc
       limit 1`,
      [browserSessionKey],
    );
    return result.rowCount ? toConversationSession(result.rows[0]) : null;
  }

  async insertSession(entity: ConversationSession) {
    await this.pool.query(
      `insert into conversation_sessions (
         id, browser_session_key, customer_key, status, host_domain, host_page_url,
         started_at, last_message_at, expires_at
       ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       on conflict (id) do update set
         browser_session_key = excluded.browser_session_key,
         customer_key = excluded.customer_key,
         status = excluded.status,
         host_domain = excluded.host_domain,
         host_page_url = excluded.host_page_url,
         started_at = excluded.started_at,
         last_message_at = excluded.last_message_at,
         expires_at = excluded.expires_at`,
      [
        entity.id,
        entity.browserSessionKey,
        entity.customerKey,
        entity.status,
        entity.hostDomain,
        entity.hostPageUrl,
        entity.startedAt,
        entity.lastMessageAt,
        entity.expiresAt,
      ],
    );
    return entity;
  }

  async touchSession(
    sessionId: string,
    status?: ConversationSession["status"],
    retentionDays = 30,
  ) {
    const now = new Date().toISOString();
    const expiresAt = buildExpiry(now, retentionDays);
    const result = await this.pool.query(
      `update conversation_sessions
       set status = coalesce($2, status),
           last_message_at = $3,
           expires_at = $4
       where id = $1
       returning *`,
      [sessionId, status ?? null, now, expiresAt],
    );
    return result.rowCount ? toConversationSession(result.rows[0]) : null;
  }

  async listActiveSessionIds() {
    const result = await this.pool.query(
      `select id from conversation_sessions
       where status != 'expired'
       and expires_at > now()
       order by last_message_at desc`,
    );
    return result.rows.map((row) => String(row.id));
  }

  async findMessageById(id: string) {
    const result = await this.pool.query(`select * from messages where id = $1 limit 1`, [id]);
    return result.rowCount ? toChatMessage(result.rows[0]) : null;
  }

  async insertMessage(entity: ChatMessage) {
    await this.pool.query(
      `insert into messages (
         id, conversation_session_id, role, content, status, created_at, retrieval_used, fallback_reason
       ) values ($1, $2, $3, $4, $5, $6, $7, $8)
       on conflict (id) do update set
         role = excluded.role,
         content = excluded.content,
         status = excluded.status,
         created_at = excluded.created_at,
         retrieval_used = excluded.retrieval_used,
         fallback_reason = excluded.fallback_reason`,
      [
        entity.id,
        entity.conversationSessionId,
        entity.role,
        entity.content,
        entity.status,
        entity.createdAt,
        entity.retrievalUsed,
        entity.fallbackReason,
      ],
    );
    return entity;
  }

  async listMessagesByConversationSessionId(conversationSessionId: string) {
    const result = await this.pool.query(
      `select * from messages where conversation_session_id = $1 order by created_at asc`,
      [conversationSessionId],
    );
    return result.rows.map((row) => toChatMessage(row));
  }

  async createUsageRecord(input: Omit<UsageRecordEntity, "id" | "createdAt">) {
    const result = await this.pool.query(
      `insert into usage_records (
         id, conversation_session_id, message_id, provider, model_route, prompt_tokens,
         completion_tokens, estimated_cost_usd, budget_threshold, budget_outcome, created_at
       ) values (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, $9, now())
       returning *`,
      [
        input.conversationSessionId,
        input.messageId,
        input.provider,
        input.modelRoute,
        input.promptTokens,
        input.completionTokens,
        input.estimatedCostUsd,
        input.budgetThreshold,
        input.budgetOutcome,
      ],
    );
    return toUsageRecordEntity(result.rows[0]);
  }

  async listUsageRecordsByConversationSessionId(conversationSessionId: string) {
    const result = await this.pool.query(
      `select * from usage_records where conversation_session_id = $1 order by created_at asc`,
      [conversationSessionId],
    );
    return result.rows.map((row) => toUsageRecordEntity(row));
  }

  async createKnowledgeSourceReference(
    input: Omit<KnowledgeSourceReferenceRecord, "id" | "createdAt">,
  ) {
    const result = await this.pool.query(
      `insert into knowledge_source_references (
         id, message_id, source_type, source_key, match_score, excerpt, created_at
       ) values (gen_random_uuid(), $1, $2, $3, $4, $5, now())
       returning *`,
      [input.messageId, input.sourceType, input.sourceKey, input.matchScore, input.excerpt],
    );
    return toKnowledgeReference(result.rows[0]);
  }

  async listKnowledgeSourceReferencesByMessageId(messageId: string) {
    const result = await this.pool.query(
      `select * from knowledge_source_references where message_id = $1 order by created_at asc`,
      [messageId],
    );
    return result.rows.map((row) => toKnowledgeReference(row));
  }

  async upsertStaffReviewer(session: { subject: string; email: string }) {
    const result = await this.pool.query(
      `insert into staff_reviewers (
         id, sso_subject, email, display_name, last_login_at
       ) values (gen_random_uuid(), $1, $2, $3, now())
       on conflict (sso_subject) do update set
         email = excluded.email,
         display_name = excluded.display_name,
         last_login_at = now()
       returning *`,
      [session.subject, session.email, session.email.split("@")[0]],
    );

    const row = result.rows[0];
    return {
      id: String(row.id),
      ssoSubject: String(row.sso_subject),
      email: String(row.email),
      displayName: String(row.display_name),
      lastLoginAt: new Date(String(row.last_login_at)).toISOString(),
    };
  }

  async findStaffUserByEmail(email: string) {
    const result = await this.pool.query(
      `select * from staff_users where email = $1 limit 1`,
      [email],
    );
    if (!result.rowCount) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: String(row.id),
      email: String(row.email),
      passwordHash: String(row.password_hash),
      displayName: String(row.display_name),
      isActive: Boolean(row.is_active),
      createdAt: new Date(String(row.created_at)).toISOString(),
      updatedAt: new Date(String(row.updated_at)).toISOString(),
    } satisfies StaffUserRecord;
  }

  async insertStaffUser(input: Omit<StaffUserRecord, "id" | "createdAt" | "updatedAt">) {
    const result = await this.pool.query(
      `insert into staff_users (
         id, email, password_hash, display_name, is_active, created_at, updated_at
       ) values (gen_random_uuid(), $1, $2, $3, $4, now(), now())
       on conflict (email) do update set
         password_hash = excluded.password_hash,
         display_name = excluded.display_name,
         is_active = excluded.is_active,
         updated_at = now()
       returning *`,
      [input.email, input.passwordHash, input.displayName, input.isActive],
    );
    const row = result.rows[0];
    return {
      id: String(row.id),
      email: String(row.email),
      passwordHash: String(row.password_hash),
      displayName: String(row.display_name),
      isActive: Boolean(row.is_active),
      createdAt: new Date(String(row.created_at)).toISOString(),
      updatedAt: new Date(String(row.updated_at)).toISOString(),
    } satisfies StaffUserRecord;
  }

  async findCustomerAccountById(id: string) {
    const result = await this.pool.query(
      `select * from customer_accounts where id = $1 limit 1`,
      [id],
    );
    return result.rowCount ? toCustomerAccountRecord(result.rows[0]) : null;
  }

  async findCustomerAccountByEmail(email: string) {
    const result = await this.pool.query(
      `select * from customer_accounts where email = $1 limit 1`,
      [email],
    );
    return result.rowCount ? toCustomerAccountRecord(result.rows[0]) : null;
  }

  async insertCustomerAccount(
    input: Omit<CustomerAccountRecord, "id" | "createdAt" | "updatedAt">,
  ) {
    const result = await this.pool.query(
      `insert into customer_accounts (
         id, email, password_hash, company_name, customer_key, widget_id, is_active, created_at, updated_at
       ) values (gen_random_uuid(), $1, $2, $3, $4, $5, $6, now(), now())
       returning *`,
      [
        input.email,
        input.passwordHash,
        input.companyName,
        input.customerKey,
        input.widgetId,
        input.isActive,
      ],
    );
    return toCustomerAccountRecord(result.rows[0]);
  }

  async listKnowledgeDocuments(customerKey: string) {
    const result = await this.pool.query(
      `select * from knowledge_documents
       where customer_key = $1
       order by updated_at desc`,
      [customerKey],
    );
    return result.rows.map((row) => toKnowledgeDocumentRecord(row));
  }

  async upsertKnowledgeDocument(
    input: Omit<KnowledgeDocumentRecord, "id" | "createdAt" | "updatedAt">,
  ) {
    const result = await this.pool.query(
      `insert into knowledge_documents (
         id, customer_key, source_type, source_key, title, content, tags, is_active, created_at, updated_at
       ) values (gen_random_uuid(), $1, $2, $3, $4, $5, $6::text[], $7, now(), now())
       on conflict (customer_key, source_key) do update set
         source_type = excluded.source_type,
         title = excluded.title,
         content = excluded.content,
         tags = excluded.tags,
         is_active = excluded.is_active,
         updated_at = now()
       returning *`,
      [
        input.customerKey,
        input.sourceType,
        input.sourceKey,
        input.title,
        input.content,
        input.tags,
        input.isActive,
      ],
    );
    return toKnowledgeDocumentRecord(result.rows[0]);
  }

  async deleteKnowledgeDocument(customerKey: string, documentId: string) {
    const result = await this.pool.query(
      `delete from knowledge_documents
       where customer_key = $1
       and id = $2`,
      [customerKey, documentId],
    );
    return (result.rowCount ?? 0) > 0;
  }

  async listConversationSummaries(sessionIds: string[]) {
    if (sessionIds.length === 0) {
      return [];
    }

    const result = await this.pool.query(
      `select id, host_domain, last_message_at, status
       from conversation_sessions
       where id = any($1::uuid[])
       and status != 'expired'
       order by last_message_at desc`,
      [sessionIds],
    );
    return result.rows.map((row) => ({
      id: String(row.id),
      hostDomain: String(row.host_domain),
      lastMessageAt: new Date(String(row.last_message_at)).toISOString(),
      status: row.status as ConversationSession["status"],
    }));
  }

  async getConversationDetail(sessionId: string) {
    const session = await this.findSessionById(sessionId);
    if (!session || session.status === "expired") {
      return null;
    }

    const [messages, usage] = await Promise.all([
      this.listMessagesByConversationSessionId(sessionId),
      this.listUsageRecordsByConversationSessionId(sessionId),
    ]);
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
    const result = await this.pool.query(
      `select id, host_domain, last_message_at, status
       from conversation_sessions
       where customer_key = $1
       and status != 'expired'
       order by last_message_at desc`,
      [customerKey],
    );
    return result.rows.map((row) => ({
      id: String(row.id),
      hostDomain: String(row.host_domain),
      lastMessageAt: new Date(String(row.last_message_at)).toISOString(),
      status: row.status as ConversationSession["status"],
    }));
  }

  async getConversationDetailByCustomerKey(customerKey: string, sessionId: string) {
    const session = await this.findSessionById(sessionId);
    if (!session || session.customerKey !== customerKey || session.status === "expired") {
      return null;
    }

    return this.getConversationDetail(sessionId);
  }

  async getUsageSummaryByCustomerKey(customerKey: string) {
    const result = await this.pool.query(
      `select
         count(distinct cs.id)::int as conversation_count,
         count(distinct m.id)::int as message_count,
         coalesce(sum(ur.prompt_tokens), 0)::int as prompt_tokens,
         coalesce(sum(ur.completion_tokens), 0)::int as completion_tokens,
         coalesce(sum(ur.estimated_cost_usd), 0)::numeric(10, 4) as estimated_cost_usd
       from conversation_sessions cs
       left join messages m on m.conversation_session_id = cs.id
       left join usage_records ur on ur.conversation_session_id = cs.id
       where cs.customer_key = $1`,
      [customerKey],
    );

    const row = result.rows[0] ?? {};
    return {
      conversationCount: Number(row.conversation_count ?? 0),
      messageCount: Number(row.message_count ?? 0),
      promptTokens: Number(row.prompt_tokens ?? 0),
      completionTokens: Number(row.completion_tokens ?? 0),
      estimatedCostUsd: Number(row.estimated_cost_usd ?? 0),
    };
  }
}
