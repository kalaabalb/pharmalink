import { hashSessionToken } from "./credentials.mjs";

function assertClient(client) {
  if (!client || typeof client.query !== "function") {
    throw new TypeError("A trusted server-side SQL query client is required.");
  }
}

/** Server-only adapter. Never pass an elevated Supabase credential to a client. */
export function createIdentitySessionRepository(client) {
  assertClient(client);
  return Object.freeze({
    async findActivePrincipalByLogin(identifier) {
      if (typeof identifier !== "string" || !identifier.trim()) return null;
      const { rows } = await client.query(
        `SELECT principal_id, login_identifier, password_hash, status
           FROM public.platform_principals
          WHERE lower(login_identifier) = lower($1) AND status = 'active'
          LIMIT 2`,
        [identifier],
      );
      if (rows.length > 1) throw new Error("Duplicate principals.");
      return rows[0] ?? null;
    },

    async createSession({ principalId, tokenHash, expiresAt }) {
      if (typeof principalId !== "string" || !principalId.trim()) {
        throw new TypeError("A principal ID is required.");
      }
      if (!Buffer.isBuffer(tokenHash) || tokenHash.length !== 32) {
        throw new TypeError("A 32-byte session token hash is required.");
      }
      const expiry = new Date(expiresAt);
      if (!Number.isFinite(expiry.getTime()) || expiry <= new Date()) {
        throw new RangeError("Session expiry must be in the future.");
      }
      const { rows } = await client.query(
        `INSERT INTO public.platform_sessions (principal_id, token_hash, expires_at)
         SELECT p.principal_id, $2, $3 FROM public.platform_principals p
          WHERE p.principal_id = $1 AND p.status = 'active'
         RETURNING session_id, principal_id, created_at, expires_at`,
        [principalId, tokenHash, expiry.toISOString()],
      );
      if (rows.length !== 1) throw new Error("Active principal not found.");
      return rows[0];
    },

    async findPrincipalForSession(rawToken) {
      const tokenHash = hashSessionToken(rawToken);
      const { rows } = await client.query(
        `UPDATE public.platform_sessions AS s
            SET last_seen_at = now()
           FROM public.platform_principals AS p
          WHERE s.principal_id = p.principal_id
            AND s.token_hash = $1
            AND s.revoked_at IS NULL
            AND s.expires_at > now()
            AND p.status = 'active'
          RETURNING p.principal_id, p.login_identifier, p.status,
                    s.session_id, s.expires_at, s.last_seen_at`,
        [tokenHash],
      );
      if (rows.length > 1) throw new Error("Duplicate session records.");
      return rows[0] ?? null;
    },

    async rotateSessionToken({
      currentToken,
      newTokenHash,
      sessionLifetimeSeconds,
      absoluteSessionLifetimeSeconds,
    } = {}) {
      const currentTokenHash = hashSessionToken(currentToken);
      if (!Buffer.isBuffer(newTokenHash) || newTokenHash.length !== 32) {
        throw new TypeError("A 32-byte replacement session token hash is required.");
      }
      if (
        !Number.isSafeInteger(sessionLifetimeSeconds) ||
        sessionLifetimeSeconds < 300 ||
        sessionLifetimeSeconds > 31_536_000 ||
        !Number.isSafeInteger(absoluteSessionLifetimeSeconds) ||
        absoluteSessionLifetimeSeconds < sessionLifetimeSeconds ||
        absoluteSessionLifetimeSeconds > 31_536_000
      ) {
        throw new RangeError("Invalid sliding or absolute session lifetime.");
      }

      const { rows } = await client.query(
        `UPDATE public.platform_sessions AS s
            SET token_hash = $2,
                expires_at = LEAST(
                  now() + make_interval(secs => $3),
                  s.created_at + make_interval(secs => $4)
                ),
                last_seen_at = now()
           FROM public.platform_principals AS p
          WHERE s.principal_id = p.principal_id
            AND s.token_hash = $1
            AND s.revoked_at IS NULL
            AND s.expires_at > now()
            AND s.created_at + make_interval(secs => $4) > now()
            AND p.status = 'active'
          RETURNING s.session_id, s.principal_id, s.created_at,
                    s.expires_at, s.last_seen_at`,
        [
          currentTokenHash,
          newTokenHash,
          sessionLifetimeSeconds,
          absoluteSessionLifetimeSeconds,
        ],
      );
      if (rows.length > 1) throw new Error("Duplicate session records.");
      return rows[0] ?? null;
    },

    async revokeSession(rawToken) {
      const tokenHash = hashSessionToken(rawToken);
      const { rows } = await client.query(
        `UPDATE public.platform_sessions SET revoked_at = now()
          WHERE token_hash = $1 AND revoked_at IS NULL RETURNING session_id`,
        [tokenHash],
      );
      return rows.length === 1;
    },

    async revokeAllPrincipalSessions(principalId) {
      if (typeof principalId !== "string" || !principalId.trim()) {
        throw new TypeError("A principal ID is required.");
      }
      const { rows } = await client.query(
        `UPDATE public.platform_sessions SET revoked_at = now()
          WHERE principal_id = $1 AND revoked_at IS NULL RETURNING session_id`,
        [principalId],
      );
      return rows.length;
    },
  });
}

/** Run protected work with validated context bound to one transaction. */
export async function withTenantTransaction(pool, context, work) {
  if (!pool || typeof pool.connect !== "function") {
    throw new TypeError("A PostgreSQL pool is required.");
  }
  if (
    !context ||
    !["tenantId", "subjectId", "permission"].every(
      (key) => typeof context[key] === "string" && context[key].trim(),
    )
  ) {
    throw new TypeError("A validated server-side authorization context is required.");
  }
  if (typeof work !== "function") throw new TypeError("A callback is required.");

  const client = await pool.connect();
  let active = false;
  try {
    await client.query("BEGIN");
    active = true;
    await client.query(
      "SELECT set_config('app.current_tenant_id', $1, true), set_config('app.current_subject_id', $2, true), set_config('app.current_permission', $3, true)",
      [context.tenantId, context.subjectId, context.permission],
    );
    const value = await work(client);
    await client.query("COMMIT");
    active = false;
    return value;
  } catch (error) {
    if (active) {
      try { await client.query("ROLLBACK"); } catch { /* preserve original error */ }
    }
    throw error;
  } finally {
    client.release();
  }
}


/**
 * Preferred tenant-data transaction boundary. Only a short-lived HMAC-signed
 * context token is bound to the restricted runtime connection; raw tenant,
 * subject, and permission GUCs are never trusted by the signed RLS policies.
 */
export async function withSignedTenantTransaction(pool, context, tokenService, work) {
  if (!pool || typeof pool.connect !== "function") {
    throw new TypeError("A PostgreSQL runtime pool is required.");
  }
  if (
    !context ||
    !["tenantId", "subjectId", "permission"].every(
      (key) => typeof context[key] === "string" && context[key].trim(),
    )
  ) {
    throw new TypeError("A validated server-side authorization context is required.");
  }
  if (!tokenService || typeof tokenService.issue !== "function" || typeof tokenService.verify !== "function") {
    throw new TypeError("A trusted tenant context token service is required.");
  }
  if (typeof work !== "function") throw new TypeError("A callback is required.");

  const token = tokenService.issue({
    tenantId: context.tenantId,
    subjectId: context.subjectId,
    permission: context.permission,
  });
  if (typeof token !== "string" || token.length === 0 || token.length > 2048) {
    throw new TypeError("The context token service returned an invalid token.");
  }

  const verified = tokenService.verify(token);
  if (
    verified.tenantId !== context.tenantId ||
    verified.subjectId !== context.subjectId ||
    verified.permission !== context.permission
  ) {
    throw new Error("Signed tenant context does not match the authorized request.");
  }

  const client = await pool.connect();
  let active = false;
  try {
    await client.query("BEGIN");
    active = true;
    await client.query(
      "SELECT set_config('app.signed_tenant_context', $1, true)",
      [token],
    );
    const value = await work(client);
    await client.query("COMMIT");
    active = false;
    return value;
  } catch (error) {
    if (active) {
      try { await client.query("ROLLBACK"); } catch { /* preserve original error */ }
    }
    throw error;
  } finally {
    client.release();
  }
}
