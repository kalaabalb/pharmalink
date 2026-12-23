import { withSignedAuthorizedTenantRequest } from "./signed-tenant-request-authorization.mjs";

/**
 * Framework-neutral cookie-authenticated browser request boundary.
 * The HTTP adapter supplies method and Origin from the actual request;
 * requiredPermission remains a server-owned route constant.
 */
export function createBrowserTenantRequestExecutor({
  authorizer,
  contextTokenService,
  csrfOriginGuard,
} = {}) {
  if (!authorizer || typeof authorizer.authorize !== "function") {
    throw new TypeError("A tenant request authorizer is required.");
  }
  if (!contextTokenService || typeof contextTokenService.issue !== "function") {
    throw new TypeError("A signed tenant context token service is required.");
  }
  if (!csrfOriginGuard || typeof csrfOriginGuard.assertRequest !== "function") {
    throw new TypeError("A configured CSRF Origin guard is required.");
  }

  return Object.freeze({
    async execute({
      pool,
      method,
      origin,
      cookieHeader,
      requestedTenantId,
      requiredPermission,
      work,
    } = {}) {
      // Reject cross-origin or Origin-less unsafe browser requests before
      // session/database work begins.
      csrfOriginGuard.assertRequest({ method, origin });

      return withSignedAuthorizedTenantRequest({
        authorizer,
        pool,
        contextTokenService,
        cookieHeader,
        requestedTenantId,
        requiredPermission,
        work,
      });
    },
  });
}
