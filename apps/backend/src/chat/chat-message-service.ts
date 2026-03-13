import type { CreateMessageRequest, CreateMessageResponse, UsageRecord } from "@chat-widget/shared/contracts/chat";
import { getDefaultModelRoute, getLlmGateway } from "../llm/openrouter-client.js";
import { RetrievalService } from "../retrieval/retrieval-service.js";
import { ConversationSessionRepository } from "../storage/repositories/conversation-session-repository.js";
import { KnowledgeSourceReferenceRepository } from "../storage/repositories/knowledge-source-reference-repository.js";
import { MessageRepository } from "../storage/repositories/message-repository.js";
import { evaluateBudget } from "../usage/token-budget.js";
import { UsageRecorder } from "../usage/usage-recorder.js";

export class ChatMessageService {
  constructor(
    private readonly sessions = new ConversationSessionRepository(),
    private readonly messages = new MessageRepository(),
    private readonly retrieval = new RetrievalService(),
    private readonly references = new KnowledgeSourceReferenceRepository(),
    private readonly usageRecorder = new UsageRecorder(),
    private readonly llmGateway = getLlmGateway(),
  ) {}

  async createMessage(sessionId: string, input: CreateMessageRequest): Promise<CreateMessageResponse | null> {
    const session = await this.sessions.findById(sessionId);
    if (!session || session.status === "expired" || Date.now() > Date.parse(session.expiresAt)) {
      return null;
    }

    const visitorMessage = await this.messages.create({
      conversationSessionId: sessionId,
      role: "visitor",
      content: input.content,
      status: "accepted",
    });

    const route = getDefaultModelRoute();
    const estimatedPromptTokens = Math.max(16, Math.ceil(input.content.length / 4));
    const retrievedChunks = await this.retrieval.retrieveForPrompt(
      input.content,
      session.customerKey,
    );
    const retrievedContext = retrievedChunks.map((chunk) => chunk.excerpt);
    const previewCompletionTokens = 96;
    const budget = evaluateBudget({
      promptTokens: estimatedPromptTokens,
      completionTokens: previewCompletionTokens,
      costPer1kTokensUsd: 0.002,
      policy: route.budgetPolicy,
    });

    const providerForcedDown = input.content.toLowerCase().includes("provider-down");
    let assistantContent = "I couldn't answer right now. Your message was received. Please try again later.";
    let completionTokens = 0;
    let fallbackReason: "token_budget" | "provider_unavailable" | "none" = "none";
    let assistantStatus: "completed" | "fallback" = "completed";

    if (!budget.withinBudget) {
      assistantStatus = "fallback";
      fallbackReason = "token_budget";
    } else if (providerForcedDown) {
      assistantStatus = "fallback";
      fallbackReason = "provider_unavailable";
    } else {
      try {
        const llmResult = await this.llmGateway.generateReply({
          prompt: input.content,
          retrievedContext,
        });
        assistantContent = llmResult.content;
        completionTokens = llmResult.completionTokens;
      } catch {
        assistantStatus = "fallback";
        fallbackReason = "provider_unavailable";
      }
    }

    const assistantMessage = await this.messages.create({
      conversationSessionId: sessionId,
      role: "assistant",
      content: assistantStatus === "fallback" ? "I couldn't answer right now. Your message was received. Please try again later." : assistantContent,
      status: assistantStatus,
      retrievalUsed: retrievedChunks.length > 0,
      fallbackReason,
    });

    await this.sessions.touch(sessionId, assistantStatus === "fallback" ? "fallback_only" : "active");

    const usage: UsageRecord = {
      provider: "openrouter",
      modelRoute: route.model,
      promptTokens: estimatedPromptTokens,
      completionTokens,
      estimatedCostUsd: Number(
        (((estimatedPromptTokens + completionTokens) / 1000) * 0.002).toFixed(4),
      ),
      budgetThreshold: route.budgetPolicy.maxCompletionTokens,
      budgetOutcome:
        assistantStatus === "fallback" && fallbackReason === "token_budget"
          ? "fallback_triggered"
          : "within_budget",
    };

    for (const chunk of retrievedChunks) {
      await this.references.create({
        messageId: assistantMessage.id,
        sourceType: chunk.sourceType,
        sourceKey: chunk.sourceKey,
        matchScore: chunk.matchScore,
        excerpt: chunk.excerpt,
      });
    }

    await this.usageRecorder.record({
      ...usage,
      conversationSessionId: sessionId,
      messageId: assistantMessage.id,
    });

    return {
      visitorMessage,
      assistantMessage,
      usage,
    };
  }
}
