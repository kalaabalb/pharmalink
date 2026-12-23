SET ROLE pharmalink_runtime;

DO $$
DECLARE
  v_super boolean;
  v_bypass boolean;
  v_owner boolean;
  v_can_read_key boolean;
  v_can_assume_owner boolean;
BEGIN
  SELECT rolsuper, rolbypassrls INTO v_super, v_bypass
    FROM pg_roles WHERE rolname = current_user;
  SELECT pg_get_userbyid(c.relowner) = current_user INTO v_owner
    FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
   WHERE n.nspname = 'app' AND c.relname = 'tenant_records';
  v_can_read_key := has_table_privilege(current_user, 'private.context_signing_keys', 'SELECT');
  v_can_assume_owner := pg_has_role(current_user, 'pharmalink_context_owner', 'MEMBER');

  IF v_super OR v_bypass OR v_owner OR v_can_read_key OR v_can_assume_owner THEN
    RAISE EXCEPTION 'runtime role has an unexpected privilege or secret access';
  END IF;
END $$;

BEGIN;
SELECT set_config('app.signed_tenant_context', :'context_token', true);
SELECT set_config('test.tenant_id', :'tenant_id', true);
SELECT set_config('test.mode', :'mode', true);

DO $$
DECLARE
  v_tenant uuid := current_setting('test.tenant_id')::uuid;
  v_mode text := current_setting('test.mode');
  v_rows integer;
  v_other_tenant uuid;
  v_changed integer;
BEGIN
  SELECT count(*) INTO v_rows FROM app.tenant_records WHERE tenant_id = v_tenant;

  IF v_mode = 'manage' AND v_tenant = '00000000-0000-4000-8000-000000000001' THEN
    IF v_rows <> 2 THEN RAISE EXCEPTION 'tenant A expected 2 rows, got %', v_rows; END IF;
    v_other_tenant := '00000000-0000-4000-8000-000000000002';
  ELSIF v_mode = 'manage' AND v_tenant = '00000000-0000-4000-8000-000000000002' THEN
    IF v_rows <> 1 THEN RAISE EXCEPTION 'tenant B expected 1 row, got %', v_rows; END IF;
    v_other_tenant := '00000000-0000-4000-8000-000000000001';
  ELSIF v_mode = 'read' THEN
    IF v_rows <> 2 THEN RAISE EXCEPTION 'read-only tenant expected 2 rows, got %', v_rows; END IF;
  ELSIF v_mode = 'invalid' THEN
    IF v_rows <> 0 THEN RAISE EXCEPTION 'invalid context exposed % rows', v_rows; END IF;
  ELSE
    RAISE EXCEPTION 'unknown test mode';
  END IF;

  IF v_mode = 'manage' THEN
    INSERT INTO app.tenant_records (tenant_id, record_id, label)
    VALUES (
      v_tenant,
      CASE WHEN v_tenant = '00000000-0000-4000-8000-000000000001'
        THEN '30000000-0000-4000-8000-000000000001'::uuid
        ELSE '30000000-0000-4000-8000-000000000002'::uuid END,
      'permitted same-tenant insert'
    );

    BEGIN
      INSERT INTO app.tenant_records (tenant_id, record_id, label)
      VALUES (
        v_other_tenant,
        '40000000-0000-4000-8000-000000000001',
        'forbidden cross-tenant insert'
      );
      RAISE EXCEPTION 'cross-tenant insert unexpectedly succeeded';
    EXCEPTION WHEN insufficient_privilege THEN
      NULL;
    END;

    BEGIN
      INSERT INTO app.tenant_records (tenant_id, record_id, parent_record_id, label)
      VALUES (
        v_tenant,
        '40000000-0000-4000-8000-000000000002',
        CASE WHEN v_tenant = '00000000-0000-4000-8000-000000000001'
          THEN '20000000-0000-4000-8000-000000000001'::uuid
          ELSE '10000000-0000-4000-8000-000000000001'::uuid END,
        'forbidden cross-tenant parent reference'
      );
      RAISE EXCEPTION 'cross-tenant parent reference unexpectedly succeeded';
    EXCEPTION WHEN foreign_key_violation THEN
      NULL;
    END;

    UPDATE app.tenant_records SET label = 'same-tenant update'
      WHERE tenant_id = v_tenant;
    GET DIAGNOSTICS v_changed = ROW_COUNT;
    IF v_changed <> v_rows + 1 THEN RAISE EXCEPTION 'same-tenant update changed % rows, expected %', v_changed, v_rows + 1; END IF;

    DELETE FROM app.tenant_records
      WHERE tenant_id = v_tenant
        AND record_id = CASE WHEN v_tenant = '00000000-0000-4000-8000-000000000001'
          THEN '30000000-0000-4000-8000-000000000001'::uuid
          ELSE '30000000-0000-4000-8000-000000000002'::uuid END;
    GET DIAGNOSTICS v_changed = ROW_COUNT;
    IF v_changed <> 1 THEN RAISE EXCEPTION 'same-tenant delete removed % rows, expected 1', v_changed; END IF;

    UPDATE app.tenant_records SET label = 'cross-tenant tamper'
      WHERE tenant_id = v_other_tenant;
    GET DIAGNOSTICS v_changed = ROW_COUNT;
    IF v_changed <> 0 THEN RAISE EXCEPTION 'cross-tenant update changed % rows', v_changed; END IF;

    DELETE FROM app.tenant_records WHERE tenant_id = v_other_tenant;
    GET DIAGNOSTICS v_changed = ROW_COUNT;
    IF v_changed <> 0 THEN RAISE EXCEPTION 'cross-tenant delete removed % rows', v_changed; END IF;
  ELSIF v_mode = 'read' THEN
    BEGIN
      INSERT INTO app.tenant_records (tenant_id, record_id, label)
      VALUES (v_tenant, '50000000-0000-4000-8000-000000000001', 'forbidden read-only insert');
      RAISE EXCEPTION 'read-only insert unexpectedly succeeded';
    EXCEPTION WHEN insufficient_privilege THEN
      NULL;
    END;

    UPDATE app.tenant_records SET label = 'read-only update';
    GET DIAGNOSTICS v_changed = ROW_COUNT;
    IF v_changed <> 0 THEN RAISE EXCEPTION 'read-only update changed % rows', v_changed; END IF;

    DELETE FROM app.tenant_records;
    GET DIAGNOSTICS v_changed = ROW_COUNT;
    IF v_changed <> 0 THEN RAISE EXCEPTION 'read-only delete removed % rows', v_changed; END IF;
  ELSE
    BEGIN
      INSERT INTO app.tenant_records (tenant_id, record_id, label)
      VALUES (v_tenant, '60000000-0000-4000-8000-000000000001', 'forbidden invalid-context insert');
      RAISE EXCEPTION 'insert with invalid context unexpectedly succeeded';
    EXCEPTION WHEN insufficient_privilege THEN
      NULL;
    END;
  END IF;
END $$;

ROLLBACK;

-- Transaction-local signed context must not survive rollback/connection reuse.
DO $$
DECLARE v_rows integer;
BEGIN
  SELECT count(*) INTO v_rows FROM app.tenant_records;
  IF v_rows <> 0 THEN RAISE EXCEPTION 'signed context leaked after rollback: % rows', v_rows; END IF;
END $$;
