import {
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

const TOKEN_VERSION = "v1";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PERMISSION = /^[a-z][a-z0-9]*(?:[._-][a-z0-9]+)*$/;
const NONCE = /^[0-9a-f]{32}$/;
const BASE64URL = /^[A-Za-z0-9_-]+$/;

export class TenantContextTokenError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "TenantContextTokenError";
    this.code = code;
  }
}

function normalizeSecret(secret) {
  const value = Buffer.isBuffer(secret)
    ? Buffer.from(secret)
    : typeof secret === "string"
      ? Buffer.from(secret, "utf8")
      : null;

  if (!value || value.length < 32) {
    throw new TenantContextTokenError(
      "CONTEXT_SECRET_INVALID",
      "Tenant context signing secret must contain at least 32 bytes.",
    );
  }
  return value;
}

function validateClaims(claims, { nowSeconds, maxTtlSeconds, clockSkewSeconds }) {
  if (!Array.isArray(claims) || claims.length !== 7 || claims[0] !== 1) {
    throw new TenantContextTokenError("CONTEXT_CLAIMS_INVALID", "Invalid tenant context claims.");
  }
  const [, tenantId, subjectId, permission, issuedAt, expiresAt, nonce] = claims;

  if (
    typeof tenantId !== "string" || !UUID.test(tenantId) ||
    typeof subjectId !== "string" || !UUID.test(subjectId) ||
    typeof permission !== "string" || !PERMISSION.test(permission) ||
    !Number.isSafeInteger(issuedAt) ||
    !Number.isSafeInteger(expiresAt) ||
    typeof nonce !== "string" || !NONCE.test(nonce)
  ) {
    throw new TenantContextTokenError("CONTEXT_CLAIMS_INVALID", "Invalid tenant context claim values.");
  }

  if (
    issuedAt > nowSeconds + clockSkewSeconds ||
    expiresAt <= nowSeconds ||
    expiresAt <= issuedAt ||
    expiresAt - issuedAt > maxTtlSeconds
  ) {
    throw new TenantContextTokenError("CONTEXT_TOKEN_EXPIRED", "Tenant context token is expired or outside its validity window.");
  }

  return Object.freeze({
    tenantId,
    subjectId,
    permission,
    issuedAt,
    expiresAt,
    nonce,
  });
}

function decodeBase64Url(value) {
  if (typeof value !== "string" || !BASE64URL.test(value)) {
    throw new TenantContextTokenError("CONTEXT_TOKEN_MALFORMED", "Malformed tenant context token.");
  }
  const decoded = Buffer.from(value, "base64url");
  if (decoded.toString("base64url") !== value) {
    throw new TenantContextTokenError("CONTEXT_TOKEN_MALFORMED", "Non-canonical tenant context token encoding.");
  }
  return decoded;
}

/**
 * HMAC-authenticated, short-lived context claims for a restricted PostgreSQL
 * runtime role. The signing secret must be shared securely with the database
 * verifier, never exposed to a browser or included in logs/source control.
 */
export function createTenantContextTokenService({
  secret,
  ttlSeconds = 60,
  maxTtlSeconds = 60,
  clockSkewSeconds = 5,
  clock = () => Math.floor(Date.now() / 1000),
} = {}) {
  const key = normalizeSecret(secret);

  if (
    !Number.isSafeInteger(ttlSeconds) || ttlSeconds < 1 ||
    !Number.isSafeInteger(maxTtlSeconds) || maxTtlSeconds < ttlSeconds ||
    maxTtlSeconds > 60 ||
    !Number.isSafeInteger(clockSkewSeconds) || clockSkewSeconds < 0 ||
    typeof clock !== "function"
  ) {
    throw new TenantContextTokenError("CONTEXT_CONFIGURATION_INVALID", "Invalid tenant context token configuration.");
  }

  function signature(payload) {
    return createHmac("sha256", key).update(payload).digest();
  }

  return Object.freeze({
    issue({ tenantId, subjectId, permission } = {}) {
      const nowSeconds = clock();
      if (!Number.isSafeInteger(nowSeconds) || nowSeconds < 0) {
        throw new TenantContextTokenError("CLOCK_INVALID", "Clock must return Unix seconds.");
      }

      const claims = [
        1,
        tenantId,
        subjectId,
        permission,
        nowSeconds,
        nowSeconds + ttlSeconds,
        randomBytes(16).toString("hex"),
      ];
      validateClaims(claims, {
        nowSeconds,
        maxTtlSeconds,
        clockSkewSeconds,
      });

      const payload = Buffer.from(JSON.stringify(claims), "utf8");
      const token = `${TOKEN_VERSION}.${payload.toString("base64url")}.${signature(payload).toString("base64url")}`;
      return token;
    },

    verify(token) {
      if (typeof token !== "string" || token.length > 2048) {
        throw new TenantContextTokenError("CONTEXT_TOKEN_MALFORMED", "Malformed tenant context token.");
      }
      const parts = token.split(".");
      if (parts.length !== 3 || parts[0] !== TOKEN_VERSION) {
        throw new TenantContextTokenError("CONTEXT_TOKEN_MALFORMED", "Malformed tenant context token.");
      }

      const payload = decodeBase64Url(parts[1]);
      const suppliedSignature = decodeBase64Url(parts[2]);
      const expectedSignature = signature(payload);
      if (
        suppliedSignature.length !== expectedSignature.length ||
        !timingSafeEqual(suppliedSignature, expectedSignature)
      ) {
        throw new TenantContextTokenError("CONTEXT_SIGNATURE_INVALID", "Tenant context signature is invalid.");
      }

      let claims;
      try {
        claims = JSON.parse(payload.toString("utf8"));
      } catch {
        throw new TenantContextTokenError("CONTEXT_CLAIMS_INVALID", "Tenant context claims are not valid JSON.");
      }

      if (JSON.stringify(claims) !== payload.toString("utf8")) {
        throw new TenantContextTokenError("CONTEXT_CLAIMS_NONCANONICAL", "Tenant context claims are not canonical.");
      }

      const nowSeconds = clock();
      if (!Number.isSafeInteger(nowSeconds) || nowSeconds < 0) {
        throw new TenantContextTokenError("CLOCK_INVALID", "Clock must return Unix seconds.");
      }

      return validateClaims(claims, {
        nowSeconds,
        maxTtlSeconds,
        clockSkewSeconds,
      });
    },
  });
}
