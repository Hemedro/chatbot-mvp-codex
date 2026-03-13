import OpenAI from "openai";
import { loadBackendRuntimeConfig } from "../config/runtime.js";
import { defaultTokenBudgetPolicy } from "./model-policy.js";

export function createOpenRouterClient(apiKey: string) {
  return new OpenAI({
    apiKey,
    baseURL: "https://openrouter.ai/api/v1",
  });
}

export function getDefaultModelRoute() {
  const config = loadBackendRuntimeConfig();
  return {
    model: config.openRouterModel,
    budgetPolicy: defaultTokenBudgetPolicy,
  };
}

export interface ChatCompletionInput {
  prompt: string;
  retrievedContext: string[];
}

export interface ChatCompletionResult {
  content: string;
  completionTokens: number;
}

export interface LlmGateway {
  generateReply(input: ChatCompletionInput): Promise<ChatCompletionResult>;
}

class TestLlmGateway implements LlmGateway {
  async generateReply(input: ChatCompletionInput): Promise<ChatCompletionResult> {
    const retrievalPrefix =
      input.retrievedContext.length > 0
        ? `${input.retrievedContext[0]} (based on approved knowledge content)`
        : `Thanks for your message about "${input.prompt}".`;

    return {
      content: retrievalPrefix,
      completionTokens: Math.max(24, Math.ceil(retrievalPrefix.length / 4)),
    };
  }
}

class OpenRouterGateway implements LlmGateway {
  constructor(
    private readonly client: OpenAI,
    private readonly model: string,
  ) {}

  async generateReply(input: ChatCompletionInput): Promise<ChatCompletionResult> {
    const systemLines = [
      "You are a support assistant for an embeddable website chat widget.",
      "Answer briefly and clearly.",
      "If retrieval context is provided, answer only from those retrieved facts.",
      "Do not use outside knowledge to fill gaps when retrieval context is present.",
      "If the answer is not explicitly supported by the retrieved context, say that the information is not available in the current customer knowledge base.",
      "Do not invent policy durations, pricing, limits, addresses, or guarantees.",
    ];

    const userPrompt =
      input.retrievedContext.length > 0
        ? `Retrieved context (authoritative customer knowledge):\n- ${input.retrievedContext.join("\n- ")}\n\nTask:\nAnswer the visitor using only the retrieved context above. If the context does not explicitly contain the answer, say that it is not available in the current customer knowledge base.\n\nVisitor message:\n${input.prompt}`
        : input.prompt;

    const response = await this.client.chat.completions.create({
      model: this.model,
      temperature: 0.2,
      max_tokens: defaultTokenBudgetPolicy.maxCompletionTokens,
      messages: [
        { role: "system", content: systemLines.join(" ") },
        { role: "user", content: userPrompt },
      ],
    });

    return {
      content:
        response.choices[0]?.message?.content?.trim() ??
        "I couldn't answer right now. Your message was received. Please try again later.",
      completionTokens: response.usage?.completion_tokens ?? 0,
    };
  }
}

let gateway: LlmGateway | null = null;

export function getLlmGateway(): LlmGateway {
  if (gateway) {
    return gateway;
  }

  const config = loadBackendRuntimeConfig();
  const isVitest = process.env.VITEST === "true";

  if (isVitest) {
    gateway = new TestLlmGateway();
    return gateway;
  }

  if (!config.openRouterApiKey) {
    gateway = new TestLlmGateway();
    return gateway;
  }

  gateway = new OpenRouterGateway(
    createOpenRouterClient(config.openRouterApiKey),
    config.openRouterModel,
  );
  return gateway;
}

export function resetLlmGateway() {
  gateway = null;
}
