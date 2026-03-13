import type { FastifyInstance, FastifyRequest } from "fastify";
import {
  customerConversationDetailSchema,
  customerDashboardSchema,
  deleteKnowledgeDocumentResponseSchema,
  knowledgeDocumentSchema,
  upsertKnowledgeDocumentSchema,
} from "@chat-widget/shared/contracts/customer";
import {
  getCustomerSession,
  requireCustomerSession,
} from "../../auth/customer-session.js";
import { CustomerDashboardService } from "../../chat/customer-dashboard-service.js";

function resolveApiBaseUrl(request: FastifyRequest) {
  const origin = request.headers.origin;
  if (typeof origin === "string" && origin.length > 0) {
    return origin.replace(/\/$/, "");
  }

  const protocol = request.protocol ?? "http";
  const host = request.headers.host ?? "localhost:3000";
  return `${protocol}://${host}`;
}

export function registerCustomerDashboardRoutes(app: FastifyInstance) {
  const service = new CustomerDashboardService();

  app.get("/api/customer/dashboard", async (request, reply) => {
    if (!requireCustomerSession(request, reply)) {
      return;
    }

    const session = getCustomerSession(request)!;
    const payload = await service.getDashboard(session, resolveApiBaseUrl(request));
    customerDashboardSchema.parse(payload);
    reply.send(payload);
  });

  app.get("/api/customer/conversations/:sessionId", async (request, reply) => {
    if (!requireCustomerSession(request, reply)) {
      return;
    }

    const params = request.params as { sessionId: string };
    const session = getCustomerSession(request)!;
    const detail = await service.getConversation(session.customerKey, params.sessionId);
    if (!detail) {
      reply.status(404).send({ error: "conversation_not_found" });
      return;
    }

    customerConversationDetailSchema.parse({
      session: detail.session,
      messages: detail.messages,
      usage: detail.usage,
      references: detail.references,
    });
    reply.send({
      session: detail.session,
      messages: detail.messages,
      usage: detail.usage,
      references: detail.references,
    });
  });

  app.post("/api/customer/knowledge-documents", async (request, reply) => {
    if (!requireCustomerSession(request, reply)) {
      return;
    }

    const body = upsertKnowledgeDocumentSchema.parse(request.body);
    const session = getCustomerSession(request)!;
    const document = await service.upsertKnowledgeDocument(session.customerKey, body);
    knowledgeDocumentSchema.parse(document);
    reply.status(201).send(document);
  });

  app.delete("/api/customer/knowledge-documents/:documentId", async (request, reply) => {
    if (!requireCustomerSession(request, reply)) {
      return;
    }

    const params = request.params as { documentId: string };
    const session = getCustomerSession(request)!;
    const deleted = await service.deleteKnowledgeDocument(session.customerKey, params.documentId);
    if (!deleted) {
      reply.status(404).send({ error: "knowledge_document_not_found" });
      return;
    }

    const payload = {
      deleted: true as const,
      documentId: params.documentId,
    };
    deleteKnowledgeDocumentResponseSchema.parse(payload);
    reply.send(payload);
  });
}
