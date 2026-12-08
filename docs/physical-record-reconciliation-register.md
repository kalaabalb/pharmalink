# Pharmalink — Physical Record Reconciliation Register

**Status:** Draft template; not a completed physical inventory  
**Version:** 0.1  
**Scope:** Shared platform infrastructure and control-plane records only  
**Authority:** Specification 29 §§5.6.1–5.8.2; Specifications 07, 22, 24, 26 and 30  
**Schema status:** No production schema or deployed database has been reconciled by this document.

## 1. Purpose and limits

This register is the machine-reviewable bridge between conceptual ownership, physical persistence, lifecycle, and recovery evidence. It is separate from the conceptual domain model and from the eventual database schema.

This first version covers shared platform infrastructure only: identity/access control, tenant boundaries, event delivery, audit evidence, storage metadata, portability jobs, recovery metadata, privacy-control evidence, support access, projections, and operational telemetry.

It does not define or authorize product-domain workflows, regulated operational capabilities, data collection, or production deployment. No physical table, column, queue, object key, retention duration, provider location, or legal accountability role is asserted here.

Every row below is currently **UNMAPPED** because no candidate physical schema, ORM metadata, migrations, object-store inventory, or deployed database export has been supplied for reconciliation. Conceptual family IDs are stable placeholders for this review; physical IDs must be assigned only after the actual design artifacts exist.

## 2. Status vocabulary

| Status | Meaning | Schema-lock effect |
|---|---|---|
| UNMAPPED | Conceptual family exists, but no physical representation has been identified and verified | Blocking |
| PARTIALLY_MAPPED | Some representations are identified, but one or more copies, fields, or lifecycle links remain unresolved | Blocking |
| MAPPED_PENDING_EVIDENCE | Candidate physical mapping exists, but enforcement, lifecycle, retention, or recovery evidence is incomplete | Blocking |
| VERIFIED | Bidirectional mapping and all required evidence are reviewed for the stated schema/version | May pass this register's gate; other release gates still apply |
| NOT_APPLICABLE | A specific mapping dimension does not apply, with a recorded reason and reviewer | Only for that dimension; never a substitute for an unmapped record |
| DEFERRED_DISABLED | Capability is explicitly excluded and technically fenced from production data paths | Does not authorize implementation |

A row cannot be marked VERIFIED merely because a table name or ORM model exists. Evidence must refer to the exact schema, migration, object definition, policy version, and test run being reviewed.

## 3. Conceptual infrastructure family register

These are conceptual families only, not proposed SQL tables. One family may map to several physical records; families must remain separate where owner, scope, purpose, access, lifecycle, or recovery behavior differs.

| Conceptual ID | Conceptual family | Accountable owner domain | Expected scope class | Required lifecycle ID | Current mapping status |
|---|---|---|---|---|---|
| CRF-ID-001 | Person account and authentication references | Identity | Person/platform | LIF-ID-001 | UNMAPPED |
| CRF-ORG-001 | Tenant/workspace and organization lifecycle | Organization | Tenant | LIF-ORG-001 | UNMAPPED |
| CRF-ACC-001 | Membership, invitation, role grant, and branch assignment | Identity/Access | Tenant + person relationship; explicit branch scope where applicable | LIF-ACC-001 | UNMAPPED |
| CRF-DEV-001 | Device registration, trust, and revocation | Identity/Access | Device with explicit tenant/optional branch binding | LIF-DEV-001 | UNMAPPED |
| CRF-EVT-001 | Committed domain-event record | Producing module / event boundary | Inherits source fact scope; platform events separately scoped | LIF-EVT-001 | UNMAPPED |
| CRF-OUT-001 | Transactional outbox publication intent | Producing module | Same scope and aggregate as source fact | LIF-OUT-001 | UNMAPPED |
| CRF-DLV-001 | Event delivery attempt and destination outcome | Event delivery boundary | Source scope plus destination identity | LIF-DLV-001 | UNMAPPED |
| CRF-INB-001 | Consumer inbox and deduplication receipt | Consuming module | Consumer plus source-event scope | LIF-INB-001 | UNMAPPED |
| CRF-DLQ-001 | Dead-letter, quarantine, and replay decision evidence | Event operations | Source scope plus operational incident | LIF-DLQ-001 | UNMAPPED |
| CRF-AUD-001 | Append-only audit and security evidence | Audit/Security | Platform or inherited tenant/branch scope | LIF-AUD-001 | UNMAPPED |
| CRF-FIL-001 | Attachment/object metadata and access grants | Owning module + Storage boundary | Inherits exact owner-record/job scope and classification | LIF-FIL-001 | UNMAPPED |
| CRF-IMP-001 | Import job, source manifest, validation report, and temporary artifact | Data Portability | One tenant and immutable approved scope; platform jobs separately scoped | LIF-IMP-001 | UNMAPPED |
| CRF-EXP-001 | Export job, manifest, archive, and download grant | Data Portability | One tenant and immutable approved scope | LIF-EXP-001 | UNMAPPED |
| CRF-BKP-001 | Backup catalogue, recovery point, and backup artifact metadata | Operations/Data Recovery | Environment/recovery scope; source boundaries preserved | LIF-BKP-001 | UNMAPPED |
| CRF-RST-001 | Restore job, recovery manifest, validation result, and recovery epoch | Operations/Data Recovery | Environment/recovery scope | LIF-RST-001 | UNMAPPED |
| CRF-PRV-001 | Privacy-control version, request work item, hold/release and execution evidence | Privacy | Person/platform case with explicitly scoped target references | LIF-PRV-001 | UNMAPPED |
| CRF-SUP-001 | Support case, privileged-access grant, and access-session evidence | Platform Operations | Platform-owned case with narrowly scoped tenant/person references | LIF-SUP-001 | UNMAPPED |
| CRF-PRJ-001 | Search/index/cache/read-model generation and rebuild checkpoint | Owning read-model service | Preserves source tenant/branch scope or approved aggregate scope | LIF-PRJ-001 | UNMAPPED |
| CRF-OBS-001 | Operational telemetry, alert, and incident correlation metadata | Platform Operations | Platform/environment; tenant-specific diagnostics separately scoped | LIF-OBS-001 | UNMAPPED |
| CRF-INT-001 | External callback ingress, delivery, reconciliation, and processor-confirmation evidence | Integration boundary | Provider/environment plus source scope reference | LIF-INT-001 | UNMAPPED |

## 4. Physical mapping register

Create one row for each physical representation, not merely one row per conceptual family. A table, object metadata type, queue payload, provider-held copy, cache, archive, or backup representation receives its own physical ID where it has a distinct lifecycle, scope, owner, purpose, access, or recovery behavior.

| Physical ID | Conceptual ID | Exact physical name/type | Schema/definition version | Owner | Scope key and enforcement point | Source status | Classification/purpose | Retention schedule ID/version | Copy source ID/version and location | Lifecycle ID | Migration/restore mapping | Constraint/test evidence | Reviewer/status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| PHY-TBD-001 | CRF-ID-001 | Not yet designed | — | Identity | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-ID-001 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-002 | CRF-ORG-001 | Not yet designed | — | Organization | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-ORG-001 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-003 | CRF-ACC-001 | Not yet designed | — | Identity/Access | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-ACC-001 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-004 | CRF-DEV-001 | Not yet designed | — | Identity/Access | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-DEV-001 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-005 | CRF-EVT-001 | Not yet designed | — | Event boundary | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-EVT-001 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-006 | CRF-OUT-001 | Not yet designed | — | Producing module | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-OUT-001 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-007 | CRF-DLV-001 | Not yet designed | — | Event delivery | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-DLV-001 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-008 | CRF-INB-001 | Not yet designed | — | Consuming module | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-INB-001 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-009 | CRF-DLQ-001 | Not yet designed | — | Event operations | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-DLQ-001 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-010 | CRF-AUD-001 | Not yet designed | — | Audit/Security | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-AUD-001 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-011 | CRF-FIL-001 | Not yet designed | — | Owning module/Storage | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-FIL-001 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-012 | CRF-IMP-001 | Not yet designed | — | Data Portability | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-IMP-001 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-013 | CRF-EXP-001 | Not yet designed | — | Data Portability | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-EXP-001 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-014 | CRF-BKP-001 | Not yet designed | — | Operations/Data Recovery | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-BKP-001 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-015 | CRF-RST-001 | Not yet designed | — | Operations/Data Recovery | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-RST-001 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-016 | CRF-PRV-001 | Not yet designed | — | Privacy | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-PRV-001 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-017 | CRF-SUP-001 | Not yet designed | — | Platform Operations | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-SUP-001 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-018 | CRF-PRJ-001 | Not yet designed | — | Read-model owner | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-PRJ-001 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-019 | CRF-OBS-001 | Not yet designed | — | Platform Operations | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-OBS-001 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-020 | CRF-INT-001 | Not yet designed | — | Integration boundary | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-INT-001 | Not evidenced | Not evidenced | UNMAPPED |

PHY-TBD identifiers are placeholders, not physical object names. Replace them only after inspecting actual schema candidates and storage/provider inventories. Do not mark a placeholder VERIFIED.

## 5. Lifecycle and dependency register

Create a separate lifecycle row for every authoritative aggregate and independently retained child/evidence family. The 20 rows below are deliberately separated by conceptual family as a conservative starting point. They are not approved lifecycle designs: every state, authority, retention, dependency, and recovery cell remains unresolved until reviewed against the actual architecture and policy evidence.

Do not merge lifecycle rows merely because records share a technical table, service, queue, or owner. A merge requires documented evidence that creation, state transitions, authority, immutable facts, correction, dependencies, retention/hold/deletion, tenant/branch closure, and recovery semantics are equivalent. Split a row whenever any of those dimensions differ. A physical child record may reference a lifecycle row only after this equivalence review.

| Lifecycle ID | Conceptual ID | Owner | Lifecycle distinction to resolve | State and terminal rules | Transition authority | Immutable facts/correction path | Dependencies/closure | Retention/hold/deletion | Tenant/branch closure | Migration/restore behavior | Test/evidence | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| LIF-TBD-001 | CRF-ID-001 | Identity | Person account lifecycle; authentication references and credential/session revocation are distinct evidence concerns. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-002 | CRF-ORG-001 | Organization | Tenant/workspace creation, suspension, closure, and retained ownership references. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-003 | CRF-ACC-001 | Identity/Access | Membership, invitation, role grant, and branch-assignment lifecycle with authority and revocation. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-004 | CRF-DEV-001 | Identity/Access | Device trust, binding, rotation, and revocation lifecycle. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-005 | CRF-EVT-001 | Event/source owner | Committed event identity, aggregate ordering, immutability, correction, and retention. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-006 | CRF-OUT-001 | Producing module | Publication intent, claim/lease, retry, completion, and source-transaction atomicity. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-007 | CRF-DLV-001 | Event delivery | Destination-specific delivery attempts, acknowledgements, retry and terminal failure. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-008 | CRF-INB-001 | Consuming module | Consumer deduplication receipt, processing outcome, and replay boundary. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-009 | CRF-DLQ-001 | Event operations | Quarantine, operator decision, replay authorization, and closure evidence. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-010 | CRF-AUD-001 | Audit/Security | Append-only security/audit evidence, integrity verification, access, and retention. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-011 | CRF-FIL-001 | Owning module/Storage | Attachment metadata, object versions, grants, revocation, deletion and copy expiry. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-012 | CRF-IMP-001 | Data Portability | Import job, source manifest, validation/quarantine, acceptance and artifact disposal. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-013 | CRF-EXP-001 | Data Portability | Export authorization, snapshot, package generation, delivery grant, expiry and deletion. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-014 | CRF-BKP-001 | Operations/Data Recovery | Backup catalogue, recovery-point integrity, retention, and expiry. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-015 | CRF-RST-001 | Operations/Data Recovery | Restore execution, isolation, reconciliation checkpoints, validation and release decision. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-016 | CRF-PRV-001 | Privacy | Privacy-control version and request/hold/release execution evidence. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-017 | CRF-SUP-001 | Platform Operations | Support case, time-bounded privileged grant, session evidence and closure. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-018 | CRF-PRJ-001 | Read-model owner | Projection generation, source watermark, rebuild/cutover and retirement. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-019 | CRF-OBS-001 | Platform Operations | Telemetry/alert/incident correlation lifecycle and bounded retention. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-020 | CRF-INT-001 | Integration boundary | Callback ingress, validation, reconciliation, provider confirmation and credential lifecycle evidence. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |

Lifecycle IDs are provisional placeholders, not approved lifecycle definitions. Replace them only through a reviewed register change; never mark a row VERIFIED while required lifecycle evidence is missing.

## 6. Bidirectional reconciliation protocol

Run this process for every schema candidate and every release that changes persistence, queues, object storage, projections, integrations, or recovery artifacts.

1. **Freeze the evidence baseline.** Record repository commit, schema/migration revision, ORM/model revision, object metadata definitions, event and job schema revisions, provider inventory date, and environment. Hash exported inventories.
2. **Enumerate conceptual families.** Use the approved domain ownership inventory and this infrastructure register. Assign each family a stable ID and accountable owner.
3. **Enumerate physical representations.** Extract persistent database objects, object metadata types, queues, durable payloads, event/outbox/inbox/dead-letter records, caches, indexes, projections, export datasets, provider-held copies, backup objects, restore manifests, audit evidence, and operational records.
4. **Reconcile conceptual to physical.** Every conceptual durable family maps to one or more physical IDs, or has an approved NOT_APPLICABLE decision for the specific representation being assessed.
5. **Reconcile physical to conceptual.** Every physical persistent object maps back to exactly one authoritative conceptual owner or an explicitly governed platform/infrastructure family. Unexplained objects are orphans and block schema lock.
6. **Reconcile physical to lifecycle.** Every physical representation links to a lifecycle ID. The lifecycle entry accounts for creation, state/terminal behavior, authority, immutable facts, correction, dependencies, retention, holds, deletion/restriction, closure, migration, and restore.
7. **Reconcile copies and derivatives.** Every materially distinct replica, provider copy, cache/index generation, export, archive, attachment, telemetry copy, and backup identifies source physical ID/version, purpose, scope, classification, location/transfer policy where applicable, owner, expiry/deletion treatment, and restore behavior.
8. **Reconcile enforcement.** Link each scope rule to its concrete enforcement point: database constraint/policy, service boundary, object grant, queue consumer, projection filter, or operational access control. UI-only checks do not satisfy enforcement.
9. **Reconcile evidence.** Link constraints, authorization checks, negative tests, migration checks, export checks, restore checks, privacy-control checks, and reviewer decisions to exact versioned artifacts.
10. **Publish differences.** Produce four outputs: conceptual families without physical mappings; physical objects without conceptual owners; physical objects without lifecycle rows; and copies without source/location/retention/recovery evidence.
11. **Resolve or fence.** Unresolved rows remain UNMAPPED, PARTIALLY_MAPPED, or MAPPED_PENDING_EVIDENCE. The affected capability stays disabled or isolated. Do not waive a gap by relabeling it NOT_APPLICABLE.
12. **Approve and preserve.** Architecture, data owner, security, privacy, and operations reviewers approve only their respective evidence. Store register version and inventory digests with the schema/release manifest.

## 7. Completeness invariants

The reconciliation is complete only when all of the following hold for the exact candidate schema and release:

- Every conceptual durable family maps to one or more physical representations, or has a reviewed and justified NOT_APPLICABLE result for the relevant representation.
- Every physical persistent object maps to one conceptual family and one accountable write owner.
- Every physical representation has a lifecycle entry.
- Every materially different copy or derivative has source lineage, purpose, scope, classification, location/transfer posture where applicable, lifecycle owner, and retention/deletion/restore treatment.
- Every tenant-owned reference proves tenant consistency; every branch-owned reference proves branch-to-tenant consistency.
- Every projection and artifact preserves source scope and current access/privacy restrictions.
- Every migration, backup manifest, restore inventory, and provider inventory preserves stable registry IDs and versions.
- No stale registry row points to a removed or renamed object without a recorded retirement/migration decision.
- No orphan physical object, unexplained copy, missing lifecycle row, or stale evidence remains.
- All required reviewers and evidence are recorded for the exact schema and policy versions.

A zero-row difference report is necessary but not sufficient: reviewers must verify that source inventories are complete and that extraction is versioned and reproducible.

## 8. Required automated checks

| Check ID | Assertion | Expected failure |
|---|---|---|
| PRR-001 | Every persistent schema object appears in the physical register | Unregistered table/view/object |
| PRR-002 | Every physical row resolves to a conceptual family and accountable owner | Orphan or ambiguous owner |
| PRR-003 | Every physical row resolves to a lifecycle ID | Missing lifecycle contract |
| PRR-004 | Every copy/derivative resolves to source ID/version and location/transfer posture | Unknown lineage or location |
| PRR-005 | Every tenant-owned FK proves tenant equality | Cross-tenant relationship |
| PRR-006 | Every branch relationship proves branch-to-tenant equality | Cross-tenant branch reference |
| PRR-007 | Every personal/confidential/security-restricted record resolves to purpose and classification | Unclassified or purpose-free record |
| PRR-008 | Every retained record/copy resolves to approved retention schedule ID/version or an explicit fenced unresolved state | Unapproved retention path |
| PRR-009 | Every schema/migration/object/event/job change produces a registry diff | Untracked persistence change |
| PRR-010 | Every backup/restore manifest preserves registry IDs and versions | Recovery inventory mismatch |
| PRR-011 | Every projection/export/cache rebuild rechecks current access and privacy controls | Restricted data reappears |
| PRR-012 | Every retired physical object has dependency, retention, export, and recovery disposition evidence | Unsafe removal |
| PRR-013 | No NOT_APPLICABLE status exists without reason, reviewer, date, and affected dimension | Unsupported exclusion |
| PRR-014 | Registry evidence matches exact schema, policy, and test revisions | Stale evidence |
| PRR-015 | A lifecycle row combining multiple conceptual families has a recorded equivalence review for every lifecycle dimension | Unjustified lifecycle merge |

## 9. Current reconciliation result

| Measure | Current result |
|---|---:|
| Conceptual infrastructure families listed | 20 |
| Physical mapping placeholders | 20 |
| Provisional lifecycle rows | 20 |
| Verified physical mappings | 0 |
| Unmapped conceptual families | 20 |
| Verified lifecycle rows | 0 |
| Reconciled deployed/schema-candidate objects | Not available |
| Reconciled object-store/provider copies | Not available |
| Reconciled migrations and restore manifests | Not available |

These counts describe this document only. They do not prove that the whole platform has exactly 20 infrastructure families or that the conceptual inventory is exhaustive. The physical schema, provider inventory, and deployed environment have not been inspected. Recalculate counts from machine-extracted inventories when those artifacts exist.

## 10. Exit criteria

Promote this register from Draft only after the actual schema candidate and all persistence-bearing definitions are available; domain owners complete their separately reviewed inventories; all conceptual/physical differences are resolved or fenced; lifecycle, privacy/retention, copy lineage, migration, export, and restore crosswalks are complete; required negative tests and evidence-diff checks pass against the exact schema revision; and named architecture, data, security, privacy, and operations reviewers record bounded approvals.

Until then, this register is a reconciliation template and gap statement, not schema-lock approval.
