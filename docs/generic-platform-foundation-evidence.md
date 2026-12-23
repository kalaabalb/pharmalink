# Generic platform foundation evidence — 2026-12-23

**Status:** Non-production engineering evidence. This record does not approve the product specification, production schema, real personal-data processing, privileged production access, or release.

## Scope

This work is limited to generic SaaS control-plane foundations: identity, sessions, tenant membership, authorization context, and database access boundaries. It adds no medicine-specific or pharmacy-operational capability and contains no real customer records.

## Request authentication boundary

Pull request [#6](https://github.com/kalaabalb/pharmalink/pull/6) adds framework-independent request authentication around the existing opaque server-side session repository. It parses one host-only session cookie, rejects malformed/duplicate/oversized values, validates the token against the repository, and returns only an immutable subject/session context. It does not trust client-provided role, permission, or tenant claims.

GitHub Actions run 43 (run ID 51289063765) completed successfully:
- identity-session: syntax checks, Node tests, and PostgreSQL 17 migration fixture passed;
- postgres-rls: isolated PostgreSQL RLS fixture passed;
- authorization-context: 10 tests passed.

PR #6 was merged into main on 2026-12-23. The request-authentication helper is not a complete HTTP authentication service. Login/logout handlers, CSRF, rate limiting, MFA, session rotation, audit delivery, live request-to-database integration, and independent security review remain outstanding.

## Tenant membership and permission store

Replacement pull request [#8](https://github.com/kalaabalb/pharmalink/pull/8), merged into main on 2026-12-23, adds:
- generic platform tenant records;
- unique principal-to-tenant membership records with active, suspended, and revoked states;
- normalized permission-key grants stored separately from memberships;
- a server-only repository that loads current membership and permission data by authenticated principal ID;
- PostgreSQL migration and test-fixture coverage.

No role name, permission list, or tenant membership is accepted from browser/client input. Tenant suspension maps to a non-active membership result. The repository returns the shape expected by the existing authorization-context policy.

## Isolated development database evidence

The additive migration named platform_tenant_memberships was applied to the isolated free development project. Supabase recorded migration version 20261223084300.

Live verification confirmed:
- all three new tables exist;
- RLS is enabled and FORCE RLS is enabled on each;
- zero RLS policies exist;
- anon and authenticated have no SELECT or INSERT privileges;
- the trusted service_role has the required SELECT, INSERT, UPDATE, and DELETE table privileges;
- all three tables contain zero rows.

The absence of client-facing policies is intentional: these are server-only control-plane tables. The server-side privileged credential must never be sent to browser/mobile code, committed, or logged. The server must enforce application authorization independently.

The security advisor reports the expected informational “RLS enabled, no policy” findings for these server-only tables. It does not report a client grant. The unused-index notices concern empty development tables and are not treated as a production tuning decision.

## Composed request authorization — direct main commit

After PR #8 merged, commit `7649aafee8ef3f042a2e7d74d35b2e20286a5df8` added `createTenantRequestAuthorizer` and `withAuthorizedTenantRequest`. This composes session-cookie validation, persisted membership/permission loading, tenant authorization, and transaction-local PostgreSQL context binding before protected work. A follow-up commit added nine orchestration tests and CI syntax checks; the tests exercise authentication, suspended/missing permission denial, tenant ambiguity, client tenant selection validation, transaction commit/rollback, and connection release.

The route's required permission must be selected by server-side route policy, never by client input. The tenant selector may originate from the request but is checked against persisted active membership and grants. This implementation remains framework-independent and uses deterministic repository/database-client fakes in tests. It is not a live HTTP-to-Supabase integration.

The merged PR #8 post-merge GitHub Actions run 50 (ID `51290617500`) passed all three jobs: identity-session, postgres-rls, and authorization-context. The composed request-authorization tests passed in GitHub Actions run 53 (ID `51290869368`): all three jobs passed, including 35 identity/session tests (35 passed, 0 failed). A review then identified that the tenant transaction helper set `app.current_tenant_id` while the RLS fixture policy still read `app.tenant_id`. The policy, seed setup, and tests were aligned on `app.current_tenant_id`; the fixture now also checks the bound synthetic subject and permission settings. The final combined revision passed all three jobs in run 59 (ID `51291092539`), including the PostgreSQL RLS fixture and identity/session migration tests.

## Verification limits and next gates

The five membership repository unit tests passed locally in the review environment. GitHub Actions run 44 (run ID 51289640875) completed successfully across all three jobs. The identity-session job passed syntax checks, all Node.js tests, and the PostgreSQL 17 fixture, which applied both identity and membership migrations twice and verified RLS, grants, uniqueness, permission-key constraints, active permission lookup, and suspended-tenant behavior. The postgres-rls fixture and authorization-context suite also passed.

No real principals, tenants, memberships, permissions, or customer data were inserted into the development project. No paid resource was created. The development database is not a production environment.

All 30 numbered product specifications remain Draft; DQ-001–DQ-015 remain Evidence pending. This implementation evidence does not close a DQ item, approve a specification, establish a legal opinion, appoint an operational owner, prove independent security review, or authorize production use.


## Permission-gated tenant RLS fixture — direct main commits

Commits `ad801bfc2263ed9047a913752756a7aca6e207b4` and `4ce1e44bd97122a876e3a1187ca55e8d611646c8` changed the isolated generic tenant-record fixture from a tenant-ID-only policy to explicit command-specific policies. SELECT requires a non-empty subject context and a server-selected `tenant.records.read` or `tenant.records.manage` permission. INSERT, UPDATE, and DELETE require `tenant.records.manage`. The fixture tests missing subject context, read-only mutation denial, cross-tenant access, same-tenant foreign keys, and transaction-local context reset. GitHub Actions run 63 (ID `51291644069`) passed all three jobs, including the expanded PostgreSQL RLS fixture. Run 62 was an intermediate revision in which the policy update landed before the matching fixture update; it failed, and the corrected combined revision passed in run 63.

A critical limitation is now explicit in the harness documentation: PostgreSQL custom settings used for tenant/subject/permission context are not cryptographically authenticated. A database client able to execute arbitrary SQL as the runtime role can set those values itself. This pattern protects against missing context and ordinary query mistakes, not arbitrary SQL injection or a compromised runtime credential. A signed-context verification mechanism or database-side membership authorization boundary remains an open security design gate. No tenant-owned production data may be enabled on the strength of this fixture alone.

## Browser CSRF origin guard — direct main commits

Commits `fa53adc364354ad0674776fd6f2964224f2f49e6` and `506780da03ca7cdad75cb853238252f7d8a4fde4` add a framework-independent Origin-header guard for cookie-authenticated browser requests. It uses an explicit exact-origin allowlist, requires Origin for state-changing methods, and rejects missing/null/untrusted/non-canonical origins and sibling subdomains. Ten tests cover the guard. The package check script includes syntax validation for the helper and test. This guard is not yet wired into an HTTP server; no HTTP server exists in the current foundation. GitHub Actions run 70 (ID `51291919338`) passed all three jobs on the documentation-updated main revision: postgres-rls, identity-session (including syntax checks, Node tests, and PostgreSQL migration fixture), and authorization-context. The new CSRF tests are included in the identity-session Node test suite.


## Signed tenant-context token primitive — direct main commits

Commits `86d54b06df925373da236eed283da33fafb1c038`, `69c71bc835515cda91324de8ec77fbd5f21d8e6d`, and `fd57fefe89e9131d309f7574d5757edf8751e101` add a framework-independent HMAC-SHA-256 tenant-context token prototype and unit tests. The payload is canonical, time-bounded to at most 60 seconds, binds tenant UUID, authenticated subject UUID, and route permission, includes a random nonce, and uses constant-time signature comparison in Node. GitHub Actions run 75 (ID `51292486840`) passed all three jobs on the code revision: postgres-rls, authorization-context, and identity-session.

This does **not** close the database trust gap. The signer is not yet wired into the tenant transaction helper; no PostgreSQL verifier exists; the existing RLS fixture still uses unsigned custom GUC context. The signing key is not provisioned to the database, key rotation is not implemented, and no production secret is stored. No tenant-owned production data is authorized. The prototype is an incremental tested component only.


## Signed tenant-context PostgreSQL integration and request transaction path

The isolated integration fixture in `foundation/signed-tenant-context/` now proves interoperability between the Node HMAC token service and a PostgreSQL 17 verifier. It uses a dedicated non-login, non-superuser, non-BYPASSRLS verifier owner; a private key table unreadable by the runtime role; a narrowly granted boolean `SECURITY DEFINER` verifier with fixed `search_path`; and a restricted non-owner runtime role. The fixture tests ten scenarios: tenant A/B access, tenant mismatch, read-only mutation denial, expired and future-issued tokens, tampered signatures, wrong key, malformed token, and missing token. It also tests same-tenant write operations, cross-tenant write denial, cross-tenant parent foreign-key rejection, runtime role separation, and transaction-local context reset.

GitHub Actions run 100 (ID `51293902488`) passed all four jobs, including the signed PostgreSQL fixture. Its logs show all ten signed-context scenarios passing. The fixture uses a test-only key and is not a production migration. It has one active key, no key rotation procedure, and bearer tokens can be replayed until their 60-second expiry. The SQL comparison loop is fixed-length but is not formally established as constant-time; timing properties need independent review.

The application transaction path was then added:
- `withSignedTenantTransaction` issues and verifies a token from the already-authorized context, binds only `app.signed_tenant_context` transaction-locally on the restricted connection, and commits/rolls back/releases safely.
- `withSignedAuthorizedTenantRequest` composes the existing server-side session/membership/permission authorizer with the signed transaction path.
- The older unsigned `withTenantTransaction` path remains for legacy fixture coverage only and is explicitly not suitable for the signed RLS policy model.

GitHub Actions run 104 (ID `51294144662`) passed all four jobs on the signed transaction implementation, including 60 identity/session tests (60 passed, 0 failed, 0 skipped) and the signed PostgreSQL integration fixture. This is test evidence, not production approval. The new signed helper is not yet wired into a live HTTP server or the existing Supabase development project. Production key provisioning, rotation, replay policy, database role creation, Supabase extension placement, live request-to-Supabase integration, performance testing, and independent security review remain open.


## Browser request orchestration and generic login/logout controller

The browser request executor now composes the exact-Origin CSRF guard, persisted session/membership authorizer, signed tenant-context token service, and restricted tenant transaction helper. It rejects missing/untrusted Origin on state-changing cookie-authenticated browser requests before session authorization or database checkout. Safe methods can proceed without Origin. This is framework-neutral orchestration; no Fastify/Express server or deployed HTTP routes have been selected or created.

A generic login/logout controller now:
- Requires exact trusted Origin for POST login/logout.
- Uses HMAC-obfuscated rate-limit keys for source-address and normalized-identifier buckets.
- Requires a rate-limiter adapter and fails closed if it errors or returns invalid results.
- Uses the existing scrypt verifier and a precomputed current-profile dummy hash for unknown identifiers.
- Returns the same generic 401 for unknown identifier and wrong password.
- Stores only a SHA-256 session-token hash; the opaque raw token is returned only in the Secure/HttpOnly/SameSite cookie.
- Revokes sessions on logout and clears the cookie.
- Adds `Cache-Control: no-store` to all controller responses.

GitHub Actions run 117 (ID `51294740038`) passed all four jobs on the hardened controller revision. The identity/session Node suite now reports 74 passed, 0 failed, 0 skipped; the PostgreSQL identity/membership migration fixture, generic RLS fixture, and signed tenant-context PostgreSQL integration fixture also passed.

Remaining limits: this controller is framework-neutral and not yet wired into an actual HTTP server. Registration, identifier verification, password reset, MFA, distributed rate-limiter implementation, audit delivery, session rotation/refresh, live HTTP-to-Supabase integration, and independent security review remain outstanding. The test rate limiter is a fake; do not deploy without a shared atomic rate-limiter implementation and trusted proxy/IP handling.


## PostgreSQL-backed login rate limiting — CI and Supabase dev evidence

The generic login controller's rate-limiter contract now has a PostgreSQL adapter and atomic fixed-window SQL implementation:
- `createPostgresRateLimiter` accepts only keyed HMAC digests, calls a parameterized SQL function, validates the database decision/retry interval, and exposes bounded expiry cleanup.
- `platform_private.platform_rate_limits` stores only HMAC bucket keys, window IDs, counters, and expiry metadata.
- The SQL functions are SECURITY INVOKER with a fixed `search_path = pg_catalog`; table RLS is enabled and forced.
- The dedicated `pharmalink_control_runtime` group role is NOLOGIN, non-superuser, non-BYPASSRLS, not the table owner, and has only the rate-limit table/functions grants under one explicit RLS policy.
- Supabase `service_role` access was explicitly revoked from the dedicated schema, table and functions; `anon` and `authenticated` have no access either.

GitHub Actions run 142 (ID `51296199687`) passed all four jobs. The identity/session suite reported 81 passed, 0 failed, 0 skipped. The PostgreSQL migration fixture applies the rate-limit migrations twice and verifies role attributes, RLS, client-role denial, service-role denial, login-role inheritance, threshold behavior, bucket isolation, window separation, invalid key rejection, and bounded cleanup.

Supabase migrations `platform_rate_limits` and `platform_rate_limit_runtime_role` were applied to the free `pharmalink-dev` project. Live inspection confirmed RLS and FORCE RLS, one policy for `pharmalink_control_runtime`, zero rows, no schema/table/function access for `anon`, `authenticated`, or `service_role`, and the intended grants for the dedicated runtime group. The recorded Supabase migration versions are `20261223091553` and `20261223091936`.

No LOGIN role or password has been provisioned for the group because the application host and database connection deployment have not been selected. The adapter has not yet been exercised through a live application connection to Supabase. A scheduled cleanup job is also outstanding. Fixed-window boundary bursts and abuse thresholds require product/security policy review. This remains generic platform infrastructure, not production approval.


## Scheduled expiry cleanup — Supabase development project

Supabase Cron (`pg_cron` 1.6.4) was enabled in `pharmalink-dev`. Active job `pharmalink-rate-limit-cleanup` runs daily at `03:17 UTC` and executes the bounded command `SELECT platform_private.prune_expired_login_rate_limits(5000);`. The job is recorded as running under database role `postgres`; this is a fixed cleanup command with a bounded batch size, but a dedicated scheduler login should be considered before production. The database timezone is UTC. Live inspection confirmed the job is active and the rate-limit table remains empty. The cleanup function was exercised against a synthetic expired row inside a transaction and rolled back; no test row remained.

Supabase records migration `rate_limit_cleanup_cron` at version `20261223092150`. This uses the existing free database and does not create a separate paid service.


## Atomic session refresh/token rotation

The server-side identity repository now includes `rotateSessionToken`. It hashes the presented token, atomically replaces the stored token hash only when the old session is active, unexpired and belongs to an active principal, updates last-seen time, and caps the sliding expiry at the original session creation time plus the configured absolute lifetime. The authentication controller exposes a POST refresh operation guarded by exact-Origin CSRF validation and a source-address rate-limit bucket. It returns the replacement token only in the Secure/HttpOnly/SameSite cookie.

GitHub Actions run 160 (ID `51297673464`) passed all four jobs. The identity/session suite reports 87 passed, 0 failed, 0 skipped; the PostgreSQL identity/session fixture includes a token replacement and absolute-expiry assertion.

Known limitation: if the database commit succeeds but the HTTP response carrying the replacement cookie is lost, the browser retains the now-invalid old token and must authenticate again. No rotation grace window or recoverable token-family protocol exists. Concurrent refresh behavior, absolute lifetime policy, reauthentication policy, and this response-loss case need review before production.
