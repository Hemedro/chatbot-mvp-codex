import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { hashPassword } from "../../src/auth/password.js";
import { createDatabasePool } from "../../src/storage/db.js";
import { buildApp } from "../../src/app.js";
import { StaffUserRepository } from "../../src/storage/repositories/staff-user-repository.js";
import { resetStorageRuntime } from "../../src/storage/storage-runtime.js";

const databaseUrl = process.env.DATABASE_URL;
const describeIfDatabase =
  databaseUrl && process.env.npm_lifecycle_event === "test:postgres"
    ? describe
    : describe.skip;

describeIfDatabase("postgres persistence", () => {
  const app = buildApp();
  const pool = createDatabasePool(databaseUrl);
  const staffUsers = new StaffUserRepository();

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
    resetStorageRuntime();

    const sqlPath = resolve(
      import.meta.dirname,
      "../../src/storage/migrations/0000_initial.sql",
    );
    const sql = await readFile(sqlPath, "utf8");
    await pool.query(sql);
    await pool.query(
      "truncate table knowledge_source_references, usage_records, messages, staff_reviewers, knowledge_documents, conversation_sessions restart identity cascade",
    );
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
    await pool.end();
    resetStorageRuntime();
  });

  it("reports postgres mode and persists sessions across requests", async () => {
    const health = await app.inject({
      method: "GET",
      url: "/health",
    });

    expect(health.statusCode).toBe(200);
    expect(health.json().persistence).toBe("postgres");

    const createResponse = await app.inject({
      method: "POST",
      url: "/api/widget/sessions",
      payload: {
        browserSessionKey: "postgres-browser-1",
        hostDomain: "example.com",
        hostPageUrl: "https://example.com/help",
      },
    });

    expect(createResponse.statusCode).toBe(201);

    const sessionId = createResponse.json().session.id as string;
    const restoreResponse = await app.inject({
      method: "POST",
      url: "/api/widget/sessions",
      payload: {
        browserSessionKey: "postgres-browser-1",
        hostDomain: "example.com",
        hostPageUrl: "https://example.com/help",
      },
    });

    expect(restoreResponse.statusCode).toBe(201);
    expect(restoreResponse.json().session.id).toBe(sessionId);

    const storedSessions = await pool.query(
      "select browser_session_key from conversation_sessions where id = $1",
      [sessionId],
    );
    expect(storedSessions.rowCount).toBe(1);
    expect(storedSessions.rows[0]?.browser_session_key).toBe("postgres-browser-1");
  });

  it("persists messages, usage records, and transcript review data", async () => {
    const session = await app.inject({
      method: "POST",
      url: "/api/widget/sessions",
      payload: {
        browserSessionKey: "postgres-browser-2",
        customerKey: "acme",
        hostDomain: "example.com",
        hostPageUrl: "https://example.com/pricing",
      },
    });

    await pool.query(
      `insert into knowledge_documents (
         customer_key, source_type, source_key, title, content, tags, is_active, created_at, updated_at
       ) values ('acme', 'document', 'pricing:plans', 'Pricing plans', 'Acme enterprise plan includes onboarding and shared Slack support.', '{pricing,onboarding}', true, now(), now())`,
    );

    const sessionId = session.json().session.id as string;
    const messageResponse = await app.inject({
      method: "POST",
      url: `/api/widget/sessions/${sessionId}/messages`,
      payload: {
        content: "Tell me about onboarding support in the Acme plan",
      },
    });

    expect(messageResponse.statusCode).toBe(201);
    expect(messageResponse.json().assistantMessage.retrievalUsed).toBe(true);

    const [messages, usageRecords, references] = await Promise.all([
      pool.query("select count(*)::int as count from messages where conversation_session_id = $1", [sessionId]),
      pool.query("select count(*)::int as count from usage_records where conversation_session_id = $1", [sessionId]),
      pool.query(
        `select count(*)::int as count
         from knowledge_source_references ksr
         join messages m on m.id = ksr.message_id
         where m.conversation_session_id = $1`,
        [sessionId],
      ),
    ]);

    expect(messages.rows[0]?.count).toBe(2);
    expect(usageRecords.rows[0]?.count).toBe(1);
    expect(references.rows[0]?.count).toBeGreaterThan(0);

    const adminResponse = await app.inject({
      method: "GET",
      url: "/api/admin/conversations",
      headers: {
        cookie: await signInAsStaff(),
      },
    });

    expect(adminResponse.statusCode).toBe(200);
    expect(adminResponse.json().items.some((item: { id: string }) => item.id === sessionId)).toBe(true);
  });
});
