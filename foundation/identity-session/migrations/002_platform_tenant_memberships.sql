-- Generic SaaS tenant membership and permission store.
-- Server-only control-plane data; no client-facing policies or grants.
-- Additive, empty schema only. No real user or tenant records are seeded.

BEGIN;

CREATE TABLE IF NOT EXISTS public.platform_tenants (
  tenant_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name text NOT NULL,
  status text NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'suspended')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT platform_tenants_display_name_nonempty
    CHECK (length(btrim(display_name)) > 0)
);

CREATE TABLE IF NOT EXISTS public.platform_memberships (
  membership_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL
    REFERENCES public.platform_tenants (tenant_id) ON DELETE CASCADE,
  principal_id uuid NOT NULL
    REFERENCES public.platform_principals (principal_id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'suspended', 'revoked')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT platform_memberships_tenant_principal_uq
    UNIQUE (tenant_id, principal_id)
);

CREATE INDEX IF NOT EXISTS platform_memberships_principal_status_idx
  ON public.platform_memberships (principal_id, status);

CREATE INDEX IF NOT EXISTS platform_memberships_tenant_status_idx
  ON public.platform_memberships (tenant_id, status);

CREATE TABLE IF NOT EXISTS public.platform_membership_permissions (
  membership_id uuid NOT NULL
    REFERENCES public.platform_memberships (membership_id) ON DELETE CASCADE,
  permission_key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (membership_id, permission_key),
  CONSTRAINT platform_membership_permissions_key_format
    CHECK (permission_key ~ '^[a-z][a-z0-9]*(\.[a-z][a-z0-9_-]*)+$')
);

ALTER TABLE public.platform_tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_tenants FORCE ROW LEVEL SECURITY;
ALTER TABLE public.platform_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_memberships FORCE ROW LEVEL SECURITY;
ALTER TABLE public.platform_membership_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_membership_permissions FORCE ROW LEVEL SECURITY;

REVOKE ALL PRIVILEGES ON TABLE
  public.platform_tenants,
  public.platform_memberships,
  public.platform_membership_permissions
FROM PUBLIC, anon, authenticated;

COMMIT;
