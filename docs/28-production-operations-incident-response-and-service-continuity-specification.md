# 28 — Production operations, incident response, and service continuity specification

**Status:** Draft — operational ownership and measurable targets required before production  
**Priority:** Critical — a deployable application is not a supportable service without accountable operations  
**Scope:** Service ownership, observability, alerting, incident management, security/privacy response coordination, service requests, release operations, change control, and continuity.

## 1. Operating principles

1. Production has named human owners and an escalation path; responsibility cannot exist only in code or with an unavailable developer.
2. User-visible service status must reflect observed system state, not optimistic assumptions.
3. Alerts are actionable, routed to an owner, severity-classified, and linked to a runbook.
4. Incidents are managed to restore safe service first, preserve evidence, communicate clearly, and then learn and prevent recurrence.
5. No operator may bypass tenant isolation, authorization, audit, or legal controls to resolve a support ticket.
6. Manual intervention is controlled, time-limited, attributable, reviewed, and followed by reconciliation.
7. Deployment, migration, rollback, provider change, and recovery are planned operational changes with evidence.
8. The service must degrade safely. When correctness cannot be established, affected capabilities are paused rather than reporting false success.
9. Support access and customer communication must respect privacy, data minimization, and contractual/legal duties.
10. Operational readiness is a release gate, not a post-launch task.

## 2. Service ownership and responsibility model

Before production, maintain a service ownership register naming primary and backup owners for product/release approval, application/infrastructure operations, database recovery, security, privacy, regulatory escalation, customer support/onboarding, provider relationships, and finance/payment reconciliation where enabled.

For each role define authority, coverage hours, contact/escalation route, access level, succession/absence plan, and conflict-of-interest controls. One person may hold multiple roles in an early pilot, but high-impact approvals should remain independently reviewable where practical. A third-party provider's support commitment does not replace Pharmalink's own incident ownership.

## 3. Service inventory and dependency map

Maintain a versioned service register covering clients, API/authentication, database/migrations, object storage, event broker/outbox/workers, scheduled jobs, search/public projections, external providers, observability, secrets, backup, and deployment systems. For each component record owner, environment, criticality, data classification, dependencies, failure mode, health signal, recovery method, provider status, and runbook. Identify common failure domains and which private pharmacy operations can continue during each outage.

## 4. Observability requirements

Use structured, correlated logs, metrics, traces, and business audit records. Capture timestamp, severity, service/version, environment, correlation ID, outcome, and safe tenant/branch context. Monitor request volume/latency/errors, saturation, database health, queue depth/age, event lag, retries/dead letters, scheduled jobs, provider errors, and critical workflow outcomes.

Never place passwords, access tokens, secret keys, full payment credentials, unnecessary personal data, or sensitive health-related content in logs, traces, metric labels, or alert payloads. Avoid high-cardinality tenant/user identifiers in metric labels. Telemetry must be time-synchronized, access-controlled, retained under a defined schedule, and protected against unauthorized alteration. Production and staging telemetry must be distinguishable.

## 5. Health, readiness, and synthetic checks

Define separate liveness, readiness, dependency-health, and workflow-health signals. Liveness should not restart a healthy process solely because an external dependency is temporarily unavailable. Readiness must account for required dependencies and migration/startup state. A green process check does not prove public discovery, private operations, event delivery, or payment integration is healthy.

Synthetic checks must use isolated synthetic tenants and test providers. They must never create real sales, payments, stock movements, or customer messages, and must never appear as production business activity.

## 6. Alerting and service objectives

Before launch, define measurable objectives and alert thresholds for critical journey availability/latency, API errors, database saturation, event/outbox age and dead letters, scheduled jobs, backup age and restore-test age, payment/provider uncertainty, reconciliation backlog, suspicious authentication/privilege/export/support access, storage capacity, certificates, quotas, and unexpected spend.

Each alert must state severity, trigger, owner, acknowledgement expectation, escalation, user impact, and runbook. Tune alerts to avoid alert fatigue. Set service objectives only after representative load, network, device, cost, and pilot evidence. Do not claim an SLA unless contractually approved and measurable.

Each production objective must use the versioned decision record and reproducible SLI definition required by [Specification 11 §12.1](11-nonfunctional-requirements-and-release-gates.md). The objective ID/version, service scope, measurement window, target, alert thresholds, owner, runbook, recovery evidence, and approval state must agree across both specifications. Operational dashboards must expose unknown or missing telemetry as unknown, not healthy. Define recovery objectives by data class and prove them through measured restore exercises; do not infer RTO/RPO from backup-job success.


### 6.1 Alert configuration provenance and drift control

The alerting configuration is a production control, not an informal dashboard setting. Maintain a versioned alert registry whose entries are traceable to the approved service-objective record in Specification 11 §12.1 and mapped to CRF-ALR-001 in the [Physical Record Reconciliation Register](physical-record-reconciliation-register.md). Keep desired alert configuration, deployed configuration, runtime alert occurrences, and incident records distinct. Each alert entry must identify:

- stable alert ID and configuration version;
- objective ID/version and the exact SLI or operational signal it evaluates;
- source metric/log/trace or synthetic-check identity, query or calculation version, labels and aggregation window;
- trigger, warning/page severity, threshold, evaluation duration, missing-data behavior, and any permitted maintenance suppression;
- affected service, critical journey, environment and capability scope;
- primary and backup owner, escalation route, acknowledgement expectation and executable runbook;
- customer-impact interpretation, safe degradation/stop condition and recovery/clear condition;
- deployment/change record, approver where required, effective time and rollback version.

Threshold changes, query changes, routing changes, suppression changes and ownership changes must be reviewed and versioned. A deployment must not silently weaken an alert, detach it from its objective, broaden a suppression window, or leave a critical alert without an accountable owner. Production alert configuration must be reconciled against the approved registry; unknown, stale or materially divergent configuration is a release/operations finding with an owner and disposition. Emergency changes require an attributable actor, reason, narrow scope, expiry or review deadline, and post-change verification.

Missing, delayed, malformed or inaccessible telemetry must produce an explicit unknown/telemetry-fault state and a separately routed signal where the missing source protects a critical objective. It must never be interpreted as zero errors, zero latency, healthy capacity or successful recovery. Suppression may reduce duplicate notifications but must not hide the underlying incident, erase its evidence, or suppress independent security/privacy escalation.

An emergency override is a temporary deviation from the approved desired configuration, not a replacement for it. Store the prior approved version, exact changed fields, actor, reason, scope, start time, expiry/review deadline, and compensating control. At expiry, automatically restore the approved version or raise a separately routed critical operational fault and keep the affected alert in an explicit non-compliant/unknown state; never silently treat an expired override as approved. Verify deployed state after both override activation and restoration, and preserve runtime alert occurrences and incident evidence independently of configuration rollback.

For every enabled external provider integration, register operational signals for the provider/environment scope, authentication or callback validation failures, event backlog and age where applicable, quota/rate-limit exhaustion, ambiguous external outcomes, and reconciliation lag. The provider contract remains authoritative for external state and retry semantics; alerts detect and route conditions but cannot mark an internal workflow complete or authorize a retry. Specification 21 §15A defines the provider-to-alert-registry linkage. If provider telemetry is unavailable, report the affected signal as unknown and preserve the integration's documented safe-degradation behavior.

**Required acceptance tests:**

1. Every production paging alert resolves to an existing approved objective ID/version or to a separately approved operational-risk control with a named owner.
2. A changed threshold, query, routing target or suppression rule creates a new reviewable configuration version and retains the previous version for rollback and audit.
3. A production alert whose objective version is stale or whose configuration differs from the approved registry is detected and cannot be represented as compliant.
4. Missing or stale telemetry produces an unknown/telemetry-fault state and does not clear or satisfy the protected alert.
5. A critical alert with no reachable primary owner routes to its documented backup/escalation path and records the result.
6. An emergency suppression without scope, actor, reason and expiry/review deadline is rejected; expiry restores the approved configuration or raises an actionable failure.
7. A synthetic alert-routing exercise proves the configured signal reaches the expected owner, opens the correct runbook and records acknowledgement and resolution evidence.
8. A dashboard cannot display an alert as healthy solely because its rule is disabled, muted, detached from its data source or absent from the deployed configuration.
11. An expired emergency override either restores the exact approved configuration and verifies deployed state, or raises an owned critical fault; it cannot remain silently active or be recorded as compliant.
9. Every enabled provider integration has registered signals for its relevant failure and reconciliation boundaries, linked to the provider contract, an accountable owner, escalation route and runbook.
10. A provider alert, HTTP success, delivery receipt or dashboard status cannot independently complete an internal workflow, authorize a retry, or override the authoritative provider-reconciliation contract; missing provider telemetry is shown as unknown.

## 7. Incident severity and command

Define a severity model before production:
- **Critical:** confirmed or strongly suspected cross-tenant exposure, privileged credential compromise, material data corruption/loss, unsafe transaction integrity, broad inability to perform critical operations, or serious active privacy/security event.
- **High:** major workflow unavailable or materially incorrect for multiple customers, payment/stock state uncertain at scale, prolonged event backlog affecting correctness, or provider outage without safe workaround.
- **Moderate:** limited workflow degradation, isolated customer impact, recoverable queue/job failure, or non-critical integration outage.
- **Low:** cosmetic defect, documentation issue, or minor degradation without material data/security impact.

For each incident create a record and assign commander, technical lead, communications owner, and scribe as needed. Establish scope, affected tenants/branches, start time, impact, and confidence. Restrict unsafe capability if correctness is uncertain. Preserve logs, audit events, snapshots, provider evidence, and timeline. Contain, restore using approved runbooks, validate business invariants before re-enabling writes, communicate status and next update, and conduct a proportionate post-incident review. The exact thresholds and response targets remain launch decisions.

## 8. Security and privacy incident coordination

Cover suspected account/credential compromise, unauthorized tenant access, exposed exports/backups/attachments, malicious uploads, compromised dependencies, payment credential compromise, data loss/ransomware, misdirected notifications, and lost devices with cached data.

Preserve evidence and chain of custody; restrict incident-record access; avoid unnecessary copying of sensitive data. Determine affected data subjects, categories, purposes, processors, geography, and likely impact. Qualified legal review determines notification obligations, recipients, content, and deadlines; do not hard-code unverified legal time limits. Coordinate credential rotation, session revocation, provider notification, containment, customer communication, and recovery without destroying evidence.

### 8.1 Shared incident record and parallel decision tracks

A security/privacy incident has one canonical incident ID and coordinated, separately accountable workstreams. The incident record is the operational index; it must not become a duplicate store of the affected personal-data payload.

The canonical record must link, rather than copy:
- detection and report references, first-known and confirmed time bounds, source systems, confidence level, and the person/system that raised the incident;
- affected service, tenant/branch scope where known, data classes and processing purposes, likely data-subject groups, providers/subprocessors, locations, and the current uncertainty or unassessed scope;
- containment actions and their execution identities, evidence-preservation references, chain-of-custody events, and any limitations caused by volatile or unavailable sources;
- distinct security, privacy/legal, operational-recovery, provider, and customer-communications decisions, each with its accountable owner, timestamp, evidence basis, status, and next review trigger;
- notification assessments and decisions as separate records for each responsible controller/processor and recipient class. A decision not to notify, a delayed decision, or an inability to determine responsibility must have a documented rationale and review owner;
- remediation, verification, residual risk, customer follow-up, and post-incident corrective actions.

Run the security containment and privacy/legal assessment in parallel where possible. Preserve enough evidence to establish scope and timing, but minimize collection and restrict access to incident material. Do not delay a legally required notification solely to complete forensic analysis or root-cause determination. Do not issue an external assurance that exceeds the verified facts. If controller/processor responsibility is disputed, escalate to qualified review and preserve the affected parties' separate decision records rather than assuming the platform or tenant owns every notification.

Incident closure requires evidence that containment is effective, affected access/credentials are addressed, data and service integrity are verified, required notifications and follow-ups have an accountable disposition, and unresolved risks have an owner and review date. Closing the operational ticket does not itself prove that every privacy request, processor action, legal obligation, or remediation item is complete.

Required coordination tests:
1. One suspected event reported through security and privacy channels resolves to one canonical incident ID without losing either report's provenance.
2. Security containment can proceed while the privacy/legal assessment remains open; neither workstream silently closes the other.
3. The incident record distinguishes confirmed facts, estimates, unknown scope, and unverified provider statements.
4. A notification decision is recorded per responsible party and recipient class, with reviewer, rationale, evidence, timestamp, and next review; the system does not invent statutory deadlines.
5. A pending forensic investigation does not suppress a separately assessed notification action where qualified review determines notification is already required.
6. Evidence references remain access-controlled and tamper-evident; incident summaries and alerts do not copy sensitive payloads or secrets.
7. Incident closure is blocked while mandatory containment verification is missing or a required decision/work item has no accountable disposition; approved residual risks remain visible after closure.

## 9. Customer support and privileged access

Categorize requests (account/access, organization setup, data correction, inventory/sales, integration/payment, billing, privacy, security, defect). Authenticate the requester and verify tenant authority; collect minimum information; classify impact; use documented diagnostics; escalate regulated, financial, privacy, and security issues; record actions and communication.

Support staff receive no standing unrestricted tenant access. Exceptional access must be ticket-bound, purpose-limited, independently approved where feasible, tenant/resource-scoped, time-limited, re-authenticated, logged, read-only by default, and reviewed. Do not request passwords, OTPs, payment credentials, or unredacted personal/health records through support channels.

## 10. Change, release, and deployment operations

Every production change records owner, reason, risk, affected services/tenants, build/dependency versions, migration behavior, configuration changes, tests/security evidence, deployment window, monitoring plan, rollback/forward-fix/disable criteria, approval, and completion evidence.

Prefer small reversible application releases. Use expand/migrate/contract only where needed for a safe transition; remove obsolete schema/code after verified migration rather than indefinite compatibility layers. Never deploy destructive migrations without tested recovery and an explicit plan for concurrent writes. Code rollback does not reverse committed transactions. Feature flags must be server-enforced and must not expose incomplete functionality.

After deployment verify version, readiness, critical journeys, database health, event delivery, errors, and provider callbacks. Pause rollout or disable affected capability if acceptance checks fail.

## 11. Event pipeline and background job operations

Monitor outbox age, publish failures, consumer lag, retries, dead letters, poison messages, scheduled-job lateness, and replay progress. Runbooks define safe retry/backoff, idempotency verification, dead-letter inspection/redrive, schema mismatch handling, poison-message quarantine, checkpoint recovery, event-gap detection, snapshot reconciliation, and tenant-scoped replay.

Never delete dead letters merely to clear a dashboard. Redrive must revalidate event identity/schema, authorization context, idempotency, and whether the side effect already occurred. Delivery status is not business transaction status.

## 12. Provider outage and degraded-mode operations

For each enabled provider define owner, status source, support route, contract limits, quota/cost thresholds, timeout/retry policy, circuit breaker, queue policy, reconciliation path, and customer message.

Preserve independent private workflows during outage. Mark dependent workflows pending, unavailable, or needing reconciliation. Do not fabricate confirmation or settlement. Stop retries when they risk duplicate external effects. Manual workarounds require approval, audit, and reconciliation. Payment uncertainty must not trigger another collection attempt or a paid status until authoritative state is reconciled.


### 12.1 Subscription billing callback reconciliation and entitlement drift

This runbook applies only to Pharmalink's own customer subscription/service billing. It does not authorize or define customer business transactions. Specification 20 §10.1 remains authoritative for entitlement lifecycle and decision ownership; Specification 21 remains authoritative for provider integration contracts.

Monitor the complete reconciliation chain as separate states: provider notification received, signature/authenticity and replay checks completed, provider event durably recorded, billing agreement/reference correlated, authoritative provider state checked where required, internal billing decision recorded, entitlement version transitioned by its authorized service, and downstream enforcement confirmed. Receipt, HTTP acknowledgement, or successful webhook processing is not proof that an agreement is paid or that an entitlement changed.

The alert registry entries for these signals must reference the corresponding Specification 11 §12.1 objective ID/version, the precise signal/query version, provider and environment scope, severity, missing-data behavior, primary and backup owner, escalation route, runbook, and safe degradation condition. Where a signal is an operational-risk control rather than an approved SLI, identify it explicitly as such and record its approving owner. A dashboard tile without a registered signal and accountable response path is not an operational control. Alert configuration changes remain subject to §6.1 provenance, review, drift detection, and rollback requirements.

The operational dashboard and alert registry must expose, at minimum:
- oldest unprocessed notification age and backlog by provider/environment;
- invalid signature, replay, duplicate, unknown-event and correlation-failure counts;
- events whose provider reference, customer agreement, amount, currency, or billing period do not reconcile;
- events received out of order or superseded by a newer agreement/entitlement version;
- unresolved provider timeouts or ambiguous external outcomes;
- time between an authorized entitlement decision and enforcement confirmation across API, sessions, workers, integrations and caches;
- entitlement versions that differ between the authoritative decision record and a downstream enforcement point;
- manual review items, age, assigned owner and next escalation.

On an anomaly, preserve the original provider event identity and evidence, stop unsafe automatic entitlement mutation for the affected agreement, and reconcile against the authoritative agreement and provider state using the approved integration contract. Do not discard an event because it is duplicated or stale; classify it as duplicate, superseded, invalid, disputed, or awaiting evidence and retain the decision trail. Do not replay a callback as a new payment, create a second collection attempt, or infer fraud/security compromise from a billing dispute alone.

If entitlement state is uncertain, keep the last verified decision as historical evidence but do not treat a stale cache or callback as a current grant. Route the affected agreement to an accountable billing/entitlement reviewer. Apply only an independently authorized, capability-specific restriction after the agreement, effective time, notice and review path are verified. Preserve unrelated tenant capabilities and lawful retained-record/export access unless a separate evidenced security or legal decision applies. A recovery or replay must reconcile provider events, billing agreement state and entitlement versions before affected enforcement paths are released.

**Required acceptance tests:**

1. A provider callback acknowledged at the transport layer but not reconciled is shown as pending, never as a paid agreement or completed entitlement transition.
2. Duplicate event identity produces one reconciliation outcome; replay cannot create a second billing decision or entitlement version.
3. An out-of-order callback cannot overwrite a newer reconciled agreement or entitlement version.
4. Invalid signature, replay, unknown provider reference, or mismatched agreement details are quarantined for review and cannot mutate entitlement state.
5. A provider timeout or ambiguous response remains unknown until authoritative reconciliation; it does not trigger another collection attempt.
6. A mismatch between authoritative entitlement version and any downstream enforcement point raises an owned alert and prevents stale authorization from being treated as current.
7. A billing dispute does not automatically create a security incident, fraud finding, tenant-wide suspension, membership revocation, or data deletion.
8. A capability-specific entitlement restriction preserves unrelated capabilities and lawful retained-record/export paths unless a separate evidenced restriction applies.
9. Restore/replay reconciles provider inbox evidence, billing agreement state and entitlement versions before affected workers or enforcement paths resume.
10. Every manual correction records actor, authority, evidence, before/after versions, affected capability, effective time, customer notice/review path and verification.
11. Every billing/entitlement alert maps to a versioned registry entry with a valid objective ID/version or an explicitly approved operational-risk control, and has a reachable primary/backup owner and executable runbook.
12. A missing, stale, disabled, or drifted signal cannot be displayed as healthy; it produces an unknown/telemetry-fault state and an owned escalation under §6.1.


## 13. Continuity and capacity

Maintain continuity plans for database/storage/event broker/cloud/DNS/certificate/provider outages, operator-access loss, and compromised deployment credentials. Monitor database connections/storage, CPU/memory, worker saturation, queue growth, file storage, API quotas, and egress. Define safe throttling and admission controls. Prioritize transaction correctness and tenant isolation over nonessential features; public discovery or analytics may be paused while private authoritative operations recover.

## 14. Operational runbooks required before launch

Maintain tested runbooks for deployment/verification/rollback, migrations, backup/restore, incident severity/escalation/communications, security/privacy incidents, tenant isolation alerts, payment reconciliation, webhook validation/backlog/dead-letter/replay, event-gap recovery, scheduled-job failures, storage outages, tenant onboarding/support/export/suspension/exit, vulnerability response, emergency patching, certificates/DNS/quotas, and secret rotation.

Each runbook states prerequisites, permissions, read-only versus mutating actions, expected outcomes, verification, abort criteria, recovery, evidence, and escalation. Commands must be safe to copy and must not rely on undocumented developer knowledge.

For the backup/restore runbook, additionally execute the cross-system recovery manifest and recovery-epoch procedure in Specification 26 §§8.1 and 9.1. The runbook must identify how to fence the former primary, workers, schedulers, publishers, consumers, and webhook processors; how to hold provider side effects; how to select exact object versions; how to rebuild/reset broker checkpoints from durable outbox facts; and how to reconcile provider attempts before resumption. It must include an explicit release-to-service checklist and named approval. If the platform cannot fence stale processes or establish the state of a non-repeatable external effect, keep the affected worker/integration disabled and the affected workflow unavailable or pending reconciliation. A database restore alone is not a recovery completion criterion.

## 15. Operational acceptance tests

Demonstrate that alerts reach owners; dependency failures are detected and communicated; critical workflows fail safely; support access is scoped and expires; privileged access is audited; dead letters can be safely investigated and replayed; payment timeout remains unresolved until reconciled; failed deployment can be paused without assuming data rollback; compromised credentials/sessions can be revoked; restore is completed and business records reconciled; and owners can execute runbooks without the original developer.

## 16. Decisions required before launch

1. Who are named primary and backup owners for production, security, privacy, support, data, and regulatory escalation?
2. What support coverage hours and response commitments are actually supportable?
3. What severity thresholds and acknowledgement/response objectives can the team meet?
4. Which telemetry platform, retention, region, and access controls are acceptable?
5. Which alerts page an on-call person versus create a ticket?
6. Who has emergency authority to pause sales, inventory writes, discovery, or integrations?
7. What support access model and independent approval are feasible?
8. What provider support contracts and escalation routes exist?
9. Which customer status channels are appropriate?
10. What operational capacity and cost can the initial team sustain?

Until owners, runbooks, alerting, recovery evidence, and support boundaries exist, production release is blocked. Do not invent on-call coverage or service commitments.

## 17. Cross-document dependencies

- [Specification 10](10-security-privacy-and-threat-model.md): security monitoring and privileged access.
- [Specification 11](11-nonfunctional-requirements-and-release-gates.md): service objectives and release gates.
- [Specification 12](12-functional-product-and-production-deployability-contract.md): deployability and supportability.
- [Specification 21](21-external-integrations-and-provider-lifecycle-specification.md): provider lifecycle and outages.
- [Specification 22](22-privacy-and-personal-data-lifecycle-specification.md): privacy incident handling.
- [Specification 24](24-cross-module-transaction-and-implementation-contract.md): transaction integrity and event replay.
- [Specification 26](26-data-migration-import-export-backup-and-restoration-specification.md): backup and disaster recovery.

## 18. Tenant-data access operations and isolation incident runbook

### 18.1 Normal support diagnostics

Support should begin with customer-provided request IDs, timestamps, error codes, and non-sensitive screenshots or descriptions. Prefer diagnostics that return service health, job state, projection freshness, and safe validation outcomes without exposing pharmacy records. Confirm the requester’s identity and authority for the relevant tenant before discussing tenant-specific status. A support case does not itself grant access to the tenant's database, files, reports, or event stream.

### 18.2 Exceptional tenant-data access procedure

Where direct tenant-data access is genuinely necessary, the support case or incident record must state the business purpose, customer/tenant, exact resources or bounded query, requested actions, data classification, duration, requester, approver, and expected outcome. Grant the minimum permission, read-only by default, with re-authentication and automatic expiry. Mutating access requires a separate approved change instruction, explicit scope, before/after evidence, and customer communication where appropriate. The access system must preserve the support operator's identity and must not replace it with the customer's identity. All reads, downloads, writes, queries, and failed attempts within the privileged session are audited. The grant must be revoked immediately when the task ends or the case is closed. An independent reviewer examines the grant and activity afterward.

Emergency break-glass access is limited to containment or restoration of an active incident when normal approval is unavailable and delay would materially increase harm. It requires a named incident commander, recorded justification, smallest possible tenant/resource scope, shortest feasible expiry, immediate alert to security/operations ownership, and retrospective independent review. Break-glass does not authorize bypassing data-integrity controls, making unapproved business decisions, or hiding operator identity. If the system cannot enforce or audit the required scope, use a safer recovery method rather than granting broad database access.

This emergency path is distinct from an ordinary case-bound support.tenant_data.access grant and requires the dedicated platform.break_glass.activate permission defined in Specification 18. It cannot be used to transfer customer workspace ownership, approve a disputed successor, grant permanent customer administration, or substitute for the customer-side organization.ownership.transfer workflow. The incident commander must not approve their own post-use review; where immediate activation occurs without prior independent approval, retrospective review is mandatory and any unresolved concern is escalated to the security owner.

### 18.3 Isolation alert triage and containment

Treat any credible indication of cross-tenant disclosure, cross-branch access outside an explicit grant, tenant-context confusion in a worker/cache/realtime path, foreign-tenant mutation, or unlogged privileged access as Critical until disproven. The incident commander must:
1. preserve relevant audit, access, application, database, queue, cache, object-storage, and provider evidence with timestamps and integrity metadata;
2. identify the suspected access path, identities/service roles, affected tenant and branch scope, data classes, time window, and whether reads, exports, or mutations occurred;
3. revoke suspect sessions, grants, credentials, tokens, subscriptions, download links, and queued work as appropriate;
4. pause the affected endpoint, worker, export, subscription, cache path, or integration if isolation cannot be established; do not disable unrelated private management capabilities without evidence that they are affected;
5. prevent replay or retry from repeating an unauthorized or uncertain side effect;
6. involve security, privacy, legal/regulatory, and customer communication owners according to the incident facts; qualified review determines notification duties and timing;
7. restore only after the ownership defect is fixed, affected data is assessed, integrity is reconciled, and regression tests cover the exploit path.

Do not clear caches, queues, logs, or database state before evidence is preserved. Do not assume that the absence of a successful write proves there was no disclosure; read access, aggregate inference, and artifact download must also be assessed.

### 18.4 Operational acceptance evidence

Before production, demonstrate that support grants can be created, narrowed, expired, revoked, and independently reviewed; that a support user cannot enumerate tenant records without a grant; that impersonation is visibly labeled and preserves operator attribution; and that a simulated cross-tenant alert reaches an owner with an executable containment runbook. The test must include API, database, object storage, exports, event subscriptions, caches, background jobs, and restore operations. Record test owner, identities, scope, timestamps, expected/observed access, audit evidence, and corrective actions.
## 19. Departure, closure, and privacy-change continuity during operations

Operational continuity procedures must account for staff departure, ownership disputes, branch closure, tenant exit, privacy requests, legal holds, and recovery-point rollback. Runbooks and operational roles must not treat these as ordinary data-cleanup tasks.

### 19.1 Revocation and reassignment runbook
Provide an auditable workflow to revoke a person's tenant access, invalidate sessions/subscriptions/device grants, and prevent queued work from executing. List open tasks and responsibility-bearing records for explicit reassignment. Preserve the original actor and reassign only the current task ownership, not transaction history. If departure is part of a suspected compromise, coordinate account security and credential/device revocation independently of tenant membership changes.

### 19.2 Closure and retention runbook
Branch/tenant closure checklist must inventory outstanding operational workflows, required legal/financial records, exports, integrations, devices, public projections, access grants, retention classes, and legal holds. Closure must be idempotent and produce an evidence report. Do not use bulk cascade deletion as the closure mechanism.

### 19.2.1 Subscription restriction and entitlement-change runbook

For a billing failure, dispute, plan change or entitlement expiry, operations must verify the authoritative agreement and provider evidence, identify the exact capability IDs affected, calculate the approved effective time from the versioned agreement, and record customer notice and dispute/review route. Do not convert a payment callback directly into a tenant-wide suspension. Preserve lawful data access/export and retained-record retrieval paths unless a separate, documented security or legal restriction applies. Monitor entitlement propagation to API, sessions, workers, integrations and cached capability decisions; stale entitlement versions must be rejected at protected command execution.

### 19.2.2 Tenant offboarding and service-closure runbook

The closure operator must verify requester authority, obtain the approved offboarding manifest, confirm export recipient/scope and delivery evidence, identify outstanding operational/provider obligations, and assign every retained/deletion/processor/backup item to an owner with a review trigger. At the effective shutdown boundary, revoke ordinary access and integration credentials while retaining only specifically authorized closure, export, legal-record and dispute access. Record service-relationship closure separately from final data disposition. Do not issue a “data deleted” or “fully purged” confirmation while any required copy/processor/backup target remains pending or unverifiable. Escalate disputed ownership, unknown provider outcomes, legal holds and failed exports; never resolve them by deleting source records or silently leaving privileged access active.

### 19.3 Rights-request operations
Assign a named case owner and responsible privacy/legal reviewer, maintain a system-and-processor search checklist, track response deadlines determined by applicable law, document partial fulfillment and exceptions, and verify completion. Do not make a deadline or legal exemption up in the software; configurable deadlines and exception rules must be approved and evidenced. Deletion/restriction work must be traceable and safely retryable.

Rights-request work must be operated as a controlled case, not as an ad hoc database cleanup. For every case:
1. Assign a case owner, privacy/legal reviewer, and accountable owner for each target system or processor.
2. Record the case state and per-system work-item state separately; use Specification 22 §16.8 as the canonical lifecycle.
3. Confirm identity/authority and controller/processor responsibility before accessing or changing tenant-held data.
4. Record the search scope, systems checked, legitimate exclusions, tenant boundaries, and evidence references without copying sensitive payloads into the case.
5. Convert approved actions into bounded, idempotent jobs; retries must resume the same work item and cannot repeat an irreversible effect.
6. Track public projections, active stores, attachments/object versions, export grants/artifacts, processors/subprocessors, logs, caches/indexes, and backup expiry as distinct targets.
7. Verify outcomes independently. A submitted processor request, queued deletion job, revoked link, or expired backup schedule is not proof of completed deletion.
8. Escalate failed, overdue, disputed, or unverifiable work to the accountable owner. A case remains partially completed/restricted while a required target is outstanding; never mark it fully completed to clear an operational queue.
9. Record any retained data, legal hold, delayed backup expiry, recipient-held export, or technical limitation with scope, lawful/policy basis, access restriction, review/expiry trigger, and communication decision.
10. On restore, apply the latest case outcomes and tombstones before serving data, rebuilding projections, issuing exports, or resuming workers.

Operational dashboards must show aged open work items, processor acknowledgement/completion latency, failed retries, backup-expiry backlog, projection-withdrawal propagation, and cases approaching their legally approved response deadlines. Do not invent statutory response periods or treat an internal operational target as a legal deadline.

### 19.4 Recovery safeguard
A recovery exercise must include access/retention changes made after the recovery point, including revoked memberships and completed privacy requests. Reconcile these before tenant access, public projections, export generation, event replay, or provider side effects resume. Treat failure to reconcile as a release-to-service blocker unless an accountable incident decision documents the narrowly scoped exception and risk controls.

### 19.5 Operational acceptance
Demonstrate a departing staff member's revocation and task reassignment; branch closure without record loss; tenant offboarding/export; privacy-request completion and partial retention; legal-hold review/release; and restore followed by revocation/privacy reconciliation. Capture execution identities, evidence, expected/observed results, exceptions, and corrective actions.

Also demonstrate a rights-request case with multiple target systems, one retained item under a scoped legal hold, one delayed processor confirmation, one export grant revocation, one attachment/object-version purge, and one backup awaiting its approved expiry. Prove that the case remains partially completed until every required target has a verified terminal outcome or a documented lawful exception. Measure public projection withdrawal propagation and prove that a stale projection generation cannot be served or rebuilt after withdrawal.
## 20. Authorization revocation operations and assurance

The security behavior is defined in Specification 10 §18, with permission-policy application in Specification 18 §13 and architecture enforcement in Specification 29 §19. Production operations must make the approved revocation objectives measurable and actionable.

For each channel—API, sessions/refresh tokens, realtime subscriptions, replay cursors, offline command intake, worker queues/retries, scheduled jobs, pending approvals, support access and temporary capabilities—record the approved maximum propagation objective, measurement source, accountable owner, alert threshold, fallback behavior and evidence retained. Report both successful invalidation and delayed/failed invalidation. Do not infer effective revocation from an event being published or a cache invalidation request being accepted.

Maintain runbooks for urgent account/session/device revocation, tenant membership suspension, role/grant reduction, credential/evidence suspension, support-access termination, and suspected stale-worker execution. Each runbook must identify the authoritative state change, security epoch/version, invalidation confirmation, active process/queue checks, audit evidence, customer communication and escalation path. Where a channel cannot meet its objective, apply the documented containment action—for example, terminate the affected subscription, stop the worker queue, disable the high-risk operation, or revoke the relevant credential—rather than silently accepting stale authority.

Monitor invalidation backlog, oldest unprocessed revocation, stale authorization-version rejection, active sessions beyond objective, stale workers, queued commands denied after revocation, and any protected operation attempted with an obsolete version. A missed objective or operation completed after effective revocation is a security incident requiring evidence preservation, scope assessment and corrective action. Restore procedures must apply post-backup revocations and verify them before reopening access or workers.


## 20A. Customer data portability and business-transfer runbook

Use this runbook for tenant continuity exports, branch exports, accounting/records packages, personal-data responses, and migration/business-transfer packages. These are distinct profiles and must not be substituted for one another.

1. Register the request with a stable case/job identity; authenticate the requester and verify the exact tenant, branch and dataset scope.
2. Identify the responsible controller/record owner for each included purpose and record class. Verify source-side authority independently of workspace-owner status where those roles differ; identify third-party and legal/retention restrictions.
3. Verify the destination recipient and its authority to receive, then obtain destination-side acceptance separately from source-side disclosure authorization. A business-sale document or subscription payment alone is not sufficient proof of all required authority.
4. Freeze the package profile, dataset/field policy, source cutoff/watermark, schema version, recipient, purpose, expiry, exclusions and approval evidence. Any scope change creates a new reviewed package version.
5. Generate in an isolated encrypted staging area. Validate counts, relationships, checksums, attachment/object versions, source provenance and explicit exclusions before marking Ready.
6. Revalidate authorization at delivery. Record recipient verification, delivery channel, artifact identity, acknowledgement and any failure. Never describe a generated or downloaded package as a completed transfer without the required destination import/reconciliation evidence.
7. Import only through a quarantined destination job. Review schema/mapping compatibility, tenant/branch mapping, duplicates, ownership collisions, retention/hold markers and source lineage. Do not auto-activate imported operational facts or rewrite historical source ownership.
8. Reconcile accepted, rejected, quarantined and skipped records at both ends. Assign every unresolved item an owner and next action; obtain independent sign-off where required.
9. Keep source retention/deletion and destination adoption as separate workflows. Source deletion requires its own authority and retention review; destination acceptance does not authorize it. Record recipient-copy obligations and do not claim remote deletion of copies outside platform custody.
10. Close the runbook only when every required source, delivery, destination and reconciliation work item has a verified terminal outcome or a documented lawful exception with owner and review date.

Abort or hold the affected dataset if authority is disputed, recipient identity cannot be verified, checksums or counts mismatch, the snapshot boundary is unprovable, schema mapping changes materially, cross-tenant/branch references appear, or a required legal/privacy decision is missing. Preserve evidence and the existing access boundary; do not resolve a failed transfer through direct database reparenting or manual file delivery.


## 21. Personal-data location and cross-border transfer runbook

Before enabling a hosting region, provider, support tool, analytics destination, messaging integration, backup tier, disaster-recovery site or export staging location that may store or process locally collected/obtained personal data:

1. Identify the data classes, purposes, data subjects, controller/processor roles and source collection location.
2. Identify every storage and processing location, including primary/replica/object/backup/log/index/support/telemetry/export/temporary copies, provider subprocessors, key custody and remote access.
3. Apply the Article 22(1) Ethiopia storage requirement to locally collected/obtained personal data. Do not approve a foreign storage location on the basis of a local primary database alone.
4. Assess any third-party jurisdiction processing/transfer under Articles 18–21, including applicable transfer route, protection level, safeguards, onward transfer and Authority conditions.
5. If sensitive personal data would be transferred cross-border, verify prior Authority approval required by Article 22(3) before enabling the path.
6. Record the legal/privacy review, exact source clauses, Authority decision/approval where required, provider contract, region configuration, technical evidence, effective date, expiry/review date and accountable approver.
7. Test failover, backup restore, support access, retry, telemetry and export paths to ensure they cannot route the data through an unapproved location.
8. Monitor provider/subprocessor or region changes. A provider's silent region change, new subprocessor or backup relocation triggers review and may require immediate suspension of the affected data flow.

If location, transfer basis, provider custody or required approval cannot be established, block the affected personal-data flow and keep the relevant integration/capability disabled. Do not block unrelated local private management that does not depend on that flow. Preserve evidence and escalate to the privacy/legal owner; do not make an unsupported compliance claim.

## 22. Regulatory evidence and policy operations

Operations must maintain a controlled register of regulatory instruments, standards, product classifications, establishment evidence types, professional scopes, delegations, approval decisions and action-policy versions. Each entry records jurisdiction, issuer, source URI/document identity, exact clause/list, language, publication/effective dates, retrieval/review date, supersession status, reviewer, evidence checksum where available and next review trigger.

Operational controls:
- alert on upcoming evidence expiry and policy review dates;
- suspend only dependent regulated actions when evidence expires, is revoked, becomes disputed or its source is superseded;
- preserve private drafts and unrelated management functions where safe;
- reconcile regulator verification outages without converting unavailable into valid;
- retain prior policy/evidence versions and decision audit trails;
- require reviewed migration when a classification list or standard changes;
- monitor public outputs for stale approvals and suppress affected content on withdrawal/expiry;
- maintain a legal/regulatory escalation owner and documented manual review route.

A successful software verification check is not a regulator decision. Do not describe an uploaded document as independently verified unless the authoritative issuer/source and verification method support that claim. See Specification 09 §6.3.

## 23. Regulatory source currency and regional authority monitoring

Regulatory source monitoring must distinguish a publication index from an authoritative, current operational rule. Record the exact instrument/document version and its issuing authority; do not automatically ingest a new PDF or index entry into an allowlist or policy engine.

For non-English controlling instruments, preserve the original source and record the translation/review provenance. Machine translation or an unofficial summary may support discovery but cannot be the sole basis for enabling a regulated action.

Regional licensing and enforcement evidence is jurisdiction-specific. The Addis Ababa licensing pathway must not be copied into Amhara or another region without evidence. For each launch geography, assign an accountable reviewer to confirm competent authority, current instruments, local service process, source verification route and change-notification channel.

When a source is unavailable, contradictory, untranslated, superseded or not confirmed for the launch jurisdiction, preserve the last approved evidence record for historical audit but do not use it to authorize a new or delayed regulated action. Escalate for qualified review; do not infer continued validity from the absence of a new publication.

## 24. Service identities, credential lifecycle, and rotation assurance

This section governs non-human identities used by application services, background workers, scheduled jobs, deployment automation, database access, storage, observability, and external-provider adapters. It complements Specification 10 §§7–8 and Specification 29 §§2, 10.3, and 11. A service identity is a security principal, not a shared password or an implicit extension of the human who initiated a task. Its inventory and lifecycle evidence must map to CRF-SVC-001 in the [Physical Record Reconciliation Register](physical-record-reconciliation-register.md); key, certificate, issuer-trust and independent recovery trust-anchor metadata must map separately to CRF-KEY-001. The register stores references and evidence only, never secret or private-key material.

### 24.1 Identity inventory and ownership

Before production, maintain a version-controlled or otherwise access-controlled identity register. Each entry records:
- stable identity name and immutable provider/principal identifier;
- owning service, workload, environment, and accountable human owner;
- permitted resources, actions, tenant scope (if any), and network boundary;
- credential or federation mechanism, issuing authority, storage location reference (never the secret value), and rotation/revocation method;
- creation, last-use, last-review, expiry or rotation policy, and retirement evidence;
- downstream dependencies and recovery/rollback procedure.

Use distinct identities for production, staging, development, CI/CD, migrations, scheduled jobs, workers, provider callbacks, and support tooling. Do not reuse a production identity in a lower environment. Do not share one credential among unrelated workloads or operators. Human access uses individual accounts and attributable sessions; a workload identity must not be used for interactive human login.

### 24.2 Least privilege and credential form

Prefer short-lived workload federation or provider-issued scoped tokens over long-lived static secrets where supported. Where static credentials are unavoidable:
- store them only in an approved secrets manager or protected deployment secret facility;
- never commit them to source control, container images, build artifacts, logs, tickets, chat, or client bundles;
- restrict retrieval to the exact workload and environment that needs them;
- prohibit plaintext environment dumps and diagnostic endpoints;
- document the owner, rotation interval or event trigger, revocation path, and dependency impact;
- use separate credentials for read-only monitoring, application writes, schema migration, backup, and restore where feasible.

Database migration and break-glass credentials are not application runtime credentials. Runtime services must not possess schema-owner, unrestricted backup, cloud-account administrator, or general secret-manager administrator authority. Workers receive their own narrowly scoped service identity and never inherit a human user's permissions.

### 24.3 Rotation and revocation procedure

A planned rotation is a controlled change with an owner, change record, affected-service inventory, validation plan, and rollback boundary. The runbook must:
1. identify the credential and all consumers from the identity register;
2. create or obtain the replacement through the approved issuer without exposing its value to operators unnecessarily;
3. grant the replacement only the existing approved scope (scope expansion is a separate reviewed change);
4. deploy or bind the replacement to the intended workload and verify authentication, authorization, and health;
5. confirm successful use of the replacement across all consumers and environments in scope;
6. revoke the old credential, invalidate derived sessions/tokens where supported, and verify rejection;
7. inspect authentication and authorization telemetry for unexpected use of either credential;
8. record timestamps, operator, approver where required, affected workloads, verification evidence, exceptions, and completion state.

For suspected compromise, do not wait for the normal rotation window. Contain the affected identity, revoke or disable it, invalidate associated sessions/tokens, assess dependent workloads, preserve relevant evidence, and issue a replacement only after scope and ownership are verified. If immediate revocation would interrupt a critical recovery path, the incident commander must document a narrowly bounded compensating control and expiry; this is not permission to retain a compromised credential indefinitely.

Rotation must not silently broaden privileges, change tenant scope, or make a provider callback trusted merely because it authenticates. Provider signature validation, event correlation, replay protection, and domain authorization remain separate controls.

### 24.4 Deployment, recovery, and audit requirements

- Secret values are injected at runtime through the approved secret facility; they are not embedded in source, build output, frontend configuration, logs, or backup manifests.
- Access to retrieve, create, rotate, reveal, export, or revoke secrets is individually attributable and audited. Audit records identify the secret reference and action, not the secret value.
- Secret-manager outages fail closed for new privileged operations. Services may continue only with already-issued credentials whose validity and scope can still be established.
- Restore and failover procedures must re-establish workload identity, issuer trust, key references, certificate validity, and environment separation before resuming workers or provider dispatch.
- A recovery environment must not inherit production credentials by copying application configuration wholesale. Any controlled production recovery identity is separately provisioned, approved, time-bounded, and audited.
- Logs, traces, crash reports, metrics labels, and support bundles must redact tokens, passwords, private keys, authorization headers, session cookies, and provider secrets before persistence. Redaction is tested at ingestion boundaries, not left solely to dashboard display.
- Rotation and revocation events are correlated with deployment versions, service health, authentication failures, and incident records. Clock synchronization and trusted timestamp provenance are required for meaningful event ordering.

### 24.5 Required operational acceptance tests

1. A production workload cannot authenticate using staging, development, CI, or another service's credential.
2. A workload identity cannot obtain permissions beyond its registered resource/action scope; a worker cannot inherit a human actor's permissions.
3. A planned rotation succeeds without exposing the secret value in source control, build artifacts, logs, traces, support bundles, or operator-facing output.
4. After rotation, every registered consumer uses the replacement and the former credential is rejected; an unregistered consumer is detected rather than silently retained.
5. Emergency revocation invalidates or fences active derived credentials and prevents queued work from using stale authority at its next authorization boundary.
6. A rotation that changes permissions or tenant scope is rejected unless separately approved and recorded as a policy change.
7. Restore/failover cannot resume privileged workers or provider dispatch until the correct environment identity and current credential policy are verified.
8. Synthetic secret values placed in representative headers, exceptions, callback payloads, and configuration errors are absent from persisted logs, traces, metrics, and support exports.
9. Secret-manager unavailability does not cause a service to fall back to a hard-coded, default, stale, or lower-environment credential.
10. Identity inventory review identifies ownerless, unused, expired, over-scoped, and unknown credentials; each finding has a tracked disposition before production approval.

**Release gate:** production approval requires a complete identity inventory for every deployed workload, successful rotation/revocation drill evidence, tested redaction, and named operational ownership. A documented policy without evidence from the deployed configuration does not satisfy this gate.
