import type { CustomerDashboard, UpsertKnowledgeDocumentInput } from "@chat-widget/shared/contracts/customer";
import { CustomerAccountRepository } from "../storage/repositories/customer-account-repository.js";
import { KnowledgeDocumentRepository } from "../storage/repositories/knowledge-document-repository.js";
import { TranscriptQueryRepository } from "../storage/repositories/transcript-query-repository.js";
import { loadBackendRuntimeConfig } from "../config/runtime.js";
import { getStorageAdapter } from "../storage/storage-runtime.js";

function buildEmbedSnippet(input: {
  widgetId: string;
  customerKey: string;
  apiBaseUrl: string;
  scriptUrl: string;
}) {
  return `<script src="${input.scriptUrl}" defer></script>
<script>
  window.ChatWidgetMvp?.bootstrap({
    widgetId: "${input.widgetId}",
    apiBaseUrl: "${input.apiBaseUrl}",
    customerKey: "${input.customerKey}",
    hostPageUrl: window.location.href
  });
</script>`;
}

export class CustomerDashboardService {
  constructor(
    private readonly accounts = new CustomerAccountRepository(),
    private readonly knowledgeDocuments = new KnowledgeDocumentRepository(),
    private readonly transcripts = new TranscriptQueryRepository(),
  ) {}

  async getDashboard(
    session: {
      accountId: string;
      email: string;
      companyName: string;
      customerKey: string;
      widgetId: string;
    },
    requestApiBaseUrl: string,
  ): Promise<CustomerDashboard> {
    const config = loadBackendRuntimeConfig();
    const apiBaseUrl = config.publicApiBaseUrl ?? requestApiBaseUrl;
    const scriptUrl =
      config.publicWidgetScriptUrl ??
      `${requestApiBaseUrl.replace(/\/$/, "")}/widget.js`;
    const environment =
      config.publicApiBaseUrl && config.publicWidgetScriptUrl ? "production" : "local";
    const allowedDomains =
      config.defaultAllowedEmbedDomains.length > 0
        ? config.defaultAllowedEmbedDomains
        : ["example.com", "*.example.com"];
    const [usage, conversations, knowledgeDocuments] = await Promise.all([
      getStorageAdapter().getUsageSummaryByCustomerKey(session.customerKey),
      getStorageAdapter().listConversationSummariesByCustomerKey(session.customerKey),
      this.knowledgeDocuments.listByCustomerKey(session.customerKey),
    ]);

    return {
      session: {
        accountId: session.accountId,
        email: session.email,
        companyName: session.companyName,
        customerKey: session.customerKey,
        widgetId: session.widgetId,
      },
      usage,
      conversations,
      knowledgeDocuments,
      embedConfig: {
        apiBaseUrl,
        scriptUrl,
        widgetId: session.widgetId,
        customerKey: session.customerKey,
        allowedDomains,
        environment,
      },
      embedSnippet: buildEmbedSnippet({
        widgetId: session.widgetId,
        customerKey: session.customerKey,
        apiBaseUrl,
        scriptUrl,
      }),
    };
  }

  async getConversation(customerKey: string, sessionId: string) {
    return this.transcripts.getConversationDetailByCustomerKey(customerKey, sessionId);
  }

  async upsertKnowledgeDocument(customerKey: string, input: UpsertKnowledgeDocumentInput) {
    return this.knowledgeDocuments.upsert({
      customerKey,
      sourceType: input.sourceType,
      sourceKey: input.sourceKey,
      title: input.title,
      content: input.content,
      tags: input.tags,
      isActive: true,
    });
  }

  async deleteKnowledgeDocument(customerKey: string, documentId: string) {
    return this.knowledgeDocuments.remove(customerKey, documentId);
  }

  async getAccount(accountId: string) {
    return this.accounts.findById(accountId);
  }
}
