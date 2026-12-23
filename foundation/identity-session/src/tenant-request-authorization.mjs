import { AuthorizationContextError, resolveTenantContext } from "../../authorization-context/src/resolve-tenant-context.mjs";
import { authenticateSessionRequest } from "./request-authentication.mjs";
import { withTenantTransaction } from "./repository.mjs";

/**
 * Compose the trusted authentication, membership, and tenant authorization
 * boundaries. The repositories must use trusted server-side database clients.
 *
 * requiredPermission is route policy and MUST be a server-owned constant.
 * requestedTenantId may be a client selector, but is only accepted when the
 * authenticated principal has exactly one active membership granting it.
 */
export function createTenantRequestAuthorizer({
  identityRepository,
  membershipRepository,
} = {}) {
  if (
    !identityRepository ||
    typeof identityRepository.findPrincipalForSession !== "function"
  ) {
    throw new TypeError("A trusted identity/session repository is required.");
  }
  if (
    !membershipRepository ||
    typeof membershipRepository.listMembershipsForPrincipal !== "function"
  ) {
    throw new TypeError("A trusted membership repository is required.");
  }

  return Object.freeze({
    async authorize({
      cookieHeader,
      requestedTenantId,
      requiredPermission,
    } = {}) {
      const authenticated = await authenticateSessionRequest({
        cookieHeader,
        repository: identityRepository,
      });

      if (!authenticated) return null;

      const memberships = await membershipRepository.listMembershipsForPrincipal(
        authenticated.subjectId,
      );

      // Construct the policy input exclusively from authenticated identity
      // and persisted membership data. Never spread request or token claims.
      const principal = Object.freeze({
        subjectId: authenticated.subjectId,
        memberships,
      });

      return resolveTenantContext({
        principal,
        requestedTenantId,
        requiredPermission,
      });
    },
  });
}

/**
 * Authorize a request and execute protected database work inside the same
 * transaction that binds tenant, subject, and permission context.
 *
 * The caller must supply requiredPermission from server-side route policy,
 * never from request parameters, headers, body, or decoded client metadata.
 */
export async function withAuthorizedTenantRequest({
  authorizer,
  pool,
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

  return withTenantTransaction(pool, context, work);
}
