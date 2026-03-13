import { useMemo, useState } from "react";
import type { ChatMessage, CreateMessageResponse, SessionResponse } from "@chat-widget/shared/contracts/chat";
import { ApiClient } from "../services/api-client.js";
import { loadBrowserSessionKey, saveBrowserSessionKey } from "../services/session-storage.js";

interface UseChatSessionOptions {
  apiBaseUrl: string;
  customerKey?: string;
  hostDomain: string;
  hostPageUrl: string;
}

export function useChatSession(options: UseChatSessionOptions) {
  const apiClient = useMemo(() => new ApiClient({ apiBaseUrl: options.apiBaseUrl }), [options.apiBaseUrl]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sessionScope = options.customerKey ?? options.hostDomain;

  async function ensureSession() {
    if (sessionId) {
      return sessionId;
    }

    const browserSessionKey =
      loadBrowserSessionKey(sessionScope) ?? globalThis.crypto.randomUUID();
    saveBrowserSessionKey(sessionScope, browserSessionKey);

    const response = await apiClient.createSession({
      browserSessionKey,
      customerKey: options.customerKey,
      hostDomain: options.hostDomain,
      hostPageUrl: options.hostPageUrl,
    });

    const payload = (await response.json()) as SessionResponse;
    setSessionId(payload.session.id);
    setMessages(payload.messages);
    return payload.session.id;
  }

  async function sendMessage(content: string) {
    if (isSending) {
      return;
    }

    setIsSending(true);
    setError(null);

    try {
      const activeSessionId = await ensureSession();
      const response = await apiClient.createMessage(activeSessionId, { content });
      const payload = (await response.json()) as CreateMessageResponse;
      setMessages((current) => [...current, payload.visitorMessage, payload.assistantMessage]);
    } catch {
      setError("The assistant could not answer right now.");
    } finally {
      setIsSending(false);
    }
  }

  return {
    messages,
    isSending,
    error,
    sendMessage,
  };
}
