/**
 * Resolve a tenant scope from a principal created by trusted server-side
 * authentication middleware and membership data loaded from the server-side
 * authorization store.
 *
 * NEVER construct `principal` from request body, query, headers, or a
 * client-provided tenant/role/permission list. This module is a policy helper,
 * not authentication middleware or a persistence adapter.
 */

export class AuthorizationContextError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "AuthorizationContextError";
    this.code = code;
  }
}

/**
 * @typedef {Object} ActiveMembership
 * @property {string} tenantId
 * @property {"active"|"suspended"|"revoked"} status
 * @property {string[]} permissions
 */

/**
 * @typedef {Object} VerifiedPrincipal
 * @property {string} subjectId
 * @property {ActiveMembership[]} memberships
 */

/**
 * @param {Object} input
 * @param {VerifiedPrincipal|null|undefined} input.principal
 * @param {string|undefined|null} input.requestedTenantId
 * @param {string} input.requiredPermission
 * @returns {{subjectId: string, tenantId: string, permission: string}}
 */
export function resolveTenantContext({
  principal,
  requestedTenantId,
  requiredPermission,
}) {
  if (
    !principal ||
    typeof principal.subjectId !== "string" ||
    principal.subjectId.trim() === "" ||
    !Array.isArray(principal.memberships)
  ) {
    throw new AuthorizationContextError(
      "AUTHENTICATION_REQUIRED",
      "An authenticated principal is required.",
    );
  }

  if (
    typeof requiredPermission !== "string" ||
    requiredPermission.trim() === ""
  ) {
    throw new AuthorizationContextError(
      "INVALID_AUTHORIZATION_CONTEXT",
      "A required permission must be specified by the server.",
    );
  }

  if (
    requestedTenantId !== undefined &&
    requestedTenantId !== null &&
    (typeof requestedTenantId !== "string" || requestedTenantId.trim() === "")
  ) {
    throw new AuthorizationContextError(
      "INVALID_AUTHORIZATION_CONTEXT",
      "The requested tenant selector is invalid.",
    );
  }

  const eligible = principal.memberships.filter((membership) =>
    membership &&
    typeof membership.tenantId === "string" &&
    membership.tenantId.trim() !== "" &&
    membership.status === "active" &&
    Array.isArray(membership.permissions) &&
    membership.permissions.includes(requiredPermission)
  );

  let selected;

  if (requestedTenantId !== undefined && requestedTenantId !== null) {
    const matches = eligible.filter(
      (membership) => membership.tenantId === requestedTenantId,
    );

    // Zero or duplicate matching membership records both fail closed.
    if (matches.length !== 1) {
      throw new AuthorizationContextError(
        "TENANT_ACCESS_DENIED",
        "The requested tenant is unavailable for this operation.",
      );
    }

    selected = matches[0];
  } else {
    if (eligible.length === 0) {
      throw new AuthorizationContextError(
        "TENANT_ACCESS_DENIED",
        "No eligible tenant is available for this operation.",
      );
    }

    // Do not silently choose the first tenant when the principal has several.
    if (eligible.length !== 1) {
      throw new AuthorizationContextError(
        "TENANT_SELECTION_REQUIRED",
        "Select an eligible tenant before continuing.",
      );
    }

    selected = eligible[0];
  }

  return Object.freeze({
    subjectId: principal.subjectId,
    tenantId: selected.tenantId,
    permission: requiredPermission,
  });
}
