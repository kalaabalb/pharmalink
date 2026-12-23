\set ON_ERROR_STOP on

-- Runtime privilege boundary: the application role must not bypass RLS or own the table.
DO $$
DECLARE
  is_super boolean;
  bypass boolean;
  owns_table boolean;
BEGIN
  SELECT rolsuper, rolbypassrls INTO is_super, bypass
  FROM pg_roles WHERE rolname = current_user;
  SELECT pg_get_userbyid(c.relowner) = current_user INTO owns_table
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'app' AND c.relname = 'tenant_records';

  IF is_super OR bypass OR owns_table THEN
    RAISE EXCEPTION 'runtime role has privileged RLS-bypass attributes or owns the protected table';
  END IF;
END $$;

-- No transaction-local tenant context: reads return no rows.
DO $$
DECLARE n integer;
BEGIN
  SELECT count(*) INTO n FROM app.tenant_records;
  IF n <> 0 THEN RAISE EXCEPTION 'missing tenant context exposed % rows', n; END IF;
END $$;

-- A tenant ID alone is insufficient: subject and route permission context are mandatory.
BEGIN;
SELECT set_config('app.current_tenant_id', '00000000-0000-4000-8000-000000000001', true),
       set_config('app.current_subject_id', '', true),
       set_config('app.current_permission', 'tenant.records.manage', true);
DO $$
DECLARE n integer;
BEGIN
  SELECT count(*) INTO n FROM app.tenant_records;
  IF n <> 0 THEN RAISE EXCEPTION 'missing subject context exposed % rows', n; END IF;
END $$;
COMMIT;

-- Tenant A with the server-authorized manage permission sees only its own rows.
BEGIN;
SELECT set_config('app.current_tenant_id', '00000000-0000-4000-8000-000000000001', true),
       set_config('app.current_subject_id', 'synthetic-principal-a', true),
       set_config('app.current_permission', 'tenant.records.manage', true);
DO $$
DECLARE n integer;
BEGIN
  SELECT count(*) INTO n FROM app.tenant_records;
  IF n <> 2 THEN RAISE EXCEPTION 'tenant A expected 2 rows, got %', n; END IF;
  IF current_setting('app.current_subject_id', true) <> 'synthetic-principal-a'
     OR current_setting('app.current_permission', true) <> 'tenant.records.manage' THEN
    RAISE EXCEPTION 'tenant subject/permission context was not bound';
  END IF;
  IF EXISTS (SELECT 1 FROM app.tenant_records WHERE label = 'B root') THEN
    RAISE EXCEPTION 'tenant A can see tenant B data';
  END IF;
END $$;

-- An attempted cross-tenant insert is rejected by WITH CHECK.
DO $$
BEGIN
  BEGIN
    INSERT INTO app.tenant_records (tenant_id, record_id, label)
    VALUES ('00000000-0000-4000-8000-000000000002',
            '30000000-0000-4000-8000-000000000001', 'forbidden');
    RAISE EXCEPTION 'cross-tenant insert unexpectedly succeeded';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
END $$;

-- A same-tenant child cannot reference a parent owned by another tenant.
DO $$
BEGIN
  BEGIN
    INSERT INTO app.tenant_records (tenant_id, record_id, parent_record_id, label)
    VALUES ('00000000-0000-4000-8000-000000000001',
            '10000000-0000-4000-8000-000000000003',
            '20000000-0000-4000-8000-000000000001', 'invalid cross-tenant parent');
    RAISE EXCEPTION 'cross-tenant foreign key unexpectedly succeeded';
  EXCEPTION WHEN foreign_key_violation THEN
    NULL;
  END;
END $$;

-- Cross-tenant update/delete predicates affect no rows.
DO $$
DECLARE changed integer;
BEGIN
  UPDATE app.tenant_records SET label = 'tampered'
  WHERE tenant_id = '00000000-0000-4000-8000-000000000002';
  GET DIAGNOSTICS changed = ROW_COUNT;
  IF changed <> 0 THEN RAISE EXCEPTION 'cross-tenant update changed % rows', changed; END IF;

  DELETE FROM app.tenant_records
  WHERE tenant_id = '00000000-0000-4000-8000-000000000002';
  GET DIAGNOSTICS changed = ROW_COUNT;
  IF changed <> 0 THEN RAISE EXCEPTION 'cross-tenant delete removed % rows', changed; END IF;
END $$;
COMMIT;

-- Read-only route permission permits reads but no mutations.
BEGIN;
SELECT set_config('app.current_tenant_id', '00000000-0000-4000-8000-000000000001', true),
       set_config('app.current_subject_id', 'synthetic-reader-a', true),
       set_config('app.current_permission', 'tenant.records.read', true);
DO $$
DECLARE n integer; changed integer;
BEGIN
  SELECT count(*) INTO n FROM app.tenant_records;
  IF n <> 2 THEN RAISE EXCEPTION 'read-only tenant expected 2 rows, got %', n; END IF;

  BEGIN
    INSERT INTO app.tenant_records (tenant_id, record_id, label)
    VALUES ('00000000-0000-4000-8000-000000000001',
            '50000000-0000-4000-8000-000000000001', 'read-only insert');
    RAISE EXCEPTION 'read-only insert unexpectedly succeeded';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;

  UPDATE app.tenant_records SET label = 'read-only update';
  GET DIAGNOSTICS changed = ROW_COUNT;
  IF changed <> 0 THEN RAISE EXCEPTION 'read-only permission updated % rows', changed; END IF;

  DELETE FROM app.tenant_records;
  GET DIAGNOSTICS changed = ROW_COUNT;
  IF changed <> 0 THEN RAISE EXCEPTION 'read-only permission deleted % rows', changed; END IF;
END $$;
COMMIT;

-- SET LOCAL context must not leak into the next transaction on the same connection.
DO $$
DECLARE n integer;
BEGIN
  SELECT count(*) INTO n FROM app.tenant_records;
  IF n <> 0 THEN RAISE EXCEPTION 'tenant context leaked after commit: % rows', n; END IF;
END $$;

-- Missing context must reject inserts, not merely hide reads.
DO $$
BEGIN
  BEGIN
    INSERT INTO app.tenant_records (tenant_id, record_id, label)
    VALUES ('00000000-0000-4000-8000-000000000001',
            '40000000-0000-4000-8000-000000000001', 'missing-context');
    RAISE EXCEPTION 'insert without tenant context unexpectedly succeeded';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
END $$;

-- Tenant B remains intact and can read only its own row.
BEGIN;
SELECT set_config('app.current_tenant_id', '00000000-0000-4000-8000-000000000002', true),
       set_config('app.current_subject_id', 'synthetic-principal-b', true),
       set_config('app.current_permission', 'tenant.records.manage', true);
DO $$
DECLARE n integer;
BEGIN
  SELECT count(*) INTO n FROM app.tenant_records;
  IF n <> 1 THEN RAISE EXCEPTION 'tenant B expected 1 row, got %', n; END IF;
  IF EXISTS (SELECT 1 FROM app.tenant_records WHERE label <> 'B root') THEN
    RAISE EXCEPTION 'tenant B can see another tenant row';
  END IF;
END $$;
COMMIT;

SELECT 'PASS: generic PostgreSQL tenant-isolation fixture with permission-gated operations' AS result;
