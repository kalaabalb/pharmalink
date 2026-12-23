# Signed tenant-context integration fixture

This isolated PostgreSQL 17 fixture proves that the Node HMAC-SHA-256 token primitive and a database-side verifier agree on the token format and that a restricted runtime role cannot forge tenant, subject, or permission claims by setting arbitrary PostgreSQL custom settings.

## Run

Requirements: Docker Engine and Docker Compose.

```sh
docker compose -f compose.yaml up --abort-on-container-exit --exit-code-from test
docker compose -f compose.yaml down -v
```

The fixture uses synthetic UUIDs and a fixed test-only HMAC key. The key is deliberately local to this disposable fixture; never reuse it. It creates:
- a migration/table owner role,
- a non-login, non-superuser, non-BYPASSRLS context-verifier owner,
- a restricted runtime role that is not a table owner and cannot assume the verifier owner,
- a private signing-key table inaccessible to the runtime role,
- a narrow SECURITY DEFINER boolean verifier in a non-exposed schema with a fixed search path,
- tenant-record RLS policies that verify the HMAC token for each permitted operation.

The Node integration runner creates tokens using the same module intended for the application and passes them to psql. It tests valid tenant A/B contexts, read-only versus manage permissions, cross-tenant insert/update/delete denial, expired and future-issued tokens, malformed and tampered tokens, wrong keys, missing context, and the runtime role's inability to read the key or assume the verifier owner.

## Security limits

The database function returns only a boolean; it never returns the key or decoded claims. The verifier owner is not a superuser and has no BYPASSRLS attribute. The runtime role cannot read the key table, alter the verifier, or assume its owner. The verifier is deliberately narrowly scoped and has a fixed search path.

The signed token is a short-lived bearer credential. Anyone who obtains a valid token can replay it until its 60-second expiry. The random nonce makes issued tokens distinct but is not a one-time-use replay database. The application must keep tokens out of logs and errors, use TLS/private database connectivity, issue tokens only after server-side membership and permission checks, and limit their lifetime. One-time replay prevention, key rotation, concurrency/performance testing, SQL-injection threat review, and independent security review remain open.

This is a test fixture, not a production migration or proof of production readiness. Do not copy the fixture key or database password into a deployed environment. Production key provisioning, rotation, verifier ownership, connection-role setup, grants, migration ownership, and Supabase-specific extension schema placement require a separately reviewed deployment design.
