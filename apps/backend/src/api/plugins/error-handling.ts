import type { FastifyInstance } from "fastify";

export function registerErrorHandling(app: FastifyInstance) {
  app.setErrorHandler((error, _request, reply) => {
    app.log.error(error);
    reply.status(500).send({
      error: "internal_error",
      message: "The service could not complete the request.",
    });
  });
}
