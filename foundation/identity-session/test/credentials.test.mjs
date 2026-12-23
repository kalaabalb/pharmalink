import test from "node:test";
import assert from "node:assert/strict";
import {
  createSessionCredential,
  hashPassword,
  hashSessionToken,
  isSessionToken,
  verifyPassword,
} from "../src/credentials.mjs";

test("password hashes are salted and verify the original password", async () => {
  const first = await hashPassword("a sufficiently long test password");
  const second = await hashPassword("a sufficiently long test password");

  assert.notEqual(first, second);
  assert.equal(await verifyPassword("a sufficiently long test password", first), true);
  assert.equal(await verifyPassword("a sufficiently long test password", second), true);
  assert.equal(await verifyPassword("a different sufficiently long password", first), false);
});

test("password hashing rejects short, oversized and non-string values", async () => {
  await assert.rejects(() => hashPassword("short"), RangeError);
  await assert.rejects(() => hashPassword("x".repeat(1025)), RangeError);
  await assert.rejects(() => hashPassword(null), TypeError);
});

test("password verification rejects malformed and unsupported hashes", async () => {
  assert.equal(await verifyPassword("any password", "plain-text"), false);
  assert.equal(await verifyPassword("any password", "scrypt$1$1$1$bad$bad"), false);
  assert.equal(await verifyPassword(null, "not-a-hash"), false);
});

test("session credential is high-entropy, prefixed and stored as a one-way hash", () => {
  const first = createSessionCredential();
  const second = createSessionCredential();

  assert.equal(isSessionToken(first.token), true);
  assert.equal(first.token.length, 51);
  assert.notEqual(first.token, second.token);
  assert.equal(Buffer.isBuffer(first.tokenHash), true);
  assert.equal(first.tokenHash.length, 32);
  assert.deepEqual(first.tokenHash, hashSessionToken(first.token));
  assert.notEqual(first.tokenHash.toString("hex"), first.token);
  assert.equal(Object.isFrozen(first), true);
});

test("session token hashing rejects malformed bearer values", () => {
  for (const token of ["", "random", "pl_sess_short", null, 123]) {
    assert.equal(isSessionToken(token), false);
    assert.throws(() => hashSessionToken(token), TypeError);
  }
});
