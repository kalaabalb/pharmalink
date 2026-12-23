BEGIN;

CREATE SCHEMA IF NOT EXISTS platform_private;
REVOKE ALL ON SCHEMA platform_private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA platform_private TO service_role;

CREATE TABLE IF NOT EXISTS platform_private.platform_rate_limits (
  bucket_key text NOT NULL
    CHECK (length(bucket_key) = 64 AND bucket_key !~ '[^0-9a-f]'),
  window_seconds integer NOT NULL
    CHECK (window_seconds BETWEEN 1 AND 86400),
  window_id bigint NOT NULL
    CHECK (window_id >= 0),
  hit_count bigint NOT NULL
    CHECK (hit_count >= 1),
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (bucket_key, window_seconds, window_id),
  CONSTRAINT platform_rate_limits_expiry_after_creation
    CHECK (expires_at > created_at)
);

CREATE INDEX IF NOT EXISTS platform_rate_limits_expiry_idx
  ON platform_private.platform_rate_limits (expires_at);

ALTER TABLE platform_private.platform_rate_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_private.platform_rate_limits FORCE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE platform_private.platform_rate_limits
  FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE
  ON TABLE platform_private.platform_rate_limits TO service_role;

CREATE OR REPLACE FUNCTION platform_private.consume_login_rate_limit(
  p_bucket_key text,
  p_limit integer,
  p_window_seconds integer
)
RETURNS TABLE (
  allowed boolean,
  retry_after_seconds integer,
  hit_count bigint
)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = pg_catalog
AS $function$
DECLARE
  v_now timestamptz := clock_timestamp();
  v_now_epoch bigint;
  v_window_id bigint;
  v_window_end_epoch bigint;
  v_hit_count bigint;
  v_retry_after integer;
BEGIN
  IF p_bucket_key IS NULL OR length(p_bucket_key) <> 64
     OR p_bucket_key ~ '[^0-9a-f]' THEN
    RAISE EXCEPTION USING ERRCODE = '22023', MESSAGE = 'Invalid rate-limit bucket key';
  END IF;
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 100000 THEN
    RAISE EXCEPTION USING ERRCODE = '22023', MESSAGE = 'Invalid rate-limit threshold';
  END IF;
  IF p_window_seconds IS NULL OR p_window_seconds < 1 OR p_window_seconds > 86400 THEN
    RAISE EXCEPTION USING ERRCODE = '22023', MESSAGE = 'Invalid rate-limit window';
  END IF;

  v_now_epoch := floor(extract(epoch FROM v_now))::bigint;
  v_window_id := floor(v_now_epoch::numeric / p_window_seconds)::bigint;
  v_window_end_epoch := (v_window_id + 1) * p_window_seconds;

  INSERT INTO platform_private.platform_rate_limits (
    bucket_key, window_seconds, window_id, hit_count, expires_at, created_at, updated_at
  )
  VALUES (
    p_bucket_key,
    p_window_seconds,
    v_window_id,
    1,
    to_timestamp(v_window_end_epoch) + interval '1 day',
    v_now,
    v_now
  )
  ON CONFLICT (bucket_key, window_seconds, window_id)
  DO UPDATE SET
    hit_count = platform_private.platform_rate_limits.hit_count + 1,
    updated_at = EXCLUDED.updated_at,
    expires_at = GREATEST(platform_private.platform_rate_limits.expires_at, EXCLUDED.expires_at)
  RETURNING platform_private.platform_rate_limits.hit_count INTO v_hit_count;

  v_retry_after := GREATEST(
    1,
    LEAST(
      p_window_seconds,
      v_window_end_epoch - floor(extract(epoch FROM clock_timestamp()))::bigint
    )
  )::integer;

  RETURN QUERY SELECT v_hit_count <= p_limit, v_retry_after, v_hit_count;
END;
$function$;

CREATE OR REPLACE FUNCTION platform_private.prune_expired_login_rate_limits(
  p_batch_size integer DEFAULT 500
)
RETURNS integer
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = pg_catalog
AS $function$
DECLARE
  v_deleted integer;
BEGIN
  IF p_batch_size IS NULL OR p_batch_size < 1 OR p_batch_size > 10000 THEN
    RAISE EXCEPTION USING ERRCODE = '22023', MESSAGE = 'Invalid rate-limit cleanup batch size';
  END IF;

  WITH expired AS (
    SELECT ctid
      FROM platform_private.platform_rate_limits
     WHERE expires_at <= clock_timestamp()
     ORDER BY expires_at
     LIMIT p_batch_size
     FOR UPDATE SKIP LOCKED
  )
  DELETE FROM platform_private.platform_rate_limits AS limits
  USING expired
  WHERE limits.ctid = expired.ctid;

  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  RETURN v_deleted;
END;
$function$;

REVOKE ALL ON FUNCTION platform_private.consume_login_rate_limit(text, integer, integer)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION platform_private.prune_expired_login_rate_limits(integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION platform_private.consume_login_rate_limit(text, integer, integer)
  TO service_role;
GRANT EXECUTE ON FUNCTION platform_private.prune_expired_login_rate_limits(integer)
  TO service_role;

COMMIT;
