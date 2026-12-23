-- Generic SaaS control-plane identity and session storage.
-- Development foundation only. No tenant business data or real user records.
-- Keep this migration in source control and apply through the reviewed migration process.

BEGIN;

CREATE TABLE IF NOT EXISTS platform_principals (
  principal_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  login_identifier text NOT NULL,
  password_hash text NOT NULL,
  status text NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'disabled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT platform_principals_login_identifier_nonempty
    CHECK (length(btrim(login_identifier)) > 0),
  CONSTRAINT platform_principals_password_hash_nonempty
    CHECK (length(password_hash) > 0)
);

CREATE UNIQUE INDEX IF NOT EXISTS platform_principals_login_identifier_lower_uq
  ON platform_principals (lower(login_identifier));

CREATE TABLE IF NOT EXISTS platform_sessions (
  session_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  principal_id uuid NOT NULL
    REFERENCES platform_principals (principal_id) ON DELETE CASCADE,
  token_hash bytea NOT NULL UNIQUE
    CHECK (octet_length(token_hash) = 32),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  last_seen_at timestamptz,
  revoked_at timestamptz,
  CONSTRAINT platform_sessions_expiry_after_creation
    CHECK (expires_at > created_at),
  CONSTRAINT platform_sessions_last_seen_after_creation
    CHECK (last_seen_at IS NULL OR last_seen_at >= created_at),
  CONSTRAINT platform_sessions_revoked_after_creation
    CHECK (revoked_at IS NULL OR revoked_at >= created_at)
);

CREATE INDEX IF NOT EXISTS platform_sessions_active_by_principal_idx
  ON platform_sessions (principal_id, expires_at)
  WHERE revoked_at IS NULL;

CREATE INDEX IF NOT EXISTS platform_sessions_expiry_cleanup_idx
  ON platform_sessions (expires_at);

COMMIT;
