import type {
  CustomerAuthInput,
  CustomerConversationDetail,
  CustomerDashboard,
  CustomerSession,
  DeleteKnowledgeDocumentResponse,
  CustomerSignupInput,
  KnowledgeDocument,
  UpsertKnowledgeDocumentInput,
} from "@chat-widget/shared/contracts/customer";

export class CustomerPortalClient {
  constructor(private readonly apiBaseUrl: string) {}

  private async extractError(response: Response, fallback: string) {
    try {
      const payload = (await response.json()) as { error?: string };
      return payload.error ?? fallback;
    } catch {
      return fallback;
    }
  }

  async getSession() {
    const response = await fetch(`${this.apiBaseUrl}/api/customer/auth/session`, {
      credentials: "include",
    });
    if (!response.ok) {
      return null;
    }

    return (await response.json()) as CustomerSession;
  }

  async signup(input: CustomerSignupInput) {
    const response = await fetch(`${this.apiBaseUrl}/api/customer/auth/signup`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(input),
    });

    if (!response.ok) {
      throw new Error(await this.extractError(response, "customer_signup_failed"));
    }

    return (await response.json()) as CustomerSession;
  }

  async login(input: CustomerAuthInput) {
    const response = await fetch(`${this.apiBaseUrl}/api/customer/auth/login`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(input),
    });

    if (!response.ok) {
      throw new Error(await this.extractError(response, "customer_login_failed"));
    }
  }

  async logout() {
    await fetch(`${this.apiBaseUrl}/api/customer/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
  }

  async getDashboard() {
    const response = await fetch(`${this.apiBaseUrl}/api/customer/dashboard`, {
      credentials: "include",
    });
    if (!response.ok) {
      throw new Error(await this.extractError(response, "customer_dashboard_unavailable"));
    }

    return (await response.json()) as CustomerDashboard;
  }

  async getConversation(sessionId: string) {
    const response = await fetch(`${this.apiBaseUrl}/api/customer/conversations/${sessionId}`, {
      credentials: "include",
    });
    if (!response.ok) {
      throw new Error(await this.extractError(response, "customer_conversation_unavailable"));
    }

    return (await response.json()) as CustomerConversationDetail;
  }

  async upsertKnowledgeDocument(input: UpsertKnowledgeDocumentInput) {
    const response = await fetch(`${this.apiBaseUrl}/api/customer/knowledge-documents`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(input),
    });
    if (!response.ok) {
      throw new Error(await this.extractError(response, "customer_knowledge_document_failed"));
    }

    return (await response.json()) as KnowledgeDocument;
  }

  async deleteKnowledgeDocument(documentId: string) {
    const response = await fetch(
      `${this.apiBaseUrl}/api/customer/knowledge-documents/${documentId}`,
      {
        method: "DELETE",
        credentials: "include",
      },
    );
    if (!response.ok) {
      throw new Error(
        await this.extractError(response, "customer_knowledge_document_delete_failed"),
      );
    }

    return (await response.json()) as DeleteKnowledgeDocumentResponse;
  }
}
