# Generic tenant-isolation verification harness

This directory contains an isolated PostgreSQL test fixture for the generic SaaS tenant boundary. It uses synthetic organizations and records only. It is not application code, a production schema, or authorization proof for any product workflow.

## Run

Requirements: Docker Engine and the Docker Compose plugin.

```sh
docker compose -f compose.yaml up --abort-on-container-exit --exit-code-from test
docker compose -f compose.yaml down -v
```

The database listens on host port 55432 for optional inspection. The test container connects using a dedicated low-privilege runtime role. The password in this fixture is intentionally local-only and must never be reused.

## What it verifies

- The runtime role is neither a superuser, table owner, nor `BYPASSRLS`.
- Tenant-owned rows are invisible when transaction-local tenant context is absent.
- A transaction sees only rows matching its active tenant context.
- Inserts, updates and deletes cannot cross tenant boundaries.
- A composite foreign key prevents a tenant from referencing another tenant's row.
- Transaction-local context does not leak after commit (including pooled-connection reuse semantics).
- A missing tenant context fails closed for writes.

## Important limitation

PostgreSQL RLS enforces the tenant value supplied by the trusted server. It cannot establish that a user is entitled to select that tenant. The future application must derive tenant context only after validating the authenticated principal, active membership and permission on the server. A client-supplied tenant ID is only a selection hint. This fixture does not test authentication, membership authorization, HTTP handlers, workers, caches, exports, realtime subscriptions, support access, or restore.

Do not treat a passing fixture as independent security verification or production approval. Expand it with application-level adversarial tests before any tenant-scoped production data path is enabled.
