import type { FastifyInstance } from "fastify";
import {
  customerAuthInputSchema,
  customerSessionSchema,
  customerSignupInputSchema,
} from "@chat-widget/shared/contracts/customer";
import { verifyPassword, hashPassword } from "../../auth/password.js";
import {
  clearCustomerLoginFailures,
  getCustomerLoginThrottle,
  recordCustomerLoginFailure,
} from "../../auth/customer-login-guard.js";
import {
  clearCustomerSession,
  getCustomerSession,
  setCustomerSession,
} from "../../auth/customer-session.js";
import { CustomerAccountRepository } from "../../storage/repositories/customer-account-repository.js";

export function registerCustomerAuthRoutes(app: FastifyInstance) {
  const accounts = new CustomerAccountRepository();

  app.get("/api/customer/auth/session", async (request, reply) => {
    const session = getCustomerSession(request);
    if (!session) {
      reply.status(401).send({ error: "customer_auth_required" });
      return;
    }

    customerSessionSchema.parse({
      accountId: session.accountId,
      email: session.email,
      companyName: session.companyName,
      customerKey: session.customerKey,
      widgetId: session.widgetId,
    });
    reply.send({
      accountId: session.accountId,
      email: session.email,
      companyName: session.companyName,
      customerKey: session.customerKey,
      widgetId: session.widgetId,
    });
  });

  app.post("/api/customer/auth/signup", async (request, reply) => {
    const body = customerSignupInputSchema.parse(request.body);
    const existing = await accounts.findByEmail(body.email.toLowerCase());
    if (existing) {
      reply.status(409).send({ error: "customer_auth_email_exists" });
      return;
    }

    const account = await accounts.create({
      email: body.email,
      passwordHash: await hashPassword(body.password),
      companyName: body.companyName,
    });

    setCustomerSession(reply, {
      accountId: account.id,
      email: account.email,
      companyName: account.companyName,
      customerKey: account.customerKey,
      widgetId: account.widgetId,
    });
    reply.status(201).send({
      accountId: account.id,
      email: account.email,
      companyName: account.companyName,
      customerKey: account.customerKey,
      widgetId: account.widgetId,
    });
  });

  app.post("/api/customer/auth/login", async (request, reply) => {
    const body = customerAuthInputSchema.parse(request.body);
    const throttle = getCustomerLoginThrottle(body.email, request.ip);
    if (throttle.locked) {
      reply
        .header("retry-after", String(throttle.retryAfterSeconds))
        .status(429)
        .send({ error: "customer_auth_rate_limited" });
      return;
    }

    const account = await accounts.findByEmail(body.email.toLowerCase());
    if (!account || !account.isActive) {
      recordCustomerLoginFailure(body.email, request.ip);
      reply.status(401).send({ error: "customer_auth_invalid_credentials" });
      return;
    }

    const passwordMatches = await verifyPassword(body.password, account.passwordHash);
    if (!passwordMatches) {
      recordCustomerLoginFailure(body.email, request.ip);
      reply.status(401).send({ error: "customer_auth_invalid_credentials" });
      return;
    }

    clearCustomerLoginFailures(body.email, request.ip);
    setCustomerSession(reply, {
      accountId: account.id,
      email: account.email,
      companyName: account.companyName,
      customerKey: account.customerKey,
      widgetId: account.widgetId,
    });
    reply.status(204).send();
  });

  app.post("/api/customer/auth/logout", async (_request, reply) => {
    clearCustomerSession(reply);
    reply.status(204).send();
  });
}
