# 03 — Principles and decision log

**Status:** Draft — principles proposed; D-007 records a proposed initial generic SaaS technical baseline

## 1. Project principles

**P-01 — One source of truth.** Every business fact has a defined owner. Inventory, sales, payment, catalogue and verification facts must not have competing authoritative copies.

**P-02 — Medicine identity is not stock.** A catalogue product describes what a product is. A batch/lot represents a physical supply with its own batch number, expiry, supplier, cost and quality state.

**P-03 — Stock is traceable.** Every stock change has a reason, actor, timestamp and source document where applicable. No unexplained quantity edits.

**P-04 — Financial history is immutable.** Correct completed sales, refunds and payments through traceable reversals or adjustments, not silent edits or deletion.

**P-05 — Tenant and branch boundaries are server-enforced.** Client-side filtering is not a security boundary.

**P-06 — Least privilege.** Role templates are presets; explicit permissions and scope govern authorization.

**P-07 — Event-driven live updates.** Clients subscribe to relevant changes. Avoid routine polling for unchanged state. Scheduled work remains appropriate for reminders, reconciliation, cleanup and periodic checks.

**P-08 — Reliable event publication.** Business changes and event-outbox records should commit consistently. Consumers must tolerate duplicate delivery and retries.

**P-09 — Explicit offline behavior.** Define allowed actions, local durability, idempotency, conflict rules, sync status and recovery. Offline clients cannot claim globally current stock.

**P-10 — No unnecessary legacy compatibility.** Replace obsolete contracts and implementations after required data migration and verification. Do not retain broken behavior through permanent fallbacks, duplicate APIs or parallel V1/V2 systems. This does not authorize data loss or removal of legally required records.

**P-11 — Permission-aware AI.** AI uses authorized data, identifies sources and reporting periods, distinguishes fact from inference, and does not invent figures or make clinical decisions. Actions require permission, confirmation and audit.

**P-12 — Availability is time-bounded.** Public availability must include freshness and degrade to stale/unknown when confirmation is no longer reliable.

**P-13 — Regulatory and clinical boundaries.** The platform is not a pharmacy, prescriber or regulator. Regulated capabilities require jurisdiction-specific review.

**P-14 — Localization is foundational.** Language, script, calendar, currency, low bandwidth and device constraints belong in domain and UX design.

**P-15 — Modular monolith is the initial architecture hypothesis.** Keep clear domain boundaries in a coherent initial backend. Extract services only for demonstrated reasons.

## 2. Initial decisions

### D-001 — Pharmalink working name
- Status: Provisional
- Decision: Use Pharmalink in project documents.
- Consequence: Not trademark, domain or legal-name clearance.
- Revisit after brand and name checks.

### D-002 — Three connected product surfaces
- Status: Proposed
- Decision: Specify Pharmacy Operations, Public Discovery and Platform Operations separately over shared domain services and security controls.
- Rationale: Different actors and permissions; shared pharmacy, branch, medicine and availability facts.

### D-003 — Modular monolith first
- Status: Proposed
- Decision: Begin with modular domain boundaries rather than premature microservices.
- Revisit if workload, team topology or isolation requirements justify extraction.
- **Clarification (2026-12-10):** D-003 is a topology hypothesis only. It does not select a backend framework, frontend, database engine, hosting provider/region, event broker, API transport, deployment topology, or service boundary beyond the proposed initial shape. It grants no implementation authority. Those selections remain subject to DQ-002 evidence and the authorized decision record; DQ-002 is now Evidence pending: D-007 records a proposed initial candidate, while product-owner acceptance, security review, and architecture-fitness evidence remain outstanding.

### D-004 — Event subscriptions over routine polling
- Status: Proposed
- Decision: Use server-pushed events where useful; choose WebSockets, SSE, push or another mechanism per interaction.
- Qualification: Events do not replace initial loads, reconnect reconciliation, scheduled jobs or integrity checks.
- **Clarification (2026-12-10):** D-004 establishes a preference for change-driven client updates, not a selected transport or event infrastructure. It does not choose WebSockets, server-sent events, mobile push, a broker, durable delivery semantics, replay storage, ordering guarantees, or deployment topology. Those remain subject to DQ-005 evidence and an authorized decision record; DQ-005 remains Deferred. Any future design must preserve server-side authorization, reconnect reconciliation, bounded delivery, and a durable source of truth.

### D-005 — Clean replacement
- Status: Proposed
- Decision: Replace obsolete features and contracts after migration and verification.
- Qualification: Preserve required records; retain safe recovery and audit history.

### D-006 — Discovery is not a reservation
- Status: Proposed
- Decision: Initial public discovery communicates freshness-qualified availability, not guaranteed reservation or sale.
- Revisit only after regulatory and operational assessment.


### D-007 — Initial generic SaaS technical baseline
- **Status:** Proposed — initial candidate selected for evaluation; not an approved implementation baseline.
- **Decision owner:** Product owner for product-level direction; technical owner for architecture acceptance. The independent product owner may accept this bounded baseline. Required independent security/privacy review remains separate.
- **Scope:** Generic SaaS foundation only: account authentication, organization membership, tenant boundary enforcement design, platform administration, service entitlements for the SaaS itself, audit infrastructure, and generic operational services.
- **Proposed baseline:**
  1. **Topology:** modular monolith with explicit module boundaries; one deployable application initially. Do not split into microservices without measured operational or scaling justification.
  2. **Backend/runtime:** TypeScript on Node.js 24 LTS, using Fastify for the HTTP application. Keep business logic independent of HTTP handlers and framework adapters.
  3. **Web client:** React with TypeScript, built with Vite. The browser is an untrusted presentation client; authorization and authoritative state remain server-side.
  4. **Persistence:** PostgreSQL as the authoritative transactional database. Use versioned migrations and database constraints; do not treat ORM validation as a substitute for database integrity.
  5. **API:** versioned REST/JSON for commands and queries. Validate inputs at the boundary, use stable error contracts, and make state-changing requests idempotent where retries are possible.
  6. **Asynchronous work:** begin with a database-backed transactional outbox and a separately runnable worker only for generic platform events and retryable platform tasks. Do not introduce a standalone broker until measured throughput, isolation, or operational requirements justify it.
  7. **Realtime:** retain the product preference for change-driven updates, but do not select SSE, WebSockets, push, broker, replay, or delivery guarantees here. DQ-005 remains a separate decision.
  8. **Packaging/deployment shape:** OCI-compatible containers. Provider, hosting region, managed-service selection, data residency and production topology remain unselected under DQ-003 and the relevant privacy/security reviews.
- **Rationale:** This is a conventional, maintainable TypeScript/PostgreSQL stack with a small initial operational footprint, strong relational integrity, and clear separation between client, API, application logic and persistence. Fastify keeps the HTTP layer relatively small; React/Vite avoids coupling the client build to a server-rendering platform before such a need is evidenced.
- **Alternatives considered:** NestJS (more prescribed structure, but additional framework conventions); Next.js (useful if server rendering becomes a validated requirement, not needed for the generic authenticated control plane); separate microservices and a dedicated message broker (higher operational burden without current workload evidence); document database (weaker fit for relational membership, authorization and transactional control-plane records).
- **Explicit exclusions:** This decision does not authorize or specify medicine, product, procurement, dispensing, inventory, sales, payment, distribution, clinical or other domain-operational modules or workflows. Those remain outside the permitted implementation scope.
- **Validation still required:** verify supported runtime/framework versions at implementation start; prototype generic authentication/session and organization-membership paths; assess PostgreSQL operational fit; complete threat modelling and independent security review; determine hosting/data location and privacy posture; record measurable performance and recovery evidence.
- **Implementation boundary:** candidate selection is not permission to process real personal data, lock a production schema, deploy production services, or enable excluded capabilities. Generic code may proceed only within separately approved non-production boundaries and after tenant-isolation requirements are concretely designed and tested.
- **Revisit triggers:** runtime support lifecycle changes; measured performance or team-maintenance evidence; a demonstrated need for server rendering, a broker, service extraction, or another database; material changes to hosting/data-location constraints.


### D-008 — Shared-schema tenant-isolation enforcement baseline
- **Status:** Proposed — enforcement architecture selected for evaluation; not approved for production or schema lock.
- **Decision owner:** Product owner for bounded product direction; technical owner for architecture acceptance. Independent security verification remains required.
- **Scope:** Generic SaaS organization/tenant and branch-scoped platform records only. This is a control-plane security design; it does not authorize domain-operational capabilities.
- **Selected candidate:** One PostgreSQL database with shared schemas and shared tenant-owned tables, using a mandatory `tenant_id` on every tenant-owned row. The application service layer and PostgreSQL Row-Level Security (RLS) enforce tenant scope as independent, cumulative controls.
- **Request trust boundary:** The authenticated principal is resolved from the server-validated session. The active tenant is accepted only after the server verifies that the principal has an active membership and the required permission in that tenant. A client-supplied tenant identifier is a selection hint, never an authorization claim. Branch scope is likewise resolved and checked against the authorized tenant and membership.
- **Database enforcement:** Tenant-owned tables must have non-null tenant identifiers; tenant-scoped uniqueness and relationships use composite keys/foreign keys that include `tenant_id`. RLS policies must fail closed when transaction tenant context is absent or invalid. Apply RLS to every tenant-owned table and use `FORCE ROW LEVEL SECURITY` where supported and appropriate. The runtime application role must not own protected tables and must not have superuser or `BYPASSRLS` privileges. Migrations and tightly controlled maintenance use separate credentials unavailable to application requests.
- **Transaction context:** Set tenant context transaction-locally for every request/job transaction, after authorization and before tenant queries. Do not rely on connection-session state in a pooled connection. Missing context must yield no tenant rows and must reject tenant writes.
- **Reference integrity:** Every tenant-to-tenant relationship must prove same-tenant ownership at the database boundary, not merely by an application pre-check. Globally owned platform records are explicitly classified and accessed through narrow platform interfaces; they must not become an implicit cross-tenant join path.
- **Non-request execution:** Background work carries an immutable tenant scope and actor/service identity, then revalidates authorization/policy at execution. Global maintenance work uses a separate, explicitly scoped service identity and enumerated operation; no generic "all tenants" application credential. Retries preserve tenant scope and idempotency.
- **Secondary boundaries:** Cache keys, object paths, search documents, event topics/subscriptions, notification fan-out, exports and support tooling must include and enforce tenant scope. Tenant IDs are not secrets and are not sufficient authorization. Realtime channels are notification-only; each connection and event is authorized, and clients reconcile through the scoped API.
- **Privileged support:** Platform operators do not receive routine tenant-data access. Exceptional access requires a tenant-specific, purpose-bound, time-limited grant, independent approval where appropriate, audit evidence and automatic expiry/revocation. No broad support bypass role is part of the baseline.
- **Restore and portability:** Tenant exports are generated from a verified tenant-scoped snapshot/query boundary and cannot accept arbitrary cross-tenant selectors. Restore procedures must preserve tenant identifiers and constraints, rebuild/reconcile tenant-scoped derived data, and prove isolation before restored services are exposed.
- **Options considered:** (1) shared database/shared schema with application-only filtering — rejected because one missed predicate can expose another tenant; (2) shared schema plus RLS and application authorization — selected candidate for lower operational complexity with layered enforcement; (3) schema-per-tenant or database-per-tenant — deferred because provisioning, migrations, connection management, backup/restore and fleet operations add complexity before customer isolation or scale evidence requires it. Revisit if contractual, regulatory, residency, noisy-neighbour, scale or recovery requirements justify stronger physical separation.
- **Required adversarial verification:** prove isolation for reads, inserts, updates, deletes, joins, aggregates, uniqueness conflicts, foreign-key references, bulk operations, pagination, exports, attachments, cache hits, event subscriptions, background retries, support access, and restore. Tests must include missing tenant context, forged tenant selection, cross-tenant resource IDs, stale/revoked membership, pooled-connection reuse, worker scope substitution, and attempted privilege escalation. Verify runtime database privileges directly.
- **Validation still required:** complete a tenant/branch record inventory; produce threat model and data-flow diagrams; define RLS policy templates and migration checks; build executable negative tests against PostgreSQL using the real runtime role; verify export/cache/event/worker/restore boundaries; obtain independent security review. No test pass is claimed by this decision record.
- **Safe interim rule:** no tenant-scoped production persistence, real customer data path, production schema lock, or production deployment until the enforcement design is implemented and the required adversarial tests and independent review pass.
- **Revisit triggers:** a verified requirement for per-tenant physical isolation, jurisdiction/customer contract requirements, measured noisy-neighbour or fleet-operability constraints, or evidence that the selected RLS and application controls cannot meet the threat model.


### D-009 — Generic platform event delivery and reconciliation baseline
- **Status:** Proposed — durable application-level event contract selected for evaluation; client transport and broker remain unselected.
- **Decision owner:** Product owner for bounded product direction; technical owner for architecture acceptance. Independent security and operations review remain required.
- **Scope:** Generic SaaS control-plane events only, such as organization lifecycle, membership, session/device security, service entitlement, support-access governance and platform security notifications. This decision does not authorize domain-operational events or workflows.
- **Authoritative write path:** A state change and its outbox event record commit in the same PostgreSQL transaction. No event is published before commit. A rollback produces neither an authoritative state change nor a publishable event. The outbox is an internal durable handoff, not a second source of business truth.
- **Event envelope:** Each record has immutable event_id, event_type, schema_version, tenant scope where applicable, aggregate_type/id/version, ordinal where one transition emits multiple events, occurred_at, correlation_id, causation_id, minimal payload and a payload-integrity fingerprint. Actor identity is represented by a stable internal reference or service identity, not credentials or secrets. Payloads must not contain authentication secrets, session tokens or unnecessary personal data.
- **Ordering and identity:** Event IDs are globally unique. Aggregate version plus ordinal establishes causal order within one aggregate; timestamps and delivery arrival order do not. Reusing an event ID with a different canonical payload is an integrity incident. Consumers reject unsupported schema versions rather than silently misinterpreting them.
- **Publication and consumption:** A separately runnable worker claims bounded batches, publishes or dispatches events, and records attempt/lease state. Delivery is at least once. Each consumer maintains its own durable inbox/deduplication record and applied aggregate version. Acknowledgement means only that the handoff was accepted; it does not prove a downstream user-visible action completed.
- **Retry and poison handling:** Use bounded exponential backoff with jitter, a maximum-attempt policy, explicit terminal failure state and operator-visible diagnostics. Failed events remain inspectable and replayable through a controlled procedure. Replay is idempotent and cannot repeat an external side effect without a separate idempotency boundary. No silent discard.
- **Client update model:** Prefer change-driven notifications for connected clients, but transport selection (SSE, WebSocket, managed push or another option) remains open. Notifications carry minimal event references and a scoped cursor, not sensitive state. Clients fetch current state through the authorized API. Realtime delivery is an optimization for freshness, never the authority for access or committed state.
- **Reconnect and snapshot handoff:** A cursor is bound to principal, tenant, permitted scope and consumer. On reconnect, the server revalidates the current session and membership before replay. If the cursor is expired, invalid, or no longer authorized, the client discards the stale subscription and obtains a fresh authorized snapshot before resubscribing. Snapshot and stream handoff must use a durable watermark so changes cannot fall between the snapshot and live stream.
- **Authorization freshness:** Authorization is checked when a subscription is created and again for replay/fetch. Membership or permission revocation invalidates affected subscriptions and cursors promptly. A cursor or channel identifier is not a bearer credential and cannot widen tenant or branch scope.
- **Technology boundary:** Begin with PostgreSQL outbox/inbox and a separately runnable worker, consistent with D-007. Do not introduce a dedicated broker until measured throughput, isolation, availability or operational requirements justify its cost. Do not select SSE or WebSocket until representative browser/mobile lifecycle, reconnect, network and battery measurements are available.
- **Alternatives considered:** Direct publish after database commit (rejected: crash window can lose committed changes); in-memory process queue (rejected as durable handoff); database outbox with polling worker (selected durable internal mechanism, but its polling interval is a worker implementation detail and must not become frequent client polling); dedicated broker (deferred pending measured need); transport-specific delivery (deferred pending lifecycle and cost evidence).
- **Validation still required:** executable tests for atomic commit/rollback, duplicate publication, consumer idempotency, aggregate gaps, schema mismatch, worker crash/lease expiry, retry exhaustion, replay, cursor expiry, snapshot watermark races, tenant revocation, pooled-connection scope, and restore/reconciliation. Measure idle and active client traffic, reconnect overhead, battery impact and operational cost on representative constrained networks. Independent security and operations review required.
- **Safe interim rule:** no production event channel, client subscription, cross-tenant event fan-out, or production personal-data event payload until tenant isolation, authorization, retention, delivery and recovery controls are implemented and independently verified.
- **Revisit triggers:** measured event throughput or latency, operational complexity, browser/mobile lifecycle evidence, provider cost or exit constraints, or a verified need for stronger delivery isolation.


### D-010 — Generic SaaS hosting and data-location baseline
- **Status:** Proposed — provider-neutral location, custody and deployment-control baseline; no hosting provider, region or managed service is selected.
- **Decision owner:** Product owner for bounded product direction; technical/operations owner for deployment design. Independent security/privacy review and qualified jurisdiction-specific legal review remain separate.
- **Scope:** Generic SaaS control-plane infrastructure only: application compute, identity and organization records, platform configuration, audit/control-plane metadata, platform event infrastructure, service telemetry, support tooling, backups and recovery copies. This decision does not authorize domain-operational capabilities or personal-data processing.
- **Location register:** Before any provider or data path is enabled, maintain a versioned inventory for each service and data class recording provider legal entity, service/product, account/region, physical country/region, data categories and purpose, controller/processor roles, storage and processing locations, subprocessors, support/access locations, encryption/key custody, replication/failover behavior, backup/snapshot locations, retention/deletion behavior, export/exit method, contract/DPA references, and evidence date/owner. A provider-wide statement is not a substitute for service-specific evidence.
- **Copy and flow coverage:** Inventory primary databases, read replicas, snapshots, object/file storage, caches, search/index stores, event/outbox/inbox data, logs, traces, metrics, crash reports, support attachments, export/staging areas, email/SMS/push vendors where data is included, CI/CD artifacts and secrets metadata, and every backup/restore/failover copy. Record both at-rest location and locations where personnel or subprocessors can access/process data.
- **Default deployment posture:** Keep the application stateless where practical; isolate production, staging and development accounts/projects; use private service networking and least-privilege workload identities; encrypt data in transit and at rest; keep keys and secrets out of source control and logs; restrict administrative access; and emit auditable configuration changes. These controls reduce exposure but do not establish lawful location or transfer status.
- **Fail-closed location policy:** Unknown, changed or unverified destination is denied for personal-data workloads. Replication, telemetry export, support access, backup, restore, failover and provider support must be evaluated as data flows, not assumed to inherit the primary region's location. Region changes and new subprocessors require reviewed evidence and an approved policy version before activation.
- **Portability and exit:** Prefer documented export formats, infrastructure-as-code, portable OCI deployment artifacts and PostgreSQL-compatible data export. Before selection, verify practical export completeness, metadata/identity portability, restore usability, deletion attestations, contract termination assistance, egress/transfer constraints and an exit plan that does not depend on continued access to a provider control plane.
- **Provider evaluation:** Compare providers only after requirements are fixed. Evaluate service-specific regional availability, physical location evidence, contractual data-processing terms, subprocessor transparency, support access, backup/restore controls, security assurance, network performance from the intended user geography, service limits, operational burden, price predictability and exit cost. A published region list is evidence of infrastructure geography only; it does not prove that every service, support operation, backup, log or subprocessor stays there.
- **External evidence snapshot (2026-12-22):** AWS's official region inventory lists Africa (Cape Town, `af-south-1`) as a region and describes region geography as the physical infrastructure location; Google's official cloud locations list Africa (Johannesburg, `africa-south1`). These public inventories do not identify an Ethiopia region and do not establish the location of every service or copy. They are discovery inputs only, not a provider recommendation, legal conclusion or data-residency approval. Re-verify official service-specific documentation and contract terms at procurement time.
- **Alternatives considered:** Single-region managed hosting (simpler, but still requires copy/access mapping); multi-region active/active (deferred because it increases location, consistency and recovery complexity); self-managed infrastructure (deferred pending operational staffing, physical-facility, connectivity and continuity evidence); provider-specific lock-in (not accepted without an evidenced benefit and exit plan).
- **Validation still required:** Complete a service-by-service provider and subprocessor register; verify actual account configuration and physical locations; map data classes, purposes, transfers and access; obtain contract/DPA and deletion/exit evidence; measure network behavior from representative Ethiopian networks; test backup, restore and failover without violating approved location constraints; and obtain qualified legal/privacy and independent security review.
- **Safe interim rule:** No personal-data production path, cross-border copy, telemetry export, support access or recovery destination may be enabled on the basis of a provider's general region list or marketing statement. Use synthetic data only in isolated non-production environments until the affected location and transfer decisions are approved.
- **Revisit triggers:** Provider/region/service changes, new subprocessors, new data classes or processing purposes, new support/telemetry tools, material contract changes, changed legal interpretation, network measurements, recovery architecture or customer contractual requirements.


### D-011 — Generic SaaS privacy, retention and copy-governance baseline
- **Status:** Proposed — control framework only; no lawful basis, retention duration, record class or deletion schedule is approved.
- **Decision owner:** Product owner for bounded platform direction; privacy/data-governance owner for data classification and schedule proposals. Qualified jurisdiction-specific legal/privacy review and independent security review remain separate.
- **Scope:** Generic SaaS control-plane data only: account and authentication metadata, organization membership, platform configuration, service entitlement metadata, platform security/audit evidence, support-access governance, platform event metadata and generic operational telemetry. This decision excludes all domain-operational data and does not authorize collection or processing of personal data.
- **Purpose and minimization register:** Every proposed field and record family must have a documented purpose, necessity rationale, source, subject category, data classification, access audience, controller/processor allocation, processing location, retention authority and downstream disclosure/copy map. Collect the minimum data needed for an explicitly approved purpose. Optional fields remain uncollected by default; sensitive values and credentials must not be placed in general logs, analytics, support tickets or event payloads.
- **Purpose and authority boundary:** A purpose label, user notice, consent checkbox or product-owner preference does not by itself establish a lawful basis or legal permission. Qualified review must determine the applicable basis, notice, rights, cross-border and contractual requirements for the exact jurisdiction and processing context. Unresolved processing remains disabled.
- **Copy lineage:** Assign a stable logical record-family and source-record reference, then enumerate derived copies and their owner: replicas, caches, search indexes, event/outbox/inbox payloads, exports, temporary files, support attachments, logs/traces/metrics, provider-held copies, backups, snapshots, disaster-recovery copies and restored environments. Each copy must identify creation path, purpose, location, access boundary, retention rule, deletion mechanism, provider dependency and reconciliation evidence.
- **Retention authority:** Retention is defined by an approved, versioned schedule linked to an identified authority and record class. No numeric period may be inferred from convenience, vendor defaults, another record class or this proposal. Separate active-record retention, security/audit evidence, legal hold, provider retention, backup expiry and deletion-execution evidence. An expired schedule or missing authority fails closed for new affected collection.
- **Deletion and rights workflow:** Use a tracked request/case with authenticated requester verification, scope determination, authority/review, decision, execution plan, per-store/provider acknowledgements, exceptions, completion evidence and appeal/escalation path where applicable. Support correction, access, export, restriction, objection or deletion only to the extent applicable authority and approved policy require; do not promise a right or deadline without qualified review. Preserve only the minimum separately justified evidence needed to prove request handling, with its own approved schedule.
- **Holds and conflicts:** A documented hold may pause deletion only for the exact records, purpose, authority and period it covers. Holds require an accountable approver, reason, scope, review/expiry date, access restriction and release event. A hold must not become an indefinite blanket exemption; conflicts are escalated to qualified legal/privacy review.
- **Provider and subprocessor copies:** Contracts and service evidence must identify provider roles, data categories, locations, subprocessors, support access, retention/deletion behavior, backup expiry, export and termination assistance. Distinguish deletion from active service, provider queue expiry, backup rotation, immutable media expiry and legal preservation. Record what the platform can execute, what requires a provider request, what is contractually attested and what cannot currently be verified.
- **Restore overlay:** Restore must not silently resurrect records whose deletion, restriction, membership revocation, credential revocation or hold state changed after the backup snapshot. Maintain a protected post-snapshot governance overlay or equivalent reconciliation source; replay current restrictions and deletion tombstones before restored data is exposed. Reconcile provider-held copies separately; a restore does not reset an approved retention clock or erase deletion evidence.
- **Audit and minimization:** Audit evidence records actor, action, target reference, outcome, time and correlation as necessary for an approved purpose. Avoid duplicating full personal payloads; prefer stable references, minimal attributes and separated access-controlled identity mapping. Integrity controls do not justify unlimited retention; audit retention still requires an approved class and schedule.
- **Validation required:** Approve a generic control-plane record/copy inventory; classify each family and purpose; obtain qualified review of controller/processor roles and applicable rights/authority; approve schedule IDs and versions; verify provider contracts and deletion capabilities; test request scoping, holds, idempotent deletion, downstream-copy propagation, backup expiry, restore overlays, access revocation, tenant isolation and evidence integrity; independently review the results.
- **Safe interim rule:** No real personal-data collection, new processor/provider disclosure, retention-dependent feature or deletion/compliance claim may rely on this proposal alone. Use synthetic data in isolated non-production environments. Unmapped copies and unapproved classes remain disabled or restricted; never invent a retention duration or claim deletion from a provider-held or backup copy without evidence.
- **Revisit triggers:** New data class or purpose, new provider/subprocessor, new location or telemetry path, material contract or law change, new user-rights requirement, security incident, retention authority change, restore architecture change or evidence that a copy cannot be located/deleted as represented.


### D-012 — Generic SaaS service objectives, capacity and recovery evidence baseline
- **Status:** Proposed — measurement and evidence contract for generic SaaS control-plane services; no numeric SLO, capacity ceiling, RTO, RPO, backup frequency or recovery promise is approved.
- **Decision owner:** Product owner and accountable operations/recovery owner, with technical, security and privacy contributors. Independent recovery verification remains separate.
- **Scope:** Generic platform control-plane services only: public application edge, authentication/session and membership control plane, tenant configuration, platform API, PostgreSQL control-plane persistence, transactional outbox/worker, administrative control plane, observability and deployment/backup dependencies. No domain-operational workflows or data classes are included.
- **Service inventory and critical journeys:** Maintain a versioned inventory of each service, dependency, environment, owner, criticality, data class, user journey, failure mode, health signal, runbook, provider and recovery method. Define critical journeys as explicit synthetic checks with synthetic identities and isolated test tenants; never let a process liveness check stand in for an authenticated end-to-end journey.
- **SLI contract:** Every indicator records stable ID/version, service/journey scope, numerator, denominator, event source, sampling method, measurement window, aggregation, exclusions, retry/disconnect treatment, missing-data behavior, telemetry freshness, owner and calculation version. Metrics that cannot be independently recalculated are not SLIs. Missing, stale or inaccessible telemetry is treated as unknown, never healthy.
- **Minimum measurement families:** (a) successful authenticated control-plane journey rate; (b) request latency distributions including p50/p95/p99 by critical journey; (c) API and database saturation and connection/lock pressure; (d) event/outbox oldest-item age, delivery lag, retry and terminal-failure counts; (e) scheduled control-plane task completion and lateness; (f) backup freshness, coverage and integrity; (g) restore-test age and measured restore duration; (h) authorization/session revocation propagation; and (i) dependency/provider error and uncertainty. Keep indicators separate; do not combine unlike signals into a single availability score.
- **Objective approval:** An SLO record must include target, window, rationale, representative user/network/device/load evidence, cost impact, error-budget or exception policy where appropriate, warning/page thresholds, owner and backup, runbook, customer-impact interpretation, safe degradation/stop condition, approver, effective date and review trigger. No public SLA claim is permitted without a separately approved and measurable contract.
- **Capacity evidence:** Record expected active tenants, users, concurrency, request mix, event rate/size, background-job rate, data growth, attachment/telemetry volume, peak factor, geographic/network profile and growth horizon with source and confidence. Test steady-state, burst, soak, dependency degradation, database saturation, worker backlog and recovery load. Record hardware/service plan, cost and bottleneck. Capacity conclusions expire when workload, architecture, provider or traffic profile materially changes.
- **Recovery objective model:** Define RTO and RPO separately for each approved generic control-plane data class and dependency. Each record identifies authoritative data source, acceptable loss boundary, maximum restoration duration, measurement start/stop events, dependencies, restore order, reconciliation work, privacy/retention/revocation overlays, owner, approver and exercise evidence. Until approved and demonstrated, both values remain unresolved; do not substitute a system-wide promise or infer them from backup frequency.
- **Recovery-set manifest:** A recovery set must bind database backup/PITR identifier and recoverable range; schema/migration version; object-store snapshot/version manifest and checksums where used; outbox/inbox and worker checkpoint/cursor boundaries; key references and recovery-access method; provider dependencies; capture time and consistency boundary; exclusions/gaps; retention/hold/deletion/revocation overlay watermark; integrity results; operator and approval; and restore/reconciliation decision. A provider's successful backup-job status is insufficient.
- **Restore exercise:** Restore only into an isolated, access-restricted environment. Verify manifest and checksums; restore in documented dependency order; reconcile database, object references, event cursors and worker state; apply post-snapshot deletion, retention, hold, tenant/membership and credential-revocation overlays; verify tenant isolation and authorization; run synthetic critical journeys; measure actual RTO/RPO; document data gaps and corrective actions. Do not reconnect production traffic until accountable approval and all applicable checks pass.
- **Failure and rollback handling:** Define stop conditions for missing manifests, checksum mismatch, unknown recovery point, unavailable keys, unresolved external effects, tenant-scope mismatch, stale governance overlays, failed reconciliation or objective breach. Preserve the source recovery point, quarantine the restored environment and use a documented forward-recovery or alternate restore plan; never overwrite the only known-good copy.
- **Exercise cadence:** Set backup verification and restore-exercise cadence only after approved risk, data-class and RTO/RPO decisions. Record the chosen cadence, rationale, owner, missed-exercise escalation and evidence. This proposal does not prescribe a numeric frequency.
- **Evidence and release gate:** Require reproducible SLI calculations, representative load results, cost/capacity evidence, versioned objective approval, backup manifests, restore logs, measured recovery, post-restore security/privacy checks, alert-routing exercise, named primary/backup owners and independent verifier. Documentation, backup-job success or an unexecuted test plan is not proof.
- **Safe interim rule:** All numeric targets and production recovery claims remain unapproved. No real personal-data workload or production service is authorized by this decision. Use isolated synthetic data for measurement and restore exercises. Unknown telemetry, unverified backups, incomplete manifests or untested recovery block the affected production claim/path.
- **Revisit triggers:** New service/dependency, provider/region change, material workload or cost shift, new data class, incident, repeated SLO breach, restore failure, architecture change, or evidence that current targets are unattainable.

## 3. Technology decisions intentionally deferred

Backend/framework, frontend and app packaging, database, event broker, WebSocket/SSE topology, offline database/encryption, search engine, object storage, hosting/data residency, SMS/email/push, payment providers, maps/geocoding, AI provider/data boundaries, monitoring and tracing.

Select these from requirements and evidence, not habit or preference.

## 4. Decision quality

A decision must record context, options, rationale, consequences, evidence and revisit conditions. If evidence is missing, label the item a hypothesis or open question.

## 4.1 Decision status, approval, and change control

Every decision that can change product scope, user rights, data handling, architecture, operational commitments, or release eligibility must have an explicit lifecycle. A statement in this document is not an approved implementation instruction merely because it is written here. The cross-cutting open-decision inventory and closure conditions are tracked in [Specification 04 §9](04-risks-and-open-questions.md); that register supplements, but does not replace, the individual decision records required here.

Use these statuses consistently:

- **Proposed:** an option or recommendation for review; it creates no implementation authority.
- **Evidence pending:** the decision owner has identified the evidence or consultation required, but the evidence is incomplete.
- **Approved:** the accountable decision owner has accepted the decision and its recorded consequences for the stated scope and effective version.
- **Rejected:** the proposal was considered and is not to be implemented; retain the rationale to prevent it being reintroduced as an unresolved assumption.
- **Superseded:** a later approved decision replaces it; preserve the prior decision and its effective interval for historical traceability.
- **Deferred:** no decision is made yet; record the dependency, safe interim rule, owner, and condition for reconsideration.

Each material decision record must identify:

1. A stable decision ID and concise title.
2. The problem, context, scope, and affected user or operational outcomes.
3. The decision owner and the role authorized to approve it; these must not be inferred from the document author.
4. Options considered, including the safe no-change/defer option where relevant.
5. The selected outcome or explicit statement that no outcome has been selected.
6. Evidence considered, its source and date, limitations, and any required specialist review.
7. Consequences, trade-offs, risks, exclusions, and the safe interim behavior.
8. Affected specifications, requirements, workflows, data classes, permissions, APIs, and release gates.
9. Effective date/version, review trigger or date, and conditions that would invalidate or reopen the decision.
10. Approval/rejection rationale and a link to the durable review record where one exists.

An approval is bounded by the exact scope and evidence recorded. It does not automatically approve adjacent jurisdictions, user categories, data purposes, integrations, capabilities, or later policy versions. Legal, regulatory, privacy, accounting, security, and commercial decisions require the appropriately qualified or accountable reviewer; a developer's implementation choice cannot substitute for that approval.

When an approved decision changes, create a new version or superseding decision rather than silently rewriting history. Update every affected specification and its acceptance criteria in the same review cycle. If the documents disagree, the affected capability remains blocked or follows its explicitly documented safe interim rule until the conflict is resolved.

Before implementation readiness is declared, every decision that materially affects the selected release must be either approved with traceable evidence or explicitly deferred with an enforceable exclusion and accountable owner. A large list of proposed decisions is not equivalent to an approved product baseline.

## 5. Clarifying product decisions

**P-16 — Platform access is not professional authorization.** Account registration and ordinary platform-management use do not require an individual professional licence. Professional verification is applied only to workflows, approvals, or claims that require it under the applicable rules.

**P-17 — Management use does not require public selling.** A pharmacy may use Pharmalink privately. Public profile, product publication, availability sharing, enquiries, and future commerce features are independently opt-in and can be disabled without disabling management.

**P-18 — Separate legal establishment status from platform eligibility.** Pharmalink account eligibility, a pharmacy's legal right to operate an establishment, and an individual's professional authorization are three different concepts. The platform must not conflate them.


## 4.2 Specification authority, precedence, and conflict resolution

A specification's document status and an individual decision's status are separate controls. **Draft**, **In review**, **Approved**, **Superseded**, and **Retired** describe the lifecycle of a document version; the decision statuses in §4.1 describe an individual decision. A document marked Draft remains a proposal. An Approved decision embedded in or linked from a Draft document authorizes only that decision's recorded scope and version; it does not approve the surrounding document or every requirement it contains.

For each requirement or control, the requirement-to-verification record defined in [Specification 30 §5.0.1](30-workflow-state-transition-and-recovery-contract.md) must identify the authoritative owner specification and exact section/version. Cross-references are navigation aids, not transfers of ownership. A copied summary, checklist, diagram, example, test description, or implementation note must not silently become a second source of truth.

Apply these authority rules when interpreting the document set:

1. Applicable law and binding decisions of the competent authority control legal obligations. The relevant source, jurisdiction, effective version, scope, and qualified review must be recorded; an internal specification cannot override them.
2. An approved, versioned decision record controls the exact question, scope, and effective period it expressly resolves. It does not create implied approval outside that boundary.
3. The designated owner specification controls the detailed requirement within its stated domain. A dependent specification may add compatible constraints but must not redefine the owner's terms, state model, authority, or data ownership.
4. A cross-cutting specification controls only the concerns explicitly assigned to it. For example, security, privacy, deployment, recovery, and verification contracts apply across domains without silently taking ownership of domain business facts.
5. Examples, explanatory prose, diagrams, registers, and test cases are subordinate to the applicable approved decision and owner requirement. If they differ, correct the derivative artifact; do not infer a new requirement from the example.

There is no automatic “latest document wins” rule, and a higher section number, later edit, more detailed wording, or passing test does not by itself establish authority. A later approved decision may supersede an earlier one only through the versioned change-control process in §4.1.

When a conflict is found, record the conflicting requirement IDs and exact document versions/sections, affected scope, owner, risk, interim behavior, and required approver in the decision/evidence register. The affected requirement remains unresolved and its dependent capability remains blocked unless an already approved safe interim rule applies. The owners of both affected specifications must reconcile the wording and traceability links; the authorized decision owner resolves any substantive policy choice. Update dependent specifications, tests, release-gate evidence, and requirement-to-verification records together. Preserve superseded versions and the resolution rationale.

A document may be promoted from Draft only after its scope, accountable owner, required reviewers, requirement traceability, unresolved conflicts, and approval evidence are recorded. Document approval does not substitute for legal review, architecture approval, schema lock, staging verification, production release approval, or capability activation; each remains a separate gate under the applicable specification.
