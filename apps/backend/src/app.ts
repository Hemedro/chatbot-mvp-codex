import Fastify from "fastify";
import { registerErrorHandling } from "./api/plugins/error-handling.js";
import { registerAdminConversationRoutes } from "./api/routes/admin-conversations.js";
import { registerCustomerAuthRoutes } from "./api/routes/customer-auth.js";
import { registerCustomerDashboardRoutes } from "./api/routes/customer-dashboard.js";
import { registerStaffAuthRoutes } from "./api/routes/staff-auth.js";
import { registerObservability } from "./api/plugins/observability.js";
import { registerWidgetMessageRoutes } from "./api/routes/widget-messages.js";
import { registerWidgetSessionRoutes } from "./api/routes/widget-sessions.js";
import { getStorageMode } from "./storage/storage-runtime.js";

export function buildApp() {
  const app = Fastify({ logger: true });

  app.addHook("onRequest", async (request, reply) => {
    const origin = request.headers.origin;
    if (origin) {
      reply.header("access-control-allow-origin", origin);
      reply.header("vary", "Origin");
      reply.header("access-control-allow-credentials", "true");
      reply.header("access-control-allow-methods", "GET,POST,OPTIONS");
      reply.header("access-control-allow-headers", "content-type");
    }

    if (request.method === "OPTIONS") {
      reply.status(204).send();
    }
  });

  registerObservability(app);
  registerErrorHandling(app);
  registerCustomerAuthRoutes(app);
  registerCustomerDashboardRoutes(app);
  registerStaffAuthRoutes(app);
  registerAdminConversationRoutes(app);
  registerWidgetSessionRoutes(app);
  registerWidgetMessageRoutes(app);

  app.get("/health", async () => ({
    status: "ok",
    persistence: getStorageMode(),
  }));

  return app;
}
