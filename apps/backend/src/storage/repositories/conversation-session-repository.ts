import { randomUUID } from "node:crypto";
import type { ConversationSession } from "@chat-widget/shared/contracts/chat";
import { BaseRepository } from "./base-repository.js";
import { loadBackendRuntimeConfig } from "../../config/runtime.js";
import { getStorageAdapter } from "../storage-runtime.js";

function buildExpiry(lastMessageAt: string) {
  const retentionDays = loadBackendRuntimeConfig().chatRetentionDays;
  return new Date(
    Date.parse(lastMessageAt) + retentionDays * 24 * 60 * 60 * 1000,
  ).toISOString();
}

export class ConversationSessionRepository extends BaseRepository<ConversationSession> {
  async findById(id: string): Promise<ConversationSession | null> {
    return getStorageAdapter().findSessionById(id);
  }

  async findActiveByBrowserSessionKey(browserSessionKey: string): Promise<ConversationSession | null> {
    return getStorageAdapter().findActiveSessionByBrowserSessionKey(browserSessionKey);
  }

  async insert(entity: ConversationSession): Promise<ConversationSession> {
    return getStorageAdapter().insertSession(entity);
  }

  async create(input: {
    browserSessionKey: string;
    customerKey?: string;
    hostDomain: string;
    hostPageUrl: string;
  }) {
    const now = new Date().toISOString();
    const session: ConversationSession = {
      id: randomUUID(),
      browserSessionKey: input.browserSessionKey,
      customerKey: input.customerKey ?? input.hostDomain,
      status: "active",
      hostDomain: input.hostDomain,
      hostPageUrl: input.hostPageUrl,
      startedAt: now,
      lastMessageAt: now,
      expiresAt: buildExpiry(now),
    };

    return this.insert(session);
  }

  async touch(sessionId: string, status?: ConversationSession["status"]) {
    return getStorageAdapter().touchSession(
      sessionId,
      status,
      loadBackendRuntimeConfig().chatRetentionDays,
    );
  }

  async listActiveSessionIds() {
    return getStorageAdapter().listActiveSessionIds();
  }
}
