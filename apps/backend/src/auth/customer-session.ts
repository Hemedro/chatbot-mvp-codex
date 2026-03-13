import type { FastifyReply, FastifyRequest } from "fastify";
import { loadBackendRuntimeConfig } from "../config/runtime.js";
import {
  createSetCookieHeader,
  parseCookieHeader,
  signCookieValue,
  verifySignedCookieValue,
} from "./cookie.js";
import { isStaffSessionExpired, staffSessionPolicy } from "./session-policy.js";

export interface CustomerSession {
  accountId: string;
  email: string;
  companyName: string;
  customerKey: string;
  widgetId: string;
  lastSeenAt: string;
}

const CUSTOMER_SESSION_COOKIE = "customer_session";

function getCookieValue(request: FastifyRequest, name: string) {
  return parseCookieHeader(request.headers.cookie).get(name) ?? null;
}

function readSignedPayload<T>(value: string | null, secret: string): T | null {
  if (!value) {
    return null;
  }

  const payload = verifySignedCookieValue(value, secret);
  if (!payload) {
    return null;
  }

  return JSON.parse(payload) as T;
}

function createCustomerSessionCookieValue(session: CustomerSession) {
  return signCookieValue(
    JSON.stringify(session),
    loadBackendRuntimeConfig().customerSessionSecret,
  );
}

function createCustomerSessionCookieHeader(session: CustomerSession) {
  return createSetCookieHeader(
    CUSTOMER_SESSION_COOKIE,
    createCustomerSessionCookieValue(session),
    {
      maxAge: staffSessionPolicy.maxInactiveHours * 60 * 60,
    },
  );
}

export function setCustomerSession(
  reply: FastifyReply,
  session: Omit<CustomerSession, "lastSeenAt">,
) {
  reply.header(
    "set-cookie",
    createCustomerSessionCookieHeader({
      ...session,
      lastSeenAt: new Date().toISOString(),
    }),
  );
}

export function clearCustomerSession(reply: FastifyReply) {
  reply.header(
    "set-cookie",
    createSetCookieHeader(CUSTOMER_SESSION_COOKIE, "", {
      maxAge: 0,
    }),
  );
}

export function getCustomerSession(request: FastifyRequest): CustomerSession | null {
  const session = readSignedPayload<CustomerSession>(
    getCookieValue(request, CUSTOMER_SESSION_COOKIE),
    loadBackendRuntimeConfig().customerSessionSecret,
  );

  if (!session) {
    return null;
  }

  if (isStaffSessionExpired(session.lastSeenAt)) {
    return null;
  }

  return session;
}

export function requireCustomerSession(request: FastifyRequest, reply: FastifyReply) {
  const session = getCustomerSession(request);
  if (!session) {
    reply.status(401).send({ error: "customer_auth_required" });
    return false;
  }

  return true;
}
