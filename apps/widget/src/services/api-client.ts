import type { CreateMessageRequest, CreateSessionRequest } from "@chat-widget/shared/contracts/chat";

export interface ApiClientConfig {
  apiBaseUrl: string;
}

export class ApiClient {
  constructor(private readonly config: ApiClientConfig) {}

  async createSession(input: CreateSessionRequest) {
    return fetch(`${this.config.apiBaseUrl}/api/widget/sessions`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
  }

  async createMessage(sessionId: string, input: CreateMessageRequest) {
    return fetch(`${this.config.apiBaseUrl}/api/widget/sessions/${sessionId}/messages`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
  }
}
