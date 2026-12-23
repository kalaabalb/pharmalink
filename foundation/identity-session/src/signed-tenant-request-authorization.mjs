import { withSignedTenantTransaction } from "./repository.mjs";
import { AuthorizationContextError } from "../../authorization-context/src/resolve-tenant-context.mjs";

/**
 * Authenticate and authorize using the existing trusted request boundary,
 * then bind a short-lived signed context for the restricted tenant DB role.
 * requiredPermission must be a server-owned route constant.
 */
export async function withSignedAuthorizedTenantRequest({
  authorizer,
  pool,
  contextTokenService,
  cookieHeader,
  requestedTenantId,
  requiredPermission,
  work,
} = {}) {
  if (!authorizer || typeof authorizer.authorize !== "function") {
    throw new TypeError("A tenant request authorizer is required.");
  }
  if (typeof work !== "function") {
    throw new TypeError("A protected-work callback is required.");
  }

  const context = await authorizer.authorize({
    cookieHeader,
    requestedTenantId,
    requiredPermission,
  });

  if (!context) {
    throw new AuthorizationContextError(
      "AUTHENTICATION_REQUIRED",
      "An authenticated session is required.",
    );
  }

  return withSignedTenantTransaction(pool, context, contextTokenService, work);
}
