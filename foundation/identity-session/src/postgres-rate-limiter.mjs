const CONSUME_SQL = `
  SELECT allowed, retry_after_seconds, hit_count
    FROM platform_private.consume_login_rate_limit($1, $2, $3)
`;

const PRUNE_SQL = `
  SELECT platform_private.prune_expired_login_rate_limits($1) AS deleted_count
`;

function assertPool(pool) {
  if (!pool || typeof pool.query !== "function") {
    throw new TypeError("A trusted server-side PostgreSQL query pool is required.");
  }
}

/**
 * PostgreSQL-backed atomic fixed-window limiter. bucketKey must already be a
 * keyed HMAC digest; raw identifiers and IP addresses are never stored.
 */
export function createPostgresRateLimiter(pool) {
  assertPool(pool);

  return Object.freeze({
    async consume(bucketKey, { limit, windowSeconds } = {}) {
      if (
        typeof bucketKey !== "string" ||
        bucketKey.length !== 64 ||
        !/^[0-9a-f]{64}$/.test(bucketKey)
      ) {
        throw new TypeError("A 32-byte lowercase hexadecimal HMAC bucket key is required.");
      }
      if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100_000) {
        throw new RangeError("Rate limit must be between 1 and 100000.");
      }
      if (!Number.isSafeInteger(windowSeconds) || windowSeconds < 1 || windowSeconds > 86_400) {
        throw new RangeError("Rate-limit window must be between 1 and 86400 seconds.");
      }

      const { rows } = await pool.query(CONSUME_SQL, [bucketKey, limit, windowSeconds]);
      if (!Array.isArray(rows) || rows.length !== 1) {
        throw new Error("Rate-limit database returned an invalid result.");
      }

      const row = rows[0];
      const hits = BigInt(row.hit_count);
      const expectedAllowed = hits <= BigInt(limit);
      const retryAfterSeconds = Number(row.retry_after_seconds);
      if (typeof row.allowed !== "boolean" || row.allowed !== expectedAllowed) {
        throw new Error("Rate-limit database returned an inconsistent decision.");
      }
      if (
        !Number.isSafeInteger(retryAfterSeconds) ||
        retryAfterSeconds < 1 ||
        retryAfterSeconds > windowSeconds
      ) {
        throw new Error("Rate-limit database returned an invalid retry interval.");
      }

      return Object.freeze({
        allowed: expectedAllowed,
        retryAfterSeconds,
      });
    },

    async pruneExpired({ batchSize = 500 } = {}) {
      if (!Number.isSafeInteger(batchSize) || batchSize < 1 || batchSize > 10_000) {
        throw new RangeError("Cleanup batch size must be between 1 and 10000.");
      }
      const { rows } = await pool.query(PRUNE_SQL, [batchSize]);
      if (!Array.isArray(rows) || rows.length !== 1) {
        throw new Error("Rate-limit cleanup returned an invalid result.");
      }
      const deleted = Number(rows[0].deleted_count);
      if (!Number.isSafeInteger(deleted) || deleted < 0) {
        throw new Error("Rate-limit cleanup returned an invalid count.");
      }
      return deleted;
    },
  });
}
