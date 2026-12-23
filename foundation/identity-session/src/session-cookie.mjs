import { isSessionToken } from "./credentials.mjs";

export const SESSION_COOKIE_NAME = "__Host-pharmalink_session";

/**
 * Build a host-only session cookie. The caller must use HTTPS; Secure is
 * unconditional. SameSite=Lax is defense-in-depth, not a replacement for
 * CSRF protection on state-changing browser requests.
 */
export function serializeSessionCookie(token, { maxAgeSeconds } = {}) {
  if (!isSessionToken(token)) {
    throw new TypeError("Invalid session token.");
  }
  if (
    !Number.isSafeInteger(maxAgeSeconds) ||
    maxAgeSeconds < 1 ||
    maxAgeSeconds > 31_536_000
  ) {
    throw new RangeError("A valid positive cookie max-age is required.");
  }

  return [
    SESSION_COOKIE_NAME + "=" + token,
    "Path=/",
    "Max-Age=" + maxAgeSeconds,
    "Secure",
    "HttpOnly",
    "SameSite=Lax",
  ].join("; ");
}

export function clearSessionCookie() {
  return [
    SESSION_COOKIE_NAME + "=",
    "Path=/",
    "Max-Age=0",
    "Secure",
    "HttpOnly",
    "SameSite=Lax",
  ].join("; ");
}
