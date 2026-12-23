\set ON_ERROR_STOP on

CREATE SCHEMA extensions;
CREATE EXTENSION pgcrypto WITH SCHEMA extensions;

CREATE ROLE pharmalink_migrator NOLOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE;
CREATE ROLE pharmalink_context_owner NOLOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE;
CREATE ROLE pharmalink_runtime LOGIN PASSWORD 'local-runtime-only'
  NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE NOINHERIT;

CREATE SCHEMA app AUTHORIZATION pharmalink_migrator;
CREATE SCHEMA private AUTHORIZATION pharmalink_context_owner;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO pharmalink_runtime, pharmalink_migrator;
GRANT USAGE ON SCHEMA extensions TO pharmalink_context_owner;

SET ROLE pharmalink_context_owner;

CREATE TABLE private.context_signing_keys (
  key_id text PRIMARY KEY,
  key_material bytea NOT NULL CHECK (octet_length(key_material) >= 32),
  is_active boolean NOT NULL DEFAULT false
);
CREATE UNIQUE INDEX context_signing_keys_one_active
  ON private.context_signing_keys (is_active) WHERE is_active;

-- TEST FIXTURE KEY ONLY. Production keys must be provisioned out-of-band.
INSERT INTO private.context_signing_keys (key_id, key_material, is_active)
VALUES ('test-k1', decode(repeat('ab', 32), 'hex'), true);

CREATE FUNCTION private.has_valid_tenant_context(
  p_tenant_id uuid,
  p_permission text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $function$
DECLARE
  v_token text;
  v_version text;
  v_payload_part text;
  v_signature_part text;
  v_payload bytea;
  v_signature bytea;
  v_expected bytea;
  v_key bytea;
  v_key_count integer;
  v_claims json;
  v_tenant_id uuid;
  v_subject_id uuid;
  v_permission text;
  v_issued_at bigint;
  v_expires_at bigint;
  v_nonce text;
  v_now bigint;
  v_diff integer := 0;
  v_index integer;
  v_payload_text text;
  v_canonical_payload text;
BEGIN
  v_token := current_setting('app.signed_tenant_context', true);
  IF v_token IS NULL OR length(v_token) = 0 OR length(v_token) > 2048 THEN
    RETURN false;
  END IF;
  IF length(v_token) - length(replace(v_token, '.', '')) <> 2 THEN
    RETURN false;
  END IF;

  v_version := split_part(v_token, '.', 1);
  v_payload_part := split_part(v_token, '.', 2);
  v_signature_part := split_part(v_token, '.', 3);
  IF v_version <> 'v1' OR v_payload_part = '' OR v_signature_part = ''
     OR v_payload_part ~ '[^A-Za-z0-9_-]'
     OR v_signature_part ~ '[^A-Za-z0-9_-]' THEN
    RETURN false;
  END IF;

  v_payload := decode(
    translate(v_payload_part, '-_', '+/') ||
    repeat('=', (4 - length(v_payload_part) % 4) % 4),
    'base64'
  );
  v_signature := decode(
    translate(v_signature_part, '-_', '+/') ||
    repeat('=', (4 - length(v_signature_part) % 4) % 4),
    'base64'
  );

  IF translate(rtrim(replace(encode(v_payload, 'base64'), E'\n', ''), '='), '+/', '-_')
       <> v_payload_part
     OR translate(rtrim(replace(encode(v_signature, 'base64'), E'\n', ''), '='), '+/', '-_')
       <> v_signature_part THEN
    RETURN false;
  END IF;

  SELECT count(*) INTO v_key_count
    FROM private.context_signing_keys WHERE is_active;
  IF v_key_count <> 1 THEN
    RETURN false;
  END IF;
  SELECT key_material INTO v_key
    FROM private.context_signing_keys WHERE is_active;

  v_expected := extensions.hmac(v_payload, v_key, 'sha256');
  IF octet_length(v_signature) <> 32 OR octet_length(v_expected) <> 32 THEN
    RETURN false;
  END IF;

  -- Fixed 32-byte comparison avoids early exit on the first differing byte.
  FOR v_index IN 0..31 LOOP
    v_diff := v_diff | (get_byte(v_signature, v_index) # get_byte(v_expected, v_index));
  END LOOP;
  IF v_diff <> 0 THEN
    RETURN false;
  END IF;

  v_payload_text := convert_from(v_payload, 'UTF8');
  v_claims := v_payload_text::json;
  IF json_typeof(v_claims) <> 'array' OR json_array_length(v_claims) <> 7 THEN
    RETURN false;
  END IF;

  IF (v_claims ->> 0)::integer <> 1 THEN RETURN false; END IF;
  v_tenant_id := (v_claims ->> 1)::uuid;
  v_subject_id := (v_claims ->> 2)::uuid;
  v_permission := v_claims ->> 3;
  v_issued_at := (v_claims ->> 4)::bigint;
  v_expires_at := (v_claims ->> 5)::bigint;
  v_nonce := v_claims ->> 6;

  v_canonical_payload := json_build_array(
    1, v_tenant_id::text, v_subject_id::text, v_permission,
    v_issued_at, v_expires_at, v_nonce
  )::text;
  IF replace(v_canonical_payload, ' ', '') <> v_payload_text THEN
    RETURN false;
  END IF;

  IF v_tenant_id IS NULL OR v_subject_id IS NULL
     OR v_nonce IS NULL OR length(v_nonce) <> 32
     OR v_nonce ~ '[^0-9a-f]'
     OR v_permission IS NULL OR length(v_permission) = 0
     OR left(v_permission, 1) !~ '[a-z]'
     OR v_permission ~ '[^a-z0-9._-]' THEN
    RETURN false;
  END IF;

  v_now := floor(extract(epoch FROM clock_timestamp()))::bigint;
  IF v_issued_at > v_now + 5 OR v_expires_at <= v_now
     OR v_expires_at <= v_issued_at OR v_expires_at - v_issued_at > 60 THEN
    RETURN false;
  END IF;

  RETURN v_tenant_id = p_tenant_id AND v_permission = p_permission;
EXCEPTION
  WHEN OTHERS THEN
    -- Invalid token material and parse failures must fail closed.
    RETURN false;
END;
$function$;

REVOKE ALL ON TABLE private.context_signing_keys FROM PUBLIC, pharmalink_runtime;
REVOKE ALL ON FUNCTION private.has_valid_tenant_context(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.has_valid_tenant_context(uuid, text) TO pharmalink_runtime;

RESET ROLE;

SET ROLE pharmalink_migrator;
CREATE TABLE app.tenant_records (
  tenant_id uuid NOT NULL,
  record_id uuid NOT NULL,
  parent_record_id uuid,
  label text NOT NULL,
  PRIMARY KEY (tenant_id, record_id),
  CONSTRAINT tenant_records_parent_same_tenant_fk
    FOREIGN KEY (tenant_id, parent_record_id)
    REFERENCES app.tenant_records (tenant_id, record_id)
);
ALTER TABLE app.tenant_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.tenant_records FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_records_select
  ON app.tenant_records FOR SELECT
  USING (
    (SELECT private.has_valid_tenant_context(tenant_id, 'tenant.records.read'))
    OR
    (SELECT private.has_valid_tenant_context(tenant_id, 'tenant.records.manage'))
  );
CREATE POLICY tenant_records_insert
  ON app.tenant_records FOR INSERT
  WITH CHECK (
    (SELECT private.has_valid_tenant_context(tenant_id, 'tenant.records.manage'))
  );
CREATE POLICY tenant_records_update
  ON app.tenant_records FOR UPDATE
  USING (
    (SELECT private.has_valid_tenant_context(tenant_id, 'tenant.records.manage'))
  )
  WITH CHECK (
    (SELECT private.has_valid_tenant_context(tenant_id, 'tenant.records.manage'))
  );
CREATE POLICY tenant_records_delete
  ON app.tenant_records FOR DELETE
  USING (
    (SELECT private.has_valid_tenant_context(tenant_id, 'tenant.records.manage'))
  );
RESET ROLE;

INSERT INTO app.tenant_records (tenant_id, record_id, label) VALUES
  ('00000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'A root'),
  ('00000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002', 'A child'),
  ('00000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', 'B root');

GRANT SELECT, INSERT, UPDATE, DELETE ON app.tenant_records TO pharmalink_runtime;
REVOKE ALL ON app.tenant_records FROM PUBLIC;

     OR v_permission !~ '^[a-z][a-z0-9._-]*
    RETURN false;
  END IF;

  v_now := floor(extract(epoch FROM clock_timestamp()))::bigint;
  IF v_issued_at > v_now + 5 OR v_expires_at <= v_now
     OR v_expires_at <= v_issued_at OR v_expires_at - v_issued_at > 60 THEN
    RETURN false;
  END IF;

  RETURN v_tenant_id = p_tenant_id AND v_permission = p_permission;
EXCEPTION
  WHEN OTHERS THEN
    -- Invalid token material and parse failures must fail closed.
    RETURN false;
END;
$function$;

REVOKE ALL ON TABLE private.context_signing_keys FROM PUBLIC, pharmalink_runtime;
REVOKE ALL ON FUNCTION private.has_valid_tenant_context(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.has_valid_tenant_context(uuid, text) TO pharmalink_runtime;

RESET ROLE;

SET ROLE pharmalink_migrator;
CREATE TABLE app.tenant_records (
  tenant_id uuid NOT NULL,
  record_id uuid NOT NULL,
  parent_record_id uuid,
  label text NOT NULL,
  PRIMARY KEY (tenant_id, record_id),
  CONSTRAINT tenant_records_parent_same_tenant_fk
    FOREIGN KEY (tenant_id, parent_record_id)
    REFERENCES app.tenant_records (tenant_id, record_id)
);
ALTER TABLE app.tenant_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.tenant_records FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_records_select
  ON app.tenant_records FOR SELECT
  USING (
    (SELECT private.has_valid_tenant_context(tenant_id, 'tenant.records.read'))
    OR
    (SELECT private.has_valid_tenant_context(tenant_id, 'tenant.records.manage'))
  );
CREATE POLICY tenant_records_insert
  ON app.tenant_records FOR INSERT
  WITH CHECK (
    (SELECT private.has_valid_tenant_context(tenant_id, 'tenant.records.manage'))
  );
CREATE POLICY tenant_records_update
  ON app.tenant_records FOR UPDATE
  USING (
    (SELECT private.has_valid_tenant_context(tenant_id, 'tenant.records.manage'))
  )
  WITH CHECK (
    (SELECT private.has_valid_tenant_context(tenant_id, 'tenant.records.manage'))
  );
CREATE POLICY tenant_records_delete
  ON app.tenant_records FOR DELETE
  USING (
    (SELECT private.has_valid_tenant_context(tenant_id, 'tenant.records.manage'))
  );
RESET ROLE;

INSERT INTO app.tenant_records (tenant_id, record_id, label) VALUES
  ('00000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'A root'),
  ('00000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002', 'A child'),
  ('00000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', 'B root');

GRANT SELECT, INSERT, UPDATE, DELETE ON app.tenant_records TO pharmalink_runtime;
REVOKE ALL ON app.tenant_records FROM PUBLIC;
 THEN
    RETURN false;
  END IF;

  v_now := floor(extract(epoch FROM clock_timestamp()))::bigint;
  IF v_issued_at > v_now + 5 OR v_expires_at <= v_now
     OR v_expires_at <= v_issued_at OR v_expires_at - v_issued_at > 60 THEN
    RETURN false;
  END IF;

  RETURN v_tenant_id = p_tenant_id AND v_permission = p_permission;
EXCEPTION
  WHEN OTHERS THEN
    -- Invalid token material and parse failures must fail closed.
    RETURN false;
END;
$function$;

REVOKE ALL ON TABLE private.context_signing_keys FROM PUBLIC, pharmalink_runtime;
REVOKE ALL ON FUNCTION private.has_valid_tenant_context(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.has_valid_tenant_context(uuid, text) TO pharmalink_runtime;

RESET ROLE;

SET ROLE pharmalink_migrator;
CREATE TABLE app.tenant_records (
  tenant_id uuid NOT NULL,
  record_id uuid NOT NULL,
  parent_record_id uuid,
  label text NOT NULL,
  PRIMARY KEY (tenant_id, record_id),
  CONSTRAINT tenant_records_parent_same_tenant_fk
    FOREIGN KEY (tenant_id, parent_record_id)
    REFERENCES app.tenant_records (tenant_id, record_id)
);
ALTER TABLE app.tenant_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.tenant_records FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_records_select
  ON app.tenant_records FOR SELECT
  USING (
    (SELECT private.has_valid_tenant_context(tenant_id, 'tenant.records.read'))
    OR
    (SELECT private.has_valid_tenant_context(tenant_id, 'tenant.records.manage'))
  );
CREATE POLICY tenant_records_insert
  ON app.tenant_records FOR INSERT
  WITH CHECK (
    (SELECT private.has_valid_tenant_context(tenant_id, 'tenant.records.manage'))
  );
CREATE POLICY tenant_records_update
  ON app.tenant_records FOR UPDATE
  USING (
    (SELECT private.has_valid_tenant_context(tenant_id, 'tenant.records.manage'))
  )
  WITH CHECK (
    (SELECT private.has_valid_tenant_context(tenant_id, 'tenant.records.manage'))
  );
CREATE POLICY tenant_records_delete
  ON app.tenant_records FOR DELETE
  USING (
    (SELECT private.has_valid_tenant_context(tenant_id, 'tenant.records.manage'))
  );
RESET ROLE;

INSERT INTO app.tenant_records (tenant_id, record_id, label) VALUES
  ('00000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'A root'),
  ('00000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002', 'A child'),
  ('00000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', 'B root');

GRANT SELECT, INSERT, UPDATE, DELETE ON app.tenant_records TO pharmalink_runtime;
REVOKE ALL ON app.tenant_records FROM PUBLIC;
