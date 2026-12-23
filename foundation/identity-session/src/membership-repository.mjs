/**
 * Server-only reader for tenant membership and permission records.
 * Permission grants are loaded from persistence, never from request input.
 */
export function createMembershipRepository(client) {
  if (!client || typeof client.query !== "function") {
    throw new TypeError("A trusted server-side SQL query client is required.");
  }

  return Object.freeze({
    async listMembershipsForPrincipal(principalId) {
      if (typeof principalId !== "string" || !principalId.trim()) {
        throw new TypeError("A principal ID is required.");
      }

      const { rows } = await client.query(
        `SELECT
           m.tenant_id,
           CASE
             WHEN m.status = 'revoked' THEN 'revoked'
             WHEN m.status = 'active' AND t.status = 'active' THEN 'active'
             ELSE 'suspended'
           END AS status,
           COALESCE(
             array_agg(DISTINCT p.permission_key)
               FILTER (WHERE p.permission_key IS NOT NULL),
             ARRAY[]::text[]
           ) AS permissions
         FROM public.platform_memberships AS m
         JOIN public.platform_tenants AS t
           ON t.tenant_id = m.tenant_id
         LEFT JOIN public.platform_membership_permissions AS p
           ON p.membership_id = m.membership_id
          AND m.status = 'active'
          AND t.status = 'active'
         WHERE m.principal_id = $1
         GROUP BY m.membership_id, m.tenant_id, m.status, t.status
         ORDER BY m.tenant_id`,
        [principalId],
      );

      if (!Array.isArray(rows)) {
        throw new Error("Membership store returned an invalid result.");
      }

      const seen = new Set();
      return rows.map((row) => {
        if (
          typeof row.tenant_id !== "string" ||
          !row.tenant_id.trim() ||
          !["active", "suspended", "revoked"].includes(row.status) ||
          !Array.isArray(row.permissions) ||
          row.permissions.some((permission) =>
            typeof permission !== "string" || !permission.trim()
          ) ||
          seen.has(row.tenant_id)
        ) {
          throw new Error("Membership store returned an invalid or duplicate membership.");
        }

        seen.add(row.tenant_id);
        return Object.freeze({
          tenantId: row.tenant_id,
          status: row.status,
          permissions: Object.freeze([...new Set(row.permissions)]),
        });
      });
    },
  });
}
