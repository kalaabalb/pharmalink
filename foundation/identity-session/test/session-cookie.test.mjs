import test from "node:test";
import assert from "node:assert/strict";
import {
  clearSessionCookie,
  serializeSessionCookie,
  SESSION_COOKIE_NAME,
} from "../src/session-cookie.mjs";
import { createSessionCredential } from "../src/credentials.mjs";

test("session cookie is host-only, Secure, HttpOnly and SameSite=Lax", () => {
  const { token } = createSessionCredential();
  const cookie = serializeSessionCookie(token, { maxAgeSeconds: 3600 });

  assert.ok(cookie.startsWith(SESSION_COOKIE_NAME + "=" + token));
  assert.match(cookie, /Path=\//);
  assert.match(cookie, /Max-Age=3600/);
  assert.match(cookie, /Secure/);
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Lax/);
  assert.doesNotMatch(cookie, /Domain=/i);
});

test("cookie creation rejects invalid tokens and invalid lifetimes", () => {
  assert.throws(() => serializeSessionCookie("bad", { maxAgeSeconds: 60 }), TypeError);
  const { token } = createSessionCredential();
  for (const maxAgeSeconds of [0, -1, 1.5, NaN, 31_536_001, undefined]) {
    assert.throws(
      () => serializeSessionCookie(token, { maxAgeSeconds }),
      RangeError,
    );
  }
});

test("logout cookie expires the host-only session cookie", () => {
  const cookie = clearSessionCookie();
  assert.ok(cookie.startsWith(SESSION_COOKIE_NAME + "="));
  assert.match(cookie, /Max-Age=0/);
  assert.match(cookie, /Secure/);
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Lax/);
  assert.doesNotMatch(cookie, /Domain=/i);
});
