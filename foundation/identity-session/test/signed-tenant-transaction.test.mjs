import test from "node:test";
import assert from "node:assert/strict";
import { withSignedTenantTransaction } from "../src/repository.mjs";
import { withSignedAuthorizedTenantRequest } from "../src/signed-tenant-request-authorization.mjs";
import { createTenantContextTokenService } from "../src/tenant-context-token.mjs";
import { AuthorizationContextError } from "../../authorization-context/src/resolve-tenant-context.mjs";

const context = Object.freeze({
  tenantId: "00000000-0000-4000-8000-000000000001",
  subjectId: "00000000-0000-4000-8000-000000000002",
  permission: "tenant.records.manage",
});
const tokenService = createTenantContextTokenService({
  secret: Buffer.from("integration-test-secret-material-at-least-32-bytes"),
  clock: () => 1000,
});

function fakePool() {
  const calls = [];
  const client = {
    async query(sql, params = []) {
      calls.push({ sql, params });
      return { rows: [] };
    },
    release() { calls.push({ sql: "RELEASE", params: [] }); },
  };
  return { calls, client, async connect() { calls.push({ sql: "CONNECT", params: [] }); return client; } };
}

test("signed transaction binds only the HMAC token on the same connection", async () => {
  const pool = fakePool();
  let callbackClient;
  const result = await withSignedTenantTransaction(pool, context, tokenService, async (client) => {
    callbackClient = client;
    return "ok";
  });

  const setting = pool.calls.find((call) => call.sql.includes("app.signed_tenant_context"));
  assert.equal(result, "ok");
  assert.equal(callbackClient, pool.client);
  assert.equal(setting.params.length, 1);
  const claims = tokenService.verify(setting.params[0]);
  assert.equal(claims.tenantId, context.tenantId);
  assert.equal(claims.subjectId, context.subjectId);
  assert.equal(claims.permission, context.permission);
  assert.equal(pool.calls.some((call) => call.sql.includes("app.current_tenant_id")), false);
  assert.equal(pool.calls.some((call) => call.sql === "COMMIT"), true);
  assert.equal(pool.calls.at(-1).sql, "RELEASE");
});

test("signed transaction rolls back and releases after protected work fails", async () => {
  const pool = fakePool();
  await assert.rejects(
    withSignedTenantTransaction(pool, context, tokenService, async () => {
      throw new Error("query failed");
    }),
    /query failed/,
  );
  assert.equal(pool.calls.some((call) => call.sql === "ROLLBACK"), true);
  assert.equal(pool.calls.some((call) => call.sql === "COMMIT"), false);
  assert.equal(pool.calls.at(-1).sql, "RELEASE");
});

test("invalid context and missing signer fail before checking out a connection", async () => {
  const pool = fakePool();
  await assert.rejects(
    withSignedTenantTransaction(pool, { ...context, permission: "" }, tokenService, async () => {}),
    TypeError,
  );
  await assert.rejects(
    withSignedTenantTransaction(pool, context, null, async () => {}),
    TypeError,
  );
  assert.equal(pool.calls.length, 0);
});

test("signed authorized request uses only server-resolved context", async () => {
  const pool = fakePool();
  const authorizerCalls = [];
  const authorizer = {
    async authorize(args) {
      authorizerCalls.push(args);
      return context;
    },
  };

  const result = await withSignedAuthorizedTenantRequest({
    authorizer,
    pool,
    contextTokenService: tokenService,
    cookieHeader: "__Host-pharmalink_session=opaque",
    requestedTenantId: context.tenantId,
    requiredPermission: "tenant.records.manage",
    work: async () => "protected result",
  });

  assert.equal(result, "protected result");
  assert.equal(authorizerCalls.length, 1);
  assert.equal(authorizerCalls[0].requiredPermission, "tenant.records.manage");
  const setting = pool.calls.find((call) => call.sql.includes("app.signed_tenant_context"));
  assert.equal(tokenService.verify(setting.params[0]).tenantId, context.tenantId);
});

test("unauthenticated signed request does not connect to the tenant database", async () => {
  const pool = fakePool();
  const authorizer = { async authorize() { return null; } };
  await assert.rejects(
    withSignedAuthorizedTenantRequest({
      authorizer,
      pool,
      contextTokenService: tokenService,
      requiredPermission: "tenant.records.read",
      work: async () => {},
    }),
    (error) => error instanceof AuthorizationContextError && error.code === "AUTHENTICATION_REQUIRED",
  );
  assert.equal(pool.calls.length, 0);
});
