import test from "node:test";
import assert from "node:assert/strict";
import {
  createTenantContextTokenService,
  TenantContextTokenError,
} from "../src/tenant-context-token.mjs";

const secret = Buffer.from("test-only-secret-material-that-is-at-least-32-bytes");
const base = {
  tenantId: "00000000-0000-4000-8000-000000000001",
  subjectId: "00000000-0000-4000-8000-000000000002",
  permission: "tenant.records.read",
};

function errorCode(code) {
  return (error) => error instanceof TenantContextTokenError && error.code === code;
}

test("issues and verifies a short-lived signed context", () => {
  const service = createTenantContextTokenService({ secret, clock: () => 1000 });
  const token = service.issue(base);
  const claims = service.verify(token);
  assert.deepEqual(
    { tenantId: claims.tenantId, subjectId: claims.subjectId, permission: claims.permission },
    base,
  );
  assert.equal(claims.issuedAt, 1000);
  assert.equal(claims.expiresAt, 1060);
  assert.match(claims.nonce, /^[0-9a-f]{32}$/);
});

test("each token receives a distinct cryptographic nonce", () => {
  const service = createTenantContextTokenService({ secret, clock: () => 1000 });
  assert.notEqual(service.issue(base), service.issue(base));
});

test("rejects modified payloads and signatures", () => {
  const service = createTenantContextTokenService({ secret, clock: () => 1000 });
  const token = service.issue(base);
  const [version, payload, signature] = token.split(".");
  assert.throws(() => service.verify(`${version}.${payload}.${"A".repeat(signature.length)}`), errorCode("CONTEXT_SIGNATURE_INVALID"));
  const altered = Buffer.from(JSON.stringify([1, base.tenantId, base.subjectId, "tenant.records.manage", 1000, 1060, "a".repeat(32)])).toString("base64url");
  assert.throws(() => service.verify(`v1.${altered}.${signature}`), errorCode("CONTEXT_SIGNATURE_INVALID"));
});

test("rejects expired tokens", () => {
  let now = 1000;
  const service = createTenantContextTokenService({ secret, clock: () => now });
  const token = service.issue(base);
  now = 1060;
  assert.throws(() => service.verify(token), errorCode("CONTEXT_TOKEN_EXPIRED"));
});

test("rejects tokens issued too far in the future", () => {
  const issuer = createTenantContextTokenService({ secret, clock: () => 1000 });
  const token = issuer.issue(base);
  const verifier = createTenantContextTokenService({ secret, clock: () => 990, clockSkewSeconds: 5 });
  assert.throws(() => verifier.verify(token), errorCode("CONTEXT_TOKEN_EXPIRED"));
});

test("rejects a token signed with another secret", () => {
  const issuer = createTenantContextTokenService({ secret, clock: () => 1000 });
  const verifier = createTenantContextTokenService({ secret: "a-different-secret-with-more-than-32-bytes", clock: () => 1000 });
  assert.throws(() => verifier.verify(issuer.issue(base)), errorCode("CONTEXT_SIGNATURE_INVALID"));
});

test("rejects malformed identifiers and permission claims before issuing", () => {
  const service = createTenantContextTokenService({ secret, clock: () => 1000 });
  assert.throws(() => service.issue({ ...base, tenantId: "tenant-a" }), errorCode("CONTEXT_CLAIMS_INVALID"));
  assert.throws(() => service.issue({ ...base, subjectId: "subject-a" }), errorCode("CONTEXT_CLAIMS_INVALID"));
  assert.throws(() => service.issue({ ...base, permission: "tenant.records.manage; DROP TABLE" }), errorCode("CONTEXT_CLAIMS_INVALID"));
});

test("rejects malformed and non-canonical token encodings", () => {
  const service = createTenantContextTokenService({ secret, clock: () => 1000 });
  for (const token of ["", "v2.a.b", "v1.a.b.extra", "v1=abc.def.ghi", "v1.!.abc"]) {
    assert.throws(() => service.verify(token), TenantContextTokenError);
  }
});

test("rejects secrets shorter than 32 bytes and invalid TTL configuration", () => {
  assert.throws(() => createTenantContextTokenService({ secret: "short" }), errorCode("CONTEXT_SECRET_INVALID"));
  assert.throws(() => createTenantContextTokenService({ secret, ttlSeconds: 61 }), errorCode("CONTEXT_CONFIGURATION_INVALID"));
  assert.throws(() => createTenantContextTokenService({ secret, ttlSeconds: 0 }), errorCode("CONTEXT_CONFIGURATION_INVALID"));
});

test("does not accept a noncanonical signed JSON payload", () => {
  const service = createTenantContextTokenService({ secret, clock: () => 1000 });
  const payload = Buffer.from('[1, "00000000-0000-4000-8000-000000000001","00000000-0000-4000-8000-000000000002","tenant.records.read",1000,1060,"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"]').toString("base64url");
  const { createHmac } = await import("node:crypto");
  const sig = createHmac("sha256", secret).update(Buffer.from(Buffer.from(payload, "base64url"))).digest("base64url");
  assert.throws(() => service.verify(`v1.${payload}.${sig}`), errorCode("CONTEXT_CLAIMS_NONCANONICAL"));
});
