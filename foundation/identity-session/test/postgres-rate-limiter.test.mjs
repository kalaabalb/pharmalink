import test from "node:test";
import assert from "node:assert/strict";
import { createPostgresRateLimiter } from "../src/postgres-rate-limiter.mjs";

function fakePool(rows) {
  const calls = [];
  return {
    calls,
    async query(sql, params) {
      calls.push({ sql, params });
      return { rows: typeof rows === "function" ? rows(sql, params) : rows };
    },
  };
}

const key = "a".repeat(64);

test("consumes a fixed-window bucket with parameterized SQL", async () => {
  const pool = fakePool([{ allowed: true, retry_after_seconds: 23, hit_count: "4" }]);
  const limiter = createPostgresRateLimiter(pool);
  const result = await limiter.consume(key, { limit: 5, windowSeconds: 60 });
  assert.deepEqual(result, { allowed: true, retryAfterSeconds: 23 });
  assert.match(pool.calls[0].sql, /platform_private\.consume_login_rate_limit/);
  assert.deepEqual(pool.calls[0].params, [key, 5, 60]);
});

test("returns denied after the atomic hit count exceeds the configured threshold", async () => {
  const pool = fakePool([{ allowed: false, retry_after_seconds: 60, hit_count: "6" }]);
  const limiter = createPostgresRateLimiter(pool);
  assert.deepEqual(
    await limiter.consume(key, { limit: 5, windowSeconds: 60 }),
    { allowed: false, retryAfterSeconds: 60 },
  );
});

test("rejects malformed keys and invalid limits before database access", async () => {
  const pool = fakePool([]);
  const limiter = createPostgresRateLimiter(pool);
  await assert.rejects(limiter.consume("raw-email@example.test", { limit: 5, windowSeconds: 60 }), TypeError);
  await assert.rejects(limiter.consume(key, { limit: 0, windowSeconds: 60 }), RangeError);
  await assert.rejects(limiter.consume(key, { limit: 5, windowSeconds: 0 }), RangeError);
  assert.equal(pool.calls.length, 0);
});

test("fails closed on malformed database responses", async () => {
  const pool = fakePool([]);
  const limiter = createPostgresRateLimiter(pool);
  await assert.rejects(limiter.consume(key, { limit: 5, windowSeconds: 60 }), /invalid result/);
  const invalidRetry = createPostgresRateLimiter(fakePool([
    { allowed: true, retry_after_seconds: 0, hit_count: "1" },
  ]));
  await assert.rejects(invalidRetry.consume(key, { limit: 5, windowSeconds: 60 }), /invalid retry interval/);
});

test("rejects inconsistent database decisions and out-of-window retry intervals", async () => {
  const inconsistent = createPostgresRateLimiter(fakePool([
    { allowed: true, retry_after_seconds: 30, hit_count: "6" },
  ]));
  await assert.rejects(
    inconsistent.consume(key, { limit: 5, windowSeconds: 60 }),
    /inconsistent decision/,
  );

  const tooLong = createPostgresRateLimiter(fakePool([
    { allowed: true, retry_after_seconds: 61, hit_count: "1" },
  ]));
  await assert.rejects(
    tooLong.consume(key, { limit: 5, windowSeconds: 60 }),
    /invalid retry interval/,
  );
});

test("prunes expired rows in a bounded batch", async () => {
  const pool = fakePool([{ deleted_count: 17 }]);
  const limiter = createPostgresRateLimiter(pool);
  assert.equal(await limiter.pruneExpired({ batchSize: 50 }), 17);
  assert.match(pool.calls[0].sql, /prune_expired_login_rate_limits/);
  assert.deepEqual(pool.calls[0].params, [50]);
  await assert.rejects(limiter.pruneExpired({ batchSize: 0 }), RangeError);
});

test("requires a trusted query pool", () => {
  assert.throws(() => createPostgresRateLimiter(null), TypeError);
});
