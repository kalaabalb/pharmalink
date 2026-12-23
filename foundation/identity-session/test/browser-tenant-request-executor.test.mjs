import test from "node:test";
import assert from "node:assert/strict";
import { createBrowserTenantRequestExecutor } from "../src/browser-tenant-request-executor.mjs";
import { createCsrfOriginGuard, CsrfOriginError } from "../src/csrf-protection.mjs";
import { createTenantContextTokenService } from "../src/tenant-context-token.mjs";

const context = Object.freeze({
  tenantId: "00000000-0000-4000-8000-000000000001",
  subjectId: "00000000-0000-4000-8000-000000000002",
  permission: "tenant.records.read",
});

function makePool() {
  const calls = [];
  const client = {
    async query(sql, params = []) { calls.push({ sql, params }); return { rows: [] }; },
    release() { calls.push({ sql: "RELEASE" }); },
  };
  return { calls, async connect() { calls.push({ sql: "CONNECT" }); return client; } };
}

function makeExecutor() {
  const authCalls = [];
  const pool = makePool();
  const authorizer = {
    async authorize(args) { authCalls.push(args); return context; },
  };
  const contextTokenService = createTenantContextTokenService({
    secret: Buffer.from("browser-executor-test-secret-at-least-32-bytes"),
    clock: () => 1000,
  });
  const csrfOriginGuard = createCsrfOriginGuard({
    allowedOrigins: ["https://app.pharmalink.test"],
  });
  return {
    authCalls,
    pool,
    contextTokenService,
    executor: createBrowserTenantRequestExecutor({
      authorizer,
      contextTokenService,
      csrfOriginGuard,
    }),
  };
}

test("safe GET request without Origin reaches signed tenant authorization", async () => {
  const { executor, authCalls, pool } = makeExecutor();
  const result = await executor.execute({
    pool,
    method: "GET",
    cookieHeader: "__Host-pharmalink_session=opaque",
    requiredPermission: "tenant.records.read",
    work: async () => "ok",
  });
  assert.equal(result, "ok");
  assert.equal(authCalls.length, 1);
  assert.equal(pool.calls.some((call) => call.sql === "CONNECT"), true);
});

test("state-changing request without Origin is rejected before auth or DB work", async () => {
  const { executor, authCalls, pool } = makeExecutor();
  await assert.rejects(
    executor.execute({
      pool,
      method: "POST",
      requiredPermission: "tenant.records.manage",
      work: async () => {},
    }),
    (error) => error instanceof CsrfOriginError && error.code === "CSRF_ORIGIN_REQUIRED",
  );
  assert.equal(authCalls.length, 0);
  assert.equal(pool.calls.length, 0);
});

test("untrusted Origin is rejected before auth or DB work", async () => {
  const { executor, authCalls, pool } = makeExecutor();
  await assert.rejects(
    executor.execute({
      pool,
      method: "DELETE",
      origin: "https://evil.example",
      requiredPermission: "tenant.records.manage",
      work: async () => {},
    }),
    (error) => error instanceof CsrfOriginError && error.code === "CSRF_ORIGIN_NOT_ALLOWED",
  );
  assert.equal(authCalls.length, 0);
  assert.equal(pool.calls.length, 0);
});

test("trusted exact Origin permits a state-changing signed request", async () => {
  const { executor, authCalls, pool, contextTokenService } = makeExecutor();
  const result = await executor.execute({
    pool,
    method: "POST",
    origin: "https://app.pharmalink.test",
    cookieHeader: "__Host-pharmalink_session=opaque",
    requestedTenantId: context.tenantId,
    requiredPermission: "tenant.records.manage",
    work: async () => "created",
  });
  assert.equal(result, "created");
  assert.equal(authCalls.length, 1);
  const tokenCall = pool.calls.find((call) => call.sql.includes("app.signed_tenant_context"));
  assert.equal(contextTokenService.verify(tokenCall.params[0]).tenantId, context.tenantId);
});

test("executor requires explicit security dependencies", () => {
  assert.throws(() => createBrowserTenantRequestExecutor({}), TypeError);
});
