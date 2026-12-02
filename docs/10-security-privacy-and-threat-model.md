# 10 — Security, privacy, and threat model

**Status:** Draft — threat-model baseline; requires security and legal review.

## 1. Security objectives

Protect:
- tenant and branch confidentiality;
- integrity of stock, sales, payment, financial, catalogue, and verification records;
- availability of essential pharmacy business records;
- personal data and any future sensitive health-related data;
- authenticity of establishment and professional verification;
- integrity of event delivery and offline synchronization;
- trustworthiness of public information.

Security is a system property. UI hiding, client-side validation, obscured identifiers, and unverified user claims are not security controls.

## 2. Trust boundaries

Identify and document boundaries between:
1. public internet and platform edge;
2. unauthenticated and authenticated sessions;
3. one tenant and another tenant;
4. one branch and another branch;
5. ordinary tenant users and privileged tenant roles;
6. tenant users and platform support/administrators;
7. application services and external providers;
8. server-authoritative state and device-local offline state;
9. canonical reference data and tenant-supplied data;
10. public projections and private operational records.

Every boundary requires authentication where appropriate, authorization, input validation, logging, and failure-safe behavior.

## 3. Threat scenarios to test

- A user changes tenant or branch identifiers in a request to access another pharmacy's records.
- A revoked staff member continues using an old session or refresh token.
- A user manipulates role claims or submits a privileged request directly to an API.
- A support agent uses a legitimate support tool to browse unrelated tenant data.
- A malicious or compromised device replays queued commands after access has been revoked.
- Duplicate or forged payment callbacks alter payment state.
- An attacker submits malformed catalogue data or misleading verification evidence.
- A public endpoint leaks internal prices, quantities, staff data, customer data, or operational metadata.
- An event subscription exposes data across tenant or branch boundaries.
- Logs, analytics, crash reports, or push notifications expose sensitive values.
- A dependency, integration token, or deployment secret is compromised.
- A backup, export, or object-storage bucket is exposed.
- A denial-of-service event prevents legitimate users from accessing records.
- A user attempts to erase or alter audit evidence through ordinary correction flows.

## 4. Authentication and session requirements

- Use established authentication mechanisms; do not invent custom password cryptography.
- Require secure transport for all authenticated traffic.
- Store passwords only using an established, appropriately configured password-hashing scheme if password authentication is used.
- Protect session and refresh tokens against theft and replay.
- Support session revocation, account recovery, and re-authentication for high-impact actions.
- Define rate limits and abuse detection for login, recovery, invitations, and verification endpoints.
- Do not expose whether a private account exists through unnecessarily distinguishable error messages.
- Define a policy for shared devices and unattended sessions.

Exact session durations and authentication factors require threat and usability review.

## 5. Authorization and tenant isolation

- Enforce tenant, branch, membership, role, permission, and resource-state checks on the server.
- Derive tenant context from authenticated membership, not from an untrusted request field alone.
- Scope database queries and background jobs to an explicit tenant context.
- Ensure exports, files, search indexes, caches, event channels, and analytics follow the same tenant boundary.
- Test horizontal privilege escalation, vertical privilege escalation, guessed IDs, bulk endpoints, and asynchronous job access.
- Privileged support access must be purpose-bound, time-limited, approved where required, and fully audited.

## 6. Data classification and minimization

Candidate classifications:
- **Public:** intentionally published pharmacy profile fields.
- **Internal:** non-sensitive operational configuration.
- **Confidential business:** stock, pricing, supplier, sales, finance, staff, and subscription records.
- **Personal:** account, staff, contact, and identity information.
- **Sensitive personal:** any health-related or other legally defined sensitive personal data.
- **Security restricted:** credentials, secrets, access logs, incident evidence, and privileged-access records.

Collect only fields necessary for an approved purpose. Patient/customer health records remain excluded until a dedicated review approves purpose, lawful basis, retention, access, and safeguards.

## 7. Encryption, secrets, and infrastructure

- Encrypt traffic in transit.
- Encrypt sensitive data at rest and protect encryption keys separately from data.
- Store secrets in a managed secret facility; never commit secrets to Git or place them in client bundles.
- Rotate credentials and revoke compromised keys.
- Separate production, staging, and development credentials and datasets.
- Do not use real customer or patient data in development or test environments unless a specific lawful and approved process exists.
- Apply least privilege to service identities and integration credentials.
- Apply the service-identity inventory, environment separation, short-lived credential preference, rotation/revocation procedure, redaction tests, and production release gate in Specification 28 §24. Each non-human principal must have an accountable owner, exact workload/environment scope, documented credential lifecycle, and tested revocation path.
- Maintain dependency and vulnerability review.

## 8. Audit and monitoring

Audit records should capture actor or system identity, action, target, tenant/branch scope, time, outcome, reason, and correlation reference. Avoid copying sensitive payloads into logs. Audit access itself must be controlled and logged.

Monitor authentication anomalies, authorization denials, privileged access, export activity, event delivery failures, unusual data access, payment inconsistencies, and backup/restore failures. Define incident severity, escalation, evidence preservation, communication, and recovery procedures.

## 9. Privacy lifecycle

Before collecting personal data, document:
- purpose and necessity;
- data categories and data subjects;
- lawful basis and required notice/consent process;
- controller/processor and third-party roles;
- access and disclosure recipients;
- retention and deletion schedule;
- cross-border transfer and hosting assessment;
- rights-request handling;
- security and breach response.

Do not assume consent is the only lawful basis or that consent can cure an otherwise impermissible use. Legal review must determine the correct basis for each purpose.

## 10. Acceptance criteria

- Automated tests demonstrate tenant and branch isolation across APIs, queries, events, exports, caches, and jobs.
- Revoked memberships and sessions cannot continue privileged access beyond the defined revocation objective.
- No secrets are present in source control or client-delivered assets.
- Sensitive data is excluded from logs and push payloads by default.
- Privileged support access is attributable and reviewable.
- Security incidents have an owner, severity, response procedure, and evidence trail.
- Data collection and retention have documented purposes and approval.

## 11. Open decisions

- Which authentication factors are appropriate for owners and high-impact roles?
- What are the session and token revocation objectives?
- Which cloud regions and subprocessors may be used after legal review?
- What security assurance or independent testing is required before launch?
- Which data classes, if any, will be present in the first release beyond staff and business records?

## 12. Authorization must evaluate the requested action, not a global verification flag

Do not implement a universal `pharmacy_verified`, `professional_user`, or equivalent boolean as the sole gate for platform access. These labels collapse different legal, business, and identity concepts and are unsafe as authorization primitives.

For each protected request, the server evaluates authenticated account state, active tenant membership, branch/resource scope, explicit permission, relevant management entitlement, workflow state, and only those establishment or professional evidence checks that apply to that exact action. Public publication and commerce capabilities have their own opt-in and approval states.

Required negative tests include:
- an owner with no professional credential can manage permitted organization settings but cannot perform a regulated professional action reserved to a qualified person;
- a cashier or inventory operator can use granted ordinary functions without presenting a professional credential;
- an expired professional credential blocks only credential-dependent actions, not unrelated membership or management access;
- pending establishment evidence does not automatically block account creation or private management setup;
- a rejected public listing does not disable private management or delete operational data;
- a platform support agent cannot use verification access to browse unrelated tenant records;
- a public visitor cannot infer private establishment evidence, professional identity data, stock quantities, or internal verification notes;
- a role or credential change is enforced server-side for existing sessions and queued offline commands.

Verification evidence is confidential. Store the minimum necessary reference and metadata, restrict reviewer access, log every view/download, and define retention/deletion rules. Do not expose document URLs or raw evidence in ordinary API responses, logs, analytics, or push notifications.

## 13. External provider security boundary

External providers, webhooks, file storage, messaging, maps, and payment services are governed by [Specification 21](21-external-integrations-and-provider-lifecycle-specification.md). Provider callbacks are untrusted external inputs until authenticated, validated, replay-protected, and processed through an authorized domain command. Provider secrets and sensitive payloads must not enter client bundles, source control, or ordinary logs.


## 14. Personal-data lifecycle requirements

Detailed privacy controls—including purpose inventory, notices, data-subject requests, retention, deletion, processor management, cross-border data flows, and privacy incident response—are specified in [Specification 22](22-privacy-and-personal-data-lifecycle-specification.md). Treat pharmacy transaction and medicine-search data as potentially health-revealing when linked to an identifiable person; do not use it for unrelated profiling or advertising.

## 15. Production operations and incident response

Service ownership, observability, incident command, scoped support access, event-pipeline operations, provider-outage handling, and release runbooks are governed by [Specification 28](28-production-operations-incident-response-and-service-continuity-specification.md). Security/privacy incidents must use its coordination model alongside the specific privacy requirements in [Specification 22](22-privacy-and-personal-data-lifecycle-specification.md).


## Application and infrastructure architecture linkage

API authorization, tenant isolation at persistence boundaries, service identities, deployment secrets, file access, and architecture-level negative tests are specified in [Specification 29](29-application-architecture-api-database-and-deployment-contract.md). These controls supplement rather than replace this threat model and the privacy lifecycle in Specification 22.

## 16. Tenant-isolation threat scenarios and security acceptance

Treat cross-tenant disclosure or mutation as a critical security incident and an unconditional release blocker. The threat model and test plan must cover more than direct API object lookup:

- **Object-level authorization:** guessed or substituted IDs, nested child/parent references, bulk actions, cursor reuse, alternate HTTP methods, and stale client context.
- **Branch escalation:** access to another branch within the same tenant through direct URLs, reports, aggregate totals, exports, files, search suggestions, or realtime channels.
- **Inference and side channels:** foreign-resource existence, hidden row counts, autocomplete, timing differences, validation messages, shared cache entries, and public/private projection joins.
- **Asynchronous execution:** queued commands after membership revocation, worker retries, scheduled jobs, dead-letter redrive, event replay, provider callbacks, and jobs with altered tenant metadata.
- **Storage and portability:** guessed object keys, expired download grants, export artifact reuse, attachment joins, backup exposure, and tenant-selective restore contamination.
- **Privileged access:** support or platform staff using broad credentials, silent impersonation, expired case grants, or verification/billing permissions to browse operational records.
- **Infrastructure bypass:** pooled database connections retaining prior tenant context, RLS bypass roles, migration credentials, debug endpoints, analytics pipelines, and operational scripts.

The server must derive authorization from authenticated identity and current membership/permission/branch relationships. Client-supplied tenant or branch values may select a context only after the server verifies it; they never grant access. Denial behavior must not reveal whether an out-of-scope resource exists. Every tenant-owned query, mutation, projection, export, file grant, subscription, and job must have an identifiable enforcement point and negative test.

The release evidence must show tests against the selected database engine and production-equivalent service roles, not only mocked policy functions. Include branch-only and organization-wide memberships, multiple memberships for one person, revoked sessions, changed roles, and concurrent permission changes. Verify that a permission or membership change invalidates cached responses and active subscriptions within the approved revocation objective. If row-level security is used, test transaction-local context, connection reuse, rollback, worker roles, and all bypass-capable administrative roles.

A confirmed cross-tenant leak, unauthorized cross-branch access, or unlogged privileged tenant-data access requires containment, evidence preservation, affected-scope assessment, and incident command under Specification 28. Do not resume the affected path until root cause is corrected and regression tests pass.
## 17. Audit evidence and business-action provenance contract

The short audit baseline in §8 is a minimum, not a sufficient implementation schema. Before schema lock, define a versioned audit-event contract and retention/access policy. Audit records establish accountability and link decisions to authoritative business facts; they are not a second inventory ledger, payment ledger, sale record, or finance journal.

### 17.1 Required provenance envelope

For every material state-changing command, record the following where applicable. Fields that do not apply must be explicitly absent or carry a documented not-applicable reason; do not fabricate a human actor for automated work.

- **Identity:** stable actor subject ID; actor kind (human, service, scheduled job, provider, migration, or recovery operator); authenticated session/device reference where relevant; and, for delegated or impersonated activity, both the initiating human and the effective service/delegate identity.
- **Scope and target:** tenant, branch, resource type and stable resource ID, aggregate ID, and original ownership scope. Platform-wide events use an explicit platform scope rather than null values that could be mistaken for missing validation.
- **Action and decision:** command/action name, outcome (committed, denied, rejected, failed, cancelled, or reconciled), reason code, human-entered reason where required, and references to supporting evidence. Do not record a success outcome until the authoritative transaction commits.
- **Authorization context:** permission/grant decision reference, policy and rule-set version, relevant membership/role version, and action-specific establishment/professional evidence decision reference when applicable. Preserve the decision reference and minimal versioned evidence metadata, not a copied credential document or broad snapshot of personal data.
- **Execution lineage:** command ID, idempotency identity (or a non-secret stable reference), request/correlation ID, causation and parent-command references, source event/provider event/import row/recovery operation reference where applicable, and resulting domain event/outbox IDs.
- **State evidence:** aggregate version before and after, transition name, and a canonical change-set or before/after reference sufficient for authorized reconstruction. Store only fields necessary for accountability; classify and redact sensitive values. A generic audit payload must not duplicate entire business records.
- **Time:** server-recorded timestamp, effective/business time when distinct, source event time when supplied, and time-source/clock-quality metadata where needed. Preserve the distinction between when something allegedly occurred and when Pharmalink received or committed it.
- **Integrity:** immutable audit-event ID, schema version, payload digest, and the configured sequence/integrity evidence for its storage partition or stream.

### 17.2 Atomicity, denial evidence, and system attribution

For an internal database transition, the authoritative state change, audit success record, idempotency outcome, and required outbox intent must commit in the same local transaction. If the transaction rolls back, no success audit record or success domain event may survive. If the architecture uses a separate audit store, it must prove equivalent atomicity through a durable transactional handoff and a reconciliation process that detects and blocks silent gaps; a best-effort asynchronous log call is not equivalent.

Authorization denials and rejected attempts that do not enter a business transaction must still produce a bounded security/audit event through a durable security-event path. Record the attempted action, actor/session where known, requested scope, decision reason category, time, and correlation reference without echoing secrets or sensitive request bodies. Rate-limit noisy events without erasing evidence of material abuse; aggregate suppression itself must be observable.

Provider callbacks must retain provider identity/account/environment, provider event ID, signature-verification outcome and key-version reference, payload hash, received time, and the internal command/event lineage. A provider is the source of external evidence, not the human actor. Scheduled jobs and workers must identify the initiating command or schedule definition/version, service identity, execution attempt, and correlation/causation chain. Migration and restore actions must identify operator/service, approved run or change record, source/recovery point, tool/schema version, and resulting reconciliation evidence.

### 17.3 Immutability, integrity, access, and retention

Audit events are append-only to application roles. Corrections are new linked events; no ordinary business or support role may edit or delete prior audit evidence. Database permissions, privileged-operation controls, backups, and independent archival must be designed so that tampering by an application account is detectable. A hash chain or sequence digest alone does not prevent a sufficiently privileged attacker from rewriting an entire chain; define independent checkpoints, protected archive/WORM controls, or equivalent evidence appropriate to the threat model, and test their verification.

Audit read access is separately authorized by purpose and scope. Audit queries, searches, exports, evidence downloads, retention overrides, and privileged access to audit storage are themselves recorded. Enforce tenant/branch scope for tenant audit views while preserving a narrowly controlled platform security view. Do not expose audit details through ordinary business APIs, public projections, analytics, or push messages.

Never place passwords, session/refresh tokens, API keys, webhook secrets, full payment credentials, raw identity/credential documents, or unnecessary health/personal data in generic audit fields. Use classified, encrypted, access-controlled evidence references where deeper evidence is lawfully required. Define event-specific retention, legal hold, archive, deletion/anonymization, export, and restore-reconciliation rules with Specification 22; retention must not be an unbounded keep-everything default.

### 17.4 Reconstruction and gap detection

An authorized reviewer must be able to reconstruct, for a material action: who or what initiated it; under which tenant/branch and authority decision; what command and source evidence were used; what state/version changed; why; which approvals/delegations applied; which domain events and external attempts followed; and which later correction or reversal superseded or compensated it.

Continuously or periodically reconcile committed transition records against required audit and outbox evidence. Detect missing sequence ranges, duplicate IDs, broken parent/causation references, invalid aggregate-version progression, unexplained clock anomalies, and audit/outbox transaction mismatches. A detected gap is a security/operational exception: preserve evidence, alert the accountable owner, and block affected high-risk operations where integrity cannot be established. Do not synthesize historical facts to make a gap appear complete.

### 17.5 Required audit tests

- A committed sale, receipt, stock movement, payment confirmation, refund, role change, approval, and sensitive correction has exactly one linked success audit outcome and the required outbox lineage.
- A forced rollback leaves no success audit event, committed business transition, or published success event.
- A timeout after commit is discoverable by command ID and resolves to the original audit/domain outcome without creating another event.
- A denial and a rejected stale-version command produce security evidence but no success domain event.
- A provider callback, scheduled job, worker retry, migration, restore, and replay identify the correct non-human actor and initiating lineage.
- A delegated or support action preserves both the human operator and effective identity, purpose, approval, scope, and expiry.
- Audit records cannot be modified or deleted by ordinary tenant, support, worker, or application roles; independent integrity verification detects controlled tampering and missing sequence ranges.
- Audit access and export are scoped, authorized, minimized, and themselves audited.
- Sensitive values and secrets are absent from generic audit payloads, traces, and notifications.
- Corrections and reversals append linked evidence while the original event remains reconstructable.
- Restore and replay preserve audit IDs, source links, ordering, legal holds, and privacy restrictions without duplicating committed audit outcomes.
- Clock skew and delayed provider events preserve received time separately from claimed source/effective time.
## 18. Authorization freshness, revocation, and in-flight execution

Authorization is a time-bounded decision over current identity, membership, grants, scope, policy, evidence, resource state, and approval—not a permanent property of a session, cached role, queued command, or previously approved request. Specification 18 §8 defines the decision inputs; this section defines freshness and revocation behavior across synchronous and asynchronous execution.

Specification 30 §5.5 translates this security rule into workflow-level execution gates for delayed approvals, queued workers, retries, offline commands, provider dispatch, and recovery. Its acceptance tests are required evidence for the corresponding enabled workflows; this section remains authoritative for the security policy.

### 18.1 Versioned authorization dependencies

Maintain authoritative, monotonically changing versions or revocation epochs for the security-relevant dependencies whose changes must invalidate prior decisions. At minimum, the design must cover account/session status, tenant membership, role/grant assignments, branch/resource scope, action-policy version, establishment/professional evidence status, support-access grant, and any service entitlement that gates the requested capability. A dependency may be represented by a version, revocation sequence, status timestamp with a proven consistency model, or equivalent mechanism, but the chosen method must detect revocation and stale reads.

A decision records the exact dependency versions and decision time used. Cache keys include the full security scope and relevant versions; a cache entry cannot be reused across users, tenants, branches, resources, actions, or policy versions. Cache TTL alone is not a revocation guarantee. Any permission, membership, evidence, policy, support-grant, or account change must invalidate or supersede dependent cache entries and active authorization contexts.

### 18.2 Revocation propagation and objective

Define measurable maximum revocation propagation objectives separately for:
- new synchronous API requests and protected reads;
- active web/mobile sessions and refresh-token use;
- active realtime subscriptions and replay cursors;
- queued/offline commands not yet accepted by the server;
- queued jobs, retries, scheduled tasks and dead-letter redrive;
- approvals granted but not yet executed;
- long-running workflows and external side-effect attempts.

High-risk mutations must revalidate authoritative current authorization and action-specific evidence inside the execution transaction, or use a version/epoch check that is transactionally equivalent. A stale cache or previously issued access token cannot authorize a high-risk mutation after the authoritative revocation has committed. If the authoritative authorization dependency cannot be checked, fail closed for protected mutations; preserve a safe draft or pending state rather than treating unavailable authorization infrastructure as permission.

The precise time objectives are product/security decisions and must be set before release based on threat analysis and infrastructure behavior. Until approved, do not claim instant or zero-delay revocation. The implementation must nevertheless ensure that no delayed worker, approval continuation, or external side-effect dispatcher relies solely on the authorization snapshot from initial request time.

### 18.3 In-flight commands, approvals, and workers

Every accepted command retains its initiating actor, original scope, authorization-decision reference and command identity. Before each consequential transition or irreversible side effect, revalidate the actor's current authority where the action is still attributable to that actor, the current approval state, current action-policy version, relevant membership/grant/evidence status, resource version, and any required separation-of-duties rule.

Revocation behavior depends on the execution boundary:
- **Not yet accepted:** reject the command.
- **Accepted but not committed:** revalidate before commit; reject or return to review if authority changed.
- **Committed internal fact:** do not erase or retroactively invalidate the committed fact; subsequent access and follow-up actions are governed by current authorization.
- **Approved but not executed:** revalidate approver authority, requester/approver separation, approval validity, action-policy version and required evidence before continuation. Expired/revoked authority invalidates the pending approval or returns it for fresh review according to the workflow policy.
- **Queued worker or retry:** revalidate current scope, active recovery epoch, command state, approval, policy and required authority immediately before mutation or provider dispatch. The worker identity does not inherit human permissions implicitly.
- **External side effect already dispatched:** do not assume revocation can undo it. Reconcile the provider outcome, stop further attempts where safe, and route any required compensation through a new authorized workflow.

Offline clients may prepare local drafts, but the server must reauthorize every queued command at receipt and again at execution where delayed processing or approval makes the earlier decision stale. The client must receive a clear revoked/denied outcome and must not automatically rewrite the command under another actor.

### 18.4 Active sessions, subscriptions, and support access

Session and refresh-token validation must consult a revocation mechanism with a documented consistency and propagation bound. Short token expiry is defense in depth, not the only revocation control. Account lock, membership suspension/revocation, device revocation, role/grant reduction, and support-grant expiry must terminate or reauthorize active sessions and subscriptions within their approved objectives. Reconnect and every replay page re-check current scope; long-lived sockets cannot preserve a revoked authorization decision.

Support access must be independently bounded by case, purpose, tenant/resource scope, approver, expiry, and permitted operations. Revocation or expiry blocks new reads and mutations, invalidates cached access, and stops queued support work. Emergency access remains attributable and subject to retrospective review; it is not a bypass around audit or tenant boundaries.

### 18.5 Required authorization-freshness tests

- A permission/membership revocation racing with a protected mutation has a deterministic serialization rule; once revocation wins the authoritative boundary, the mutation cannot commit using stale authority.
- A role change or branch-scope reduction invalidates old cache entries and active sessions within the approved objective.
- A revoked actor's refresh token, active subscription, replay cursor, queued offline command, worker retry and dead-letter redrive cannot retain old authority.
- An approval created before a grant, credential, establishment evidence or policy change is revalidated before execution and follows the documented invalidation/re-review path.
- A worker cannot use the initiating human's identity as an implicit service credential; both identities and their distinct authority are checked.
- Authorization service/cache/database unavailability fails closed for protected mutations without corrupting drafts or duplicating effects.
- A provider operation already dispatched before revocation is reconciled and not blindly repeated; any compensation requires a new authorized action.
- Tenant and branch isolation remains correct under pooled database connections, cache reuse, realtime reconnect and concurrent membership changes.
- Revocation propagation measurements are captured for every defined channel and compared with the approved objective.
