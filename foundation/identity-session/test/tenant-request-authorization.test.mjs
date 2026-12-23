import test from "node:test";
import assert from "node:assert/strict";
import { createSessionCredential } from "../src/credentials.mjs";
import { SESSION_COOKIE_NAME } from "../src/session-cookie.mjs";
import {
  createTenantRequestAuthorizer,
  withAuthorizedTenantRequest,
} from "../src/tenant-request-authorization.mjs";
import { AuthorizationContextError } from "../../authorization-context/src/resolve-tenant-context.mjs";

function setup({ memberships = [], session = true } = {}) {
  const { token } = createSessionCredential();
  const cookieHeader = SESSION_COOKIE_NAME + "=" + token;
  const calls = [];
  const identityRepository = {
    async findPrincipalForSession(value) {
      calls.push(["session", value]);
      return session
        ? { principal_id: "principal-1", session_id: "session-1", status: "active" }
        : null;
    },
  };
  const membershipRepository = {
    async listMembershipsForPrincipal(principalId) {
      calls.push(["memberships", principalId]);
      return memberships;
    },
  };
  const authorizer = createTenantRequestAuthorizer({
    identityRepository,
    membershipRepository,
  });
  return { cookieHeader, calls, authorizer };
}

function fakePool(calls) {
  const client = {
    async query(sql, values = []) {
      calls.push(["sql", sql, values]);
      return { rows: [] };
    },
    release() {
      calls.push(["release"]);
    },
  };
  return {
    client,
    async connect() {
      calls.push(["connect"]);
      return client;
    },
  };
}

test("composes session validation with persisted membership and permission data", async () => {
  const state = setup({
    memberships: [
      {
        tenantId: "tenant-a",
        status: "active",
        permissions: ["tenant.read"],
      },
    ],
  });

  const context = await state.authorizer.authorize({
    cookieHeader: state.cookieHeader,
    requestedTenantId: "tenant-a",
    requiredPermission: "tenant.read",
  });

  assert.deepEqual(context, {
    subjectId: "principal-1",
    tenantId: "tenant-a",
    permission: "tenant.read",
  });
  assert.deepEqual(state.calls.map((call) => call[0]), ["session", "memberships"]);
  assert.equal(state.calls[1][1], "principal-1");
  assert.equal(Object.isFrozen(context), true);
});

test("unauthenticated requests never load tenant memberships", async () => {
  const state = setup({ session: false });
  assert.equal(
    await state.authorizer.authorize({
      cookieHeader: state.cookieHeader,
      requestedTenantId: "tenant-a",
      requiredPermission: "tenant.read",
    }),
    null,
  );
  assert.deepEqual(state.calls.map((call) => call[0]), ["session"]);
});

test("suspended tenants and missing persisted permissions are denied", async () => {
  const suspended = setup({
    memberships: [
      { tenantId: "tenant-a", status: "suspended", permissions: ["tenant.read"] },
    ],
  });
  await assert.rejects(
    suspended.authorizer.authorize({
      cookieHeader: suspended.cookieHeader,
      requestedTenantId: "tenant-a",
      requiredPermission: "tenant.read",
    }),
    (error) => error instanceof AuthorizationContextError &&
      error.code === "TENANT_ACCESS_DENIED",
  );

  const noGrant = setup({
    memberships: [
      { tenantId: "tenant-a", status: "active", permissions: ["tenant.write"] },
    ],
  });
  await assert.rejects(
    noGrant.authorizer.authorize({
      cookieHeader: noGrant.cookieHeader,
      requestedTenantId: "tenant-a",
      requiredPermission: "tenant.read",
    }),
    (error) => error instanceof AuthorizationContextError &&
      error.code === "TENANT_ACCESS_DENIED",
  );
});

test("multiple eligible tenants require an explicit tenant selector", async () => {
  const state = setup({
    memberships: [
      { tenantId: "tenant-a", status: "active", permissions: ["tenant.read"] },
      { tenantId: "tenant-b", status: "active", permissions: ["tenant.read"] },
    ],
  });
  await assert.rejects(
    state.authorizer.authorize({
      cookieHeader: state.cookieHeader,
      requiredPermission: "tenant.read",
    }),
    (error) => error instanceof AuthorizationContextError &&
      error.code === "TENANT_SELECTION_REQUIRED",
  );
});

test("client tenant selection is checked against the authenticated membership store", async () => {
  const state = setup({
    memberships: [
      { tenantId: "tenant-a", status: "active", permissions: ["tenant.read"] },
    ],
  });
  await assert.rejects(
    state.authorizer.authorize({
      cookieHeader: state.cookieHeader,
      requestedTenantId: "tenant-attacker",
      requiredPermission: "tenant.read",
    }),
    (error) => error instanceof AuthorizationContextError &&
      error.code === "TENANT_ACCESS_DENIED",
  );
});

test("authorized protected work runs after tenant context is bound in one transaction", async () => {
  const state = setup({
    memberships: [
      { tenantId: "tenant-a", status: "active", permissions: ["tenant.read"] },
    ],
  });
  const pool = fakePool(state.calls);

  const result = await withAuthorizedTenantRequest({
    authorizer: state.authorizer,
    pool,
    cookieHeader: state.cookieHeader,
    requestedTenantId: "tenant-a",
    requiredPermission: "tenant.read",
    async work(tx) {
      assert.equal(tx, pool.client);
      state.calls.push(["protected-work"]);
      return "protected-result";
    },
  });

  assert.equal(result, "protected-result");
  assert.deepEqual(state.calls.map((call) => call[0]), [
    "session",
    "memberships",
    "connect",
    "sql",
    "sql",
    "protected-work",
    "sql",
    "release",
  ]);
  const contextCall = state.calls.find((call) =>
    call[0] === "sql" && call[1].includes("set_config"),
  );
  assert.deepEqual(contextCall[2], ["tenant-a", "principal-1", "tenant.read"]);
});

test("unauthenticated or unauthorized requests never check out a database connection", async () => {
  const state = setup({ session: false });
  let connected = false;
  const pool = { async connect() { connected = true; throw new Error("unexpected"); } };

  await assert.rejects(
    withAuthorizedTenantRequest({
      authorizer: state.authorizer,
      pool,
      cookieHeader: state.cookieHeader,
      requestedTenantId: "tenant-a",
      requiredPermission: "tenant.read",
      async work() {},
    }),
    (error) => error instanceof AuthorizationContextError &&
      error.code === "AUTHENTICATION_REQUIRED",
  );
  assert.equal(connected, false);
});

test("protected-work failures roll back and release the tenant transaction", async () => {
  const state = setup({
    memberships: [
      { tenantId: "tenant-a", status: "active", permissions: ["tenant.read"] },
    ],
  });
  const pool = fakePool(state.calls);

  await assert.rejects(
    withAuthorizedTenantRequest({
      authorizer: state.authorizer,
      pool,
      cookieHeader: state.cookieHeader,
      requestedTenantId: "tenant-a",
      requiredPermission: "tenant.read",
      async work() {
        throw new Error("synthetic query failure");
      },
    }),
    /synthetic query failure/,
  );

  const sql = state.calls.filter((call) => call[0] === "sql").map((call) => call[1]);
  assert.deepEqual(sql, ["BEGIN", "SELECT set_config('app.current_tenant_id', $1, true), set_config('app.current_subject_id', $2, true), set_config('app.current_permission', $3, true)", "ROLLBACK"]);
  assert.equal(state.calls.at(-1)[0], "release");
});

test("requires trusted repositories and server-owned permission policy", async () => {
  assert.throws(
    () => createTenantRequestAuthorizer({ identityRepository: {}, membershipRepository: {} }),
    /trusted identity\/session repository/,
  );
  const state = setup({ memberships: [] });
  await assert.rejects(
    state.authorizer.authorize({ cookieHeader: state.cookieHeader }),
    (error) => error instanceof AuthorizationContextError &&
      error.code === "INVALID_AUTHORIZATION_CONTEXT",
  );
});
