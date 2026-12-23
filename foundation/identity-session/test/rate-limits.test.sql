-- The private fixed-window rate limiter must be server-only and atomic.
DO $rate_limit$
DECLARE
  n integer;
BEGIN
  IF to_regclass('platform_private.platform_rate_limits') IS NULL THEN
    RAISE EXCEPTION 'platform rate-limit table missing';
  END IF;

  SELECT count(*) INTO n
  FROM pg_class c
  JOIN pg_namespace s ON s.oid = c.relnamespace
  WHERE s.nspname = 'platform_private'
    AND c.relname = 'platform_rate_limits'
    AND c.relrowsecurity
    AND c.relforcerowsecurity;
  IF n <> 1 THEN
    RAISE EXCEPTION 'rate-limit table must have RLS and FORCE RLS enabled';
  END IF;

  SELECT count(*) INTO n
  FROM pg_policies
  WHERE schemaname = 'platform_private'
    AND tablename = 'platform_rate_limits'
    AND 'pharmalink_control_runtime' = ANY(roles);
  IF n <> 1 THEN
    RAISE EXCEPTION 'expected one restricted control-runtime RLS policy, got %', n;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_roles
    WHERE rolname = 'pharmalink_control_runtime'
      AND NOT rolsuper AND NOT rolbypassrls AND NOT rolcanlogin
  ) THEN
    RAISE EXCEPTION 'control runtime role must be non-login and unable to bypass RLS';
  END IF;

  IF has_table_privilege('anon', 'platform_private.platform_rate_limits', 'SELECT')
     OR has_table_privilege('authenticated', 'platform_private.platform_rate_limits', 'SELECT')
     OR has_table_privilege('anon', 'platform_private.platform_rate_limits', 'INSERT')
     OR has_table_privilege('authenticated', 'platform_private.platform_rate_limits', 'UPDATE') THEN
    RAISE EXCEPTION 'client roles unexpectedly have rate-limit table privileges';
  END IF;

  IF has_schema_privilege('service_role', 'platform_private', 'USAGE')
     OR has_table_privilege('service_role', 'platform_private.platform_rate_limits', 'SELECT')
     OR has_function_privilege('service_role', 'platform_private.consume_login_rate_limit(text,integer,integer)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Supabase service_role must not access the dedicated rate-limit schema';
  END IF;

  IF NOT has_schema_privilege('pharmalink_control_runtime', 'platform_private', 'USAGE')
     OR NOT has_table_privilege('pharmalink_control_runtime', 'platform_private.platform_rate_limits', 'SELECT')
     OR NOT has_table_privilege('pharmalink_control_runtime', 'platform_private.platform_rate_limits', 'INSERT')
     OR NOT has_table_privilege('pharmalink_control_runtime', 'platform_private.platform_rate_limits', 'UPDATE')
     OR NOT has_table_privilege('pharmalink_control_runtime', 'platform_private.platform_rate_limits', 'DELETE')
     OR NOT has_function_privilege('pharmalink_control_runtime', 'platform_private.consume_login_rate_limit(text,integer,integer)', 'EXECUTE') THEN
    RAISE EXCEPTION 'dedicated control runtime role is missing required rate-limit privileges';
  END IF;
END $rate_limit$;

SET ROLE pharmalink_control_test;

DO $rate_limit$
DECLARE
  result record;
  deleted_count integer;
  is_super boolean;
  bypass boolean;
BEGIN
  SELECT rolsuper, rolbypassrls INTO is_super, bypass
    FROM pg_roles WHERE rolname = current_user;
  IF is_super OR bypass
     OR NOT pg_has_role(current_user, 'pharmalink_control_runtime', 'MEMBER') THEN
    RAISE EXCEPTION 'login role does not inherit the restricted control runtime role';
  END IF;

  SELECT * INTO result
    FROM platform_private.consume_login_rate_limit(repeat('a', 64), 2, 60);
  IF result.hit_count <> 1 OR result.allowed IS NOT TRUE THEN
    RAISE EXCEPTION 'first request should be allowed with hit count 1';
  END IF;

  SELECT * INTO result
    FROM platform_private.consume_login_rate_limit(repeat('a', 64), 2, 60);
  IF result.hit_count <> 2 OR result.allowed IS NOT TRUE THEN
    RAISE EXCEPTION 'second request should be allowed at the threshold';
  END IF;

  SELECT * INTO result
    FROM platform_private.consume_login_rate_limit(repeat('a', 64), 2, 60);
  IF result.hit_count <> 3 OR result.allowed IS NOT FALSE THEN
    RAISE EXCEPTION 'third request should be denied above the threshold';
  END IF;

  SELECT * INTO result
    FROM platform_private.consume_login_rate_limit(repeat('b', 64), 2, 60);
  IF result.hit_count <> 1 OR result.allowed IS NOT TRUE THEN
    RAISE EXCEPTION 'independent bucket did not start at one';
  END IF;

  SELECT * INTO result
    FROM platform_private.consume_login_rate_limit(repeat('a', 64), 2, 30);
  IF result.hit_count <> 1 OR result.allowed IS NOT TRUE THEN
    RAISE EXCEPTION 'different window duration did not create an independent bucket';
  END IF;

  BEGIN
    PERFORM * FROM platform_private.consume_login_rate_limit('not-a-hmac', 2, 60);
    RAISE EXCEPTION 'malformed bucket key unexpectedly accepted';
  EXCEPTION WHEN invalid_parameter_value THEN
    NULL;
  END;

  INSERT INTO platform_private.platform_rate_limits (
    bucket_key, window_seconds, window_id, hit_count, expires_at, created_at, updated_at
  )
  VALUES (
    repeat('f', 64), 60, 0, 1,
    clock_timestamp() - interval '1 second',
    clock_timestamp() - interval '1 day',
    clock_timestamp() - interval '1 day'
  );

  SELECT platform_private.prune_expired_login_rate_limits(20)
    INTO deleted_count;
  IF deleted_count < 1 THEN
    RAISE EXCEPTION 'expired rate-limit rows were not pruned';
  END IF;
END $rate_limit$;

RESET ROLE;

SELECT 'PASS: private atomic PostgreSQL login rate limiter' AS result;
