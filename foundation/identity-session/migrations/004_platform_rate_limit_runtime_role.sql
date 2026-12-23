BEGIN;

DO $role$
DECLARE
  invalid_role boolean;
BEGIN
  BEGIN
    CREATE ROLE pharmalink_control_runtime
      NOLOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE NOINHERIT;
  EXCEPTION
    WHEN duplicate_object THEN
      NULL;
  END;

  SELECT rolsuper OR rolbypassrls OR rolcanlogin OR rolcreatedb OR rolcreaterole OR rolinherit
    INTO invalid_role
    FROM pg_roles
   WHERE rolname = 'pharmalink_control_runtime';

  IF invalid_role IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'pharmalink_control_runtime exists with unsafe role attributes';
  END IF;
END
$role$;

REVOKE ALL ON SCHEMA platform_private
  FROM PUBLIC, anon, authenticated, service_role;
GRANT USAGE ON SCHEMA platform_private TO pharmalink_control_runtime;

ALTER TABLE platform_private.platform_rate_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_private.platform_rate_limits FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS platform_rate_limits_control_runtime
  ON platform_private.platform_rate_limits;
CREATE POLICY platform_rate_limits_control_runtime
  ON platform_private.platform_rate_limits
  FOR ALL
  TO pharmalink_control_runtime
  USING (true)
  WITH CHECK (true);

REVOKE ALL ON TABLE platform_private.platform_rate_limits
  FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE
  ON TABLE platform_private.platform_rate_limits
  TO pharmalink_control_runtime;

REVOKE ALL ON FUNCTION platform_private.consume_login_rate_limit(text, integer, integer)
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION platform_private.prune_expired_login_rate_limits(integer)
  FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION platform_private.consume_login_rate_limit(text, integer, integer)
  TO pharmalink_control_runtime;
GRANT EXECUTE ON FUNCTION platform_private.prune_expired_login_rate_limits(integer)
  TO pharmalink_control_runtime;

COMMIT;
