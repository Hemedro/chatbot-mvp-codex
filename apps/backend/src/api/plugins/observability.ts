import type { FastifyInstance } from "fastify";
import { UsageLogger } from "../../usage/usage-logger.js";

export function registerObservability(app: FastifyInstance) {
  const usageLogger = new UsageLogger(app.log);

  app.decorate("usageLogger", usageLogger);
  app.addHook("onResponse", async (request, reply) => {
    usageLogger.recordHttpEvent({
      method: request.method,
      route: request.routeOptions.url,
      statusCode: reply.statusCode,
    });
  });
}
