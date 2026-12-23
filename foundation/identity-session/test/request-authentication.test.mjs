import test from "node:test";
import assert from "node:assert/strict";
import { createSessionCredential } from "../src/credentials.mjs";
import { SESSION_COOKIE_NAME, serializeSessionCookie } from "../src/session-cookie.mjs";
import {
  authenticateSessionRequest,
  readSessionToken,
} from "../src/request-authentication.mjs";

test("reads one well-formed session cookie among unrelated cookies", () => {
  const { token } = createSessionCredential();
  assert.equal(
    readSessionToken("theme=dark; " + SESSION_COOKIE_NAME + "=" + token + "; locale=en"),
    token,
  );
});

test("rejects missing, malformed, and duplicate session cookies", () => {
  const { token } = createSessionCredential();
  assert.equal(readSessionToken(undefined), null);
  assert.equal(readSessionToken("x".repeat(16_385)), null);
  assert.equal(readSessionToken("theme=dark"), null);
  assert.equal(readSessionToken(SESSION_COOKIE_NAME + "=not-a-token"), null);
  assert.equal(
    readSessionToken(SESSION_COOKIE_NAME + "=" + token + "; " + SESSION_COOKIE_NAME + "=" + token),
    null,
  );
});

test("authenticates only from a valid cookie and a current active repository record", async () => {
  const { token } = createSessionCredential();
  let suppliedToken;
  const principal = await authenticateSessionRequest({
    cookieHeader: serializeSessionCookie(token, { maxAgeSeconds: 600 }),
    repository: {
      async findPrincipalForSession(value) {
        suppliedToken = value;
        return {
          principal_id: "principal-1",
          session_id: "session-1",
          status: "active",
        };
      },
    },
  });

  assert.equal(suppliedToken, token);
  assert.deepEqual(principal, {
    subjectId: "principal-1",
    sessionId: "session-1",
  });
  assert.equal(Object.isFrozen(principal), true);
});

test("does not authenticate absent, revoked, expired, or disabled sessions", async () => {
  const { token } = createSessionCredential();
  let lookups = 0;
  const repository = {
    async findPrincipalForSession() {
      lookups += 1;
      return null;
    },
  };

  assert.equal(await authenticateSessionRequest({ cookieHeader: "", repository }), null);
  assert.equal(
    await authenticateSessionRequest({
      cookieHeader: SESSION_COOKIE_NAME + "=invalid",
      repository,
    }),
    null,
  );
  assert.equal(
    await authenticateSessionRequest({
      cookieHeader: SESSION_COOKIE_NAME + "=" + token,
      repository,
    }),
    null,
  );
  assert.equal(lookups, 1);
});

test("rejects malformed repository records and requires trusted repository", async () => {
  const { token } = createSessionCredential();
  const cookieHeader = SESSION_COOKIE_NAME + "=" + token;
  await assert.rejects(
    authenticateSessionRequest({ cookieHeader, repository: {} }),
    /trusted identity\/session repository/,
  );

  for (const record of [
    { principal_id: "", status: "active" },
    { principal_id: "principal-1", status: "disabled" },
    { principal_id: 42, status: "active" },
  ]) {
    assert.equal(
      await authenticateSessionRequest({
        cookieHeader,
        repository: { async findPrincipalForSession() { return record; } },
      }),
      null,
    );
  }
});

test("ignores caller-supplied identity and authorization fields", async () => {
  const { token } = createSessionCredential();
  const result = await authenticateSessionRequest({
    cookieHeader: SESSION_COOKIE_NAME + "=" + token,
    repository: {
      async findPrincipalForSession() {
        return {
          principal_id: "server-principal",
          session_id: "server-session",
          status: "active",
          role: "platform-admin",
          permissions: ["*"],
          tenant_id: "attacker-selected-tenant",
        };
      },
    },
    principal: { subjectId: "forged-principal" },
    role: "platform-admin",
    tenantId: "forged-tenant",
  });

  assert.deepEqual(result, {
    subjectId: "server-principal",
    sessionId: "server-session",
  });
  assert.equal("role" in result, false);
  assert.equal("tenantId" in result, false);
});
