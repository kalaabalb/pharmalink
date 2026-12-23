\set ON_ERROR_STOP on

-- The migration must be repeatable and the expected schema must exist.
DO $$
BEGIN
  IF to_regclass('public.platform_principals') IS NULL THEN
    RAISE EXCEPTION 'platform_principals table missing';
  END IF;
  IF to_regclass('public.platform_sessions') IS NULL THEN
    RAISE EXCEPTION 'platform_sessions table missing';
  END IF;
END $$;

INSERT INTO platform_principals (login_identifier, password_hash)
VALUES ('synthetic-user@example.invalid', 'scrypt$test-only');

INSERT INTO platform_sessions (principal_id, token_hash, expires_at)
SELECT principal_id, decode(repeat('ab', 32), 'hex'), now() + interval '1 hour'
FROM platform_principals
WHERE login_identifier = 'synthetic-user@example.invalid';

DO $$
DECLARE n integer;
BEGIN
  SELECT count(*) INTO n
  FROM platform_sessions s
  JOIN platform_principals p USING (principal_id)
  WHERE p.login_identifier = 'synthetic-user@example.invalid'
    AND s.revoked_at IS NULL
    AND s.expires_at > now();
  IF n <> 1 THEN RAISE EXCEPTION 'active session lookup expected one row, got %', n; END IF;
END $$;

-- Atomic session-token rotation replaces the old hash and caps sliding expiry.
INSERT INTO platform_sessions (principal_id, token_hash, expires_at)
SELECT principal_id, decode(repeat('cd', 32), 'hex'), now() + interval '1 hour'
FROM platform_principals
WHERE login_identifier = 'synthetic-user@example.invalid';

UPDATE platform_sessions
SET token_hash = decode(repeat('ef', 32), 'hex'),
    expires_at = LEAST(now() + interval '1 hour', created_at + interval '30 days'),
    last_seen_at = now()
WHERE token_hash = decode(repeat('cd', 32), 'hex')
  AND revoked_at IS NULL
  AND expires_at > now()
  AND created_at + interval '30 days' > now();

DO $rotation$
DECLARE
  old_count integer;
  new_count integer;
  capped_count integer;
BEGIN
  SELECT count(*) INTO old_count FROM platform_sessions
   WHERE token_hash = decode(repeat('cd', 32), 'hex')
     AND revoked_at IS NULL;
  SELECT count(*) INTO new_count FROM platform_sessions
   WHERE token_hash = decode(repeat('ef', 32), 'hex')
     AND revoked_at IS NULL;
  SELECT count(*) INTO capped_count FROM platform_sessions
   WHERE token_hash = decode(repeat('ef', 32), 'hex')
     AND expires_at <= created_at + interval '30 days';
  IF old_count <> 0 OR new_count <> 1 OR capped_count <> 1 THEN
    RAISE EXCEPTION 'session token rotation or absolute expiry cap failed';
  END IF;
END $rotation$;

UPDATE platform_sessions
SET revoked_at = now()
WHERE token_hash = decode(repeat('ef', 32), 'hex');

-- Revocation is represented by a durable timestamp and excludes the session.
UPDATE platform_sessions
SET revoked_at = now()
WHERE token_hash = decode(repeat('ab', 32), 'hex');

DO $$
DECLARE n integer;
BEGIN
  SELECT count(*) INTO n
  FROM platform_sessions
  WHERE revoked_at IS NULL AND expires_at > now();
  IF n <> 0 THEN RAISE EXCEPTION 'revoked session remained active'; END IF;
END $$;

-- Duplicate normalized login identifiers must be rejected.
DO $$
BEGIN
  BEGIN
    INSERT INTO platform_principals (login_identifier, password_hash)
    VALUES ('SYNTHETIC-USER@EXAMPLE.INVALID', 'scrypt$test-only');
    RAISE EXCEPTION 'duplicate normalized login identifier unexpectedly accepted';
  EXCEPTION WHEN unique_violation THEN
    NULL;
  END;
END $$;

-- A token hash must be exactly 32 bytes.
DO $$
BEGIN
  BEGIN
    INSERT INTO platform_sessions (principal_id, token_hash, expires_at)
    SELECT principal_id, decode('abcd', 'hex'), now() + interval '1 hour'
    FROM platform_principals
    WHERE login_identifier = 'synthetic-user@example.invalid';
    RAISE EXCEPTION 'short token hash unexpectedly accepted';
  EXCEPTION WHEN check_violation THEN
    NULL;
  END;
END $$;


-- Membership tables must be isolated from client roles and have no policies.
DO $membership$
DECLARE
  n integer;
BEGIN
  SELECT count(*) INTO n
  FROM pg_class c
  JOIN pg_namespace s ON s.oid = c.relnamespace
  WHERE s.nspname = 'public'
    AND c.relname IN (
      'platform_tenants',
      'platform_memberships',
      'platform_membership_permissions'
    )
    AND c.relrowsecurity
    AND c.relforcerowsecurity;
  IF n <> 3 THEN
    RAISE EXCEPTION 'expected RLS and FORCE RLS on all membership tables, got %', n;
  END IF;

  SELECT count(*) INTO n
  FROM pg_policies
  WHERE schemaname = 'public'
    AND tablename IN (
      'platform_tenants',
      'platform_memberships',
      'platform_membership_permissions'
    );
  IF n <> 0 THEN
    RAISE EXCEPTION 'membership tables must not expose client-facing policies';
  END IF;

  IF has_table_privilege('anon', 'public.platform_tenants', 'SELECT')
     OR has_table_privilege('authenticated', 'public.platform_tenants', 'SELECT')
     OR has_table_privilege('anon', 'public.platform_memberships', 'INSERT')
     OR has_table_privilege('authenticated', 'public.platform_membership_permissions', 'INSERT') THEN
    RAISE EXCEPTION 'client roles unexpectedly have membership table privileges';
  END IF;
END $membership$;

-- Seed synthetic control-plane records and verify persisted permission lookup.
WITH tenant AS (
  INSERT INTO public.platform_tenants (display_name)
  VALUES ('Synthetic tenant A')
  RETURNING tenant_id
), membership AS (
  INSERT INTO public.platform_memberships (tenant_id, principal_id)
  SELECT tenant_id, principal_id
  FROM tenant
  CROSS JOIN public.platform_principals
  WHERE login_identifier = 'synthetic-user@example.invalid'
  RETURNING membership_id
)
INSERT INTO public.platform_membership_permissions (membership_id, permission_key)
SELECT membership_id, 'tenant.read' FROM membership;

DO $membership$
DECLARE
  n integer;
  resolved_status text;
  permission_list text[];
BEGIN
  SELECT count(*), min(m.status), array_agg(p.permission_key)
    INTO n, resolved_status, permission_list
  FROM public.platform_memberships m
  JOIN public.platform_tenants t ON t.tenant_id = m.tenant_id
  LEFT JOIN public.platform_membership_permissions p
    ON p.membership_id = m.membership_id
  JOIN public.platform_principals principal
    ON principal.principal_id = m.principal_id
  WHERE principal.login_identifier = 'synthetic-user@example.invalid'
    AND m.status = 'active'
    AND t.status = 'active';
  IF n <> 1 OR resolved_status <> 'active'
     OR permission_list <> ARRAY['tenant.read']::text[] THEN
    RAISE EXCEPTION 'active membership and permission lookup failed';
  END IF;
END $membership$;

-- A principal can have only one membership row per tenant.
DO $membership$
BEGIN
  BEGIN
    INSERT INTO public.platform_memberships (tenant_id, principal_id)
    SELECT tenant_id, principal_id
    FROM public.platform_tenants
    CROSS JOIN public.platform_principals
    WHERE display_name = 'Synthetic tenant A'
      AND login_identifier = 'synthetic-user@example.invalid';
    RAISE EXCEPTION 'duplicate tenant membership unexpectedly accepted';
  EXCEPTION WHEN unique_violation THEN
    NULL;
  END;
END $membership$;

-- Permission keys must be namespaced, lowercase identifiers.
DO $membership$
BEGIN
  BEGIN
    INSERT INTO public.platform_membership_permissions (membership_id, permission_key)
    SELECT membership_id, 'Tenant Read'
    FROM public.platform_memberships;
    RAISE EXCEPTION 'malformed permission key unexpectedly accepted';
  EXCEPTION WHEN check_violation THEN
    NULL;
  END;
END $membership$;

-- Suspended tenants cannot produce an active authorization membership.
UPDATE public.platform_tenants
SET status = 'suspended'
WHERE display_name = 'Synthetic tenant A';

DO $membership$
DECLARE resolved_status text;
BEGIN
  SELECT CASE
    WHEN m.status = 'revoked' THEN 'revoked'
    WHEN m.status = 'active' AND t.status = 'active' THEN 'active'
    ELSE 'suspended'
  END INTO resolved_status
  FROM public.platform_memberships m
  JOIN public.platform_tenants t ON t.tenant_id = m.tenant_id
  WHERE t.display_name = 'Synthetic tenant A';
  IF resolved_status <> 'suspended' THEN
    RAISE EXCEPTION 'suspended tenant remained active';
  END IF;
END $membership$;

SELECT 'PASS: generic identity/session and tenant membership schema migrations' AS result;
