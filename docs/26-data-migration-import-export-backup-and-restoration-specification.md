# 26 — Data migration, import/export, backup, and restoration specification

**Status:** Draft — mandatory before production data onboarding or launch  
**Priority:** Critical — data loss, corrupted opening balances, or an untested restore can make the platform unsafe to operate  
**Scope:** Legacy data assessment, import, migration, export, backup, restore, disaster recovery, tenant exit, verification, and operational evidence.

## 1. Purpose and governing rules

This specification defines how Pharmalink acquires, transforms, protects, restores, and exports operational data. It applies to tenant onboarding, bulk catalogue and stock setup, upgrades, provider changes, disaster recovery, and customer exit.

The database is authoritative only after a controlled import or transaction has been validated and committed. A spreadsheet upload, successful file parse, browser preview, or migration script completion is not proof that business records are correct.

Non-negotiable rules:

1. No production import, migration, destructive cleanup, or restore without a verified recovery point and an approved execution plan.
2. Never silently discard source rows, identifiers, units, dates, batch details, financial history, or provenance.
3. Preserve source evidence and transformation decisions sufficiently to explain every accepted, rejected, merged, split, or corrected record.
4. Do not overwrite live transactional history to make imported totals match. Use explicit opening balances or controlled correction movements with traceable approvals.
5. A restore must be tested, not merely reported as successful by a backup provider.
6. Backup copies, exports, staging datasets, logs, and temporary files receive the same tenant isolation and confidentiality controls as their source data.
7. Migration and restore procedures must be repeatable, observable, interruption-safe, and recoverable.
8. Retention and deletion must follow the approved legal, privacy, contractual, and business-record policy; a tenant deletion request does not authorize destruction of records that must lawfully be retained.

## 2. Data inventory and classification

Before migration or backup design is approved, maintain a versioned inventory of:

- accounts, authentication references, memberships, roles, invitations, and organization/branch relationships;
- establishment evidence and professional credentials, including access restrictions and expiry/review status;
- catalogue identities, presentations, local aliases, barcodes, units, and source provenance;
- suppliers, purchase orders, receipts, invoices, credit notes, and supplier payments;
- batches/lots, stock positions, movements, counts, transfers, holds, recalls, and dispositions;
- sales, sale lines, price/tax snapshots, receipts, voids, returns, refunds, and payment references;
- cash sessions, cashbook movements, reconciliation imports, and operational reports;
- public profile and publication preferences, availability projections, moderation history;
- audit events, domain events, outbox/inbox records, idempotency records, and integration references;
- support cases, consent/notice records, privacy requests, and operational metadata.

For each data class record its owner, tenant/branch scope, sensitivity, purpose, authoritative source, retention rule, export eligibility, backup requirement, encryption requirement, and restore dependency. Credentials, secrets, payment authentication data, and unnecessary health-related data must not be copied into migration datasets.

## 3. Source assessment and migration planning

Every migration begins with a source assessment that records:

- source system, version, owner, extraction method, extraction timestamp, and source timezone;
- source tables/files and row counts;
- known data-quality issues, missing fields, duplicate patterns, and unsupported formats;
- units, currency, date/calendar conventions, locale, and encoding;
- whether source records are authoritative, provisional, duplicated, or manually maintained;
- legal/contractual rights to access, transform, retain, and import the data;
- expected downtime, dual-entry period, cutover window, and rollback boundary.

Create a mapping specification from each source entity/field to its Pharmalink destination, including transformation, normalization, default policy, validation, rejection reason, and provenance. A default must never fabricate a fact such as batch number, expiry date, professional identity, supplier invoice, payment confirmation, or product registration.

If a source field cannot be represented safely, quarantine the row for human resolution or exclude it with an explicit report and owner approval. Do not coerce ambiguous data into a plausible-looking value.

## 4. Import pipeline and controls

The import pipeline must use explicit stages:

1. **Upload/extract:** accept only permitted formats and sizes; validate encoding and malware policy; store in an isolated staging area.
2. **Parse:** retain source row number and stable source key; report malformed rows.
3. **Normalize:** apply versioned transformations for whitespace, identifiers, dates, units, currency, and locale without losing original values.
4. **Match:** resolve catalogue and organization identities using explainable rules and confidence. Ambiguous matches require human review; no silent merging by name or barcode alone.
5. **Validate:** enforce required fields, referential integrity, tenant/branch ownership, permitted states, and domain invariants.
6. **Preview:** show accepted, rejected, warning, duplicate, and unresolved counts plus representative row-level explanations and aggregate impact.
7. **Approve:** an authorized operator confirms scope, source, transformation version, exception policy, and resulting balances/totals. High-risk financial or stock opening data may require a second approver.
8. **Commit:** execute in bounded, idempotent batches with a durable import job ID and checkpoint. Each committed batch is atomic; retries cannot duplicate records.
9. **Reconcile:** compare source, accepted, rejected, and destination counts and relevant control totals. Investigate every unexplained difference.
10. **Close:** retain the immutable import report, mapping version, approvals, hashes, job logs, and links to created records according to retention policy.

The UI must distinguish draft, validating, awaiting review, ready, committing, partially committed, completed, failed, and cancelled. A timeout must be resolved by querying the import job and its checkpoints, not by blindly re-uploading.

Partial completion must be explicit. The operator must be able to resume safely or abandon only uncommitted work; already committed batches require a compensating plan, not destructive rollback.

## 5. Opening balances and historical data

Opening stock must be introduced through a dedicated, approved opening-balance workflow, not by directly editing stock projections. The opening record must include:

- effective date/time and recorded date/time;
- tenant, branch, product presentation, batch/lot, unit, quantity, and stock status;
- source system and source row/document reference;
- expiry/manufacturing data when known and applicable;
- cost basis and valuation policy/version if cost is imported;
- uncertainty/missing-data flags and review disposition;
- preparer, reviewer, and approval evidence.

Opening balances must reconcile to a signed-off physical count or other explicitly accepted evidence. Unknown batch or expiry data must remain unknown and must not be invented. Product categories whose traceability fields are required cannot be enabled for sale until the required evidence is resolved.

Historical sales/payments should be imported only when source integrity, legal retention, and mapping can be established. Otherwise preserve a read-only archive/export and begin authoritative live transactions from a documented cutover point. Do not fabricate detailed historical lines from aggregate totals.

## 6. Cutover, dual running, and rollback

A cutover plan defines:

- source freeze or extraction cutoff;
- treatment of transactions created during extraction;
- final delta extraction and reconciliation;
- user communication and permissions during cutover;
- opening balance approval;
- production activation and health checks;
- criteria to stop, rollback, or proceed;
- ownership and escalation during the window.

Dual entry is not the default because it creates competing sources of truth. If unavoidable, define one authoritative system per data class, a strict end date, reconciliation frequency, and a procedure to resolve divergence.

Rollback must distinguish application rollback from data rollback. Reverting application code does not reverse committed business transactions. Destructive database rollback is prohibited unless the recovery plan proves it safe and approved. Prefer forward fixes or restore to a controlled recovery environment, then reconcile any transactions that occurred after the recovery point.

## 7. Export and tenant portability

An authorized tenant export must be complete for the agreed scope, machine-readable, documented, and integrity-checkable. It should include:

- data dictionary and schema/export version;
- tenant/branch identifiers and stable record IDs;
- catalogue links, batches, stock movements, sales, returns, supplier and finance records within permitted scope;
- source references, timestamps, currencies, units, conversion versions, and state;
- audit history and correction/reversal links where export is lawful and appropriate;
- attachments or a manifest identifying excluded/unavailable attachments;
- checksums, record counts, and reconciliation summaries.

Exports must preserve relationships and distinguish current projections from immutable source facts. They must not expose other tenants' data, internal security secrets, unrelated platform data, or personal data beyond the authorized purpose.

Provide a documented export request, authorization, preparation, expiry/download, audit, and deletion lifecycle. Candidate export lifecycle events are TenantExportRequested, TenantExportCompleted, and TenantExportExpired. They must contain artifact identifiers and scope metadata, not exported personal/financial payloads. Subscription suspension must not silently erase tenant records or prevent access to records that must remain available under law or contract. Tenant exit must define export, retention, legal hold, deletion, and proof-of-completion responsibilities.
A tenant-exit export must verify the authorized customer representative and intended recipient independently of the requester's possession of a browser session; bind the artifact to tenant, exact branch set, dataset/field policy, purpose, recipient, encryption/delivery method, expiry and current authorization version. Provide a manifest, schema/data dictionary, record counts, checksums and explicit exclusions. Failed generation, checksum mismatch, rejected delivery or unknown recipient acceptance remains failed/pending and must not be described as successful delivery. Keep service closure, recipient-copy handling, platform-side retention and final purge as separate outcomes. A billing or entitlement suspension must not be used to withhold a lawful export as debt collection; any security/legal exception must be scoped, authorized, reviewed and documented.

### 7.1 Export artifact lifecycle and revocation

An export request, export job, generated artifact, download grant, and recipient's downloaded copy are distinct records and lifecycles. The minimum server-side export artifact states are:

| State | Required behavior |
|---|---|
| Requested | Record requester, authority, tenant/branch scope, purpose, filters, and request identity |
| Authorization pending / rejected | No artifact is generated until current scope and permission are verified; rejection is auditable |
| Queued / generating | Job has stable idempotency identity, bounded scope, pinned schema/version and snapshot basis |
| Ready | Artifact and manifest are checksum-verified, encrypted/private, scope-bound, and available only through a short-lived grant |
| Downloaded | Record authorized download event and grant identity; do not assume every recipient has only one copy |
| Revoked | Deny new downloads immediately; queued work is cancelled where safe and existing grants are invalidated or expire within the approved objective |
| Expired / purge pending | Artifact is no longer downloadable; physical object and temporary copies are queued for policy-compliant deletion |
| Deleted | Required active copies and object versions have verified deletion outcomes, subject to recorded backup retention/hold exceptions |
| Failed / quarantined | No download; preserve safe diagnostic evidence and retry or escalate without exposing partial output |

Every transition must revalidate the current requester, tenant/branch scope, purpose, and relevant authorization version. A membership revocation, tenant closure, privacy restriction, changed scope, or suspected disclosure must revoke pending/ready grants as policy requires. Artifact metadata records creation, expiry, schema, snapshot/as-of boundary, object versions, checksum, requester, scope, and access history. The export payload itself must not be copied into logs or event envelopes.

An export already downloaded to a device or transferred to an external recipient cannot be remotely deleted by revoking the Pharmalink grant. Record known recipients and provide applicable deletion/return instructions through the responsible controller's process; do not claim control over copies outside the platform's custody. Export expiry is not proof that recipient copies were deleted.


### 7.2 Export purpose profiles and transfer boundaries

The request must select an explicit export profile. Profiles are policy templates, not permission shortcuts; each request still binds an exact tenant, branch set, dataset, fields, recipient, purpose, snapshot boundary, expiry, and authorization version.

| Profile | Intended purpose | Included scope | Explicit boundary |
|---|---|---|---|
| Tenant continuity export | Customer access, service exit, or continuity | Authorized tenant datasets and branches, subject to field classification, legal holds, and retention | Not automatically a legal-entity sale package or unrestricted copy of platform/security data |
| Branch-scoped export | A branch operator's authorized records, branch closure, or branch migration | One or more explicitly named branches and only approved tenant-wide dependencies | Must not expose other branches, hidden aggregate totals, or unrelated tenant records |
| Migration/transfer package | Move approved records into a separately authorized destination system or tenant | Exact source datasets, effective date range, dependencies, provenance, attachments and mapping contract | Does not transfer legal ownership, licence authority, workspace control, or record ownership by itself |
| Personal data access response | Respond to a verified data-subject access request | Personal data relating to the verified subject, filtered for third-party rights, privilege, security and lawful restrictions | Not a complete tenant export; does not disclose other people's or unrelated pharmacy business records |
| Accounting/records package | Accounting review, audit, or lawful record handover | Approved accounting/transaction datasets, source documents, immutable snapshots, reconciliations and required supporting evidence | Does not grant access to unrelated operational, personal, security, credential, or provider-secret data |

A legal-entity, pharmacy-business, or establishment transaction is not itself authority to export or import all records. Before a migration/transfer package is approved, verify the authority of the source tenant representative and destination recipient independently; record the legal/contractual basis and effective boundary; define whether the operation is a copy, controlled disclosure, or legally approved transfer; resolve personal data, third-party rights, retention and legal holds; and identify which source records remain with the originating tenant. Where the parties disagree or authority is uncertain, hold the transfer and preserve existing access boundaries.

The import side creates destination-owned records only after destination authorization, schema/mapping approval, duplicate and collision analysis, and reconciliation. It preserves source tenant/branch identifiers, original record IDs, source actor references, event/correction lineage, original timestamps and source hashes as provenance metadata. It must not claim that the destination tenant was the historical owner or operator. Imported history is distinguishable from native destination transactions, and source references remain non-authoritative unless explicitly adopted through an approved domain workflow. No imported historical stock, sale, payment, licence, or professional decision becomes a new live operational fact merely because its row imported successfully.

A personal data access response uses the privacy-case workflow in Specification 22 and its own verification, third-party review, delivery, and evidence rules. It must not be implemented by granting the requester a tenant export role or by returning every record containing a shared contact field.

Snapshot and reconciliation requirements are profile-specific. The manifest identifies the exact source cutoff/watermark, inclusion/exclusion rules, source-to-package counts, destination import outcomes where applicable, unresolved dependencies, and whether the result is a complete package for that declared profile. “Complete tenant export,” “complete branch export,” “personal data response,” and “migration completed” are not interchangeable claims.

## 8. Backup architecture and policy

The production design must specify:

- database backup method, frequency, and point-in-time recovery capability;
- object/file/attachment backup and consistency relationship to database records;
- event/outbox and integration state needed for coherent recovery;
- encryption in transit and at rest, key ownership, rotation, and recovery access;
- separate credentials and access paths for backup administration;
- geographically and administratively separated copies where risk analysis requires;
- immutability or deletion resistance for selected recovery copies;
- backup retention tiers and secure expiry;
- monitoring for failed, delayed, incomplete, or unexpectedly small backups;
- documented provider dependencies and exit procedure.

Backup frequency and retention must be derived from approved recovery point objectives (RPO), legal retention, data growth, cost, and risk. Do not invent numeric RPO/RTO targets. Set them before launch and test whether the chosen architecture can meet them.

A backup job is not considered successful solely because the provider returned HTTP success. Verify completion metadata, expected coverage, integrity checks, and recoverability.


### 8.1 Cross-system recovery consistency contract

A recovery point is a declared, verifiable consistency boundary across the authoritative database and every external data or execution system needed to resume safely. It is not merely a database timestamp or the newest successful backup in each provider console. Independent providers do not share an atomic snapshot unless the selected architecture proves that capability; the design must record and reconcile the boundary rather than imply cross-provider atomicity.

For each recovery set, create a durable recovery manifest containing at least:
- recovery-set ID, environment, declared recovery epoch/generation, creation time, operator/system identity, and approval;
- database backup/PITR identifier, engine and schema/migration version, selected recovery timestamp or transaction/log position, and verified recoverable range;
- object-store provider/bucket or namespace, versioning/snapshot identifiers, object inventory or bounded manifest, object version IDs, sizes, checksums, encryption-key references, and capture/retention status;
- authoritative outbox event range/cursor and event IDs, inbox/consumer state, broker/topic/partition offsets if retained, worker/job checkpoint references, and the rule for rebuilding or resetting each;
- provider integration references and evidence locations for in-flight/uncertain external operations, without copying secrets or unnecessary payment credentials;
- snapshot completion and integrity results, known gaps, excluded data classes, retention/privacy overlays, and the reconciliation/cutover decision.

The database remains authoritative for committed Pharmalink business facts. The transactional outbox is the durable publication source where specified; a broker is transport, not a replacement source of truth unless a separately approved event-store design explicitly says otherwise. If broker state or offsets are not restored to the same boundary as the database, rebuild delivery from durable outbox records or reset consumers to a proven cursor with stable event-ID deduplication and aggregate-version checks. Never trust pre-restore consumer offsets merely because they are numerically ahead. Queue messages that represent commands or external side effects must be quarantined for revalidation, not blindly replayed.

Object storage must use an explicit attachment lifecycle. Uploads first enter a non-public staging/quarantine state; validation, malware scanning where required, checksum calculation, and durable object identity precede attachment to an authoritative business record. The database must not expose an attachment as available until the referenced object version is verified. Failed or abandoned uploads are discoverable as orphans and removed only through a bounded, audited cleanup process. A database record must not point to an unverified or missing object. Deletion uses a durable tombstone/retention decision and provider-version-aware cleanup; a restore must not make a previously deleted or restricted object available again. Signed download URLs are short-lived capabilities and must be invalidated or allowed to expire before service resumes where their scope or underlying access changed.

Because object writes/deletes and database commits cannot generally be one atomic transaction, define the ordering, durable intermediate states, retry behavior, orphan detection, and reconciliation for each attachment operation. The recovery manifest must identify object versions captured after or before the database boundary. Restore only the object versions required by restored authoritative records and approved retention rules; quarantine later/unreferenced versions until reconciliation. Do not infer consistency from matching wall-clock timestamps alone.

External providers are outside the local restore transaction. For every payment, refund, message, or other non-repeatable provider operation that could straddle the recovery point, retain the stable Pharmalink attempt/idempotency reference, provider transaction/reference, last known state, request/response evidence permitted by policy, callback/reconciliation cursor, and uncertainty classification. Before retrying or recreating an operation, query or reconcile with the provider using its authoritative reference and approved process. If the provider cannot establish whether an effect occurred, keep the operation explicitly unknown and block duplicate execution pending accountable resolution. Provider evidence may establish that an external effect occurred; it does not by itself recreate missing internal sale, stock, or accounting facts. Missing internal history must be disclosed and resolved through an approved recovery/correction workflow, never fabricated from a provider status alone.

A recovery set must also identify the latest durable privacy, retention, legal-hold, access-revocation, and tenant/branch lifecycle changes that must overlay the restored data. Apply Specification 22's privacy reconciliation and the corresponding Specification 20/28 lifecycle safeguards before exposing restored records, projections, exports, or attachments.


### 8.2 Event-stream boundary and replay proof

### 8.3 Retention schedule and recovery overlay

Backup retention is not a substitute for the authoritative record-class retention schedule in Specification 22 §9.1. The backup policy must record, for each data/object class, the approved purpose, source controller/owner, applicable legal and contractual schedule version, backup tier, creation and expiry trigger, legal-hold overlay, encryption/key custody, access restrictions, and verified expiry evidence.

The recovery manifest must carry or reference the latest retention-policy version and the post-recovery-point lifecycle changes that affect the selected recovery set. Before any restored database, object version, export, projection, or worker becomes available, reconciliation must:
1. apply current legal holds and their exact scope;
2. apply deletion, anonymization, restriction, publication-withdrawal and object-deletion tombstones that became effective after the recovery point;
3. apply current access/session/membership and export-grant revocations;
4. identify records whose retention period expired after the recovery point and prevent their reactivation pending approved purge/review;
5. preserve records still subject to a longer statutory, contractual, safety, or proceeding-based retention rule;
6. quarantine ambiguous or conflicting records and require an accountable decision rather than choosing the most permissive state;
7. record the schedule version, recovery epoch, affected record classes, counts, exceptions, verification evidence and approver.

For tax-required documents, the recovery manifest must additionally identify the physical/custodial location of the primary record, replicas, backup copies, encryption-key custody, support access path, and any processor/subprocessor copy. Specification 17 §11.1 records the Article 17(1) requirement that tax documents be maintained in Ethiopia. Obtain qualified advice on how that requirement applies to each copy and service location before selecting or changing hosting/backup regions. This is a scoped tax-record location gate, not an unsupported assumption that every Pharmalink dataset is subject to identical localization.

A backup's expiry does not prove that every replica, archive tier, provider copy, or encryption-key copy has been destroyed; provider lifecycle evidence must be checked. Conversely, a backup that remains within an approved recovery window must not be used as a reason to expose data that has already been restricted or deleted from active service. A restore must not restart the retention clock or reset a trigger to the restore timestamp.

If the governing retention rule is unresolved, the recovery procedure must not invent an expiry date. Quarantine the affected data from ordinary access and route the specific record class to the privacy/legal/accounting owner. Do not block unrelated tenant records or unrelated service capabilities without a demonstrated dependency.

## 9. Restore and disaster recovery procedure

A restore runbook must identify the incident commander, technical executor, approver, communication owner, and decision authority. It must cover:

1. declare incident and classify scope, data-loss window, security/privacy implications;
2. stop or isolate writes when continued operation could worsen corruption or compromise;
3. preserve logs, provider evidence, and affected snapshots;
4. select a recovery point using approved RPO and incident facts;
5. restore into an isolated environment first;
6. verify database integrity, schema/migration version, object references, encryption keys, tenant boundaries, and event/outbox consistency;
7. run domain reconciliation for stock movements/balances, sale/payment states, supplier obligations, and financial totals;
8. identify transactions after the recovery point and determine whether they can be replayed from durable sources without duplication;
9. obtain explicit approval before promoting the recovered environment;
10. communicate service status and known gaps;
11. monitor post-recovery behavior and reconcile delayed provider callbacks/events;
12. document root cause, data loss, recovery duration, corrective actions, and customer impact.

Do not replay all queued commands or webhooks blindly after restore. Revalidate authorization, idempotency, source status, event sequence, and whether the external side effect already occurred. Payment provider reconciliation is mandatory before assuming payment state is correct.


### 9.1 Recovery epoch, fencing, and controlled resumption

A restore must create a new recovery epoch that is distinct from the pre-incident production epoch. Before restoring or promoting:
1. Stop admission of affected writes and external side-effect commands; preserve the incident timeline and evidence.
2. Fence the former primary and every worker, scheduler, webhook consumer, publisher, and integration process that could still write, publish, or call providers. Revoke or rotate credentials/tokens where fencing cannot be reliably enforced. Network isolation, lease/epoch checks, and database write-role controls must prevent stale processes from resuming.
3. Record the selected database recovery boundary and build the recovery manifest described in §8.1. Do not promote until every required component has a known state or a documented, bounded exception.
4. Restore into an isolated environment. Apply schema-compatible recovery tooling, object-version selection, privacy/lifecycle overlays, and domain reconciliation. Keep external side-effect queues disabled.
5. Reconcile outbox records against broker delivery evidence; rebuild or reset broker/consumer positions from a proven boundary. Reconcile inbox deduplication and idempotency records with the restored business facts. Where a required deduplication record is absent or uncertain, quarantine the event/command for manual or provider-backed reconciliation rather than assume it is new.
6. Reconcile provider attempts, charges, refunds, settlements, and other non-repeatable effects. Separate confirmed external effects, confirmed non-effects, and unresolved outcomes. Do not issue a second charge/refund or mark an internal transaction paid solely to make states appear consistent.
7. Reconcile object references, exact object versions, attachment scan/approval states, orphan candidates, deletion tombstones, signed-link revocation/expiry, and required retention holds.
8. Apply post-recovery privacy, membership, credential, tenant/branch closure, and legal-hold changes before restoring access. Rebuild projections under a new generation and recovery epoch, using Specification 29's projection catch-up/cutover protocol.
9. Obtain independent approval of the recovery manifest, reconciliation exceptions, data-loss statement, and release-to-service decision. Promote one fenced primary only; then enable workers in controlled groups and observe event lag, provider callbacks, duplicate detection, and business invariants.
10. Retain the old environment and evidence read-only for the approved investigation/rollback window. A rollback to it is not a safe default: any new commits or external effects after promotion require a separate reconciliation plan.

A recovery epoch must be enforced, not merely written in a runbook. Every worker lease, scheduled job, event publisher/consumer checkpoint, and mutating integration execution must carry or validate the active epoch (or an equivalent fencing token). A stale epoch must be rejected before any database mutation, message publication, or provider side effect. If a technology cannot enforce this, its process must remain stopped until an equivalent isolation control is demonstrated.

After a point-in-time restore, the team must explicitly identify the interval between the recovered database boundary and incident containment. Recover transactions from durable independent evidence only where their completeness and identity can be established. Possible evidence includes provider transaction records, bank statements, signed receipts, source-system exports, and preserved immutable logs. Such evidence is not proof that every missing internal event can be reconstructed. Record irrecoverable gaps, customer impact, and approved compensating actions; never silently manufacture a sale, stock movement, payment allocation, or accounting entry.


## 10. Restore testing and evidence

Before production and at a defined recurring interval, perform a restore exercise that tests more than database startup:

- restore database and required object data;
- apply or verify schema/migration version;
- confirm tenant isolation and authorization;
- validate representative organization, catalogue, batch, movement, sale, return, supplier, payment, and audit records;
- reconcile stock projections against the movement ledger;
- reconcile sale/payment/refund states against provider or source evidence where applicable;
- verify outbox/inbox replay does not duplicate side effects;
- test application startup, health/readiness, critical workflows, export, and event delivery;
- measure actual restore duration and recoverable data point;
- record failures, corrective actions, approver, and evidence location.

A restore test that only proves a database can be opened is insufficient. Production release evidence must include a successful end-to-end restore exercise against a representative, protected dataset.

## 11. Migration and restore security

- Enforce tenant and role authorization on import, export, backup access, restore, and recovery tools.
- Require strong re-authentication and, for high-impact operations, independent approval.
- Encrypt staging files and temporary artifacts; expire them automatically after the approved retention window.
- Never put secrets, access tokens, or unnecessary personal data in import logs or exported diagnostics.
- Audit who requested, approved, executed, downloaded, restored, or deleted each artifact.
- Protect backup credentials and encryption keys separately from the application runtime.
- Treat support/vendor access as purpose-bound, time-limited, and auditable.
- Test access revocation and emergency credential rotation.

## 12. Acceptance tests and failure injection

Automated and operational tests must prove:

- malformed, oversized, duplicate, and maliciously structured files are rejected safely;
- an ambiguous medicine match is not silently accepted;
- source row counts reconcile to accepted, rejected, and explicitly skipped rows;
- unit/date/currency transformations are deterministic and versioned;
- retries and timeouts do not duplicate committed import batches;
- a partial import resumes without duplicating or losing committed records;
- opening balances create traceable stock movements and never directly overwrite projections;
- a source row cannot cross tenant or branch boundaries;
- unauthorized export and backup access are denied and audited;
- an export preserves relationships, identifiers, units, currencies, timestamps, and correction links;
- export jobs enforce the defined request, authorization, generation, ready, revoke, expiry, purge, and failure states;
- tenant/branch revocation or privacy restriction invalidates pending/ready download grants before further access;
- expiry prevents download immediately while physical purge is tracked and verified separately;
- downloaded copies are not represented as remotely deleted by server-side grant revocation;
- a restore recovers database and required objects to a coherent point;
- each recovery set has a verifiable manifest identifying database recovery boundary, object versions/checksums, outbox/inbox state, broker offsets, worker checkpoints, provider evidence, and privacy/lifecycle overlays;
- database restore with object uploads/deletes on either side of the boundary leaves no active dangling attachment and does not resurrect deleted/restricted objects;
- stale pre-restore primary/worker/publisher/consumer processes are fenced and cannot mutate the recovered database, publish events, or invoke providers;
- broker and consumer checkpoints are rebuilt or reset from a proven durable outbox boundary without gaps or duplicate business effects;
- restored idempotency/inbox records and provider-side attempts prevent a second charge/refund when the provider effect occurred beyond the database recovery point;
- an acknowledged provider webhook with a durable inbox receipt but interrupted processing is recovered from the original provider event identity without losing it or repeating a committed domain effect;
- a provider event ID reused with a conflicting payload hash is quarantined as an integrity/security exception after restore;
- restored reconciliation batches, source artifacts, row identities, and match decisions detect post-recovery statements without duplicate payments, refunds, fees, or postings;
- corrected/replacement provider or bank statements preserve the superseded evidence and do not silently rewrite historical reconciliation results;
- late settlements, reversals, chargebacks, fees, and refunds are linked to original attempts and represented as traceable new evidence/corrections;
- an uncertain provider outcome remains blocked for reconciliation and is not silently classified as paid, failed, or safe to retry;
- recovery-epoch fencing rejects stale scheduled jobs, webhook consumers, and workers before any external or internal side effect;
- post-recovery transactions are reconstructed only from independently verified durable evidence, with irrecoverable gaps explicitly recorded rather than fabricated;
- service promotion is blocked until object, event, provider, tenant, privacy, and business-ledger reconciliations have approved outcomes;
- post-restore replay does not duplicate stock or financial effects;
- corrupted, missing, expired, or inaccessible backups trigger alerts and escalation;
- key loss, provider outage, and failed restore are covered by documented recovery paths;
- tenant exit applies approved retention/legal-hold rules and produces an auditable completion record.
- a migration/transfer package is rejected unless source authority, destination recipient, legal/purpose basis, exact dataset/date boundary, and current approval are independently verified;
- importing a transfer package preserves source tenant/branch IDs, original record IDs, source actor and correction/event provenance, and clearly distinguishes imported history from destination-native records;
- imported historical stock, sales, payments, licence evidence, and professional decisions do not become new live operational facts or authorize current regulated activity merely because import validation succeeds;
- export profile selection enforces distinct tenant-continuity, branch-scoped, migration/transfer, personal-data-access, and accounting/records boundaries, including third-party and cross-branch exclusion;
- a profile manifest reconciles source counts, exclusions, attachment coverage, checksums, snapshot watermark, and destination import outcomes without claiming completeness beyond its declared profile;

## 12A. Tenant and branch isolation during portability and recovery

Tenant isolation remains mandatory throughout import, export, backup, restore, and tenant exit. A data portability operation is not a privileged shortcut around the normal ownership model.

### 12A.1 Import scope

Every import job is bound at creation to one tenant, an explicit set of branches or organization-wide scope, an initiating actor, an approved dataset, and a mapping/schema version. The scope is immutable after approval; changing tenant or branch scope requires cancelling the uncommitted job and creating a newly authorized job. Each source row and every resolved reference is checked against the target tenant and permitted branch before commit. A row that references another tenant's supplier, branch, catalogue-private record, attachment, or aggregate is rejected or quarantined; it is never silently rebound by matching a name. Worker retries reload the persisted job scope and current authorization/policy rather than trusting mutable queue payload fields.

### 12A.2 Export completeness and non-disclosure

An export manifest must record tenant ID, included branch IDs or explicit organization-wide scope, requesting identity, authorization evidence, dataset and filters, schema version, source cutoff/as-of time, record counts by entity, attachment counts, checksums, warnings/exclusions, creation and expiry times, and artifact status. The export query must enforce scope before joins and aggregation. Shared canonical reference data may be represented by stable references or an approved portable snapshot; it must not expose platform-only review notes or another tenant's private aliases, prices, or configuration. Excluded data and attachments must be listed with reasons so that “complete” is not misrepresented.

Download authorization is checked against the requesting tenant and current grant at download time. A copied artifact URL or object key must not provide access after expiry or revocation. Temporary archives, manifests, staging files, and generated attachment bundles inherit the source classification and must be encrypted, access-controlled, logged, and deleted after the defined expiry. Support staff cannot download an export merely because they can see its support case.

### 12A.3 Backup and restore boundaries

Backups must preserve the relationships needed to prove ownership: tenant and branch IDs, composite references, membership/audit attribution, immutable source records, correction links, and the outbox/inbox/idempotency state needed to prevent duplicate effects after recovery. Backup metadata identifies environment, source database/schema version, time range or recovery point, encryption/key reference, integrity result, and custody/access history without exposing secrets.

A full-system restore is performed into an isolated recovery environment first. Before any restored system can serve tenants or publish events, verify schema/migration compatibility, database constraints, tenant/branch ownership invariants, record counts and hashes, object-to-metadata links, event/outbox cursors, provider callback deduplication, and absence of cross-environment credentials or active production side effects. Production cutover requires an explicit recovery decision and reconciliation of transactions/events that occurred after the recovery point.

A selective tenant or branch restore is a dependency-aware migration, not a raw row copy. It must enumerate required owned records, shared reference dependencies, attachments, audit/provenance, and event state; preserve stable IDs where safe; detect collisions; and prove that no unrelated tenant records are copied or exposed. If safe selective restoration cannot be demonstrated, restore the full environment into isolation and use a reviewed export/re-import procedure rather than improvising SQL row copying.

### 12A.4 Restore and export acceptance tests

Before launch and after material changes to schema, storage, or export logic, demonstrate:
- tenant A exports only tenant A and its explicitly authorized branches, including when related rows or attachments contain foreign tenant IDs;
- branch-limited exports exclude other branches and do not leak their totals through aggregate summaries;
- an expired/revoked export grant and guessed object key cannot retrieve an artifact;
- import rejects cross-tenant and unauthorized cross-branch references at both validation and persistence boundaries;
- a full restore preserves all tenant boundaries, constraints, stable identifiers, audit attribution, and event/idempotency state;
- selective tenant restore detects dependency/collision cases and cannot introduce foreign tenant records;
- restored files match metadata, checksums, ownership, retention, and access policy;
- restored outbox/provider state cannot republish a completed external side effect or process an event under the wrong tenant;
- counts, hashes, financial/inventory control totals, and exception reports reconcile to the selected recovery point;
- every operator action and artifact access is attributable and recorded.

Record the tested dataset shape, source and destination versions, execution identity, recovery point, expected and observed counts/hashes, exceptions, duration, and reviewer. A provider “backup succeeded” status or a successful database start is not evidence that tenant isolation and business integrity survived restoration.

## 13. Operational metrics and evidence

Track at minimum: backup completion and age, restore-test age/result, restore duration, estimated recoverable point, import job duration, row acceptance/rejection rates, unresolved migration exceptions, export job status, artifact expiry, and recovery incidents.

Every migration, export, backup policy change, restore, and recovery exercise must produce an evidence record with scope, actor, approver, timestamps, software/schema versions, source/backup identifiers, checksums, reconciliation results, exceptions, and outcome.

## 14. Decisions required before production

1. Which legacy systems and data formats will pilot pharmacies actually provide?
2. Which data classes must be imported versus retained as a read-only archive?
3. What source evidence is sufficient to approve opening stock and batch details?
4. What RPO/RTO, backup frequency, retention, and geographic separation are justified by the pilot risk and cost?
5. Which cloud/database/object-storage providers and contractual terms are acceptable?
6. Which records must be retained after tenant closure, and for how long under applicable law?
7. Who may approve opening balances, high-risk imports, exports, restores, and tenant deletion?
8. What is the cutover and dual-running policy for each pilot?
9. What restore-test frequency and evidence retention will be required?
10. What is the incident-time authority to stop writes, restore, replay, or delay service recovery?

Resolve each decision, or explicitly defer the affected capability with a safe operational restriction, before production onboarding. The product must not present backup, migration, export, or restore as available until its end-to-end acceptance evidence exists.

## 15. Cross-document dependencies

- [Specification 07](07-domain-model-and-data-ownership.md): entity ownership and data lifecycle.
- [Specification 10](10-security-privacy-and-threat-model.md): trust boundaries, privileged access, and incident handling.
- [Specification 11](11-nonfunctional-requirements-and-release-gates.md): recovery objectives and release gates.
- [Specification 12](12-functional-product-and-production-deployability-contract.md): production deployment and non-demo acceptance.
- [Specification 13](13-inventory-and-batch-lifecycle-specification.md): stock ledger and opening-balance invariants.
- [Specification 17](17-finance-and-reconciliation-specification.md): financial source records and reconciliation.
- [Specification 20](20-organization-branch-and-membership-lifecycle-specification.md): tenant exit and membership lifecycle.
- [Specification 21](21-external-integrations-and-provider-lifecycle-specification.md): provider exit, callbacks, and external reconciliation.
- [Specification 22](22-privacy-and-personal-data-lifecycle-specification.md): retention, rights, deletion, and processors.
- [Specification 24](24-cross-module-transaction-and-implementation-contract.md): transaction, idempotency, and event replay rules.
- [Specification 28](28-production-operations-incident-response-and-service-continuity-specification.md): accountable recovery roles, incident command, operational runbooks, and restore/recovery acceptance.
- [Specification 29](29-application-architecture-api-database-and-deployment-contract.md): physical data ownership registry, schema/migration controls, tenant constraints, and schema-lock evidence gate (§§5.5–5.8).
- [Specification 30](30-workflow-state-transition-and-recovery-contract.md): aggregate state, unknown outcomes, idempotent replay, and post-restore transition/reconciliation rules.

Before migration scripts or production backup procedures are approved, the selected source/destination schema and recovery process must be reconciled against the physical ownership registry and database constraints required by Specification 29. The migration must preserve aggregate identity, tenant/branch ownership, immutable source facts, correction links, and event/outbox consistency; a structurally successful import is not sufficient if those invariants fail.

## 16. Post-restore privacy and lifecycle reconciliation

A restored environment must not be considered service-ready merely because business records reconcile. Recovery must also reconcile privacy and access changes that occurred after the selected recovery point. The recovery inventory must reconcile each restored physical object and copy against the registry ID/version and retention, location, hold, and deletion treatment defined in [Specification 29 §§5.6.2 and 5.8.1](29-application-architecture-api-database-and-deployment-contract.md); an unmapped or stale registry entry keeps the affected data path isolated. The minimum distinct event, audit, attachment, import/export, backup and recovery record families are enumerated in [Specification 29 §5.6.4](29-application-architecture-api-database-and-deployment-contract.md); restore manifests must preserve those distinctions rather than treating all objects as generic files.

Before restored data is exposed or events are published, compare the recovery environment with an authoritative, protected post-recovery control record or equivalent source for changes that must survive rollback of the database recovery point, including:
- membership and account revocations, compromised credentials, device/session invalidation, and privileged-access grants;
- tenant/branch restrictions, closure, and ownership changes;
- privacy-request completion, deletion/anonymization, restriction, and consent withdrawal where applicable;
- legal holds and their current scope/expiry;
- export/download grant revocation and artifact expiry;
- provider credential rotation and external side effects that must not be repeated.

The reconciliation source must be designed, secured, retained, and tested; it must not become a broad second copy of personal data. Apply the minimum necessary tombstones, revocations, restriction markers, and reconciliation actions before reopening access. If the authoritative control evidence is unavailable or cannot be reconciled, recovery remains isolated and requires an accountable risk decision; do not silently resume.

### 16.1 Acceptance tests
- Restore from a recovery point preceding a completed membership revocation; the revocation remains effective before service resumes.
- Restore from a recovery point preceding a completed eligible deletion/anonymization; post-restore reconciliation prevents the affected data from reappearing in active service, indexes, exports, or event replay.
- Restore with a current legal hold; retention and restricted-access requirements are applied.
- Restore with revoked export links, API credentials, devices, and provider credentials; revoked grants cannot become active again.
- Reconciliation itself is auditable, bounded, repeatable, and idempotent.
- The recovery readiness report explicitly records business integrity and privacy/access reconciliation separately.
- **No early serving or execution:** while privacy/access reconciliation is pending, restored data cannot be served through tenant APIs, search/index projections, public projections, exports/downloads, realtime subscriptions, event replay, scheduled jobs, or background workers. Each path remains fenced until the same verified reconciliation checkpoint is accepted.
- **Concurrent control update:** if a new revocation, restriction, deletion, legal-hold change, or export-grant change arrives while reconciliation is running, the recovery process must advance to a checkpoint that includes it or remain isolated; it cannot declare readiness against a stale watermark.
- **Partial failure and retry:** if reconciliation fails after applying only part of a verified control range, the environment remains isolated; retrying the same range is idempotent, reports the partial outcome, and does not expose records or resume side effects prematurely.
- **Evidence-to-gate binding:** the readiness decision for each serving/execution path references the exact database recovery point and independently verified control checkpoint; a generic “restore successful” flag cannot release a path.

### 16.2 Independent control-evidence integrity and freshness

The post-recovery control record used by §16 must have an independently verifiable integrity and freshness contract. Merely storing a second copy beside the restored database is insufficient: the same recovery event or compromised operator could roll both copies back together.

Before schema lock, document and test the selected control-evidence mechanism. It must provide:

- **Independent failure domain:** the control evidence and its integrity-verification authority are not recoverable solely from the same database snapshot, storage account, credentials, or administrative boundary as the data being restored.
- **Monotonic checkpoint:** each accepted control update has a stable sequence/checkpoint, trusted timestamp, source identity, and predecessor reference. Gaps, regressions, duplicate sequence values with conflicting payloads, and stale checkpoints are detectable.
- **Tamper evidence:** integrity verification detects modification, deletion, substitution, truncation, and replay of older valid control records. The verification key or trust anchor is separately protected and its rotation/revocation is documented.
- **Bounded freshness:** an approved maximum age and reconciliation watermark are defined for the control source. If the source is older than the approved bound, its latest checkpoint cannot be established, or its integrity cannot be verified, recovery remains isolated.
- **Minimal content:** the independent record contains only the identifiers, versions, revocation/tombstone facts, timestamps, and references necessary to enforce post-recovery controls. It must not become an uncontrolled replica of personal or tenant data.
- **Deterministic application:** reconciliation records the source checkpoint, restored database recovery point, applied control sequence range, affected record classes, conflicts, skipped items, and resulting verification status. Re-running the same verified range is idempotent.
- **Auditable override boundary:** an emergency exception cannot silently mark reconciliation complete. It requires a named accountable approver, documented impact and compensating controls, limited scope and expiry, and an explicit decision on whether the environment may remain isolated or provide only restricted service.

Required additional failure-injection tests:

1. A control checkpoint older than the approved freshness bound blocks service resumption.
2. A sequence regression, missing sequence, conflicting duplicate, altered record, or replayed older checkpoint is detected and blocks affected recovery.
3. Loss or compromise of the integrity trust anchor prevents an unverified fallback from being treated as authoritative.
4. A control-source outage leaves the restored environment isolated; it does not default to the restored database's older membership, privacy, export, or credential state.
5. Replaying an already applied verified control range produces no duplicate revocation, audit outcome, or side effect.
6. A recovery report binds the database recovery point and control checkpoint to one evidence package, with independent verification results and accountable sign-off.

**Release gate:** no production recovery objective is met until the independent control-evidence mechanism has passed a representative rollback, tamper, stale-source, and outage exercise. A written design or successful database restore alone is insufficient.


The event identity, aggregate sequence/ordinal, publisher lease, consumer inbox, replay cursor, snapshot watermark, and recovery-epoch requirements in Specification 29 §18 are mandatory recovery-manifest and restore-test inputs. The manifest must identify the authoritative outbox range and stable event IDs, per-consumer inbox/checkpoint boundaries, projection generation/watermark, broker positions where retained, publisher/consumer lease and epoch state, and any unresolved event gaps or quarantined conflicts.

After restore, broker offsets are advisory unless proven consistent with the recovered authoritative database boundary. Rebuild or reset consumers from durable outbox evidence, preserving stable event IDs and aggregate sequence checks. Verify snapshot/replay handoff and projection cutover before reopening subscriptions. A consumer checkpoint ahead of the recovered source, a missing event ordinal, an ID/payload conflict, or a stale epoch is a reconciliation exception; do not advance cursors or invent missing events to make the stream appear complete.



A workspace owner or tenant administrator may request a portability package only within the authority actually granted to that person. Workspace control is not, by itself, proof that the requester is the controller, legal representative, establishment licence holder, owner of every source record, or authorized representative of every third party represented in the dataset. Before disclosure or transfer, classify each requested dataset and determine the responsible controller/record owner, the source-side authority required for that purpose, and any separate legal, contractual, professional, employee, supplier, customer, or third-party restriction. Where the responsible party differs from the workspace owner, obtain the required documented authorization or lawful instruction from that party; do not infer it from tenant ownership, subscription payment, possession of an export permission, or a pharmacy-business sale.

The source authorization record must bind: source tenant and exact branch set; dataset and record-class versions; purpose and legal/contractual basis; source controller/owner and authorized representative; requester identity and authority evidence; destination legal/customer entity and recipient; recipient's authority to receive; copy/disclosure/transfer classification; effective cutoff and snapshot watermark; exclusions and unresolved rights; required approvals; expiry; and the policy version. Source-side authorization and destination-side acceptance are separate decisions. The destination workspace owner may accept an import into the destination tenant but cannot authorize disclosure of source data. The source representative cannot grant destination users broader access than the destination's own membership, role and branch policies allow.

Where a transaction involves a pharmacy sale, establishment change, branch handover, legal-entity change, licence-holder change, or operator change, the transfer plan must explicitly state which real-world relationship is changing and which is not. Evidence of a commercial transaction does not prove regulator approval, licence transferability, data-controller authority, or the right to disclose all historical records. If the relevant authority, consent, statutory basis, recipient, or effective date is disputed or unclear, hold the affected dataset and keep the existing tenant and record-access boundaries intact. A partial package may proceed only when its independently approved scope is clear and separable; do not label it a complete business transfer.

Before import, the destination must create a quarantined import job with a stable source-package ID, package checksum, source identity, destination tenant/branch scope, schema and mapping versions, duplicate/collision report, provenance policy, field-classification review, and explicit destination approver. No imported row becomes authoritative merely because parsing or checksum validation succeeds. Validate tenant/branch mapping, record ownership, foreign-key closure, units, currencies, local dates, state semantics, source actor references, attachments, retention/hold markers, and any provider/external references. Unknown or incompatible records remain quarantined or are excluded with an explicit reason and reconciliation entry. Never map an unknown source branch to a convenient destination branch or collapse distinct legal entities to one destination owner.

Imported historical records are immutable source evidence by default. They retain original source tenant, branch, record ID, actor reference, timestamps, event/correction lineage, source hashes and source authority decision. The destination may create a new destination-owned operational record only through a separately approved domain workflow (for example, an accepted opening stock balance or a newly entered supplier/customer relationship). That new fact references the imported source evidence but does not rewrite historical ownership, convert imported historical sales into destination sales, create new payment confirmations, or make historical stock available without the required acceptance and traceability checks. Destination adoption is explicit, field-specific, attributable and reversible only through a linked correction workflow.

The transfer closeout reconciles source package counts to destination accepted, rejected, quarantined and explicitly skipped records; verifies relationship and attachment manifests; records unresolved dependencies and excluded classes; and obtains independent sign-off where required. The source-side record remains retained or disposed only under its own lawful retention schedule. Destination acceptance does not authorize source deletion, and source deletion does not delete recipient copies. Record both parties' completion evidence separately; a transfer is not complete while a required source or destination work item is pending or unverifiable.



The Article 32 personal-data portability right is a separate request profile from the tenant continuity, branch-scoped, accounting, and migration/transfer profiles in §7.2. It concerns personal data about the requesting data subject that the subject provided to the controller or processor, in a structured, commonly used and machine-readable format; direct controller-to-controller/processor transmission is contemplated where technically possible. The Article states exceptions for processing necessary for a public-interest/official-authority task and where transmission may adversely affect the rights and freedoms of others. The precise scope, response requirements, fees and exceptions must be confirmed against the current law and qualified legal review; do not broaden this into an unrestricted tenant export or narrow it to avoid the statutory right.

The request workflow must verify the data subject and identify the responsible controller/processor and the data actually provided by that subject. Separate those records from information supplied by the pharmacy, another employee, a supplier, another customer, or a third party. Apply field-level redaction/exclusion where disclosure would adversely affect others' rights or where another lawful exception applies, with a recorded reason and review. If direct transmission is requested, independently verify the receiving controller/processor, destination, security channel and authority; a typed destination address is not sufficient. Provide the subject with a machine-readable package where required, and preserve schema/field definitions, provenance, checksums and delivery evidence without including unrelated tenant data.

Do not confuse Article 32 portability with a tenant owner's contractual right to a full workspace export. A tenant export may contain records the data subject did not provide and personal data about many other people; it follows the separate tenant authorization and disclosure controls in §§7.2–7.3. A tenant administrator cannot waive an individual's Article 32 right, and an individual portability request does not authorize disclosure of an entire pharmacy dataset.
