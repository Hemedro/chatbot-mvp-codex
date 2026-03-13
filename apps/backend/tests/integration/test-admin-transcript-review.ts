import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { buildApp } from "../../src/app.js";
import { hashPassword } from "../../src/auth/password.js";
import { createDatabasePool } from "../../src/storage/db.js";
import { StaffUserRepository } from "../../src/storage/repositories/staff-user-repository.js";

describe("admin transcript review", () => {
  const app = buildApp();
  const staffUsers = new StaffUserRepository();
  const pool = process.env.DATABASE_URL ? createDatabasePool(process.env.DATABASE_URL) : null;

  async function signInAsStaff(email = "staff@example.com", password = "staff-password") {
    const passwordHash = await hashPassword(password);
    await staffUsers.create({
      email,
      passwordHash,
      displayName: "Staff Reviewer",
    });

    const loginResponse = await app.inject({
      method: "POST",
      url: "/api/auth/staff/login",
      payload: {
        email,
        password,
      },
    });

    expect(loginResponse.statusCode).toBe(204);
    return loginResponse.headers["set-cookie"] as string;
  }

  beforeAll(async () => {
    if (pool) {
      const sqlPath = resolve(
        import.meta.dirname,
        "../../src/storage/migrations/0000_initial.sql",
      );
      const sql = await readFile(sqlPath, "utf8");
      await pool.query(sql);
    }

    await app.ready();
  });

  afterAll(async () => {
    await app.close();
    await pool?.end();
  });

  it("requires a staff session for admin transcript access", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/admin/conversations",
    });

    expect(response.statusCode).toBe(401);
  });

  it("supports credentialed CORS requests from the local widget host page", async () => {
    const response = await app.inject({
      method: "OPTIONS",
      url: "/api/auth/staff/login",
      headers: {
        origin: "http://localhost:5173",
        "access-control-request-method": "POST",
      },
    });

    expect(response.statusCode).toBe(204);
    expect(response.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
    expect(response.headers["access-control-allow-credentials"]).toBe("true");
    expect(response.headers["access-control-allow-methods"]).toContain("POST");
  });

  it("lists conversations for authenticated staff", async () => {
    const session = await app.inject({
      method: "POST",
      url: "/api/widget/sessions",
      payload: {
        browserSessionKey: `admin-review-${randomUUID()}`,
        hostDomain: "example.com",
        hostPageUrl: "https://example.com/docs",
      },
    });

    await app.inject({
      method: "POST",
      url: `/api/widget/sessions/${session.json().session.id}/messages`,
      payload: {
        content: "Tell me about pricing faq",
      },
    });

    const response = await app.inject({
      method: "GET",
      url: "/api/admin/conversations",
      headers: {
        cookie: await signInAsStaff(),
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().items.length).toBeGreaterThan(0);
  });

  it("returns the current staff session from the auth session route", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/auth/staff/session",
      headers: {
        cookie: await signInAsStaff("reviewer@example.com", "review-password"),
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().email).toBe("reviewer@example.com");
  });
});
