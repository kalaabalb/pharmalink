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


## 20. Customer data portability and business-transfer runbook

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
