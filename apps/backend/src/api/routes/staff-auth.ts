import type { FastifyInstance } from "fastify";
import {
  clearStaffSession,
  getStaffSession,
  setStaffSession,
} from "../../auth/staff-session.js";
import { verifyPassword } from "../../auth/password.js";
import { StaffUserRepository } from "../../storage/repositories/staff-user-repository.js";

export function registerStaffAuthRoutes(app: FastifyInstance) {
  const staffUsers = new StaffUserRepository();

  app.get("/api/auth/staff/session", async (request, reply) => {
    const session = getStaffSession(request);
    if (!session) {
      reply.status(401).send({ error: "staff_auth_required" });
      return;
    }

    reply.send({
      subject: session.subject,
      email: session.email,
    });
  });

  app.post("/api/auth/staff/login", async (request, reply) => {
    const body = request.body as { email?: string; password?: string };
    const email = body.email?.trim().toLowerCase();
    const password = body.password ?? "";
    if (!email || !password) {
      reply.status(400).send({ error: "staff_auth_invalid_credentials" });
      return;
    }

    const user = await staffUsers.findByEmail(email);
    if (!user || !user.isActive) {
      reply.status(401).send({ error: "staff_auth_invalid_credentials" });
      return;
    }

    const passwordMatches = await verifyPassword(password, user.passwordHash);
    if (!passwordMatches) {
      reply.status(401).send({ error: "staff_auth_invalid_credentials" });
      return;
    }

    setStaffSession(reply, {
      subject: user.id,
      email: user.email,
    });
    reply.status(204).send();
  });

  app.post("/api/auth/staff/logout", async (_request, reply) => {
    clearStaffSession(reply);
    reply.status(204).send();
  });
}
