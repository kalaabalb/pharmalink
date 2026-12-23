import test from "node:test";
import assert from "node:assert/strict";
import { createSessionCredential } from "../src/credentials.mjs";
import { createIdentitySessionRepository, withTenantTransaction } from "../src/repository.mjs";

function fakeDb(responses = []) {
  const calls = [];
  return {
    calls,
    async query(sql, values = []) {
      calls.push({ sql, values });
      return responses.shift() ?? { rows: [] };
    },
  };
}

test("principal lookup is parameterized and fails on duplicate identifiers", async () => {
  const db = fakeDb([{ rows: [{ principal_id: "p1" }] }]);
  const repo = createIdentitySessionRepository(db);
  assert.equal((await repo.findActivePrincipalByLogin("x@example.test")).principal_id, "p1");
  assert.deepEqual(db.calls[0].values, ["x@example.test"]);
  const duplicate = createIdentitySessionRepository(fakeDb([{ rows: [{}, {}] }]));
  await assert.rejects(duplicate.findActivePrincipalByLogin("x"), /Duplicate principals/);
});

test("session validation and last-seen update are atomic and fail closed", async () => {
  const credential = createSessionCredential();
  const db = fakeDb([{ rows: [{ session_id: "s1", principal_id: "p1" }] }]);
  const repo = createIdentitySessionRepository(db);
  assert.equal((await repo.findPrincipalForSession(credential.token)).principal_id, "p1");
  assert.ok(Buffer.isBuffer(db.calls[0].values[0]));
  assert.equal(db.calls[0].values[0].length, 32);
  assert.match(db.calls[0].sql, /^UPDATE public.platform_sessions/);
  assert.match(db.calls[0].sql, /revoked_at IS NULL/);
  assert.match(db.calls[0].sql, /expires_at > now\(\)/);
  assert.match(db.calls[0].sql, /p.status = 'active'/);
  assert.match(db.calls[0].sql, /SET last_seen_at = now\(\)/);
  assert.equal(db.calls.length, 1);
});

test("unknown sessions return null without updating activity", async () => {
  const credential = createSessionCredential();
  const db = fakeDb([{ rows: [] }]);
  assert.equal(await createIdentitySessionRepository(db).findPrincipalForSession(credential.token), null);
  assert.equal(db.calls.length, 1);
});

test("single-session and all-session revocation use scoped parameterized queries", async () => {
  const credential = createSessionCredential();
  const db = fakeDb([{ rows: [{ session_id: "s1" }] }, { rows: [{}, {}] }]);
  const repo = createIdentitySessionRepository(db);
  assert.equal(await repo.revokeSession(credential.token), true);
  assert.equal(await repo.revokeAllPrincipalSessions("p1"), 2);
  assert.deepEqual(db.calls[1].values, ["p1"]);
});

test("tenant transaction binds context locally and commits", async () => {
  const calls = [];
  const client = {
    async query(sql, values) { calls.push({ sql, values }); return { rows: [] }; },
    release() { calls.push({ sql: "RELEASE" }); },
  };
  const value = await withTenantTransaction(
    { async connect() { return client; } },
    { tenantId: "t1", subjectId: "p1", permission: "tenant.read" },
    async (tx) => { assert.equal(tx, client); return "ok"; },
  );
  assert.equal(value, "ok");
  assert.equal(calls[0].sql, "BEGIN");
  assert.deepEqual(calls[1].values, ["t1", "p1", "tenant.read"]);
  assert.match(calls[1].sql, /set_config\('app.current_tenant_id', \$1, true\)/);
  assert.equal(calls[2].sql, "COMMIT");
  assert.equal(calls[3].sql, "RELEASE");
});

test("tenant transaction rolls back and releases client on error", async () => {
  const calls = [];
  const client = {
    async query(sql) { calls.push(sql); return { rows: [] }; },
    release() { calls.push("RELEASE"); },
  };
  await assert.rejects(withTenantTransaction(
    { async connect() { return client; } },
    { tenantId: "t1", subjectId: "p1", permission: "tenant.read" },
    async () => { throw new Error("work failed"); },
  ), /work failed/);
  assert.equal(calls.at(-2), "ROLLBACK");
  assert.equal(calls.at(-1), "RELEASE");
});

test("invalid tenant context is rejected before pool checkout", async () => {
  let connected = false;
  await assert.rejects(withTenantTransaction(
    { async connect() { connected = true; } },
    { tenantId: "t1" },
    async () => {},
  ), /validated server-side authorization context/);
  assert.equal(connected, false);
});
