import type { FastifyReply, FastifyRequest } from "fastify";
import { loadBackendRuntimeConfig } from "../config/runtime.js";
import { createSetCookieHeader, parseCookieHeader, signCookieValue, verifySignedCookieValue } from "./cookie.js";
import { isStaffSessionExpired, staffSessionPolicy } from "./session-policy.js";

export interface StaffSession {
  subject: string;
  email: string;
  lastSeenAt: string;
}

const STAFF_SESSION_COOKIE = "staff_session";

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

export function createStaffSessionCookieValue(session: StaffSession) {
  return signCookieValue(
    JSON.stringify(session),
    loadBackendRuntimeConfig().staffSessionSecret,
  );
}

export function createStaffSessionCookieHeader(session: StaffSession) {
  return createSetCookieHeader(STAFF_SESSION_COOKIE, createStaffSessionCookieValue(session), {
    maxAge: staffSessionPolicy.maxInactiveHours * 60 * 60,
  });
}

export function setStaffSession(reply: FastifyReply, session: Omit<StaffSession, "lastSeenAt">) {
  const persistedSession: StaffSession = {
    ...session,
    lastSeenAt: new Date().toISOString(),
  };
  reply.header("set-cookie", createStaffSessionCookieHeader(persistedSession));
}

export function clearStaffSession(reply: FastifyReply) {
  reply.header(
    "set-cookie",
    createSetCookieHeader(STAFF_SESSION_COOKIE, "", {
      maxAge: 0,
    }),
  );
}

export function getStaffSession(request: FastifyRequest): StaffSession | null {
  const session = readSignedPayload<StaffSession>(
    getCookieValue(request, STAFF_SESSION_COOKIE),
    loadBackendRuntimeConfig().staffSessionSecret,
  );

  if (!session) {
    return null;
  }

  if (isStaffSessionExpired(session.lastSeenAt)) {
    return null;
  }

  return session;
}

export function requireStaffSession(request: FastifyRequest, reply: FastifyReply) {
  const session = getStaffSession(request);
  if (!session) {
    reply.status(401).send({ error: "staff_auth_required" });
    return false;
  }

  return true;
}
