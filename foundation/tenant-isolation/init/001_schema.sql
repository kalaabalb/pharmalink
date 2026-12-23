\set ON_ERROR_STOP on

CREATE ROLE pharmalink_migrator NOLOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE;
CREATE ROLE pharmalink_runtime LOGIN PASSWORD 'local-runtime-only'
  NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE NOINHERIT;

CREATE SCHEMA app AUTHORIZATION pharmalink_migrator;
GRANT USAGE ON SCHEMA app TO pharmalink_runtime;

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

-- RLS consumes only transaction-local context bound by the trusted server.
-- Route authorization selects the permission; clients never set these GUCs.
CREATE POLICY tenant_records_select
  ON app.tenant_records FOR SELECT
  USING (
    tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_subject_id', true), '') IS NOT NULL
    AND current_setting('app.current_permission', true)
      IN ('tenant.records.read', 'tenant.records.manage')
  );

CREATE POLICY tenant_records_insert
  ON app.tenant_records FOR INSERT
  WITH CHECK (
    tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_subject_id', true), '') IS NOT NULL
    AND current_setting('app.current_permission', true) = 'tenant.records.manage'
  );

CREATE POLICY tenant_records_update
  ON app.tenant_records FOR UPDATE
  USING (
    tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_subject_id', true), '') IS NOT NULL
    AND current_setting('app.current_permission', true) = 'tenant.records.manage'
  )
  WITH CHECK (
    tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_subject_id', true), '') IS NOT NULL
    AND current_setting('app.current_permission', true) = 'tenant.records.manage'
  );

CREATE POLICY tenant_records_delete
  ON app.tenant_records FOR DELETE
  USING (
    tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_subject_id', true), '') IS NOT NULL
    AND current_setting('app.current_permission', true) = 'tenant.records.manage'
  );

-- Seed each synthetic tenant under its own transaction-local RLS context.
BEGIN;
SELECT set_config('app.current_tenant_id', '00000000-0000-4000-8000-000000000001', true),
       set_config('app.current_subject_id', 'synthetic-principal-a', true),
       set_config('app.current_permission', 'tenant.records.manage', true);
INSERT INTO app.tenant_records (tenant_id, record_id, parent_record_id, label) VALUES
  ('00000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', NULL, 'A root'),
  ('00000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 'A child');
COMMIT;

BEGIN;
SELECT set_config('app.current_tenant_id', '00000000-0000-4000-8000-000000000002', true),
       set_config('app.current_subject_id', 'synthetic-principal-b', true),
       set_config('app.current_permission', 'tenant.records.manage', true);
INSERT INTO app.tenant_records (tenant_id, record_id, parent_record_id, label) VALUES
  ('00000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', NULL, 'B root');
COMMIT;

RESET ROLE;

GRANT SELECT, INSERT, UPDATE, DELETE ON app.tenant_records TO pharmalink_runtime;
