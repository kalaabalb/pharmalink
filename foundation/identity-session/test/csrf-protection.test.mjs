import test from "node:test";
import assert from "node:assert/strict";
import { createCsrfOriginGuard, CsrfOriginError } from "../src/csrf-protection.mjs";

const guard = createCsrfOriginGuard({
  allowedOrigins: ["https://app.example.test", "http://localhost:3000"],
});

test("safe methods do not require Origin", () => {
  for (const method of ["GET", "HEAD", "OPTIONS", "get"]) {
    assert.equal(guard.assertRequest({ method }), true);
  }
});

test("trusted exact origin is accepted for state-changing requests", () => {
  for (const method of ["POST", "PUT", "PATCH", "DELETE"]) {
    assert.equal(
      guard.assertRequest({ method, origin: "https://app.example.test" }),
      true,
    );
  }
});

test("missing Origin is rejected for state-changing requests", () => {
  assert.throws(
    () => guard.assertRequest({ method: "POST" }),
    (error) => error instanceof CsrfOriginError && error.code === "CSRF_ORIGIN_REQUIRED",
  );
});

test("null Origin is rejected", () => {
  assert.throws(
    () => guard.assertRequest({ method: "POST", origin: "null" }),
    (error) => error instanceof CsrfOriginError && error.code === "CSRF_ORIGIN_INVALID",
  );
});

test("untrusted origins are rejected", () => {
  assert.throws(
    () => guard.assertRequest({ method: "POST", origin: "https://evil.example.test" }),
    (error) => error instanceof CsrfOriginError && error.code === "CSRF_ORIGIN_NOT_ALLOWED",
  );
});

test("same-site sibling subdomain is not implicitly trusted", () => {
  assert.throws(
    () => guard.assertRequest({ method: "POST", origin: "https://sub.app.example.test" }),
    (error) => error.code === "CSRF_ORIGIN_NOT_ALLOWED",
  );
});

test("origin with path, query, credentials, or non-canonical serialization is rejected", () => {
  for (const origin of [
    "https://app.example.test/path",
    "https://app.example.test?x=1",
    "https://user@app.example.test",
    "https://app.example.test:443",
  ]) {
    assert.throws(
      () => guard.assertRequest({ method: "POST", origin }),
      (error) => error instanceof CsrfOriginError && error.code === "CSRF_ORIGIN_INVALID",
    );
  }
});

test("invalid allowlist configuration fails at construction", () => {
  for (const allowedOrigins of [undefined, [], ["*"], ["https://app.example.test/path"]]) {
    assert.throws(
      () => createCsrfOriginGuard({ allowedOrigins }),
      (error) => error instanceof CsrfOriginError && error.code === "CSRF_CONFIGURATION_INVALID",
    );
  }
});

test("duplicate trusted origins are rejected", () => {
  assert.throws(
    () => createCsrfOriginGuard({
      allowedOrigins: ["https://app.example.test", "https://app.example.test"],
    }),
    (error) => error.code === "CSRF_CONFIGURATION_INVALID",
  );
});

test("malformed method input is rejected", () => {
  assert.throws(() => guard.assertRequest({ method: "" }), TypeError);
});
