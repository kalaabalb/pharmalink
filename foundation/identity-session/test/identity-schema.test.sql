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
VALUES ('synthetic-user@example.invalid', 'scrypt$test-only')
RETURNING principal_id AS test_principal_id \gset

INSERT INTO platform_sessions (principal_id, token_hash, expires_at)
SELECT principal_id, decode(repeat('ab', 32), 'hex'), now() + interval '1 hour'\nFROM platform_principals\nWHERE login_identifier = 'synthetic-user@example.invalid';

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
    SELECT principal_id, decode('abcd', 'hex'), now() + interval '1 hour'\n    FROM platform_principals\n    WHERE login_identifier = 'synthetic-user@example.invalid';
    RAISE EXCEPTION 'short token hash unexpectedly accepted';
  EXCEPTION WHEN check_violation THEN
    NULL;
  END;
END $$;

SELECT 'PASS: generic identity/session schema migration' AS result;
