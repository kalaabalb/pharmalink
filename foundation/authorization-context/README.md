# Generic tenant authorization-context policy

This small, dependency-free Node.js module resolves a tenant scope from a principal that has already been authenticated by trusted server middleware and whose memberships/permissions have been loaded from a trusted server-side source.

## Run

Requires Node.js 24 or later.

```sh
npm run check
npm test
```

## Policy enforced

- A verified principal is mandatory.
- Membership must be active.
- The required permission is supplied by server code, not by the request.
- A requested tenant ID is only a selector; it never creates membership or permission.
- Suspended, revoked, missing, duplicate or unauthorized memberships fail closed.
- When several tenants qualify, an explicit tenant selection is required.
- The returned authorization context is immutable.

## Security boundary and limitations

This module does not authenticate credentials, validate sessions/tokens, load memberships from a database, establish user identity, or set PostgreSQL session context. Its input principal is trusted data and MUST be created by server-side authentication middleware. Never construct it from request fields or client-supplied roles, permissions or membership lists.

The calling HTTP layer must resolve this context for every request and pass its tenant ID to PostgreSQL using transaction-local context within the same transaction as the protected query. It must not reuse tenant context across pooled connections or transactions.

This is a policy unit-test harness, not a complete authentication or authorization system. It does not test database integration, HTTP middleware, session revocation, CSRF, rate limiting, event consumers, background workers, caches, exports, support access, or independent security review. Passing tests do not authorize production data processing.
