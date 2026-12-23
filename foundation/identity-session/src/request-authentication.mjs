import { isSessionToken } from "./credentials.mjs";
import { SESSION_COOKIE_NAME } from "./session-cookie.mjs";

/**
 * Read exactly one session cookie from an HTTP Cookie header.
 * Duplicate session-cookie names are rejected to avoid parser ambiguity.
 */
export function readSessionToken(cookieHeader) {
  if (typeof cookieHeader !== "string" || cookieHeader.length === 0 || cookieHeader.length > 16_384) return null;

  let found = false;
  let token = null;

  for (const part of cookieHeader.split(";")) {
    const pair = part.trim();
    const separator = pair.indexOf("=");
    if (separator < 1) continue;

    const name = pair.slice(0, separator).trim();
    if (name !== SESSION_COOKIE_NAME) continue;

    if (found) return null;
    found = true;
    token = pair.slice(separator + 1).trim();
  }

  return found && isSessionToken(token) ? token : null;
}

/**
 * Validate the browser's opaque session cookie against the server-side
 * repository. This function deliberately accepts no principal, role,
 * permission, or tenant claims from request input.
 *
 * Returns a minimal immutable principal or null when unauthenticated.
 */
export async function authenticateSessionRequest({ cookieHeader, repository } = {}) {
  if (
    !repository ||
    typeof repository.findPrincipalForSession !== "function"
  ) {
    throw new TypeError("A trusted identity/session repository is required.");
  }

  const token = readSessionToken(cookieHeader);
  if (!token) return null;

  const record = await repository.findPrincipalForSession(token);
  if (
    !record ||
    typeof record.principal_id !== "string" ||
    !record.principal_id.trim() ||
    record.status !== "active"
  ) {
    return null;
  }

  return Object.freeze({
    subjectId: record.principal_id,
    sessionId:
      typeof record.session_id === "string" && record.session_id.trim()
        ? record.session_id
        : null,
  });
}
