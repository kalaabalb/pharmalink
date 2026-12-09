# 11 — Non-functional requirements, verification, and release gates

**Status:** Draft — measurable targets remain to be validated.

## 1. Purpose

A feature is not complete because its happy path works. Every release must meet defined requirements for correctness, security, performance, accessibility, reliability, recoverability, and supportability.

## 2. Correctness and integrity

- Financial calculations use exact arithmetic and explicit currency.
- Stock-affecting operations have a defined atomicity boundary.
- Every command that may be retried has an idempotency strategy.
- State transitions are validated server-side.
- Historical finalized records are corrected through linked records, not silent mutation.
- Derived projections can be rebuilt from authoritative data.
- Time-sensitive assertions carry source and freshness metadata.
- No unverified data is presented as verified.

## 3. Performance and responsiveness — `NFR-PERF-001`

Define targets by user journey and device/network class rather than one global number. Measure:
- initial app load and return-to-app time;
- common read and write latency;
- search latency;
- time to receive subscribed updates;
- reconnect and replay completion;
- large catalogue and report behavior;
- low-memory and low-end-device performance.

Targets must be selected from field research and measured under representative Ethiopian connectivity and device conditions. Avoid expensive client-side refresh loops. Event subscriptions should update only affected views and must not cause unnecessary rendering or battery use.

## 4. Reliability and resilience — `NFR-REL-001`

- Define availability objectives for core operations and public discovery separately.
- Define behavior during database, event transport, identity, payment, messaging, and map-provider outages.
- Make external dependencies non-authoritative unless explicitly designated as the source of truth.
- Use bounded retries with backoff and idempotency.
- Provide operational visibility into queues, failed events, stale projections, and reconciliation mismatches.
- Avoid a single provider failure causing silent corruption or false success.
- Degraded mode must be explicit to the user and must not bypass authorization or transaction invariants.

## 5. Accessibility and localization — `NFR-A11Y-001`

- Support keyboard navigation and screen-reader semantics for primary workflows.
- Use readable contrast, scalable text, clear focus states, and non-color-only status indicators.
- Plan for English and Amharic at minimum as a discovery requirement; launch language scope remains to be validated.
- Separate translated labels from canonical data and legal text.
- Define locale, currency, number formatting, date/time, and calendar behavior explicitly.
- Do not assume all users use the same calendar or date-entry convention.
- Ensure errors and offline states are understandable and actionable.

## 6. Backup, recovery, and continuity — `NFR-REC-001`

Before launch:
- define recovery time and recovery point objectives by service/data class;
- document backup frequency, retention, encryption, and access controls;
- verify restore procedures in an isolated environment;
- validate restored data integrity and event replay consistency;
- test loss of a device and loss of a service component;
- define tenant export and exit procedures;
- assign operational ownership and escalation contacts.

A backup is not considered valid merely because a backup job succeeded. A restore test must prove recoverability.

## 7. Migration and clean replacement

When replacing an existing implementation:
1. Inventory current schemas, data, integrations, user-visible behavior, and legal retention obligations.
2. Identify authoritative data and obsolete/duplicate records.
3. Define mapping, transformation, rejected-record handling, and provenance.
4. Create a verified backup and test restoration.
5. Run migration rehearsal against representative data.
6. Compare counts, totals, relationships, constraints, and business invariants.
7. Reconcile exceptions with an accountable owner.
8. Define a controlled cutover and rollback/recovery decision.
9. Remove obsolete code/contracts only after the new implementation is verified and required records are preserved.
10. Do not retain compatibility layers merely to avoid making a clean transition.

## 8. Test strategy — `NFR-VERIFY-001`

Required test layers:
- unit tests for domain rules and state transitions;
- property-based tests for arithmetic, inventory invariants, and idempotency where appropriate;
- integration tests for transaction boundaries, outbox publication, and external-provider adapters;
- contract tests for event schemas and API authorization;
- end-to-end tests for normal, alternate, and failure workflows;
- adversarial security tests for tenant isolation and privilege escalation;
- offline/reconnect tests for duplicates, ordering, gaps, expiry, and conflict outcomes;
- migration and restore tests;
- accessibility and localization checks;
- performance tests on representative low-end devices and constrained networks.

Negative tests are mandatory. Tests must prove that prohibited actions fail, not only that permitted actions succeed.

## 9. Release gates

A release cannot be approved until:
- scope and acceptance criteria are reviewed;
- all high-severity security findings are resolved or formally accepted by an accountable owner;
- tenant and branch isolation tests pass;
- regulated workflows have required legal/regulatory review;
- data collection, privacy notices, retention, and processor arrangements are approved;
- event delivery and missed-event recovery are tested;
- offline behavior is documented and tested;
- backup restore and migration verification pass;
- support, monitoring, incident response, and rollback/recovery are ready;
- public claims match actual verification and freshness capabilities.

## 10. Migration, backup, and recovery evidence

The detailed control model is defined in [Specification 26](26-data-migration-import-export-backup-and-restoration-specification.md). Release evidence must demonstrate controlled import and opening-balance reconciliation, usable tenant export, protected backups, and an end-to-end restore exercise. A configured backup job without a successful restore test does not satisfy this gate.

## 11. Operational readiness and incident response

The operating model, ownership register, alerting, severity model, support-access controls, event/provider runbooks, and post-deployment verification are specified in [Specification 28](28-production-operations-incident-response-and-service-continuity-specification.md). This is a blocking production gate: the team must demonstrate that named owners can execute the runbooks, not merely that documents exist.

## 12. Numeric targets still open

The cross-cutting ownership and closure status for service objectives, capacity assumptions, and recovery targets is tracked as DQ-006 in [Specification 04 §9](04-risks-and-open-questions.md). This section remains authoritative for the measurement and approval evidence; the register does not supply or imply numeric targets.

Do not invent service-level objectives. Establish targets after user research, representative device/network measurements, architecture evaluation, and cost analysis. At minimum, set:
- p50/p95/p99 latency for critical journeys;
- event delivery and replay objectives;
- service availability objectives;
- maximum stale availability age;
- offline queue maximum age;
- recovery time and recovery point objectives;
- backup restore verification frequency;
- security incident acknowledgement and response targets.


### 12.1 Service-objective decision record and measurement contract

The numeric targets in this section are intentionally unresolved; this subsection defines the evidence required to approve them without inventing values. Maintain one versioned objective record for each production service class and critical user journey. Each record must contain:

- **Identity and scope:** objective ID/version, service or journey, included endpoints/dependencies, tenant/cohort scope, environment, exclusions, and accountable owner.
- **Indicator definition:** numerator, denominator, event source, sampling method, measurement window, aggregation rule, and treatment of retries, client disconnects, planned maintenance, and dependency failures. A metric name without a reproducible calculation is not an SLI.
- **Target and rationale:** approved threshold, target window, error-budget policy where applicable, user-impact rationale, representative pilot/load evidence, cost implication, and approving authority.
- **Operational response:** warning and paging thresholds, alert owner and backup, acknowledgement/escalation expectation, linked runbook, customer communication rule, and capability-level degradation or stop condition.
- **Review lifecycle:** effective date, review cadence, evidence link, change history, and conditions that trigger recalibration. A target cannot be silently weakened after an incident.

At minimum, objective records must separately address critical user-journey availability and latency; API and database saturation; event/outbox delivery and consumer lag; scheduled-job completion; backup freshness and restore-test age; recovery time and recovery point by data class; authorization-revocation propagation by channel; and external-provider uncertainty where a provider is enabled. Do not combine unlike indicators into one average or allow a healthy public/read-only surface to mask failure of a critical authenticated journey.

Recovery objectives must be stated per data class and service dependency, not as one system-wide promise. The record must identify the authoritative recovery point, acceptable data-loss window, maximum restoration duration, measurement start/stop events, required reconciliation work, and evidence from a representative restore exercise. If an objective has not been approved or demonstrated, label it unresolved and treat the corresponding production claim as blocked.

Before production approval, run at least one alert-routing exercise for each critical alert class and a service-objective review using representative load and pilot observations. Verify that each alert reaches an accountable owner, links to an executable runbook, and produces an auditable acknowledgement and resolution record. Synthetic checks must distinguish a genuinely usable critical journey from a process that merely returns HTTP success.

**Acceptance tests:**

1. Every production SLI can be independently recalculated from documented source signals and its recorded measurement window.
2. A missing, stale, or inaccessible telemetry source marks the objective as unknown; it is not reported as healthy.
3. A critical alert routes to its named primary or backup owner and records acknowledgement, escalation, and resolution.
4. A service objective cannot be marked approved without its scope, calculation, evidence, owner, approver, and review date.
5. Recovery claims are blocked when a representative restore has not measured both elapsed recovery time and recovered data point.
6. Separate critical journeys cannot mask one another through aggregate availability or latency reporting.
7. A material change to dependencies, data class, architecture, or pilot load triggers review of affected objectives before release.
8. Unapproved or unmeasured objectives cannot be represented in customer-facing SLA or availability claims.

Specification 28 §6 owns operational alert thresholds and runbooks; this section owns the evidence and approval record required for the release gate. Both records must reference the same objective IDs and versions.


## 13. Canonical release-gate evidence record

Every gate decision must be recorded in one durable, versioned release-gate record. A checklist, deployment log, chat approval, ticket status, or capability flag is supporting evidence; none is a substitute for this record. The record is the authoritative decision for one exact gate, environment, release candidate, and scope. It references the source evidence and governance decisions rather than copying them into a competing approval register.

### 13.1 Required record fields

Each record must contain:

- **Identity:** immutable gate-record ID and version; gate type; decision status; created/decided timestamps; effective time; supersedes/superseded-by references; and durable location.
- **Exact subject:** product/release identifier; source commit; immutable build/artifact digest; application version; schema and migration-set version/digest; configuration and infrastructure revision; schema/lifecycle registry version and digest where applicable; target environment; and deployment region/account identity where relevant.
- **Scope:** included capability IDs and versions; excluded/deferred/paused capability IDs; tenant/cohort and geography boundaries where applicable; explicitly excluded workflows; and the exact change being authorized.
- **Gate evidence:** requirement/gate IDs; evidence artifact references and immutable digests; test-run IDs, suite/version, environment, result and timestamp; security/review findings and disposition; migration/recovery/operational evidence references; known limitations; unresolved risks; and evidence freshness or expiry boundary.
- **Governance linkage:** applicable Specification 03 decision IDs, versions and statuses; approved scope decision; applicable privacy/retention schedule IDs and versions; recovery evidence/checkpoint and approval package; and incident decision references where incident-triggered. Use a reasoned `not applicable` entry only where the reference is genuinely unnecessary.
- **Accountability:** gate owner, accountable approving authority, evidence verifier, deployment/release actor, and specialist reviewers where applicable. Record each person's assigned role and decision timestamp. The author/implementer must not silently stand in for an independent verifier or required approver.
- **Decision:** Pass, Blocked, or Exception-approved; rationale; conditions; residual risk owner; follow-up actions; review date; and signatures/identity evidence sufficient to attribute the decision.
- **Change control:** source versions and evidence versions checked; invalidation triggers; linked change request; and the rule for re-evaluation if any bound artifact or decision is superseded.

A record is incomplete if it relies on a mutable branch name, unversioned screenshot, undocumented verbal approval, unlinked test summary, or a general statement such as “security passed.” Evidence must identify the exact artifact and result that can be independently retrieved and checked.

### 13.2 Distinct gates; no implied promotion

The following gates are separate decisions and must not be collapsed into a single “ready” flag:

1. **Schema-lock gate:** authorizes a specific schema/migration baseline for implementation or controlled migration work only after the applicable ownership, physical mapping, lifecycle, constraints, security/privacy, and recovery evidence is complete. It does not authorize staging or production deployment.
2. **Staging-verification gate:** authorizes deployment of an exact candidate to an isolated staging environment and records the test-data boundary. It does not authorize production data, production traffic, or customer use.
3. **Production-release gate:** authorizes deployment of the exact approved artifact/configuration/migration combination to the named production environment and declared cohort, after all production-blocking evidence is current and passed. A successful deployment or health check alone is not approval.
4. **Capability-activation gate:** authorizes only the listed capability IDs and versions within the approved tenant/cohort, jurisdiction, environment, and effective interval. It requires its own evidence and decision when the capability has additional legal, privacy, security, provider, operational, or user-acceptance prerequisites. A production release does not automatically activate every implemented capability.

A later gate must reference the exact upstream gate-record IDs and versions it relies on. Passing an earlier gate is necessary where specified, but never sufficient for a later gate. The backend/deployment control plane must enforce the resulting scope; documentation, UI hiding, or a manual reminder alone is not an enforcement mechanism.

### 13.3 Freshness, supersession, and invalidation

A gate decision applies only to its exact bound artifacts, scope, environment, and effective interval. Re-evaluation is mandatory before promotion or continued activation when any material bound item changes, including:

- source commit, build digest, dependency lock, application artifact, migration set, schema/lifecycle registry, infrastructure or configuration revision;
- capability scope, permission/policy version, provider contract/configuration, deployment region, tenant cohort, or jurisdiction;
- an upstream decision being rejected, deferred, expired, withdrawn, disputed, or superseded;
- a material security/privacy finding, incident, failed recovery exercise, changed service dependency, or evidence freshness boundary being reached.

The affected gate and dependent capability must return to Blocked/Paused or another explicitly safe state until the new evidence is reviewed. Do not carry a prior Pass forward by changing a label, copying a release record, or retaining an old capability flag. Preserve the historical record and create a new version/decision with explicit supersession links.

### 13.4 Exceptions and separation of duties

An exception must identify the exact requirement, artifact, environment, capability and tenant/cohort scope; why compliance is temporarily unavailable; risk owner; accountable approver; compensating controls; enforcement/fencing mechanism; effective date; expiry and review date; monitoring; remediation owner and due date; and closure or supersession evidence. An exception is not a general waiver and cannot authorize scope expansion.

No exception may waive a known tenant-isolation or privacy safeguard, bypass a required legal authority decision, permit unverified production data location, or turn missing evidence into a Pass. Where a mandatory safeguard cannot be demonstrated, the affected gate remains Blocked and the capability stays disabled or isolated. Expired, ownerless, unreviewed, or unenforced exceptions automatically cease to authorize the affected activity.

The gate owner coordinates evidence; the approving authority accepts the decision within delegated authority; the verifier independently checks evidence; and the release actor performs only the authorized deployment/activation. Record unavoidable role overlap and independent post-action review. A developer or deployment actor cannot create approval merely by executing the release.

### 13.5 Acceptance tests

1. A staging approval cannot be reused as a production approval, and a production approval cannot activate an unlisted capability.
2. A release record with a missing or mismatched build, migration, configuration, environment, scope, or evidence digest is rejected.
3. Superseding an upstream decision or changing a bound artifact invalidates dependent approvals and pauses affected activation until re-review.
4. An expired, ownerless, or un-enforced exception cannot authorize deployment or capability activation.
5. A Pass cannot be recorded when a blocking test is failed, unknown, stale, or absent; unknown is not equivalent to passed.
6. The release actor cannot approve their own gate where independent approval or verification is required.
7. A capability outside the approved cohort, jurisdiction, environment, version, or effective interval remains unavailable even when the containing application release is approved.
8. Historical gate records remain attributable and immutable; corrections create linked versions rather than rewriting prior decisions.

The evidence and approval requirements in this section supplement the technical controls in Specifications 12, 25, 26, 28 and 29. Specification 03 §4.1 remains authoritative for substantive decision status and approval scope; this section defines how a release gate binds those decisions to an exact release candidate.

## 14. Production product means deployable and operational—not a demo

The release target is a functional product that a real pharmacy organization can safely deploy and use for the approved scope. A prototype, static interface, scripted walkthrough, seeded showcase, or mocked API is not a production release.

For every capability declared available, all of the following must be true:

- **Real persistence:** data is stored in a production-grade database with defined constraints, transactions, migrations, backups, and restore procedures. In-memory state or browser-only storage is not the authoritative record.
- **Real authorization:** every read and write is enforced server-side using tenant, branch, membership, permission, entitlement, resource-state, and applicable regulated-action checks.
- **Real business rules:** stock, purchasing, sales, returns, finance, and other enabled workflows execute actual domain transactions. Totals, stock balances, and reports are derived from authoritative records, not hard-coded examples.
- **Real failure behavior:** network loss, duplicate requests, concurrent edits, provider timeouts, event gaps, expired sessions, and partial failures produce defined recoverable states. The interface must not report success before the authoritative operation succeeds.
- **Real integrations or honest exclusion:** enabled payment, messaging, identity, maps, printing, or external-data features use configured providers and tested failure handling. If an integration is not implemented, the feature is clearly unavailable; it must not simulate success.
- **Real operational controls:** production configuration, secret management, deployment process, health checks, structured logs, metrics, alerting, incident response, support ownership, and rollback/recovery procedures exist.
- **Real data lifecycle:** import, export, correction, retention, deletion, tenant exit, and migration behavior are specified and tested.
- **Real security assurance:** tenant isolation, permission boundaries, credential handling, rate limits, abuse controls, dependency review, and security tests pass.
- **Real user acceptance:** representative pharmacy staff complete end-to-end tasks using realistic devices and network conditions, with observed usability and correctness evidence.

### Demo and test data rules

- Demo fixtures and synthetic records must be isolated from production and visibly identified.
- Production must not silently fall back to mock data when an API, database, or provider is unavailable.
- A failed request must never be replaced by a fabricated success response or fake stock/financial values.
- Test accounts and sample organizations must not be mixed with real tenant data.
- No public listing, verification badge, payment status, or availability claim may be fabricated for presentation purposes.

### Minimum deployment and operations package

Before a production release, the repository must contain or reference:
1. reproducible environment setup and deployment instructions;
2. environment-variable and secret inventory with no committed secret values;
3. database schema and forward migration strategy;
4. backup, restore, and disaster-recovery runbooks with successful restore evidence;
5. production/staging separation and safe test-data policy;
6. health/readiness checks and dependency-failure behavior;
7. structured logging, metrics, alert thresholds, and dashboards;
8. event/outbox monitoring, replay, dead-letter, and reconciliation runbooks;
9. security incident, privacy incident, and service outage procedures;
10. tenant onboarding, support, export, suspension, and offboarding procedures;
11. release checklist, rollback decision criteria, and post-release verification;
12. named operational ownership and support escalation path.

A release is not production-ready merely because it deploys successfully. The deployed build must pass end-to-end acceptance, security, migration, backup-restore, observability, and operational-readiness checks.

## 15. Capability-level release status

Every feature must be assigned one explicit status: **not built**, **internal-only**, **pilot**, **production-enabled**, **paused**, or **retired**. The status must be enforced by the backend, reflected accurately in the UI, documented for support, and included in release evidence. A feature cannot be described as production-enabled while it relies on mock services, manual database edits, undocumented operator intervention, or unverified legal assumptions.


## 16. Detailed UX and accessibility acceptance

The interaction, accessibility, responsive behavior, localization, date/time/number conventions, and low-bandwidth interface requirements are detailed in [Specification 23](23-user-experience-accessibility-and-localization-specification.md). WCAG 2.2 AA is the proposed design/test baseline; the supported device matrix and language/calendar decisions remain open until user research and accessibility review.


## Architecture verification linkage

The API, database, event-delivery, deployment, and architecture-fitness requirements are specified in [Specification 29](29-application-architecture-api-database-and-deployment-contract.md). Release evidence must show that the selected architecture meets the measurable non-functional targets defined here; merely selecting a technology or drawing a topology does not satisfy a release gate.


## 17. Initial cross-cutting requirement traceability baseline

The identifiers below establish stable references for the cross-cutting non-functional requirement groups in this specification. They do **not** mean that the requirements have been approved, implemented, or verified. The individual criteria remain the bullets in the referenced sections; changes to those criteria require impact review and a requirement-version update under [Specification 30 §5.0.1](30-workflow-state-transition-and-recovery-contract.md).

| Requirement ID | Authoritative source | Related product-contract ID | Accountable requirement owner | Implementing owner | Verification method | Test/evidence status |
|---|---|---|---|---|---|
| NFR-PERF-001 | §3 Performance and responsiveness | PDC-005 | Product/technical owner — appointment pending | Client and platform engineering owners — assignment pending | Representative-device and constrained-network performance tests; journey-level measurement against approved targets | Test-case IDs, target values, execution environment and build evidence not yet assigned; not verified |
| NFR-REL-001 | §4 Reliability and resilience | PDC-005 | Technical owner — appointment pending | Platform engineering / operations — assignment pending | Failure-injection, retry/idempotency, degraded-mode, event-recovery and reconciliation tests | Test-case IDs and execution evidence not yet assigned; not verified |
| NFR-A11Y-001 | §5 Accessibility and localization | PDC-005 | Product/UX owner — appointment pending | Client engineering and accessibility reviewer — assignment pending | Keyboard and assistive-technology review, contrast/scaling checks, localization and representative-device acceptance | Test-case IDs, supported-device matrix and reviewer evidence not yet assigned; not verified |
| NFR-REC-001 | §6 Backup, recovery, and continuity | PDC-005, PDC-007 | Operations/data owner — appointment pending | Platform/data engineering and recovery operator — assignment pending | Isolated restore drill, integrity reconciliation, recovery timing and device/service-loss exercises | Test-case IDs, approved recovery objectives, execution record and artifact references not yet assigned; not verified |
| NFR-VERIFY-001 | §8 Test strategy | PDC-007 | Technical owner — appointment pending | Quality engineering and each module owner — assignment pending | Evidence review across unit, property, integration, contract, end-to-end, security, offline/reconnect, migration/restore, accessibility and performance test layers | Suite versions, stable test IDs, evidence retention location and verifier assignments not yet established; not verified |

**Closure rule:** these rows are traceability seeds, not completed verification records. Before the dependent requirement can pass a release gate, appoint the accountable and implementing owners, approve measurable targets and applicability, assign stable test-case IDs, execute the applicable tests against a recorded build/environment, retain the evidence artifacts, and record the result. Missing ownership, test identifiers, or execution evidence remains an explicit readiness gap; it must not be counted as coverage or maturity.
