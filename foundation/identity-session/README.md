# Generic identity and session foundation

This is a framework-independent, non-production identity primitive for the generic SaaS control plane. It does not implement a complete login endpoint or production authentication deployment.

## Requirements and tests

Node.js 24 or later; no third-party runtime dependencies. Run npm run check and npm test.

## Password handling

- Uses Node.js crypto.scrypt with a fresh 16-byte random salt and a fixed, versioned parameter profile.
- Encoded hashes include the algorithm and parameters so unsupported profiles fail closed.
- Verification uses constant-time comparison for derived values.
- Password input is bounded to 12–1024 UTF-8 bytes to prevent unbounded resource consumption.
- Never log, return, email or store plaintext passwords.
- Login handlers must use generic failure messages and rate limits; account-enumeration and abuse controls are not implemented here.

The selected scrypt profile is a baseline for this test module, not a substitute for a production password-hashing review or deployment-specific resource testing.

## Session handling

- Session tokens contain 256 bits of cryptographically random entropy.
- Only SHA-256 token hashes are persisted; the raw token is returned once.
- Cookies use a __Host- name, Path=/, Secure, HttpOnly, and SameSite=Lax; no Domain attribute is emitted.
- Cookie max-age is supplied by the caller. No product session lifetime is selected by this module.
- Logout must revoke the matching server-side session and expire the cookie.
- Password reset, password change, principal disablement and suspected compromise must revoke applicable sessions.

## Persistence contract

Apply migrations/001_identity_sessions.sql only through a reviewed migration process. It defines generic platform principals and opaque server-side sessions. It contains no tenant-owned records.

Recommended server-side operations:

1. Resolve a login identifier using the normalized identifier policy approved by the application; fetch only an active principal.
2. Verify the supplied password against password_hash. Use a generic response for unknown identifier and wrong password; rate-limit before expensive verification.
3. On successful authentication, create a random session token. Insert only its SHA-256 hash, principal ID, creation time and an explicit server-selected expiry into platform_sessions.
4. Set the raw token in the session cookie. Never return it in JSON or log it.
5. On each authenticated request, hash the cookie token, join the session to an active principal, and require revoked_at IS NULL and expires_at > now().
6. For logout, revoke the matching session row and expire the cookie. For global logout or credential compromise, revoke all sessions for the principal.
7. Only after session validation, load current membership and permissions from the server-side authorization store. Pass that trusted principal to the tenant authorization-context policy.
8. Set PostgreSQL tenant context transaction-locally, within the same transaction as protected queries.

## Server-side repository and tenant transaction boundary

src/repository.mjs provides parameterized persistence operations for active principal lookup, session creation, session validation, activity timestamps, and session revocation. It fails closed on duplicate lookup results and refuses expired session creation.

The repository's SQL client must exist only on a trusted server. The Supabase identity/session tables have RLS enabled with no client-facing policies. The server-side credential used for these control-plane tables is privileged and must never be placed in browser/mobile code, public environment variables, source control, or logs. The server must enforce authentication and authorization independently because privileged credentials bypass RLS.

withTenantTransaction binds tenant, subject, and permission context using transaction-local set_config(..., true), runs protected work on the same connection, and commits or rolls back before releasing it. The context must come from the trusted authorization policy after current membership and permission checks; never accept tenant or permission claims directly from request input.

This helper does not create tenant RLS policies. Tenant-owned schemas and policies remain a separate reviewed task.

**Use separate database roles and pools.** The identity/session and membership repositories read server-only control-plane tables whose client-role grants are revoked; their trusted server connection may require elevated access. The `pool` passed to `withTenantTransaction` for tenant-owned application data must instead use a restricted runtime database role that is not a superuser, is not the table owner, and does not have `BYPASSRLS`. Do not pass a Supabase `service_role` connection to tenant-protected work: that role bypasses PostgreSQL RLS, so transaction-local context alone would not isolate tenant rows. The runtime role and actual tenant-owned RLS policies still need their own reviewed migrations and live integration tests before any tenant data is stored.


## Request authentication boundary

src/request-authentication.mjs extracts exactly one well-formed __Host-pharmalink_session cookie and validates it through the server-side repository. Missing, malformed, duplicate, expired, revoked, or disabled sessions return null. A valid result contains only an immutable subjectId and sessionId; it does not accept or propagate client-supplied roles, permissions, or tenant identifiers.

An HTTP adapter may pass the raw Cookie request header as cookieHeader. It must use the repository created with a trusted server-side database connection. It must not construct identity context from request body, query parameters, arbitrary headers, or decoded JWT/user metadata. This helper is not yet a Fastify/Express middleware and does not itself implement CSRF protection, login/logout routes, rate limiting, or membership loading.

## Composed tenant request authorization

src/tenant-request-authorization.mjs composes the existing boundaries:

1. Read and validate the opaque session cookie using the server-side identity repository.
2. Load current memberships and persisted permission keys using the authenticated principal ID.
3. Resolve exactly one eligible tenant with the generic authorization-context policy. Suspended/revoked memberships, missing grants, duplicate membership rows, and ambiguous tenant selection fail closed.
4. Bind tenant ID, authenticated subject ID, and the server-selected permission to PostgreSQL transaction-local settings.
5. Execute protected work on that same checked-out connection; commit on success, roll back on error, and always release the connection.

Use createTenantRequestAuthorizer with trusted server-side identity and membership repositories. Use withAuthorizedTenantRequest as the request boundary for protected database work.

The requiredPermission argument is route policy and must be a server-owned constant selected by the handler. Never derive it from request parameters, headers, body fields, or client-controlled metadata. requestedTenantId may be supplied as a tenant selector, but it is not trusted: the resolver checks it against the authenticated principal's persisted active memberships and permission grants.

The current tests use deterministic repository and PostgreSQL-client fakes to verify ordering, denied access, tenant ambiguity, context binding, commit, rollback, and connection release. They are not a live HTTP-to-Supabase integration test. No HTTP framework adapter or complete application server is implemented.

## Security gaps not implemented

No login/register/reset HTTP handlers, identifier verification, MFA, CSRF middleware, rate limiting, abuse detection, session refresh/rotation, audit event delivery, or independent security review. Do not deploy this module as a complete authentication system or process real personal data on its basis.

## CI coverage

The repository workflow runs the Node.js unit tests and applies the identity/session and tenant-membership PostgreSQL migrations twice to a disposable PostgreSQL 17 instance. It verifies schema constraints, session revocation, membership uniqueness, permission-key constraints, RLS, and client-role grants. Repository adapter and request authentication tests currently use deterministic fakes; they are contract tests, not a live application request-to-database integration test or production approval.


## Tenant membership and permissions

The second migration adds generic platform tenant containers, principal memberships, and permission-key grants. Memberships are unique per tenant/principal pair. Tenant or membership suspension fails closed in the repository result; revoked memberships remain distinguishable. Permission keys are namespaced lowercase identifiers, not client-editable role claims.

All three membership tables have RLS enabled and forced, no client-facing policies, and all privileges revoked from PUBLIC, anon, and authenticated. They are server-only control-plane records. The repository loads current membership and permission rows by authenticated principal ID and returns the shape expected by the authorization-context policy. It does not accept tenant or permission lists from request input.

The migration fixture applies both migrations twice and verifies RLS flags, absence of policies, client-role privilege revocation, uniqueness, permission-key constraints, active permission lookup, and suspended-tenant behavior. It uses synthetic records only.


## Cookie-authenticated browser request CSRF boundary

src/csrf-protection.mjs provides a strict Origin-header guard for state-changing cookie-authenticated browser requests. Configure a non-empty exact allowlist of canonical HTTP(S) origins at server startup. Safe methods (GET, HEAD, OPTIONS) do not require Origin; other methods require an exact trusted origin. Wildcards, sibling subdomains, malformed origins, null origins, and origins containing paths, queries, credentials, or non-canonical serialization are rejected.

The allowlist must be fixed server configuration. Never derive it from Host, forwarded headers, tenant settings, or request input. The HTTP adapter must invoke this guard before processing state-changing cookie-authenticated routes. This is not CORS configuration and does not replace authorization, secure cookie attributes, or review of state-changing GET routes. Non-browser/API clients should use a separately designed authentication boundary rather than weakening this browser-origin check.

Tests cover safe/unsafe methods, missing and null Origin, untrusted and sibling origins, malformed serialization, duplicate configuration, and invalid methods. The helper is framework-independent and is not yet wired into an HTTP server because no HTTP server exists in this foundation.


## Signed tenant-context token prototype (not yet wired to PostgreSQL)

`src/tenant-context-token.mjs` adds a dependency-free HMAC-SHA-256 token service for a future restricted tenant-runtime connection. It signs a canonical, compact JSON-array payload containing a format version, tenant UUID, authenticated subject UUID, server-selected permission key, issue time, expiry time, and a cryptographically random 128-bit nonce. Verification checks the HMAC using constant-time comparison, canonical encoding, claim shape, UUID/permission syntax, clock skew, and a maximum 60-second lifetime. The default lifetime is 60 seconds.

The signing secret must contain at least 32 bytes and must be provisioned independently to the trusted application and a narrowly scoped database verifier. It must never be committed, sent to a browser, placed in a public environment variable, or logged. The current primitive supports one configured secret per service instance; production key rotation, overlapping verification keys, revocation semantics, and secret-rotation procedures remain to be designed.

**This is currently only a tested Node.js token primitive. It is not yet connected to `withTenantTransaction`, does not install or call a PostgreSQL verifier, and does not change the existing GUC-based RLS fixture. Do not treat its presence as closing the tenant-context trust gap.** The next implementation stage must add a tightly scoped database verifier in a non-exposed schema, prove that the verifier cannot reveal the signing key, test that forged/malformed/expired tokens fail closed, and prove the runtime role cannot bypass RLS or assume the verifier-owner role. The database verifier must use a fixed search path, narrowly granted EXECUTE privileges, and a non-superuser/non-BYPASSRLS owner. Its design and performance need independent review before any tenant data is enabled.


## Signed tenant transaction path

`withSignedTenantTransaction` in `src/repository.mjs` is the preferred transaction helper for a restricted tenant runtime role. It issues and locally verifies a short-lived HMAC token from the already-authorized server context, binds only `app.signed_tenant_context` transaction-locally on the checked-out connection, runs protected work on that same connection, and commits or rolls back before release.

`withSignedAuthorizedTenantRequest` in `src/signed-tenant-request-authorization.mjs` composes the existing session/membership/permission authorizer with that signed transaction helper. The route must still pass a server-owned `requiredPermission`; the client tenant selector is checked against persisted memberships. The token service secret must be supplied only through trusted server secret management and must match the database verifier's active key.

The older `withTenantTransaction` and `withAuthorizedTenantRequest` helpers bind unsigned `app.current_*` settings and exist for the original test fixture. They are **not suitable for the signed-context RLS policies or a production tenant-data path**. Do not mix the unsigned and signed policy models. The signed PostgreSQL fixture under `foundation/signed-tenant-context` is the integration contract for the new path.

Tests verify the token is bound on the same connection, raw unsigned GUCs are not set by the signed helper, transaction rollback/release behavior, and rejection of unauthenticated signed requests.


## Browser request security orchestration

`createBrowserTenantRequestExecutor` composes the exact-Origin CSRF guard with `withSignedAuthorizedTenantRequest`. The framework adapter passes the actual HTTP method and Origin header; the guard runs before session/membership authorization or tenant DB checkout. Safe methods do not require Origin; state-changing cookie-authenticated browser requests require an exact configured origin. The executor then uses the signed tenant context transaction path.

This is framework-neutral orchestration, not a deployed HTTP middleware or complete server. The eventual HTTP adapter must pass method and Origin from the actual request, select `requiredPermission` from server-owned route policy, and ensure no state-changing operation is exposed through GET/HEAD/OPTIONS. Cross-origin API clients require a separately designed authentication boundary; do not weaken the browser Origin guard to accommodate them.


## Generic login/logout controller

`createAuthenticationController` provides framework-neutral login and logout operations over the existing server-only repositories. Login requires an exact trusted Origin, consumes two HMAC-obfuscated rate-limit buckets (source address and normalized identifier), verifies passwords using the existing scrypt helper, performs a dummy scrypt verification for unknown identifiers, creates an opaque session, persists only its token hash, and returns the raw token only in the Secure/HttpOnly/SameSite cookie. Unknown identifiers and incorrect passwords share the same generic 401 response. Rate-limit infrastructure errors fail closed with 503.

Logout requires a trusted Origin, revokes the presented session when well formed, and clears the cookie. The controller returns plain status/header/body objects; a future HTTP adapter must map them to actual responses and must not log request passwords, raw session tokens, cookie headers, or signing material.

The rate-limiter adapter must provide an atomic, shared `consume(key, { limit, windowSeconds })` operation. The controller HMACs identifiers and source addresses before passing bucket keys to the adapter. In-memory per-process rate limiting is not sufficient for a multi-instance deployment. The adapter must use source addresses derived from trusted proxy configuration; never trust arbitrary client-supplied forwarding headers.

The session lifetime, limits, window, dummy password hash, rate-limit key, and exact trusted origins are explicit deployment configuration. This controller does not implement registration, email/phone verification, password reset, MFA, lockout policy review, distributed rate-limiter storage, audit delivery, or an HTTP framework integration. It is not a complete production authentication service.


## PostgreSQL-backed login rate limiting

`createPostgresRateLimiter` implements the controller's shared atomic fixed-window rate-limiter contract using the private `platform_private` schema. It accepts only 64-character lowercase HMAC bucket keys, parameterizes every call, returns a bounded retry interval, and exposes bounded expiry cleanup. The SQL functions use `SECURITY INVOKER` with a fixed `search_path = pg_catalog`; they do not bypass RLS. The table stores keyed digests, window IDs, counters and expiry timestamps—not raw identifiers or IP addresses.

Migrations `003_platform_rate_limits.sql` and `004_platform_rate_limit_runtime_role.sql` create the table and then restrict it to `pharmalink_control_runtime`. This group role is NOLOGIN, non-superuser, non-BYPASSRLS, not the table owner, and has only the rate-limit table/function grants under a dedicated RLS policy. The later hardening migration removes schema/table/function access from Supabase `service_role` as well as `anon` and `authenticated`. Do not use `service_role` for this adapter or for tenant-owned application data.

The migration has been applied to the free `pharmalink-dev` Supabase project. Live inspection confirmed: RLS and FORCE RLS enabled; one policy for the dedicated runtime group; zero rows; no schema/table/function access for `anon`, `authenticated`, or `service_role`; and the runtime group has the intended privileges. The project records migrations `platform_rate_limits` and `platform_rate_limit_runtime_role`.

The runtime group is intentionally NOLOGIN. No application login role or database password has been provisioned because the HTTP host/connection deployment has not yet been selected. Before connecting an application, create a dedicated LOGIN role that inherits this group and provision its credential through a secret manager; never put that password in source control or chat. The adapter has passed the disposable PostgreSQL integration suite, but has not yet been exercised through a live application connection to Supabase.

`pruneExpired` remains available for bounded manual cleanup. Supabase Cron (`pg_cron` 1.6.4) is enabled in the development database with an active daily job named `pharmalink-rate-limit-cleanup` at 03:17 UTC. It calls `platform_private.prune_expired_login_rate_limits(5000)` and runs as the database `postgres` role; the command is fixed and bounded, but this privileged scheduler identity should be revisited when a dedicated deploy-time job identity is provisioned. The fixed-window design permits a burst across adjacent window boundaries; select limits and window lengths through a reviewed abuse policy before production.


## Session refresh and atomic token rotation

The authentication controller now exposes a CSRF-protected POST refresh operation. It applies an IP rate-limit bucket, validates the existing host-only cookie, creates a new opaque token, and calls `rotateSessionToken`. The repository performs one atomic UPDATE: the old token hash is replaced, last-seen time is updated, and the new expiry is the lesser of the sliding lifetime and the original session creation time plus the absolute lifetime. The previous token becomes invalid immediately. The default absolute lifetime is 30 days; deployments must configure and review both lifetimes explicitly.

This strict rotation has a known response-loss edge case: if the database commit succeeds but the HTTP response carrying the replacement cookie is lost, the browser still has the invalidated old token and must authenticate again. No grace-period recovery or refresh-token family protocol is implemented. Do not describe this as a complete production session lifecycle until that failure mode, concurrent refresh behavior, session revocation policy, and reauthentication requirements have been reviewed.
