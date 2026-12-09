# 04 — Risks and open questions

**Status:** Draft — living risk register  
**Rule:** A risk is not resolved merely because a design proposal exists.

## 1. Product and operational risks

| Risk | Consequence | Required treatment |
|---|---|---|
| Public availability becomes stale | Public users are misled | Timestamped, expiring availability; stale/unknown state; pause control |
| Batch/expiry data is missing or incorrect | Unsafe or noncompliant stock handling | Provenance, validation, quarantine, review, traceable corrections |
| Concurrent sales or adjustments | Duplicate or inconsistent stock | Server-side atomic operations, version checks, idempotency |
| Offline writes conflict | Data loss or false confirmation | Explicit offline capability matrix; queued/pending state; deterministic conflict handling |
| Tenant isolation failure | Confidential business data exposure | Server-enforced tenant/branch checks; adversarial tests |
| Unverified establishment or credential | False trust signal | Evidence-based verification states and re-verification |
| Catalogue matching error | Wrong item association | Source provenance, confidence, human review, correction workflow |
| Payment provider outage or duplicate callback | Incorrect payment/sale status | Idempotency, reconciliation, distinct payment states |
| Lost or shared device | Unauthorized access or local data exposure | Device registration, local encryption, revocation, minimal cache |
| Backup cannot be restored | Irrecoverable business records | Restore drills, integrity checks, documented recovery objectives |
| Subscription suspension blocks necessary records | Business disruption or unlawful retention failure | Preserve read/export/audit/support access; review restrictions |
| AI output is wrong or overreaches | Unsafe or misleading operational decisions | Optional, permission-aware assistance; no clinical decision-making; human review |
| Platform support has excessive access | Privacy breach and abuse risk | Case-scoped, time-limited, logged access |
| Event delivery failure | Stale clients and inconsistent projections | Transactional outbox, replay, reconciliation, delivery monitoring |
| Regulatory interpretation is wrong | Product behavior may breach law | Primary-source register, qualified Ethiopian review, controlled release gates |

## 2. Regulatory questions requiring primary-source review

- Which federal and regional authorities regulate each establishment category and professional credential?
- Which establishment licence and professional credential evidence must be collected, verified, renewed, suspended, or rechecked?
- Which medicine/product categories may be listed or handled by each supported establishment type, and which rules govern regulated workflows?
- What are the requirements for records, prescription-related records, retention, reporting, and inspection access?
- What restrictions apply to medicine advertising, public catalogue display, pricing, and availability publication?
- What rules apply to online ordering, reservations, delivery, and cross-region activity?
- What personal-data roles, lawful bases, notices, rights, security controls, breach duties, and cross-border transfer requirements apply?
- What tax, invoicing, fiscal-device, accounting, and payment-provider obligations apply?
- Which national and regional rules differ, and how are conflicts resolved?

## 3. Market and workflow questions

- Which pharmacy/establishment types are the initial target, and which are explicitly out of scope?
- What systems and paper processes are used today for receiving, inventory, sales, returns, cash, and reporting?
- What devices, printers, scanners, connectivity, and power conditions are common?
- What is the minimum useful offline capability without compromising record integrity?
- Which languages and calendar/date conventions are needed at launch?
- What evidence do pharmacy owners need before trusting public availability information?
- What subscription model and support expectations are viable? Pricing and trial terms are not approved.
- Which operational pain point should define the first release rather than attempting to ship every capability at once?

## 4. Catalogue and traceability questions

- Which authoritative or licensed data sources can seed the catalogue?
- Who owns correction decisions, and how are conflicting sources resolved?
- How should pack, presentation, barcode, brand/generic aliases, and local display names relate?
- What minimum batch/lot and expiry data is required for each supported workflow?
- How are recalls, quality notices, and uncertain catalogue matches handled?

## 5. Offline and event questions

- Which actions may be read offline, drafted offline, queued, or must remain online-only?
- What is the maximum allowed queue age and local authorization lifetime?
- How are device loss, revocation, shared devices, and local cache deletion handled?
- What is the replay retention period and full-resynchronization procedure?
- Which updates require immediate foreground delivery versus a user-visible background notification?
- What measured freshness threshold is acceptable for public availability?

## 6. Operational questions

- Who approves onboarding and verification, and how are appeals handled?
- What is the support escalation and privileged-access process?
- What are the backup, restore, incident response, and service recovery objectives?
- How can a tenant export records and leave the service?
- Which actions remain available during subscription suspension or platform outage?

## 7. Research gates

Do not lock the architecture or regulated workflows until:
1. The first establishment types and user roles are selected.
2. Current federal and relevant regional requirements are reviewed from primary sources.
3. Data protection roles, lawful basis, retention, and cross-border processing are assessed.
4. The public discovery boundary is validated with regulators or qualified counsel.
5. The offline action matrix is approved.
6. A first-release workflow set is selected and validated with real pharmacy operators.

## 8. Cross-cutting access and continuity risks

| Risk | Consequence | Required treatment |
|---|---|---|
| Establishment verification is incorrectly used as a universal platform gate | Legitimate management-only users are blocked; product policy is contradicted | Separate account, membership, management entitlement, establishment evidence, professional credential, and public-participation states |
| A professional credential is required for ordinary staff accounts | Owners, cashiers, inventory staff, accountants, and other non-professional users cannot perform permitted work | Gate only the specific regulated action or claim that requires the credential |
| A pending public review blocks private operations | A public-listing dispute or missing document interrupts pharmacy management | Separate public publication lifecycle from management-service lifecycle |
| Disabling a listing deletes or hides operational source records | Loss of business history or inability to reconcile past activity | Public projections are reversible views; preserve authoritative private records and audit history |
| Platform verification is presented as legal authorization | Users or the public misunderstand what Pharmalink has verified | Name the exact subject, evidence type, issuer, method, scope, and date of every verification claim |
| Subscription or service suspension destroys access to records | Business continuity, export, and retention failures | Define proportionate restrictions; preserve lawful read/export, audit, support, and exit paths |

**Open design question:** Which management operations, if any, must be restricted for a specific establishment category when required establishment evidence is absent, expired, or suspended? Resolve this per operation and applicable law; do not turn it into a blanket rule for all accounts or all management functions.

## 9. Decision and evidence closure register

This register consolidates cross-cutting decisions that must be closed before the corresponding architecture is locked or capability is enabled. It does not approve a product, legal, security, privacy, accounting, or technology decision. Use the decision status lifecycle and required decision-record fields in [Specification 03 §4.1](03-principles-and-decisions.md), and apply its specification-authority and conflict-resolution rules in [§4.2](03-principles-and-decisions.md). An entry marked **Evidence pending** or **Deferred** remains unresolved even if a candidate option appears elsewhere in the specifications.

| ID | Decision area | Current status | Accountable approval role | Required evidence or review | Affected specifications | Safe interim rule / closure condition |
|---|---|---|---|---|---|---|
| DQ-001 | First-release cohort, geography, and included management capabilities | Evidence pending | Product owner | Observed workflows, representative user research, selected launch geography, explicit Included/Conditional/Deferred capability list | 02, 04, 09, 25 | Do not claim a launch cohort or enable a capability outside an explicitly approved scope; close with a versioned product-owner decision. |
| DQ-002 | Application runtime, client architecture, API style, and database platform | Deferred | Technical owner / architecture approver | Comparative evaluation against actual workflows, team capability, security support, maintainability, testing, hosting and total operating cost | 03, 11, 12, 29 | Keep technology choices as candidates; close with an approved decision record and architecture fitness evidence before implementation locks them. |
| DQ-003 | Hosting provider, deployment region, and data-location posture | Evidence pending | Product owner with security/privacy and qualified legal review | Verified physical locations for primary data, replicas, backups, object storage, logs, telemetry, support systems and subprocessors; applicable transfer review | 09, 10, 21, 22, 26, 28, 29 | Do not deploy personal-data paths to an unverified destination; close only when the location register and required reviews are approved. |
| DQ-004 | Tenant-isolation model and physical enforcement strategy | Deferred | Technical owner with security approver | Threat-model comparison, tenant/branch relationship inventory, database constraints, adversarial cross-tenant tests, restore/export implications | 07, 10, 24, 26, 29 | No production schema lock or tenant data path until the selected strategy is explicit and negative tests prove isolation. |
| DQ-005 | Realtime transport, event persistence, replay and queue/broker choice | Deferred | Technical owner / architecture approver | Reconnect and missed-event recovery tests, authorization freshness, event ordering, expected workload, operating ownership and provider-exit plan | 08, 11, 21, 28, 29, 30 | Preserve durable event identity and recovery requirements; do not select a transport or claim reliable delivery based only on a prototype. |
| DQ-006 | Service objectives, capacity assumptions, and recovery targets | Evidence pending | Product owner and operations owner | Pilot-derived workload, measurable SLI definitions, service-class targets, data-class RTO/RPO, representative load and restore drills | 11, 26, 28, 29 | Treat targets as unapproved until measurable and owned; unknown telemetry or untested recovery is not evidence of health. |
| DQ-007 | Data retention schedules and responsibility for replicated/provider-held copies | Evidence pending | Privacy/data owner with qualified legal review | Record-class inventory, purpose and lawful-basis assessment, controller/processor mapping, retention authority, provider capabilities and deletion/restore evidence; reconcile each physical copy to Specification 29 §§5.6.2 and 5.8.1, the approved schedule under Specification 22 §9.2, and post-restore controls under Specification 26 §16 | 10, 21, 22, 26, 28, 29 | Do not invent retention periods or claim complete deletion where a copy is outside platform control; block affected data paths until ownership, schedule reference, copy lineage, location and restore treatment are recorded. |
| DQ-008 | Subscription, suspension, customer exit, and continued record access | Evidence pending | Product/commercial owner with legal and operations review | Approved commercial policy, customer notice and dispute handling, lawful access/export obligations, operational support and offboarding tests | 20, 25, 26, 28 | No implementation may destroy customer data or silently remove required export/exit paths; close with an approved capability-specific policy. |
| DQ-009 | Language, calendar, date/time, and locale support for the initial cohort | Evidence pending | Product owner with UX/accessibility reviewer | User research, representative device tests, translation review, date/calendar and timezone acceptance scenarios | 11, 23, 25 | Do not infer launch language or calendar support from framework defaults; disclose unsupported formats and close with a tested locale baseline. |
| DQ-010 | Production operations ownership, support coverage, and incident escalation | Evidence pending | Product owner / operations owner | Named accountable and backup roles, service/provider inventory, alert routing, runbooks, escalation exercise and incident simulation | 11, 21, 28, 29 | No production enablement without accountable coverage and tested escalation; a document-only runbook is not operational evidence. |
| DQ-011 | Physical record-family registry completeness and schema-lock evidence | Evidence pending | Architecture owner with each data-owning module owner and security/privacy reviewers | Versioned [Physical Record Reconciliation Register](physical-record-reconciliation-register.md), reconciled to actual schema-candidate/deployed tables, ORM metadata, migrations, object metadata, event/queue payloads, audit evidence, import/export artifacts, backup/recovery objects, lifecycle entries, retention schedules, constraints and test evidence | 07, 10, 22, 24, 26, 29, 30 | The register template now exists, but its infrastructure mappings remain UNMAPPED and no physical schema/provider inventory has been reconciled. Do not lock the production schema or enable an affected capability while physical objects are unmapped, ownership/scope is ambiguous, or lifecycle/retention/recovery evidence is missing; deferred capabilities remain disabled. |
| DQ-012 | Infrastructure/control-plane retention-class gap decisions | Evidence pending | Privacy/data-governance owner with platform data owners; named appointments pending | Twelve-item RCG decision queue in the Physical Record Reconciliation Register §5.3; each item requires a Specification 03 §4.1 decision record, exact source/copy inventory, purpose/controller analysis, qualified review where applicable, schedule/version linkage, and verification evidence | 03, 04, 07, 10, 22, 26, 28, 29 | Do not force unresolved families into adjacent retention classes, assign numeric periods, or enable affected data paths. Close each queue item only after an approved exact-scope decision, Specification 22 update, physical-copy mapping, owner appointment and evidence verification. Queue creation itself is not approval. |
| DQ-015 | Lifecycle-family acceptance-test identity and execution evidence for shared platform/control-plane records | Evidence pending | Architecture/quality owner with data, security, privacy and operations reviewers; named appointments pending | Physical Record Reconciliation Register §8.1 PRR/WFC reference audit; row-specific acceptance criteria; stable test-case IDs; test suite/version; environment/build digest; execution ID; result; artifact/log reference; independent verifier; reviewed shared-test reuse rationale | 03, 04, 10, 11, 22, 24, 26, 28, 29, 30 | PRR assertions and WFC requirements are traceability references, not executable tests or passing evidence. Do not mark a lifecycle verified until applicable row-specific tests exist, execute against the exact implementation/schema/recovery version, and produce independently reviewable results. Deferred or not-applicable scope requires explicit rationale and capability restriction. |
| DQ-014 | Lifecycle recovery and post-restore evidence for shared platform/control-plane families | Evidence pending | Operations/recovery owner with architecture, security, privacy and data owners; named appointments pending | Physical Record Reconciliation Register §5.4 crosswalk for all 33 lifecycle rows; exact recovery-set/manifest and schema/registry versions; independent control checkpoints; object/event/provider reconciliation; isolated restore-drill results; named verifier and release approval | 03, 04, 10, 22, 24, 26, 28, 29, 30 | The §5.4 crosswalk defines evidence expectations only. Do not claim recoverability or resume affected paths until actual physical dependencies, manifests, current privacy/retention/revocation overlays, row-specific checks and isolated restore evidence are verified. Unknown or stale evidence remains fenced; no RPO/RTO, retention period or provider capability is inferred. |
| DQ-013 | Lifecycle accountability appointments and separation-of-duties decisions | Evidence pending | Architecture/governance owner with each conceptual record-family owner; named appointments pending | Physical Record Reconciliation Register §§2.1–2.2; six-dimension appointment records for all 33 lifecycle rows; role-conflict assessment; named approver and verifier evidence; service-identity human accountability where applicable | 03, 04, 10, 18, 22, 24, 26, 28, 29, 30 | Proposed function labels and combination guidance do not appoint anyone or grant authority. Keep all lifecycle rows unapproved until named owners, authors, approvers, transition authorities, verifiers and specialist-review applicability are recorded; preserve independence for high-impact controls. |

**DQ-011 schema-lock audit update (2026-12-09):** the Physical Record Reconciliation Register §8.2 now provides a 12-gate schema-lock and migration-readiness matrix, distinguishing known blockers from evidence not yet assessed. The current assessment has no PASS gates: architecture/tenant-isolation decisions, physical mapping, lifecycle accountability and approval, retention/purpose decisions, and executable verification remain blocking; the actual constraint design, provider/copy inventory, migration set, restore evidence and release-manifest binding have not been assessed because their implementation artifacts were not supplied or inspected. This matrix is an evidence checklist, not a schema design or approval. DQ-011 remains Evidence pending; no production schema lock or production migration is authorized by this documentation update.

**Identity and membership lifecycle consistency audit (2026-12-09):** Physical Record Reconciliation Register §8.8 records eight documentation findings: non-canonical membership states; invitation/membership state-machine separation; incomplete consolidated global identity lifecycle; unapproved per-channel revocation objectives; unresolved shared version/concurrency semantics; need for cross-tenant identity-privacy tests; unresolved physical identity/audit-reference retention mapping; and missing appointed recovery/ownership authorities. The specifications consistently require separation of global identity from tenant membership and preservation of historical attribution, but no implementation or runtime evidence was inspected. This audit closes no DQ item. DQ-002, DQ-004, DQ-007, DQ-010, DQ-011, DQ-012, DQ-013 and DQ-015 retain their recorded statuses; identity implementation, tenant-scoped paths, schema lock and production lifecycle claims remain gated.

**Generic platform foundation dependency audit (2026-12-09):** Physical Record Reconciliation Register §8.7 maps the prerequisite order for identity, tenant boundary, membership, authorization, revocation, audit, privacy, environment/workload identity, and operations. This is a planning crosswalk only. It closes no decision: DQ-001 remains Evidence pending; DQ-002 and DQ-004 remain Deferred; DQ-003, DQ-006, DQ-007, DQ-010, DQ-014 and DQ-015 retain their recorded statuses. Application-code baseline, tenant-scoped data paths, real personal-data processing and production enablement remain separately blocked as specified in §8.7.4. No owner appointment or implementation approval is implied.

**DQ-001 first-release scope evidence audit (2026-12-09):** Physical Record Reconciliation Register §8.6 records that the inspected repository contains only a Draft first-release proposal; no approved cohort, geography, validated user-research package, versioned capability register, pilot commitment or product-owner decision was identified. This is a repository-bounded finding and does not assert that external evidence does not exist. DQ-001 remains Evidence pending. The audit establishes a generic-platform preparation boundary only and does not authorize domain-operational capabilities or implementation. Closure requires the versioned evidence package and explicit product-owner approval described in §8.6.3–8.6.4.

**DQ-002 technology-evaluation protocol update (2026-12-09):** Physical Record Reconciliation Register §8.5 defines a proposed cross-cutting scorecard, mandatory eligibility gates, decision-specific comparison worksheets, evidence-confidence rules, and a bounded evaluation sequence. The weights are proposed only; no candidate has been scored or selected, and no gate is represented as passed. DQ-002 remains Deferred pending an approved scope, named decision authority/reviewers, comparable project evidence and a versioned Specification 03 decision record. DQ-004 tenant-isolation and DQ-003 data-location decisions remain independent blockers for their affected paths.

**DQ-002 / DQ-004 implementation-boundary update (2026-12-09):** Physical Record Reconciliation Register §8.4 now separates preparation, bounded non-production implementation, schema lock, staging verification and production release. Technology baseline DQ-002 remains Deferred and tenant-isolation DQ-004 remains Deferred; therefore an application-code baseline and tenant-scoped persistence remain blocked. Documentation, technology evaluation, threat/acceptance-test preparation and repository audit may continue. Real-data processing, production schema lock and release remain subject to their separate gates. This update is a governance boundary, not an architecture approval or implementation authorization.

**DQ-011 repository inventory update (2026-12-09):** a recursive Git tree inspection of `main` at `7682ec7547ce134fd5b48c6578361691d6150972` returned 33 tracked files: the root README and 32 documentation files. No application source, database schema/ORM models, migrations, automated tests, dependency/build manifests, container/deployment configuration, or `.github/workflows/` files were present in that inspected tree. The root README states implementation has not started, and the documentation index marks all 30 numbered specifications Draft. The finding is limited to this repository/ref and does not establish whether code exists elsewhere or in untracked workspaces. Register §8.3 records the inventory and its limitations. DQ-011 remains Evidence pending; no implementation or schema readiness is inferred.

**DQ-015 evidence update (2026-12-09):** the Physical Record Reconciliation Register §8.1 maps all 33 provisional lifecycle families to existing PRR assertion and WFC shared-requirement references and identifies row-specific verification gaps. The references do not establish executable test cases or passing results. No implementation, CI run, test artifact, environment/build digest, named verifier or acceptance approval was inspected. DQ-015 remains Evidence pending.

**DQ-014 evidence update (2026-12-09):** the Physical Record Reconciliation Register §5.4 now defines a shared recovery baseline and row-specific post-restore checks for all 33 lifecycle families. Every row remains UNASSESSED. This closes a crosswalk/documentation gap only: no physical schema, recovery manifest, independent checkpoint, provider inventory, named authority, restore drill, RPO/RTO or production recoverability has been verified. DQ-014 remains Evidence pending.

**DQ-013 evidence update (2026-12-09):** the Physical Record Reconciliation Register §2.2 now contains a proposed role-allocation and separation-of-duties assessment for all 33 lifecycle rows. It distinguishes potential low-risk combinations from presumptive independence requirements and lists appointment evidence. This is not an appointment, authority grant, or approval. All six accountability dimensions remain pending for all 33 rows; DQ-013 remains Evidence pending.

**DQ-012 evidence update (2026-12-09):** the Physical Record Reconciliation Register §5.3.1 now audits all 12 RCG items against Specification 03 §4.1. Each has explicit options to compare, an unselected interim outcome, a provisional affected-specification set, review/reopen triggers and closure-evidence expectations. This closes a documentation-template gap only. No named decision owner or approver has been appointed; no evidence has been reviewed; no outcome, effective version, approval rationale or retention period has been approved. DQ-012 remains Evidence pending.

**DQ-011 evidence update (2026-12-08):** the reconciliation-register artifact remains a draft template. It records 33 shared platform/control-plane conceptual families, 33 physical mapping placeholders, and 33 separate provisional lifecycle rows; verified physical mappings remain zero. The expanded coverage includes branch identity, platform entitlement/restriction, SaaS subscription-billing evidence, platform policy versions, workspace transfer/recovery, break-glass access evidence, retention-schedule governance, non-human workload identity/credential lifecycle, cryptographic trust-material lifecycle metadata, provider integration configuration versions, alert configuration provenance, notification preferences, and notification delivery evidence. The register now states explicit exclusions for domain-owned business and product records, which must be inventoried by their own owning specifications. It does not add tenant business-payment or regulated product workflows. The automated reconciliation suite now contains 30 checks (PRR-001 through PRR-030), including explicit race/rollback checks for notification preference changes, provider configuration version pinning, emergency alert-override expiry, and separation of lifecycle-definition status from physical-mapping status. This is documentation progress, not closure evidence. DQ-011 remains Evidence pending until actual schema, migration, ORM, object-storage, provider-copy, and recovery inventories are reconciled and reviewed.

### 9.1 Closure and change-control rules

1. The accountable role must be assigned to a named owner before an approval is recorded. A role label in this register is not an assigned person.
2. Evidence must be linked to a durable record with source, date, scope, limitations and reviewer. A search result, vendor claim, prototype, or unsigned draft is not approval evidence.
3. Each decision must state whether it blocks all implementation, only architecture lock, or only a named capability. Do not turn a narrow unresolved question into a blanket platform restriction.
4. Every safe interim rule must be enforceable in the product or deployment boundary where applicable; a UI note or project-plan reminder is insufficient for a security or data-location boundary.
5. When a decision changes, update this register, Specification 03's decision record, affected specifications, and their acceptance tests in the same review cycle. Preserve superseded decisions and effective intervals.
6. A row is closed only when its approval authority, evidence, decision status, affected-document updates, and verification are recorded. Moving an item to another document does not close it.
7. The documentation maturity review must report the count of open, evidence-pending, deferred, approved, rejected and superseded entries, while distinguishing documentation completeness from decisions that properly require future field evidence or qualified review.
8. A decision or requirement is not closed merely because its prose is complete. Where it creates or changes a product/system obligation, link its stable requirement ID and version to an accountable owner, observable acceptance criteria, verification method, stable test/evidence references, result and affected release gate. Missing, stale, failed or unrun verification remains open; deferred and not-applicable classifications require explicit scope and rationale under the traceability contract in [Specification 30 §5.0.1](30-workflow-state-transition-and-recovery-contract.md).

**Canonical identity/membership state-dictionary draft (2026-12-09):** Physical Record Reconciliation Register §8.9 proposes a separated, generic state vocabulary for person accounts, invitations, organization memberships, role grants, sessions/device credentials and scoped recovery/support grants. It also records cross-aggregate transition constraints, mandatory transition-contract fields, unresolved semantics and the verification package needed for approval. The terms remain a draft: no canonical state vocabulary, transition authority, revocation objective, owner appointment or implementation is approved. IAM-A01–IAM-A08 and DQ-002, DQ-004, DQ-007, DQ-010, DQ-011, DQ-012, DQ-013 and DQ-015 remain open at their existing statuses.

**Identity-state vocabulary reconciliation (2026-12-10):** Physical Record Reconciliation Register §8.10 compares the account, invitation, membership, grant, session/device, recovery/support and privacy-rights case vocabularies across Specifications 05, 10, 20 and 22. It identifies the overloaded “invited” label, missing/uneven “restricted” and “expired” membership mapping, separate meanings of expiry, and the need to keep account lock/deactivation/closure distinct from membership revocation and privacy deletion. The comparison is documentation-only. §8.9 remains a proposed dictionary; source specifications were not rewritten because no approved canonical state contract or named decision authority was evidenced. IAM-A01–IAM-A08 and DQ-002, DQ-004, DQ-007, DQ-010, DQ-011, DQ-012, DQ-013 and DQ-015 remain open at their existing statuses.


**Transition-authority matrix audit (2026-12-10):** Physical Record Reconciliation Register §8.11 maps generic account, invitation, membership, grant, session/device, recovery, workspace ownership, support-access, break-glass and privacy-request transitions to initiator, approver, executor and independent verifier functions. It identifies self-approval, delegated-manager overreach, support/platform-admin conflicts, global-account versus tenant-membership boundaries, emergency containment and service-identity accountability. The matrix is proposed only: role labels are not appointments, no named authority or verifier was evidenced, and approval thresholds/policies remain unresolved. DQ-013 remains Evidence pending; the audit closes no DQ item and authorizes no implementation or production access path.


**Session revocation/version consistency audit (2026-12-10):** Physical Record Reconciliation Register §8.12 compares Specification 10 §§18.1–18.5, Specification 18 §13, Specification 20 §18 and relevant Specification 22 identity/retention clauses. The documents align on current authorization, per-channel revocation, commit-boundary revalidation, separate worker identity and preservation of committed attribution. The unresolved gap is an approved implementable consistency contract: canonical version domains/owners, atomic increment and race semantics, token/session lifecycle, tenant-scoped invalidation, cache/realtime fencing, command acceptance boundaries, fail-closed behavior, restore anti-rollback and measurable per-channel objectives. No runtime or latency evidence was inspected. This audit closes no DQ item; DQ-013 and DQ-015 remain open, and DQ-002/DQ-004 remain unchanged.
