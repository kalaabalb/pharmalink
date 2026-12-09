# Pharmalink — Physical Record Reconciliation Register

**Status:** Draft template; not a completed physical inventory  
**Version:** 0.3  
**Scope:** Shared platform infrastructure and control-plane records only  
**Authority:** Specification 29 §§5.6.1–5.8.2; Specifications 07, 22, 24, 26, 28 and 30  
**Schema status:** No production schema or deployed database has been reconciled by this document.

## 1. Purpose and limits

This register is the machine-reviewable bridge between conceptual ownership, physical persistence, lifecycle, and recovery evidence. It is separate from the conceptual domain model and from the eventual database schema.

This first version covers shared platform infrastructure and adjacent organization/control-plane records: identity/access control, tenant and branch boundaries, platform entitlements and subscription billing evidence, platform policy versions, event delivery, audit evidence, storage metadata, portability jobs, recovery metadata, privacy-control evidence, support access, projections, and operational telemetry. Subscription billing here means the SaaS service relationship only; it does not describe tenant business payments or regulated product workflows.

It does not define or authorize product-domain workflows, regulated operational capabilities, data collection, or production deployment. No physical table, column, queue, object key, retention duration, provider location, or legal accountability role is asserted here.

### 1.1 Explicit scope boundary and exclusions

This register is an infrastructure/control-plane crosswalk, not the master inventory for the whole product. Its inclusion rule is shared platform responsibility or cross-cutting infrastructure with a distinct owner, access boundary, lifecycle, or recovery contract. Each excluded domain must maintain its own authoritative ownership and physical-record inventory; exclusion here never means the records are unmapped, unnecessary, approved, or outside privacy/security controls.

| Explicitly excluded record family | Owning inventory/specification boundary | Treatment in this register |
|---|---|---|
| Tenant business and operational aggregates, including sales, purchasing, inventory, finance, and customer/accounting records | Their respective domain specifications and the domain ownership baseline in Specification 29 §5.6.1 | Excluded from this infrastructure register; reconcile in the owning domain inventory |
| Product/catalogue and regulated-domain records or workflows | Their respective domain specifications and qualified governance/release gates | Excluded; no capability or workflow is authorized by this register |
| Public discovery, customer-facing cases, and publication records | Public Discovery and relevant customer-experience specifications | Excluded except shared platform identity, audit, storage, and infrastructure evidence |
| Tenant business-payment/provider settlement facts | Payments/Finance and the relevant integration owner | Excluded; SaaS subscription billing remains in scope as a platform-commercial record family |
| Domain-specific external-provider business facts | The source domain that owns the accepted business fact | Excluded; shared callback ingress, workload identity, and delivery infrastructure remain in scope |

A domain owner must not use an exclusion in this table as evidence that its own inventory is complete. Cross-cutting technical records may be referenced by a domain inventory, but retain one authoritative write owner and the infrastructure crosswalk ID where applicable.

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

### 2.1 Owner-domain labels are not owner appointments

The "Accountable owner domain", "Owner", and similar values in §§3–5 identify the proposed owning function only. They are not named-person appointments, acceptance of accountability, approval authority, or runtime transition grants. For every lifecycle row, the following appointment record remains mandatory before approval:

| Accountability dimension | Required evidence | Current register-wide status |
|---|---|---|
| Conceptual record-family owner | Named accountable role/person, accepting organization, scope, and appointment reference | Pending for all 33 rows |
| Lifecycle-definition author | Named author and exact lifecycle-definition version | Pending for all 33 rows |
| Lifecycle approver | Authorized independent approver and bounded decision reference/version | Pending for all 33 rows |
| Operational transition authority | Named role/service authority, allowed scope, and authorization-policy reference | Pending for all 33 rows |
| Evidence verifier | Named verifier, independence rationale where required, and exact evidence/run reference | Pending for all 33 rows |
| Specialist review | Security, privacy, legal, accounting, or operations applicability decision and reviewer evidence as relevant | Pending for all 33 rows |

This is an explicit evidence status, not an assumption that the relevant functions do not exist. Do not replace "Pending" with a team name, document author, implementer, or generic role title without a recorded appointment and scope. A domain-owner label may be retained as the proposed destination for assignment, but it does not close the appointment requirement.

**Ownership closure rule:** a lifecycle row cannot be approved or counted as owner-complete until the accountable owner appointment is recorded and the author, approver, transition authority, verifier, and specialist-review applicability are resolved. Where role combination is permitted, record the risk assessment and rationale. A document commit or a stable owner-domain label is not appointment evidence.

### 2.2 Accountability-role separation audit for the 33 lifecycle rows

This is a role-design and appointment-readiness audit, not an appointment register. The function labels below are proposed role destinations inferred from each row's conceptual responsibility. They are not named people, accepted assignments, approval grants, or runtime permissions. Every one of the six accountability dimensions remains **PENDING** for all 33 rows until an authorized organization records a named appointment, scope, acceptance and reference.

**Separation rules applied**

1. **Conceptual owner and lifecycle author:** may be held by the same accountable function for a bounded, low-conflict lifecycle, provided the author is competent, the scope is explicit, and an independent reviewer checks material risks. This is a possible combination, not a default appointment.
2. **Lifecycle author and lifecycle approver:** keep separate for security, privacy, access, financial, policy, identity, recovery, audit, cryptographic, or other high-impact lifecycles. For a demonstrably low-risk lifecycle, combination requires a documented risk assessment, no applicable independence requirement, and an independent subsequent review. No such exception is approved by this register.
3. **Operational transition authority:** may be implemented by the owning service or a designated operations role only through explicit, least-privilege policy. Conceptual ownership, authorship, or document approval alone never grants transition permission. Human approval and automated execution must be distinguished where both exist.
4. **Evidence verifier and implementer/transition operator:** separate for high-impact controls and all evidence whose purpose is to prove that the operator's action was correct. A verifier may share an organizational function only where independence is not required and the rationale, evidence boundary and compensating control are recorded.
5. **Specialist review:** record applicability separately for security, privacy, legal, accounting and operations. A specialist may advise or review within their competence; the label does not itself confer final approval authority. A required independent specialist review cannot be self-certified by the author or operator.
6. **No blanket role-combination approval:** role combinations must be assessed per lifecycle, risk, jurisdiction, control objective and exact version. Where independence is uncertain, keep roles separate and the lifecycle unapproved.

| Lifecycle ID | Proposed conceptual owner function | Author function candidate | Approver function that should be independent | Operational transition authority candidate | Evidence verifier function that should be independent where material | Specialist review applicability to resolve |
|---|---|---|---|---|---|---|
| LIF-TBD-001 | Identity/account governance | Identity lifecycle author | Security/identity governance approver | Identity service under scoped account-state policy | Independent security/access-control verifier | Security; privacy; legal if identity obligations require |
| LIF-TBD-002 | Tenant/organization governance | Tenant lifecycle author | Organization governance approver | Tenant administration service/authorized tenant authority | Independent tenant-isolation and closure verifier | Security; privacy; legal |
| LIF-TBD-003 | Identity and access management | Membership/authorization lifecycle author | Security/access governance approver | Authorization service under grant/revocation policy | Independent access-control verifier | Security; privacy; legal |
| LIF-TBD-004 | Device trust/identity security | Device-trust lifecycle author | Security approver | Device identity/trust service | Independent security verifier | Security; privacy |
| LIF-TBD-005 | Source-domain event owner | Event contract author with source owner | Architecture/data-governance approver | Event publication service under source-write contract | Independent event-integrity/replay verifier | Security; privacy; operations |
| LIF-TBD-006 | Producing module | Outbox lifecycle author with producing module | Architecture/reliability approver | Outbox worker under lease and idempotency policy | Independent atomicity/replay verifier | Security; privacy; operations |
| LIF-TBD-007 | Event delivery platform | Delivery lifecycle author | Architecture/security approver | Delivery worker under destination-specific policy | Independent delivery/retry verifier | Security; privacy; operations |
| LIF-TBD-008 | Consuming module | Consumer lifecycle author | Architecture/data-integrity approver | Consumer service under deduplication/replay policy | Independent idempotency/replay verifier | Security; privacy; operations |
| LIF-TBD-009 | Event operations | Quarantine/replay lifecycle author | Security/operations approver | Authorized operator workflow with scoped replay grant | Independent replay and closure verifier | Security; privacy; operations |
| LIF-TBD-010 | Audit/security governance | Audit lifecycle author | Independent security/audit authority | Append-only audit service and separately authorized access workflow | Independent audit-integrity verifier | Security; privacy; legal as applicable |
| LIF-TBD-011 | Storage and owning module | Attachment/object lifecycle author | Privacy/security approver | Object/grant service under scoped access and deletion policy | Independent access/deletion verifier | Security; privacy; legal where applicable |
| LIF-TBD-012 | Data portability | Import lifecycle author | Data-governance/security approver | Import service under validated job and quarantine policy | Independent import-integrity verifier | Security; privacy; operations |
| LIF-TBD-013 | Data portability | Export lifecycle author | Data owner/privacy approver | Export service under authorization and expiry policy | Independent export-access/copy verifier | Security; privacy; legal as applicable |
| LIF-TBD-014 | Operations/data recovery | Backup lifecycle author | Security/recovery approver | Backup service under approved retention and access policy | Independent backup-integrity verifier | Security; privacy; operations; legal as applicable |
| LIF-TBD-015 | Operations/data recovery | Restore lifecycle author | Independent recovery/release approver | Authorized restore operator/service within isolated recovery boundary | Independent restore-integrity and release verifier | Security; privacy; operations; legal as applicable |
| LIF-TBD-016 | Privacy governance | Privacy-control lifecycle author | Authorized privacy decision authority | Privacy-control service enforcing current version and hold state | Independent privacy-execution verifier | Privacy; legal; security; operations |
| LIF-TBD-017 | Platform operations/support | Support and privileged-access lifecycle author | Security/privacy approver | Privileged-access workflow with time-bounded grant | Independent privileged-access reviewer | Security; privacy; legal as applicable |
| LIF-TBD-018 | Read-model/projection owner | Projection lifecycle author | Data owner/privacy approver | Projection worker under versioned source and privacy controls | Independent lineage/rebuild verifier | Security; privacy; operations |
| LIF-TBD-019 | Platform operations/observability | Telemetry and alert lifecycle author | Operations/security approver | Alerting platform under versioned routing and override policy | Independent monitoring/control verifier | Security; privacy; operations |
| LIF-TBD-020 | Integration boundary owner | Callback/reconciliation lifecycle author | Security/integration approver | Integration service under provider and callback policy | Independent reconciliation/security verifier | Security; privacy; legal; operations |
| LIF-TBD-021 | Tenant/organization governance | Branch lifecycle author | Organization governance approver | Branch administration service under tenant-parent constraints | Independent tenant/branch integrity verifier | Security; privacy; legal |
| LIF-TBD-022 | Platform entitlement operations | Entitlement lifecycle author | Product/commercial and security approver | Entitlement service under approved contract/policy state | Independent access/entitlement verifier | Security; privacy; legal; commercial |
| LIF-TBD-023 | Platform commercial/finance | Subscription and billing lifecycle author | Finance controller/accounting approver | Billing service under approved commercial rules | Independent financial reconciliation verifier | Accounting; legal; privacy; security |
| LIF-TBD-024 | Platform governance | Policy lifecycle author | Authorized policy approver independent of author | Policy deployment service under version/effective-date controls | Independent policy-deployment and rollback verifier | Legal; security; privacy; operations |
| LIF-TBD-025 | Organization governance/identity | Ownership-transfer case author | Designated authority for transfer decision, independent of claimant and author | Tenant/identity service only after recorded decision | Independent grant/revocation and recovery verifier | Legal; privacy; security; operations |
| LIF-TBD-026 | Platform security/operations | Emergency-access lifecycle author | Independent security authority | Break-glass control plane with narrow, expiring grant | Independent post-use reviewer/verifier | Security; privacy; legal; operations |
| LIF-TBD-027 | Privacy governance | Retention-policy lifecycle author | Qualified privacy/legal authority for applicable scope | Schedule execution service only from approved version | Independent execution/deletion verifier | Privacy; legal; accounting where relevant; operations |
| LIF-TBD-028 | Platform security/operations | Workload-identity lifecycle author | Security approver independent of identity requester/author | Workload identity control plane | Independent credential-reference/rotation verifier | Security; privacy; operations |
| LIF-TBD-029 | Platform security/cryptography | Cryptographic trust lifecycle author | Independent security/cryptography approver | Approved cryptographic facility/control plane | Independent trust-state/revocation verifier | Security/cryptography; privacy; operations |
| LIF-TBD-030 | Integration governance | Integration configuration lifecycle author | Security/privacy and commercial approver as applicable | Integration control plane under approved configuration version | Independent integration/configuration verifier | Security; privacy; legal/commercial; operations |
| LIF-TBD-031 | Platform operations/observability | Alert configuration lifecycle author | SRE/operations and security approver | Versioned alert configuration pipeline | Independent alert-route/override-expiry verifier | Security; operations; privacy if alert payloads contain personal data |
| LIF-TBD-032 | Identity/privacy governance | Preference/permission lifecycle author | Privacy authority for applicable purpose and channel | Preference service enforcing current purpose/channel state | Independent withdrawal/suppression and queued-work verifier | Privacy; legal; security; accessibility/UX where user controls are affected |
| LIF-TBD-033 | Platform messaging/operations | Messaging lifecycle author | Privacy/security approver | Messaging service under current preference and provider policy | Independent suppression/delivery/retention verifier | Privacy; security; legal/provider-contract; operations |

**Combination assessment outcome**

- **Potentially combinable after a documented low-risk assessment:** conceptual owner + lifecycle author; and, in limited cases, owner function + operational service ownership. The actual transition permission must still be separately granted and technically enforced.
- **Presumptively separate:** lifecycle author + approver for every high-impact row listed above; transition operator + verifier for security, privacy, recovery, audit, financial, policy and cryptographic controls; and any specialist review whose independence is required by law, policy or control objective.
- **Never inferred from role labels:** authoring does not grant approval; ownership does not grant runtime transition authority; implementation does not prove correctness; and a specialist title does not constitute an appointment.
- **Current disposition:** no combination is approved, no role is appointed, and no row is owner-complete. The matrix is a proposed allocation guide to support formal appointments and conflict-of-interest review.

**Appointment record required for each of the 33 rows:** lifecycle ID and exact definition version; named person or service identity; employing/owning organization; one of the six accountability dimensions; bounded responsibilities and prohibited actions; appointment authority and reference; acceptance/effective date; independence or combination assessment; conflict/recusal and backup coverage; review/expiry date; and revocation/supersession evidence. A service identity appointment must identify its human accountable owner and permitted machine actions. Do not publish secret values or credentials in the appointment record.



**Status is dimension-specific.** In §3, `UNMAPPED` means the conceptual family has no verified physical representation. In §4, it means the physical placeholder has not been matched to an actual object. In §5, it means the lifecycle ID is cross-referenced but its lifecycle contract has not yet been specified, reviewed, and approved. A stable conceptual-to-lifecycle ID link is not lifecycle-definition evidence. Do not interpret a §5 `UNMAPPED` value as a missing ID crosswalk, and do not promote it to `VERIFIED` merely because the ID matches.

## 3. Conceptual infrastructure family register

These are conceptual families only, not proposed SQL tables. One family may map to several physical records; families must remain separate where owner, scope, purpose, access, lifecycle, or recovery behavior differs.

| Conceptual ID | Conceptual family | Accountable owner domain | Expected scope class | Required lifecycle ID | Current mapping status |
|---|---|---|---|---|---|
| CRF-ID-001 | Person account and authentication references | Identity | Person/platform | LIF-TBD-001 | UNMAPPED |
| CRF-ORG-001 | Tenant/workspace and organization lifecycle | Organization | Tenant | LIF-TBD-002 | UNMAPPED |
| CRF-ACC-001 | Membership, invitation, role grant, and branch assignment | Identity/Access | Tenant + person relationship; explicit branch scope where applicable | LIF-TBD-003 | UNMAPPED |
| CRF-DEV-001 | Device registration, trust, and revocation | Identity/Access | Device with explicit tenant/optional branch binding | LIF-TBD-004 | UNMAPPED |
| CRF-EVT-001 | Committed domain-event record | Producing module / event boundary | Inherits source fact scope; platform events separately scoped | LIF-TBD-005 | UNMAPPED |
| CRF-OUT-001 | Transactional outbox publication intent | Producing module | Same scope and aggregate as source fact | LIF-TBD-006 | UNMAPPED |
| CRF-DLV-001 | Event delivery attempt and destination outcome | Event delivery boundary | Source scope plus destination identity | LIF-TBD-007 | UNMAPPED |
| CRF-INB-001 | Consumer inbox and deduplication receipt | Consuming module | Consumer plus source-event scope | LIF-TBD-008 | UNMAPPED |
| CRF-DLQ-001 | Dead-letter, quarantine, and replay decision evidence | Event operations | Source scope plus operational incident | LIF-TBD-009 | UNMAPPED |
| CRF-AUD-001 | Append-only audit and security evidence | Audit/Security | Platform or inherited tenant/branch scope | LIF-TBD-010 | UNMAPPED |
| CRF-FIL-001 | Attachment/object metadata and access grants | Owning module + Storage boundary | Inherits exact owner-record/job scope and classification | LIF-TBD-011 | UNMAPPED |
| CRF-IMP-001 | Import job, source manifest, validation report, and temporary artifact | Data Portability | One tenant and immutable approved scope; platform jobs separately scoped | LIF-TBD-012 | UNMAPPED |
| CRF-EXP-001 | Export job, manifest, archive, and download grant | Data Portability | One tenant and immutable approved scope | LIF-TBD-013 | UNMAPPED |
| CRF-BKP-001 | Backup catalogue, recovery point, and backup artifact metadata | Operations/Data Recovery | Environment/recovery scope; source boundaries preserved | LIF-TBD-014 | UNMAPPED |
| CRF-RST-001 | Restore job, recovery manifest, validation result, and recovery epoch | Operations/Data Recovery | Environment/recovery scope | LIF-TBD-015 | UNMAPPED |
| CRF-PRV-001 | Privacy-control version, request work item, hold/release and execution evidence | Privacy | Person/platform case with explicitly scoped target references | LIF-TBD-016 | UNMAPPED |
| CRF-SUP-001 | Support case, privileged-access grant, and access-session evidence | Platform Operations | Platform-owned case with narrowly scoped tenant/person references | LIF-TBD-017 | UNMAPPED |
| CRF-PRJ-001 | Search/index/cache/read-model generation and rebuild checkpoint | Owning read-model service | Preserves source tenant/branch scope or approved aggregate scope | LIF-TBD-018 | UNMAPPED |
| CRF-OBS-001 | Operational telemetry, alert, and incident correlation metadata | Platform Operations | Platform/environment; tenant-specific diagnostics separately scoped | LIF-TBD-019 | UNMAPPED |
| CRF-INT-001 | External callback ingress, delivery, reconciliation, and processor-confirmation evidence | Integration boundary | Provider/environment plus source scope reference | LIF-TBD-020 | UNMAPPED |
| CRF-BRN-001 | Branch/workspace location identity and lifecycle | Organization | Tenant-owned branch with immutable tenant parent | LIF-TBD-021 | UNMAPPED |
| CRF-ENT-001 | Platform service entitlement, restriction, and suspension decision | Platform Operations | Platform-owned with tenant reference | LIF-TBD-022 | UNMAPPED |
| CRF-BIL-001 | SaaS subscription, plan version, invoice, and subscription-payment evidence | Platform Commercial Operations | Platform commercial account with tenant reference; provider payment references minimized | LIF-TBD-023 | UNMAPPED |
| CRF-POL-001 | Platform policy definition, version, effective interval, and approval evidence | Platform Governance | Platform-wide policy with explicit jurisdiction/environment applicability | LIF-TBD-024 | UNMAPPED |
| CRF-TRF-001 | Workspace ownership-transfer and recovery case/decision evidence | Organization Governance + Identity/Access | Tenant with claimant/successor person references | LIF-TBD-025 | UNMAPPED |
| CRF-BRK-001 | Platform break-glass activation, privileged session, and independent review evidence | Platform Security/Operations | Platform incident with exact tenant/resource scope | LIF-TBD-026 | UNMAPPED |
| CRF-RET-001 | Retention schedule, schedule version, expiry decision, and deletion execution evidence | Privacy Governance | Platform policy with explicit tenant/jurisdiction/record-class references | LIF-TBD-027 | UNMAPPED |
| CRF-SVC-001 | Non-human service identity, workload credential reference, consumer inventory, and rotation/revocation evidence | Platform Security/Operations | Platform/environment with exact workload and optional tenant/resource scope | LIF-TBD-028 | UNMAPPED |
| CRF-KEY-001 | Cryptographic key, certificate, issuer-trust, and recovery trust-anchor lifecycle metadata | Platform Security/Operations | Platform/environment and cryptographic purpose; no secret or private-key material in this register | LIF-TBD-029 | UNMAPPED |
| CRF-ICF-001 | External integration registration, contract/configuration version, approval, effective interval, and retirement evidence | Integration Governance | Provider + integration + environment; account/tenant scope only where explicitly required | LIF-TBD-030 | UNMAPPED |
| CRF-ALR-001 | Versioned alert definition, signal/query, routing, suppression, approval, and rollback configuration | Platform Operations | Platform + environment + service/objective scope | LIF-TBD-031 | UNMAPPED |
| CRF-NPF-001 | Notification preference, channel permission, locale, template/policy version, and suppression choice | Identity/Privacy Governance | Person or tenant preference owner; exact purpose/channel scope | LIF-TBD-032 | UNMAPPED |
| CRF-NDL-001 | Notification intent, provider delivery attempt, idempotency outcome, receipt/status, and expiry evidence | Platform Messaging/Operations | Message + recipient reference + provider/environment; minimized content | LIF-TBD-033 | UNMAPPED |

## 4. Physical mapping register

Create one row for each physical representation, not merely one row per conceptual family. A table, object metadata type, queue payload, provider-held copy, cache, archive, or backup representation receives its own physical ID where it has a distinct lifecycle, scope, owner, purpose, access, or recovery behavior.

| Physical ID | Conceptual ID | Exact physical name/type | Schema/definition version | Owner | Scope key and enforcement point | Source status | Classification/purpose | Retention schedule ID/version | Copy source ID/version and location | Lifecycle ID | Migration/restore mapping | Constraint/test evidence | Reviewer/status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| PHY-TBD-001 | CRF-ID-001 | Not yet designed | — | Identity | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-001 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-002 | CRF-ORG-001 | Not yet designed | — | Organization | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-002 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-003 | CRF-ACC-001 | Not yet designed | — | Identity/Access | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-003 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-004 | CRF-DEV-001 | Not yet designed | — | Identity/Access | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-004 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-005 | CRF-EVT-001 | Not yet designed | — | Event boundary | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-005 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-006 | CRF-OUT-001 | Not yet designed | — | Producing module | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-006 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-007 | CRF-DLV-001 | Not yet designed | — | Event delivery | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-007 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-008 | CRF-INB-001 | Not yet designed | — | Consuming module | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-008 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-009 | CRF-DLQ-001 | Not yet designed | — | Event operations | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-009 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-010 | CRF-AUD-001 | Not yet designed | — | Audit/Security | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-010 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-011 | CRF-FIL-001 | Not yet designed | — | Owning module/Storage | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-011 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-012 | CRF-IMP-001 | Not yet designed | — | Data Portability | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-012 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-013 | CRF-EXP-001 | Not yet designed | — | Data Portability | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-013 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-014 | CRF-BKP-001 | Not yet designed | — | Operations/Data Recovery | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-014 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-015 | CRF-RST-001 | Not yet designed | — | Operations/Data Recovery | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-015 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-016 | CRF-PRV-001 | Not yet designed | — | Privacy | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-016 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-017 | CRF-SUP-001 | Not yet designed | — | Platform Operations | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-017 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-018 | CRF-PRJ-001 | Not yet designed | — | Read-model owner | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-018 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-019 | CRF-OBS-001 | Not yet designed | — | Platform Operations | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-019 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-020 | CRF-INT-001 | Not yet designed | — | Integration boundary | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-020 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-021 | CRF-BRN-001 | Not yet designed | — | Organization | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-021 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-022 | CRF-ENT-001 | Not yet designed | — | Platform Operations | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-022 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-023 | CRF-BIL-001 | Not yet designed | — | Platform Commercial Operations | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-023 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-024 | CRF-POL-001 | Not yet designed | — | Platform Governance | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-024 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-025 | CRF-TRF-001 | Not yet designed | — | Organization Governance/Identity | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-025 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-026 | CRF-BRK-001 | Not yet designed | — | Platform Security/Operations | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-026 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-027 | CRF-RET-001 | Not yet designed | — | Privacy Governance | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-027 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-028 | CRF-SVC-001 | Not yet designed | — | Platform Security/Operations | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-028 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-029 | CRF-KEY-001 | Not yet designed | — | Platform Security/Operations | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-029 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-030 | CRF-ICF-001 | Not yet designed | — | Integration Governance | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-030 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-031 | CRF-ALR-001 | Not yet designed | — | Platform Operations | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-031 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-032 | CRF-NPF-001 | Not yet designed | — | Identity/Privacy Governance | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-032 | Not evidenced | Not evidenced | UNMAPPED |
| PHY-TBD-033 | CRF-NDL-001 | Not yet designed | — | Platform Messaging/Operations | Not evidenced | — | Not approved | Unresolved | Not evidenced | LIF-TBD-033 | Not evidenced | Not evidenced | UNMAPPED |

PHY-TBD identifiers are placeholders, not physical object names. Replace them only after inspecting actual schema candidates and storage/provider inventories. Do not mark a placeholder VERIFIED.

## 5. Lifecycle and dependency register

Create a separate lifecycle row for every authoritative aggregate and independently retained child/evidence family. The 33 rows below are deliberately separated by conceptual family as a conservative starting point. They are not approved lifecycle designs: every state, authority, retention, dependency, and recovery cell remains unresolved until reviewed against the actual architecture and policy evidence.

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
| LIF-TBD-021 | CRF-BRN-001 | Organization | Branch creation, tenant-parent integrity, status changes, closure and historical association preservation. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-022 | CRF-ENT-001 | Platform Operations | Capability grant, restriction, suspension, expiry, reinstatement and tenant-exit interaction. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-023 | CRF-BIL-001 | Platform Commercial Operations | Subscription versioning, billing-cycle evidence, invoice issue/correction, provider payment outcome and dispute/refund references. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-024 | CRF-POL-001 | Platform Governance | Policy drafting, approval, effective interval, supersession, rollback and evidence retention. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-025 | CRF-TRF-001 | Organization Governance/Identity | Transfer request, claimant/successor evidence, decision, acceptance, grant/revocation and recovery closure. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-026 | CRF-BRK-001 | Platform Security/Operations | Emergency activation, narrow grant, session use, alerting, expiry, independent review and incident closure. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-027 | CRF-RET-001 | Privacy Governance | Schedule drafting, source review, approval, effective version, expiry evaluation, execution instruction and evidence closure. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-028 | CRF-SVC-001 | Platform Security/Operations | Workload identity registration, owner/resource scope, credential or federation reference, consumer/dependency inventory, rotation, emergency revocation, retirement and recovery re-establishment. Secret values are never stored in this registry. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-029 | CRF-KEY-001 | Platform Security/Operations | Key/certificate/trust-anchor creation or issuance, purpose binding, activation, version/rotation, revocation, expiry, compromise response, recovery and retirement. Key material is held only by the approved cryptographic/secret facility. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-030 | CRF-ICF-001 | Integration Governance | Integration proposal, due diligence, contract/schema/configuration version approval, environment/account binding, activation, change/deprecation, rollback, provider exit and closure evidence. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-031 | CRF-ALR-001 | Platform Operations | Alert definition and query version, objective linkage, route/owner, suppression approval, deployment, drift detection, emergency override expiry, rollback and retirement. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-032 | CRF-NPF-001 | Identity/Privacy Governance | Preference creation/change, purpose and channel selection, locale, consent/permission evidence where applicable, suppression, withdrawal, account/tenant closure and policy-version migration. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |
| LIF-TBD-033 | CRF-NDL-001 | Platform Messaging/Operations | Message intent, template/policy binding, recipient resolution, idempotent provider submission, attempt/retry, receipt or unknown outcome, expiry, suppression, provider exit and retention closure. | Not specified | Not specified | Not specified | Unresolved | Not specified | Not specified | Not evidenced | UNMAPPED |

Lifecycle IDs are provisional placeholders, not approved lifecycle definitions. Replace them only through a reviewed register change; never mark a row VERIFIED while required lifecycle evidence is missing.

### 5.1 Authoritative governance-evidence binding

A lifecycle definition is not approvable merely because its state table and owner fields are completed. Each lifecycle row must bind to the authoritative decision, privacy/retention, and recovery evidence that governs its exact scope. This section defines the required crosswalk; it does not create parallel approval records or invent decision, schedule, or recovery IDs.

| Evidence dimension | Authoritative source | Required binding on each applicable lifecycle row | When not applicable |
|---|---|---|---|
| Product, architecture, policy, and scope decision | Specification 03 §4.1 and the durable decision record | Decision ID, exact version, status, effective scope/date, approval/evidence location, and affected lifecycle ID | Record an explicit not-applicable decision with rationale and reviewer; do not leave blank |
| Privacy purpose and retention treatment | Specification 22 §§9.1–9.2 and the approved retention schedule | Schedule ID/version, record-class and copy coverage, purpose/controller/owner, trigger, status, hold/deletion treatment, backup expiry tier, and evidence location | Record why the record contains no in-scope personal data or why a separate schedule does not apply; still identify its non-personal retention/expiry authority |
| Recovery and post-restore control | Specification 26 §§8.1, 8.3, 16, and 16.2 | Recovery-set/manifest ID, schema and registry versions, recovery epoch/checkpoint, applicable privacy/retention overlay version, integrity/freshness result, approval/evidence location, and restore-test reference | A durable record family cannot be exempted from recovery treatment merely because no separate lifecycle-specific recovery package exists. Reference the shared recovery manifest and state the bounded applicability |
| Incident-triggered decision or exception | Specification 28 §8.1 and the relevant Specification 03 decision/exception record | Incident/workstream ID, decision/exception ID and version, scope, owner, expiry/review date, controls, and closure evidence | Explicitly state that no incident-triggered exception applies to the lifecycle version under review |

For each row, use one of these evidence-binding states: NOT_ASSESSED, REFERENCE_PENDING, BOUND_PENDING_REVIEW, APPROVED_FOR_SCOPE, SUPERSEDED, or NOT_APPLICABLE_WITH_RATIONALE. These states describe the evidence link only; they do not replace the lifecycle-definition status, physical-mapping status, or authoritative decision status.

The lifecycle evidence package must record the repository commit, lifecycle-definition version, registry version, schema/migration digest when available, exact linked decision/schedule/recovery versions, evidence artifact locations, reviewer identities, review timestamps, and any supersession or invalidation relationship. If a linked source is missing, stale, superseded, disputed, out of scope, or unverifiable, the lifecycle row remains unapproved and the affected data path stays blocked or isolated.

**Current status:** none of the 33 provisional lifecycle rows has a completed, reviewed evidence-binding record in this register. No decision ID, retention schedule ID, recovery-set ID, or approval is inferred by this statement. Specifications 03, 22, 26, and 28 remain the authorities for their respective evidence; this register stores exact references and applicability outcomes only.

### 5.2 Lifecycle-family to privacy/retention-class coverage crosswalk

This crosswalk compares the 33 infrastructure/control-plane families in §3–§5 with the current minimum record-class inventory in Specification 22 §9.1. It is a classification and gap-detection aid, not a retention schedule, legal conclusion, or authorization to collect additional data. The mappings below are provisional candidates only. They do not assign a duration, legal basis, controller, processor, or approval.

| Lifecycle ID / conceptual family | Candidate Specification 22 §9.1 class | Mapping assessment and required boundary |
|---|---|---|
| LIF-TBD-001 Person account/authentication | Account, authentication, recovery, session and device-security | DIRECT CANDIDATE. Separate account profile, credential references, recovery factors, sessions and security events; never retain secret/token values as audit evidence. |
| LIF-TBD-002 Tenant/workspace | No exact class; organization membership/authorization is adjacent | GAP. Define a distinct tenant/workspace governance record class or document an approved rationale for another class. Do not assume membership retention covers the tenant's own lifecycle facts. |
| LIF-TBD-003 Membership/invitation/role grant | Organization membership, role, grant and authorization history | DIRECT CANDIDATE. Separate current grants from historical grant/revocation evidence and invitation contact data. |
| LIF-TBD-004 Device registration/trust | Account, authentication, recovery, session and device-security | DIRECT CANDIDATE. Separate device identifiers/trust state from session records and transient device secrets. |
| LIF-TBD-005 Committed domain events | Inherits the source record's class; platform security events may map to platform audit/security/incident evidence | INHERITED / SPLIT REQUIRED. Classify by event purpose and payload; do not apply one event-wide duration to all domain events. |
| LIF-TBD-006 Transactional outbox | Inherits the source record's class; minimal publication metadata may be platform audit evidence | INHERITED / SPLIT REQUIRED. Separate source payload, publication intent, delivery metadata and operational diagnostics. |
| LIF-TBD-007 Delivery attempts/outcomes | Processor/subprocessor copies and provider logs; platform audit/security evidence where needed | COMPOSITE. Separate provider-held payload/logs, local attempt metadata and source-record data; provider deletion evidence is required where applicable. |
| LIF-TBD-008 Consumer inbox/deduplication | Inherits source-event class; minimal processing outcome may be platform audit evidence | INHERITED / SPLIT REQUIRED. Define payload minimization and deduplication-key expiry separately from source facts. |
| LIF-TBD-009 Dead-letter/quarantine/replay evidence | Platform audit, security, privacy-request and incident evidence; source payload inherits its source class | COMPOSITE. Separate operator decision/evidence from quarantined payload; payload must not gain a longer period merely by entering quarantine. |
| LIF-TBD-010 Append-only audit/security evidence | Platform audit, security, privacy-request and incident evidence | DIRECT CANDIDATE. Distinguish tenant business audit, platform security evidence, routine telemetry and incident case evidence. |
| LIF-TBD-011 Attachment/object metadata and grants | Attachments, exports, temporary files and downloaded copies | DIRECT CANDIDATE. Source object, previews, replicas, grants and recipient copies require separate lifecycle and deletion evidence. |
| LIF-TBD-012 Import jobs/manifests/temp artifacts | Attachments, exports, temporary files and downloaded copies; imported rows inherit their source record classes | COMPOSITE. Temporary job artifacts do not inherit indefinite retention from accepted destination records. |
| LIF-TBD-013 Export jobs/manifests/artifacts/grants | Attachments, exports, temporary files and downloaded copies | DIRECT CANDIDATE. Separate snapshot, artifact, access grant, provider copy and recipient-held copy. |
| LIF-TBD-014 Backup catalogue/recovery artifacts | Database, object-store and disaster-recovery backups | DIRECT CANDIDATE. Backup tier/expiry is separate from source-record retention; preserve source class and restore overlay references. |
| LIF-TBD-015 Restore jobs/manifests/checkpoints | Database, object-store and disaster-recovery backups; platform audit/security/incident evidence | COMPOSITE. Separate backup inventory, restore execution metadata, control checkpoints and incident evidence. |
| LIF-TBD-016 Privacy-control/request/hold evidence | Platform audit, security, privacy-request and incident evidence | DIRECT CANDIDATE. Separate request identity/content, scoped target references, hold decision and per-system execution proof. |
| LIF-TBD-017 Support case/privileged access | Enquiries, support tickets, moderation and complaints; platform audit/security evidence | COMPOSITE. Separate case content/attachments from privileged grant/session evidence; support access does not inherit tenant record access. |
| LIF-TBD-018 Search/index/cache/read-model | Public profile, listing and availability projection; analytics/diagnostics/product telemetry where applicable | COMPOSITE. Classify by projection purpose; preserve source lineage and privacy version; cache expiry is not source-record deletion. |
| LIF-TBD-019 Telemetry/alerts/incident correlation | Analytics, diagnostics and product telemetry; platform audit/security/incident evidence | COMPOSITE. Separate routine diagnostics from security investigation and incident evidence; apply purpose-specific minimization. |
| LIF-TBD-020 Callback ingress/provider reconciliation | Processor/subprocessor copies and provider logs; source record class for linked business facts | COMPOSITE. Separate raw callback payload, normalized outcome, provider reference and source fact; document provider-specific deletion/retention. |
| LIF-TBD-021 Branch/workspace location identity | No exact class; organization membership/authorization is adjacent | GAP. Define branch/workspace governance coverage and distinguish branch identity/history from membership grants and operational records. |
| LIF-TBD-022 Platform entitlement/restriction | No exact class; platform audit/security evidence covers decision provenance only | GAP. Define the platform entitlement/contract governance record class and its relationship to tenant account and commercial records. |
| LIF-TBD-023 SaaS subscription/billing | No exact platform-commercial class; supplier invoices are not an equivalent class | GAP. Define platform subscription, invoice, payment-reference and dispute classes separately; do not borrow pharmacy supplier-invoice rules by analogy. |
| LIF-TBD-024 Platform policy/version/approval | No exact policy-governance class; platform audit evidence covers approval provenance only | GAP. Define policy source/version/effective-interval records separately from audit events that prove approval or deployment. |
| LIF-TBD-025 Workspace ownership-transfer case | Organization membership/authorization history; support case where applicable | COMPOSITE / GAP. Claimant identity, transfer decision, acceptance and access-grant changes need explicit ownership-transfer purpose and record-class treatment. |
| LIF-TBD-026 Break-glass activation/session/review | Platform audit, security, privacy-request and incident evidence | DIRECT CANDIDATE. Separate emergency grant, privileged session, independent review and incident evidence; no credentials or secret values in evidence. |
| LIF-TBD-027 Retention schedule/expiry/deletion evidence | Platform audit, security, privacy-request and incident evidence for execution; no exact class for the schedule policy itself | GAP. Define retention-policy/schedule records separately from the audit evidence proving a schedule was approved or executed. |
| LIF-TBD-028 Workload/service identity | Account, authentication, recovery, session and device-security is adjacent; no exact non-human identity class | GAP / COMPOSITE. Define workload identity and credential-reference metadata separately from secret material, rotation events and access logs. |
| LIF-TBD-029 Key/certificate/trust-anchor metadata | Platform audit/security evidence is adjacent; no exact cryptographic trust-metadata class | GAP. Define lifecycle treatment for non-secret key/certificate metadata, issuance/rotation/revocation evidence and trust anchors. Never place key material in the register. |
| LIF-TBD-030 Integration registration/configuration | Processor/subprocessor copies and provider logs for provider-held data; no exact configuration-governance class | GAP / COMPOSITE. Separate local configuration/version/approval records from provider payloads, logs and credentials. |
| LIF-TBD-031 Alert definition/routing/override | Analytics, diagnostics and product telemetry; platform audit/security/incident evidence for approvals and overrides | COMPOSITE. Separate alert configuration, signal observations, suppression/override decisions and incident evidence. |
| LIF-TBD-032 Notification preferences/permissions | No exact class; account/authentication and platform audit are adjacent only | GAP. Define purpose- and channel-scoped preference/permission records, withdrawal evidence and migration history; do not infer consent from account status. |
| LIF-TBD-033 Notification intent/delivery/receipt | Processor/subprocessor copies and provider logs; platform audit evidence; source class for referenced business facts | COMPOSITE / GAP. Separate message content, recipient reference, preference snapshot, provider attempt/receipt and minimal delivery evidence; define message-content retention explicitly. |

**Assessment result:** the 33-family crosswalk identifies direct candidate matches, inherited/composite cases and explicit class-definition gaps. A candidate match is not a schedule approval. Every family still requires purpose/controller determination, exact physical-copy decomposition, schedule ID/version or an approved unresolved state, and a recovery/hold/deletion rule. The gap rows must not be silently forced into adjacent classes. No numeric duration is introduced here.

**Coverage closure rule:** the owning privacy/data-governance reviewer must record, for every lifecycle row, the selected class or approved new class, purpose, controller/processor allocation, source authority, trigger, schedule ID/version or unresolved blocker, derived-copy coverage, hold/deletion treatment, backup overlay, reviewer and evidence location. Until that review exists, the row remains unapproved and its affected capability remains blocked or explicitly disabled.

### 5.3 Retention-class decision queue

This queue converts the unresolved class gaps in §5.2 into reviewable decision work items. Queue IDs are tracking identifiers only; they are not approved Specification 03 decision IDs and do not authorize implementation. Each item must receive a separate durable decision record under Specification 03 §4.1 before its classification is treated as approved. The accountable role labels below are proposed role requirements, not named appointments.

| Queue ID | Lifecycle row(s) | Decision required | Proposed decision owner role (appointment pending) | Required approval/review | Evidence required to decide | Interim disposition |
|---|---|---|---|---|---|---|
| RCG-001 | LIF-TBD-002 | Establish tenant/workspace governance record class and distinguish tenant lifecycle facts from membership history | Platform data-governance owner | Privacy reviewer; architecture approver | Tenant lifecycle inventory, purpose/controller analysis, physical-copy map, closure and export dependencies | DEFERRED; do not infer coverage from membership records |
| RCG-002 | LIF-TBD-021 | Establish branch/workspace identity and location-governance class, distinct from branch operational records | Tenant/organization data owner | Privacy reviewer; architecture approver | Branch identity fields, location sensitivity assessment, ownership/closure relationships, physical-copy map | DEFERRED; keep location identity collection and derived use bounded to already approved scope |
| RCG-003 | LIF-TBD-022 | Establish platform entitlement/restriction and service-access governance class | Platform product/data owner | Commercial/legal reviewer as applicable; privacy and security reviewers | Entitlement purpose, contract/policy source, decision provenance, suspension/appeal/exit lifecycle, copies and access map | DEFERRED; do not infer entitlement history retention from audit logs alone |
| RCG-004 | LIF-TBD-023 | Establish platform subscription, billing, payment-reference and dispute classes | Platform commercial/finance owner | Qualified accounting/legal reviewer; privacy reviewer | Platform commercial model, record inventory, accounting/tax source review, provider/processor copy map, dispute and refund dependencies | EVIDENCE PENDING; no financial retention duration or tax treatment may be inferred from supplier records |
| RCG-005 | LIF-TBD-024 | Establish policy source/version/effective-interval class, separate from approval audit evidence | Platform governance owner | Policy approver; privacy/security/architecture reviewers according to scope | Policy taxonomy, version/effective-date requirements, approval lineage, supersession and rollback evidence | DEFERRED; policy content and approval evidence remain distinct record types |
| RCG-006 | LIF-TBD-025 | Resolve ownership-transfer case classification and split claimant evidence, transfer decision, acceptance and resulting grants | Tenant/organization data owner | Privacy reviewer; security approver; legal review if dispute/authority is involved | Transfer scenarios, claimant data inventory, decision authority, dispute/hold cases, membership/access effects and copy map | EVIDENCE PENDING; no ownership transfer or claimant-data path may rely on an assumed retention class |
| RCG-007 | LIF-TBD-027 | Establish retention-policy/schedule record class separately from evidence of schedule execution | Privacy/data-governance owner | Qualified legal/privacy approval; independent evidence verifier | Schedule governance lifecycle, version/supersession rules, approval provenance, access controls, deletion and backup-overlay evidence | DEFERRED; no schedule record is approved by its presence in this queue |
| RCG-008 | LIF-TBD-028 | Establish non-human workload/service identity metadata class, separate from secrets and runtime telemetry | Platform security owner | Security approver; privacy reviewer; architecture approver | Identity inventory, credential-reference metadata, rotation/revocation lifecycle, access-log separation, provider copies | DEFERRED; secrets remain outside the record register and no secret-value retention is permitted |
| RCG-009 | LIF-TBD-029 | Establish non-secret cryptographic trust metadata class for keys, certificates and trust anchors | Platform security/cryptography owner | Independent security reviewer; architecture approver | Metadata inventory, issuance/rotation/revocation evidence, trust-chain dependencies, key-material exclusion and recovery controls | DEFERRED; key material is excluded and no cryptographic retention period is inferred |
| RCG-010 | LIF-TBD-030 | Establish integration registration/configuration governance class distinct from provider-held payloads, logs and credentials | Integration/platform owner | Security and privacy reviewers; architecture approver; commercial/legal review where contracts apply | Provider inventory, configuration version/approval history, data-flow map, subprocessor terms, credential separation, provider deletion/exit evidence | DEFERRED; no new provider data path until scope, copies and controls are approved |
| RCG-011 | LIF-TBD-032 | Establish purpose- and channel-scoped notification preference/permission class and withdrawal evidence | Product/privacy data owner | Privacy reviewer; security reviewer; product approver | Preference purpose/channel taxonomy, capture/change/withdrawal events, current-state authority, queued-work race cases and copy map | DEFERRED; no consent or permission may be inferred from account status or generic profile settings |
| RCG-012 | LIF-TBD-033 | Split notification content, recipient reference, preference snapshot, provider attempt/receipt and minimal delivery evidence into governed classes | Notification/platform owner | Privacy reviewer; security reviewer; integration owner; legal review if provider terms require | Message-content necessity, recipient identifier purpose, provider copy/retention/deletion terms, preference-version binding, delivery evidence and restore treatment | DEFERRED; no message-content or provider-copy retention duration is approved by this queue |

**Queue operating rules**

1. Every queue item must be converted into a Specification 03 decision record with a stable decision ID, exact scope, version, named decision owner, authorized approver, options, evidence, specialist review, consequences, safe interim rule and review trigger.
2. The owner must explicitly decide whether the row needs a new class, a split into multiple classes, or a justified mapping to an existing class. Similarity of labels is not evidence of equivalence.
3. The decision must cover the source record and every relevant derived or provider-held copy, including logs, exports, caches, replicas, backups and restore overlays where applicable.
4. A decision may select Deferred or Evidence pending; it must not manufacture a numeric retention period to make the queue appear complete. Any duration requiring legal, accounting or privacy authority remains blocked until that authority supplies evidence.
5. Queue closure requires an approved exact-version decision, updated Specification 22 class/schedule inventory, updated §5.2 mapping, accountable role appointments, physical-copy references, and verification evidence. A queue item is not closed by drafting its decision record.
6. No item in this queue authorizes new collection, processing, disclosure, provider integration or capability activation. Existing disabled/deferred fences remain in force until the applicable release gates are met.

**Current queue status:** 12 items created; 0 decisions approved; 0 named owners appointed; 0 retention periods approved by this queue. This is a work queue, not evidence of legal or privacy clearance.

### 5.3.1 Decision-template completeness audit

The queue was checked against all ten mandatory fields in Specification 03 §4.1. The original queue identifies the subject, provisional owner function, review functions, evidence needs and interim disposition, but those fields alone do not constitute a complete decision record. In particular, the queue does not appoint a named owner or approver, select an outcome, establish an effective version/date, or record an approval rationale. The following matrix makes the remaining decision-record content explicit without pretending those decisions have been made.

| Queue ID | Options that the decision record must compare | Current outcome | Affected specifications (initial impact set; confirm during review) | Reopen/review trigger | Required closure evidence |
|---|---|---|---|---|---|
| RCG-001 | New tenant/workspace class; split identity, lifecycle and governance records; map to existing class only with equivalence rationale; defer | NONE SELECTED — Deferred | 03, 07, 20, 22, 26, 29, 30 | Tenant model, ownership/closure rules, export model or applicable authority changes | Approved decision record; tenant record inventory and copy map; Spec22 class/schedule update; physical IDs; reviewer sign-off and tests |
| RCG-002 | New branch/location-governance class; split stable branch identity from location attributes/history; justified existing-class mapping; defer | NONE SELECTED — Deferred | 03, 07, 20, 22, 23, 29, 30 | Branch hierarchy, location purpose/sensitivity, geographic scope or retention authority changes | Approved decision; field/purpose inventory; location/copy map; class and schedule references; privacy/architecture review |
| RCG-003 | New entitlement/restriction class; split contract entitlement from enforcement/audit evidence; justified existing-class mapping; defer | NONE SELECTED — Deferred | 03, 07, 18, 20, 22, 25, 29, 30 | Commercial terms, suspension/appeal/exit policy, entitlement model or access enforcement changes | Approved decision; entitlement state/source inventory; access and copy map; commercial/privacy/security review; negative tests |
| RCG-004 | Separate subscription, invoice, payment-reference and dispute classes; justified mapping to existing commercial/accounting classes; defer | NONE SELECTED — Evidence pending | 03, 07, 17, 21, 22, 25, 26, 29 | Pricing/payment model, accounting/tax advice, payment provider or dispute/refund process changes | Qualified accounting/legal review; approved record taxonomy and schedules; provider-copy evidence; reconciliation and deletion/hold tests |
| RCG-005 | New policy-governance class; split policy content, version metadata and approval evidence; justified existing-class mapping; defer | NONE SELECTED — Deferred | 03, 07, 10, 18, 22, 28, 29, 30 | Policy taxonomy, approval authority, effective-version or supersession mechanism changes | Approved policy-record decision; version/effective-interval model; approval lineage; access and integrity review; verification |
| RCG-006 | Separate transfer case, claimant evidence, decision, acceptance and grant-change classes; justified composite mapping; defer | NONE SELECTED — Evidence pending | 03, 07, 10, 18, 20, 22, 24, 26, 29, 30 | Transfer authority, dispute/hold rules, identity evidence or membership/access model changes | Approved authority and case taxonomy; claimant/copy map; legal review where applicable; access-revocation and recovery tests |
| RCG-007 | New retention-policy/schedule class; split schedule definition, approval and execution evidence; justified existing governance-class mapping; defer | NONE SELECTED — Deferred | 03, 10, 22, 26, 28, 29, 30 | Source authority, schedule versioning, hold/deletion or backup/restore treatment changes | Qualified approval; schedule schema and version; source authority; deletion/restore evidence; independent verification |
| RCG-008 | New non-human identity metadata class; split identity metadata, credential references, rotation events and access evidence; justified existing-class mapping; defer | NONE SELECTED — Deferred | 03, 07, 10, 21, 22, 26, 28, 29, 30 | Workload identity model, credential provider, rotation/revocation or trust boundary changes | Approved identity inventory; proof secrets are excluded; lifecycle/copy map; security approval; rotation/revocation tests |
| RCG-009 | New cryptographic trust-metadata class; split certificates, public metadata, trust-anchor references and lifecycle evidence; justified existing-class mapping; defer | NONE SELECTED — Deferred | 03, 10, 21, 22, 26, 28, 29, 30 | Cryptographic provider, trust hierarchy, key lifecycle, recovery or compromise-response changes | Approved metadata schema; key-material exclusion evidence; trust-chain/copy map; independent security review; recovery/revocation tests |
| RCG-010 | New integration-configuration class; split registration, configuration versions, approval, provider payloads/logs and credential references; justified existing-class mapping; defer | NONE SELECTED — Deferred | 03, 07, 10, 21, 22, 26, 28, 29, 30 | Provider, subprocessor, data-flow, configuration, contract or provider-exit changes | Provider/data-flow inventory; approved config taxonomy; contractual/privacy/security review; provider deletion/exit evidence; version rollback tests |
| RCG-011 | New preference/permission class; split purpose/channel current state from change/withdrawal evidence; justified existing-class mapping; defer | NONE SELECTED — Deferred | 03, 07, 10, 18, 22, 23, 24, 29, 30 | Purpose/channel taxonomy, preference semantics, withdrawal handling or queued-work behavior changes | Approved purpose/channel model; versioned preference state; withdrawal and race-condition tests; copy map; privacy/security review |
| RCG-012 | Separate content, recipient reference, preference snapshot, provider attempt/receipt and minimal delivery evidence; justified composite mapping; defer | NONE SELECTED — Deferred | 03, 07, 08, 10, 21, 22, 26, 28, 29, 30 | Message purpose/content, provider terms, recipient identifiers, delivery evidence or restore behavior changes | Approved message-data taxonomy; provider copy/retention evidence; preference-version binding tests; deletion/restore verification; privacy/security review |

**Completeness interpretation:** all 12 rows now have an explicit option set to evaluate, a clearly unselected outcome, an initial affected-specification set, a review trigger and concrete closure-evidence expectations. These are decision-record preparation fields, not approvals. Named decision owners and approvers, evidence sources/dates, effective versions, approval rationales and final decisions remain outstanding and must be completed in the individual Specification 03 decision records. The affected-specification sets are provisional and must be confirmed by the decision owner before approval.





For lifecycle status, the reviewer must separately record whether the row is only a placeholder, has a complete draft, has passed owner/security/privacy/operations review as applicable, and has exact-version verification evidence. Until the lifecycle contract is approved and its required tests are evidenced, the §5 status remains `UNMAPPED` even when its stable ID crosswalk is correct.

**Lifecycle accountability fields are currently unresolved for all 33 rows.** The eventual lifecycle registry must separately identify (1) conceptual record-family owner, (2) lifecycle-definition author, (3) lifecycle approver, (4) operational transition authority, (5) evidence verifier, and (6) specialist reviewers with an applicability decision. These are not interchangeable labels. Author/approver and implementer/verifier separation is required wherever the risk assessment, law, or control objective requires independence; any permitted role combination must have a recorded rationale. Do not infer transition permission from document ownership or approval. Exceptions must identify exact scope, rationale, risk owner, approver, compensating controls, capability fence, expiry/review date, and closure evidence. No current row is assigned or approved by this statement.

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
| PRR-016 | Every in-scope shared platform/control-plane family identified by the conceptual ownership baseline is either registered here or explicitly excluded with an owner and reason | Missing conceptual family |
| PRR-017 | Every conceptual family, physical placeholder, and lifecycle row references the same stable crosswalk IDs | Broken registry cross-reference |
| PRR-018 | Workspace transfer/recovery, break-glass access, and retention-schedule evidence each have distinct owner, lifecycle, and access boundaries | Conflated privileged or governance evidence |
| PRR-019 | Every non-human workload identity has an owner, environment/resource scope, credential reference, consumer inventory, rotation/revocation evidence, and recovery disposition | Ownerless, shared, over-scoped, stale, or unrecoverable workload credential |
| PRR-020 | Every key, certificate, issuer-trust reference, and independent recovery trust anchor has a distinct purpose, version, owner, rotation/revocation status, and restore treatment; secret/private-key material is absent from the registry | Untracked trust material, invalid recovery trust, or secret disclosure |
| PRR-021 | Every provider integration has a versioned registration and contract/configuration record with owner, environment/account scope, approval, effective interval, dependencies, change/rollback and exit evidence | Unreviewed provider configuration, environment drift, or orphaned integration |
| PRR-022 | Every production alert maps to an approved objective/risk control and versioned signal, route, suppression, owner, deployment and rollback record | Unowned, silently weakened, stale or detached alert configuration |
| PRR-023 | Notification preferences and delivery evidence are separate, purpose-scoped records; current preference is checked before dispatch and retries cannot duplicate sends | Unauthorized, misdirected, duplicated or preference-violating notification |
| PRR-024 | Notification intent, provider attempts, delivery/unknown outcomes, idempotency and retention are traceable without retaining unnecessary message content | Untraceable delivery, duplicate message or excess content retention |
| PRR-025 | A queued notification binds its purpose/channel preference version and rechecks authoritative preference at the dispatch boundary; a prior withdrawal suppresses dispatch, while a later change does not falsely claim recall; retries preserve intent identity and revalidate current preference | Stale-preference dispatch, false recall claim or duplicate retry |
| PRR-026 | Every provider attempt records the exact approved integration contract/configuration version; rollback affects new dispatches only and cannot rewrite an in-flight or ambiguous attempt | Untraceable provider behavior or configuration-version substitution |
| PRR-027 | Every emergency alert override records prior approved version, scope, actor, reason and expiry; expiry restores and verifies approved deployed state or raises an owned critical fault | Silent permanent suppression or false compliant/healthy status |
| PRR-028 | Status semantics distinguish physical mapping from lifecycle-definition approval; a stable lifecycle ID crosswalk cannot be treated as a defined, reviewed or verified lifecycle | Placeholder mistaken for approved lifecycle evidence or false schema-lock completion |
| PRR-029 | Every lifecycle row distinguishes conceptual owner, definition author, authorized approver, operational transition authority, evidence verifier, and applicable specialist reviewers; required independence is enforced and exceptions are scoped, approved, time-bounded, and evidenced | Self-approved lifecycle, ambiguous transition authority, implementer-only verification, or ungoverned exception |
| PRR-030 | Each applicable lifecycle approval links to the authoritative versioned decision, retention schedule, recovery-control evidence, or incident workstream record; stale, superseded, missing, or unverifiable references block the affected gate | Parallel approval truth, copied approval text, or a local status that outlives its authoritative decision |
## 9. Current reconciliation result

| Measure | Current result |
|---|---:|
| Conceptual infrastructure/control-plane families listed | 33 |
| Physical mapping placeholders | 33 |
| Provisional lifecycle rows | 33 |
| Verified physical mappings | 0 |
| Unmapped conceptual families | 33 |
| Verified lifecycle rows | 0 |
| Reconciled deployed/schema-candidate objects | Not available |
| Reconciled object-store/provider copies | Not available |
| Reconciled migrations and restore manifests | Not available |

These counts describe this document only. They do not prove that the whole platform has exactly 33 infrastructure families or that the conceptual inventory is exhaustive. Explicit exclusions remain the responsibility of their owning domain inventories. The physical schema, provider inventory, and deployed environment have not been inspected. Recalculate counts from machine-extracted inventories when those artifacts exist.

## 10. Exit criteria

Promote this register from Draft only after the actual schema candidate and all persistence-bearing definitions are available; domain owners complete their separately reviewed inventories; all conceptual/physical differences are resolved or fenced; lifecycle, privacy/retention, copy lineage, migration, export, and restore crosswalks are complete; required negative tests and evidence-diff checks pass against the exact schema revision; and named architecture, data, security, privacy, and operations reviewers record bounded approvals.

Until then, this register is a reconciliation template and gap statement, not schema-lock approval.
