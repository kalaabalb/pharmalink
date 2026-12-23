import { createHmac } from "node:crypto";
import {
  createSessionCredential,
  verifyPassword,
} from "./credentials.mjs";
import {
  clearSessionCookie,
  serializeSessionCookie,
} from "./session-cookie.mjs";
import { readSessionToken } from "./request-authentication.mjs";
import { CsrfOriginError } from "./csrf-protection.mjs";

function response(status, headers = {}, body = null) {
  return Object.freeze({
    status,
    headers: Object.freeze({ "Cache-Control": "no-store", ...headers }),
    body,
  });
}

function isCurrentScryptHashShape(value) {
  if (typeof value !== "string") return false;
  const parts = value.split("$");
  return parts.length === 6 &&
    parts[0] === "scrypt" &&
    parts[1] === "32768" &&
    parts[2] === "8" &&
    parts[3] === "1" &&
    /^[A-Za-z0-9_-]{22}$/.test(parts[4]) &&
    /^[A-Za-z0-9_-]{86}$/.test(parts[5]);
}

function normalizeKey(value) {
  const key = Buffer.isBuffer(value) ? Buffer.from(value) : Buffer.from(value ?? "", "utf8");
  if (key.length < 32) throw new TypeError("A 32-byte login rate-limit key is required.");
  return key;
}

function validLimit(value) {
  return Number.isSafeInteger(value) && value > 0 && value <= 100_000;
}

/**
 * Framework-neutral login/logout controller. The HTTP adapter must pass the
 * actual Origin, cookie header, and client address derived from trusted proxy
 * configuration. The rate limiter must be shared/atomic in production.
 */
export function createAuthenticationController({
  identityRepository,
  rateLimiter,
  csrfOriginGuard,
  dummyPasswordHash,
  rateLimitKey,
  sessionLifetimeSeconds,
  absoluteSessionLifetimeSeconds = 2_592_000,
  ipLimit = 20,
  identifierLimit = 8,
  rateWindowSeconds = 900,
  clock = () => Date.now(),
} = {}) {
  if (
    !identityRepository ||
    typeof identityRepository.findActivePrincipalByLogin !== "function" ||
    typeof identityRepository.createSession !== "function" ||
    typeof identityRepository.rotateSessionToken !== "function" ||
    typeof identityRepository.revokeSession !== "function"
  ) {
    throw new TypeError("A trusted identity/session repository is required.");
  }
  if (!rateLimiter || typeof rateLimiter.consume !== "function") {
    throw new TypeError("A shared rate-limiter adapter is required.");
  }
  if (!csrfOriginGuard || typeof csrfOriginGuard.assertRequest !== "function") {
    throw new TypeError("A configured CSRF Origin guard is required.");
  }
  if (!isCurrentScryptHashShape(dummyPasswordHash)) {
    throw new TypeError("A valid precomputed dummy scrypt hash using the current profile is required.");
  }
  if (
    !Number.isSafeInteger(sessionLifetimeSeconds) ||
    sessionLifetimeSeconds < 300 ||
    sessionLifetimeSeconds > 31_536_000
  ) {
    throw new RangeError("Session lifetime must be between 5 minutes and 365 days.");
  }
  if (
    !Number.isSafeInteger(absoluteSessionLifetimeSeconds) ||
    absoluteSessionLifetimeSeconds < sessionLifetimeSeconds ||
    absoluteSessionLifetimeSeconds > 31_536_000
  ) {
    throw new RangeError("Absolute session lifetime must be at least the sliding lifetime and no more than 365 days.");
  }
  if (!validLimit(ipLimit) || !validLimit(identifierLimit) || !validLimit(rateWindowSeconds)) {
    throw new RangeError("Invalid login rate-limit configuration.");
  }

  const key = normalizeKey(rateLimitKey);

  function rateKey(scope, value) {
    return createHmac("sha256", key)
      .update(scope)
      .update("\0")
      .update(value)
      .digest("hex");
  }

  async function consume(bucket, value, limit) {
    const result = await rateLimiter.consume(rateKey(bucket, value), {
      limit,
      windowSeconds: rateWindowSeconds,
    });
    if (!result || typeof result.allowed !== "boolean") {
      throw new Error("Rate limiter returned an invalid result.");
    }
    return result;
  }

  async function login({ body, origin, clientAddress, cookieHeader } = {}) {
    try {
      csrfOriginGuard.assertRequest({ method: "POST", origin });
    } catch (error) {
      if (error instanceof CsrfOriginError) {
        return response(403, {}, { error: "Request origin is not allowed." });
      }
      throw error;
    }

    let ipResult;
    try {
      ipResult = await consume("login-ip", typeof clientAddress === "string" ? clientAddress : "unknown", ipLimit);
    } catch {
      return response(503, {}, { error: "Authentication is temporarily unavailable." });
    }
    if (!ipResult.allowed) {
      const retry = Number.isSafeInteger(ipResult.retryAfterSeconds) && ipResult.retryAfterSeconds > 0
        ? ipResult.retryAfterSeconds
        : rateWindowSeconds;
      return response(429, { "Retry-After": String(retry) }, { error: "Too many attempts. Try again later." });
    }

    const identifier = typeof body?.identifier === "string" ? body.identifier.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : null;
    if (
      !identifier ||
      identifier.length > 254 ||
      !password ||
      Buffer.byteLength(password, "utf8") > 1024
    ) {
      return response(400, {}, { error: "Identifier and password are required." });
    }

    let identifierResult;
    try {
      identifierResult = await consume("login-identifier", identifier, identifierLimit);
    } catch {
      return response(503, {}, { error: "Authentication is temporarily unavailable." });
    }
    if (!identifierResult.allowed) {
      const retry = Number.isSafeInteger(identifierResult.retryAfterSeconds) && identifierResult.retryAfterSeconds > 0
        ? identifierResult.retryAfterSeconds
        : rateWindowSeconds;
      return response(429, { "Retry-After": String(retry) }, { error: "Too many attempts. Try again later." });
    }

    let principal = null;
    let passwordMatches = false;
    try {
      principal = await identityRepository.findActivePrincipalByLogin(identifier);
      passwordMatches = await verifyPassword(
        password,
        typeof principal?.password_hash === "string"
          ? principal.password_hash
          : dummyPasswordHash,
      );
    } catch {
      return response(503, {}, { error: "Authentication is temporarily unavailable." });
    }

    if (
      !principal ||
      principal.status !== "active" ||
      typeof principal.principal_id !== "string" ||
      !principal.principal_id.trim() ||
      !passwordMatches
    ) {
      return response(401, {}, { error: "Invalid identifier or password." });
    }

    try {
      const now = clock();
      if (!Number.isSafeInteger(now) || now < 0) throw new Error("Invalid clock.");
      const credential = createSessionCredential();
      const expiresAt = new Date(now + sessionLifetimeSeconds * 1000);
      await identityRepository.createSession({
        principalId: principal.principal_id,
        tokenHash: credential.tokenHash,
        expiresAt,
      });
      return response(204, {
        "Set-Cookie": serializeSessionCookie(credential.token, {
          maxAgeSeconds: sessionLifetimeSeconds,
        }),
        "Cache-Control": "no-store",
      });
    } catch {
      return response(503, {}, { error: "Authentication is temporarily unavailable." });
    }
  }

  async function refresh({ origin, cookieHeader, clientAddress } = {}) {
    try {
      csrfOriginGuard.assertRequest({ method: "POST", origin });
    } catch (error) {
      if (error instanceof CsrfOriginError) {
        return response(403, {}, { error: "Request origin is not allowed." });
      }
      throw error;
    }

    let ipResult;
    try {
      ipResult = await consume("refresh-ip", typeof clientAddress === "string" ? clientAddress : "unknown", ipLimit);
    } catch {
      return response(503, {}, { error: "Session refresh is temporarily unavailable." });
    }
    if (!ipResult.allowed) {
      const retry = Number.isSafeInteger(ipResult.retryAfterSeconds) && ipResult.retryAfterSeconds > 0
        ? ipResult.retryAfterSeconds
        : rateWindowSeconds;
      return response(429, { "Retry-After": String(retry) }, { error: "Too many attempts. Try again later." });
    }

    const currentToken = readSessionToken(cookieHeader);
    if (!currentToken) {
      return response(401, { "Set-Cookie": clearSessionCookie() }, { error: "Session is not valid." });
    }

    try {
      const now = clock();
      if (!Number.isSafeInteger(now) || now < 0) throw new Error("Invalid clock.");
      const credential = createSessionCredential();
      const rotated = await identityRepository.rotateSessionToken({
        currentToken,
        newTokenHash: credential.tokenHash,
        sessionLifetimeSeconds,
        absoluteSessionLifetimeSeconds,
      });
      if (!rotated) {
        return response(401, { "Set-Cookie": clearSessionCookie() }, { error: "Session is not valid." });
      }

      const expiresAt = new Date(rotated.expires_at);
      const maxAgeSeconds = Math.floor((expiresAt.getTime() - now) / 1000);
      if (!Number.isFinite(expiresAt.getTime()) || maxAgeSeconds < 1) {
        return response(401, { "Set-Cookie": clearSessionCookie() }, { error: "Session is not valid." });
      }

      return response(204, {
        "Set-Cookie": serializeSessionCookie(credential.token, { maxAgeSeconds }),
      });
    } catch {
      return response(503, {}, { error: "Session refresh is temporarily unavailable." });
    }
  }

  async function logout({ origin, cookieHeader } = {}) {
    try {
      csrfOriginGuard.assertRequest({ method: "POST", origin });
    } catch (error) {
      if (error instanceof CsrfOriginError) {
        return response(403, {}, { error: "Request origin is not allowed." });
      }
      throw error;
    }

    const token = readSessionToken(cookieHeader);
    try {
      if (token) await identityRepository.revokeSession(token);
    } catch {
      return response(503, {
        "Set-Cookie": clearSessionCookie(),
        "Cache-Control": "no-store",
      }, { error: "Session revocation could not be confirmed." });
    }

    return response(204, {
      "Set-Cookie": clearSessionCookie(),
      "Cache-Control": "no-store",
    });
  }

  return Object.freeze({ login, refresh, logout });
}
