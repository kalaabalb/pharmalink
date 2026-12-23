import test from "node:test";
import assert from "node:assert/strict";
import { hashPassword } from "../src/credentials.mjs";
import { createAuthenticationController } from "../src/authentication-controller.mjs";
import { createCsrfOriginGuard } from "../src/csrf-protection.mjs";

const origin = "https://app.pharmalink.test";
const password = "correct horse battery staple";
const dummyPasswordHash = await hashPassword("dummy password value for timing");
const principalPasswordHash = await hashPassword(password);

function fixture({ rateResult = { allowed: true }, rateError = null, repositoryError = null } = {}) {
  const calls = { rate: [], lookup: [], create: [], rotate: [], revoke: [] };
  const repository = {
    async findActivePrincipalByLogin(identifier) {
      calls.lookup.push(identifier);
      if (repositoryError) throw repositoryError;
      if (identifier === "known@example.test") {
        return {
          principal_id: "00000000-0000-4000-8000-000000000001",
          password_hash: principalPasswordHash,
          status: "active",
        };
      }
      return null;
    },
    async createSession(args) { calls.create.push(args); },
    async rotateSessionToken(args) {
      calls.rotate = calls.rotate ?? [];
      calls.rotate.push(args);
      return { expires_at: new Date(1_800_003_600_000) };
    },
    async revokeSession(token) { calls.revoke.push(token); return true; },
  };
  const rateLimiter = {
    async consume(key, options) {
      calls.rate.push({ key, options });
      if (rateError) throw rateError;
      return rateResult;
    },
  };
  const csrfOriginGuard = createCsrfOriginGuard({ allowedOrigins: [origin] });
  const controller = createAuthenticationController({
    identityRepository: repository,
    rateLimiter,
    csrfOriginGuard,
    dummyPasswordHash,
    rateLimitKey: Buffer.from("login-rate-limit-secret-material-at-least-32-bytes"),
    sessionLifetimeSeconds: 3600,
    clock: () => 1_800_000_000_000,
  });
  return { controller, calls };
}

test("successful login creates only a hashed server-side session and secure cookie", async () => {
  const { controller, calls } = fixture();
  const result = await controller.login({
    body: { identifier: " Known@Example.Test ", password },
    origin,
    clientAddress: "192.0.2.10",
  });
  assert.equal(result.status, 204);
  assert.match(result.headers["Set-Cookie"], /^__Host-pharmalink_session=pl_sess_/);
  assert.match(result.headers["Set-Cookie"], /HttpOnly/);
  assert.match(result.headers["Set-Cookie"], /Secure/);
  assert.match(result.headers["Set-Cookie"], /SameSite=Lax/);
  assert.equal(calls.lookup[0], "known@example.test");
  assert.equal(calls.create.length, 1);
  assert.equal(Buffer.isBuffer(calls.create[0].tokenHash), true);
  assert.equal(calls.create[0].tokenHash.length, 32);
  assert.equal(calls.create[0].expiresAt.toISOString(), "2027-01-15T09:00:00.000Z");
  assert.equal(result.body, null);
  assert.equal(Object.hasOwn(calls.create[0], "token"), false);
});

test("unknown identifier and wrong password return the same generic failure", async () => {
  const { controller: a } = fixture();
  const { controller: b } = fixture();
  const unknown = await a.login({
    body: { identifier: "unknown@example.test", password },
    origin,
    clientAddress: "192.0.2.10",
  });
  const wrong = await b.login({
    body: { identifier: "known@example.test", password: "incorrect password value" },
    origin,
    clientAddress: "192.0.2.10",
  });
  assert.equal(unknown.status, 401);
  assert.equal(wrong.status, 401);
  assert.deepEqual(unknown.body, wrong.body);
});

test("missing or untrusted Origin is rejected before rate limiting", async () => {
  const { controller, calls } = fixture();
  const result = await controller.login({
    body: { identifier: "known@example.test", password },
    clientAddress: "192.0.2.10",
  });
  assert.equal(result.status, 403);
  assert.equal(calls.rate.length, 0);
  assert.equal(calls.lookup.length, 0);
});

test("IP rate limit blocks before account lookup", async () => {
  const { controller, calls } = fixture({
    rateResult: { allowed: false, retryAfterSeconds: 120 },
  });
  const result = await controller.login({
    body: { identifier: "known@example.test", password },
    origin,
    clientAddress: "192.0.2.10",
  });
  assert.equal(result.status, 429);
  assert.equal(result.headers["Retry-After"], "120");
  assert.equal(calls.lookup.length, 0);
});

test("rate limiter failure fails closed", async () => {
  const { controller, calls } = fixture({ rateError: new Error("store offline") });
  const result = await controller.login({
    body: { identifier: "known@example.test", password },
    origin,
    clientAddress: "192.0.2.10",
  });
  assert.equal(result.status, 503);
  assert.equal(calls.lookup.length, 0);
});

test("malformed login input does not query identity persistence", async () => {
  const { controller, calls } = fixture();
  const result = await controller.login({
    body: { identifier: "", password },
    origin,
    clientAddress: "192.0.2.10",
  });
  assert.equal(result.status, 400);
  assert.equal(calls.lookup.length, 0);
});

test("refresh rotates the opaque token and applies an absolute lifetime cap", async () => {
  const { controller, calls } = fixture();
  const currentToken = "pl_sess_" + "A".repeat(43);
  const result = await controller.refresh({
    origin,
    clientAddress: "192.0.2.10",
    cookieHeader: `__Host-pharmalink_session=${currentToken}`,
  });

  assert.equal(result.status, 204);
  assert.match(result.headers["Set-Cookie"], /^__Host-pharmalink_session=pl_sess_/);
  assert.equal(calls.rotate.length, 1);
  assert.equal(calls.rotate[0].currentToken, currentToken);
  assert.equal(Buffer.isBuffer(calls.rotate[0].newTokenHash), true);
  assert.equal(calls.rotate[0].newTokenHash.length, 32);
  assert.equal(calls.rotate[0].sessionLifetimeSeconds, 3600);
  assert.equal(calls.rotate[0].absoluteSessionLifetimeSeconds, 2_592_000);
  assert.equal(calls.rate.length, 1);
});

test("refresh rejects invalid sessions and clears the cookie", async () => {
  const { controller, calls } = fixture();
  const result = await controller.refresh({
    origin,
    clientAddress: "192.0.2.10",
    cookieHeader: "other=value",
  });
  assert.equal(result.status, 401);
  assert.match(result.headers["Set-Cookie"], /Max-Age=0/);
  assert.equal(calls.rotate.length, 0);
});

test("refresh requires a trusted Origin before rate limiting", async () => {
  const { controller, calls } = fixture();
  const result = await controller.refresh({
    origin: "https://evil.example",
    clientAddress: "192.0.2.10",
    cookieHeader: "__Host-pharmalink_session=" + "pl_sess_" + "A".repeat(43),
  });
  assert.equal(result.status, 403);
  assert.equal(calls.rate.length, 0);
  assert.equal(calls.rotate.length, 0);
});

test("logout revokes the presented session and clears the cookie", async () => {
  const { controller, calls } = fixture();
  const token = "pl_sess_" + "A".repeat(43);
  const result = await controller.logout({
    origin,
    cookieHeader: `__Host-pharmalink_session=${token}`,
  });
  assert.equal(result.status, 204);
  assert.deepEqual(calls.revoke, [token]);
  assert.match(result.headers["Set-Cookie"], /Max-Age=0/);
  assert.match(result.headers["Set-Cookie"], /HttpOnly/);
});

test("logout rejects an untrusted Origin without revoking a session", async () => {
  const { controller, calls } = fixture();
  const result = await controller.logout({
    origin: "https://evil.example",
    cookieHeader: "__Host-pharmalink_session=pl_sess_" + "A".repeat(43),
  });
  assert.equal(result.status, 403);
  assert.equal(calls.revoke.length, 0);
});

test("controller requires a dummy hash, rate limiter, and explicit session lifetime", () => {
  const { controller } = fixture();
  assert.equal(typeof controller.login, "function");
  assert.throws(() => createAuthenticationController({}), TypeError);
});
