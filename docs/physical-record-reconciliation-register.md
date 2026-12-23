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


### 5.4 Recovery and post-restore evidence crosswalk for all 33 lifecycle rows

This crosswalk translates the shared recovery contract in Specification 26 §§8.1–8.3, 9–10 and 16; Specification 29 §§5.4.1 and 5.6; and Specification 30 §§5.2–5.6 into row-level evidence expectations. It is a review checklist, not a recovery design, physical inventory, test result, recovery-set definition, or approval. “Shared baseline” means the controls below apply where the family is present in the selected recovery scope; it does not waive a row-specific check.

**Shared recovery baseline (required for every applicable row)**

1. Bind the evidence to the exact environment, recovery-set/manifest reference, recovery epoch, schema and migration version/digest, registry version, selected recovery point, and declared consistency boundary across database, object storage, durable events, workers and external dependencies.
2. Verify manifest coverage, integrity/checksums, recoverable range, object-version lineage, authoritative event/outbox range, inbox/consumer checkpoints, worker/job checkpoints, and documented exclusions. A provider “backup succeeded” status or database startup is insufficient.
3. Apply the latest independently evidenced privacy-control, retention, legal-hold, deletion/restriction tombstone, tenant/branch closure, membership/grant/session/device revocation, and export/download-grant changes committed after the recovery point. Preserve sequence/checkpoint provenance; fail closed when freshness or ordering cannot be established.
4. Fence stale publishers, consumers, workers, credentials, sessions, signed capabilities and queued commands using the current recovery/security epoch. Revalidate actor/service authority, scope, policy version, idempotency identity and external-side-effect uncertainty before resuming.
5. Reconcile database-to-object references, durable outbox-to-transport-to-inbox outcomes, audit/source causal links, external-provider attempts and uncertain effects. Replay only from authoritative durable state with stable identity and deduplication; never blindly replay commands or repeat an external effect.
6. Restore first into an isolated boundary. Record expected/observed counts and hashes, exceptions, reconciliation outcomes, verifier, approver and release decision. Keep affected paths fenced on unexplained gaps, stale controls, missing dependencies, integrity failures or uncertain side effects.

**Evidence naming rule:** the “required evidence artifact/reference” column describes evidence content and authoritative specification references only. It deliberately does not invent recovery IDs, manifest IDs, physical objects, retention schedules, providers, checkpoints, or test-run identifiers. Actual artifact references must be attached after the environment and recovery implementation exist.

| Lifecycle ID / family | Shared recovery baseline | Additional row-specific post-restore check | Required evidence artifact/reference | Fail-closed / blocked condition | Current status |
|---|---|---|---|---|---|
| LIF-TBD-001 Person account/authentication | Apply baseline; reconcile current identity/security state | Invalidate stale sessions, recovery factors and credential references; verify account closure/lock state and historical actor attribution | Recovery manifest; independent account/security-state reconciliation; session invalidation result | Unknown account authority, stale credential/session or unverifiable closure state | UNASSESSED |
| LIF-TBD-002 Tenant/workspace | Apply baseline; preserve tenant boundary | Verify tenant identity, parent/ownership references, suspension/closure state and no cross-tenant attachment or projection | Tenant-scope reconciliation report; closure/ownership overlay evidence | Parent ambiguity, foreign-tenant reference or stale closure/hold state | UNASSESSED |
| LIF-TBD-003 Membership/invitation/role grant | Apply baseline; restore authoritative authorization versions | Apply post-point invitation expiry, membership removal, role/grant revocation and branch-scope changes before protected access resumes | Grant/version checkpoint; access-revocation reconciliation; negative isolation test result | Current grant/policy version unavailable or stale authorization cache remains usable | UNASSESSED |
| LIF-TBD-004 Device registration/trust | Apply baseline; reconcile device/security epoch | Revoke or re-establish device trust against current state; invalidate stale device-bound sessions and registrations | Device-trust inventory and revocation/reauthorization evidence | Device ownership/trust cannot be established or revoked device remains trusted | UNASSESSED |
| LIF-TBD-005 Committed domain events | Apply baseline; verify authoritative event boundary | Reconcile event IDs, aggregate versions/ordinals, schema versions and source-transition links; preserve corrections without rewriting history | Outbox/event-range manifest; sequence and causal-link integrity report | Sequence gap, duplicate/conflicting identity, schema incompatibility or missing source link | UNASSESSED |
| LIF-TBD-006 Transactional outbox | Apply baseline; verify database/outbox atomic boundary | Rebuild publication from authoritative committed outbox; fence old leases and prove each event has one stable identity | Outbox range/checkpoint; lease/epoch fencing result; replay proof | Outbox/source mismatch, stale lease or uncertain publication outcome | UNASSESSED |
| LIF-TBD-007 Delivery attempts/outcomes | Apply baseline; reconcile transport boundary | Reconcile acknowledgements, retry attempts and terminal outcomes without treating delivery as source completion | Destination/transport reconciliation evidence linked to event IDs | Uncertain or conflicting delivery outcome could cause duplicate side effect | UNASSESSED |
| LIF-TBD-008 Consumer inbox/deduplication | Apply baseline; restore consumer checkpoint | Reconcile inbox receipts with consumer side effects; prove deduplication survives replay and checkpoint reset | Consumer checkpoint; inbox-to-side-effect reconciliation; duplicate-delivery test | Missing deduplication receipt or side effect cannot be distinguished from unapplied work | UNASSESSED |
| LIF-TBD-009 Dead-letter/quarantine/replay | Apply baseline; keep quarantined work fenced | Re-evaluate replay authorization, current scope/policy, source state and idempotency; preserve operator decision and closure evidence | Quarantine inventory; replay decision and authorization evidence; post-replay reconciliation | No authorized replay decision, stale source/policy, or unresolved duplicate-effect risk | UNASSESSED |
| LIF-TBD-010 Append-only audit/security | Apply baseline; independently verify integrity checkpoint | Verify sequence continuity, append-only integrity, actor/scope attribution and source-to-audit links; do not fabricate missing history | Independent audit checkpoint/integrity report; gap/exception record | Integrity checkpoint failure, unexplained gap or broken causal attribution | UNASSESSED |
| LIF-TBD-011 Attachment/object metadata | Apply baseline; reconcile object versions and privacy overlay | Verify restored object version, checksum, owner, grant, retention and tombstone state; quarantine orphan/unreferenced versions; invalidate changed download capabilities | Object inventory/checksum report; metadata-to-object reconciliation; grant/tombstone evidence | Missing/mismatched object, stale grant, deleted object reappears or owner/scope mismatch | UNASSESSED |
| LIF-TBD-012 Import jobs/manifests/temp artifacts | Apply baseline; preserve source lineage | Mark interrupted jobs as requiring reconciliation; verify accepted destination records against source manifest; expire/quarantine temporary artifacts and prevent duplicate acceptance | Import manifest and job checkpoint; source-to-destination reconciliation; artifact cleanup evidence | Unknown partial-commit outcome, duplicate import risk or unverified source lineage | UNASSESSED |
| LIF-TBD-013 Export jobs/manifests/artifacts/grants | Apply baseline; recheck current disclosure authority | Reconcile snapshot watermark, exact dataset/tenant/branch scope, recipient, field policy, expiry and post-point withdrawal/revocation; invalidate stale links | Export manifest and artifact checksum; grant/recipient/expiry reconciliation | Stale authorization or privacy version, revoked recipient, scope mismatch or expired artifact still accessible | UNASSESSED |
| LIF-TBD-014 Backup catalogue/recovery artifacts | Apply baseline; verify recovery-set inventory | Confirm each catalogue entry resolves to an intact, versioned artifact and that expiry/hold overlays are current; separate source retention from backup expiry | Backup inventory, integrity and expiry evidence; approved policy reference when available | Missing/corrupt artifact, unknown copy location or unresolved hold/expiry conflict | UNASSESSED |
| LIF-TBD-015 Restore jobs/manifests/checkpoints | Apply baseline; isolated validation is mandatory | Verify restore operator/approver separation, recovery epoch, manifest coverage, exception closure and explicit release decision | Restore execution record; isolated validation results; independent approval/release evidence | No isolated validation, unresolved critical exception or missing release authority | UNASSESSED |
| LIF-TBD-016 Privacy-control/request/hold | Apply baseline; independent privacy checkpoint takes precedence | Reconcile all post-point requests, holds, releases, deletion/restriction decisions and sequence/version ordering before rebuilding dependent work | Independent privacy-control checkpoint; post-point change reconciliation; exception evidence | Checkpoint stale, incomplete, conflicting or unverifiable; affected disclosure/mutation stays fenced | UNASSESSED |
| LIF-TBD-017 Support case/privileged access | Apply baseline; revalidate support authority | Expire/revoke privileged grants and sessions unless independently reauthorized; reconcile case status, access purpose and post-use review | Privileged-grant/session reconciliation; support-case and reviewer evidence | Unowned privilege, expired grant still active or missing independent review | UNASSESSED |
| LIF-TBD-018 Search/index/cache/read-model | Apply baseline; derived state is not authoritative | Rebuild from authorized source versions; prove watermark/gap-free catch-up and reapply current privacy/deletion filters before visibility | Projection generation/watermark; source reconciliation; privacy-filter verification | Stale watermark, missing source range or deleted/restricted content reappears | UNASSESSED |
| LIF-TBD-019 Telemetry/alerts/incident correlation | Apply baseline; protect evidence lineage | Verify telemetry time/sequence continuity, alert route/version and incident correlation; identify gaps as unknown rather than healthy | Telemetry continuity report; alert configuration version and route check; incident evidence links | Monitoring blind spot, stale route or integrity gap presented as healthy | UNASSESSED |
| LIF-TBD-020 Callback ingress/provider reconciliation | Apply baseline; external effects are reconciled, not replayed blindly | Reconcile callback identity, provider references, idempotency attempts and uncertain outcomes; do not restore stale credentials or infer completion from callback receipt alone | Provider reconciliation references; callback deduplication and credential-state evidence | Provider outcome uncertain, callback duplicate/conflict or credential trust stale | UNASSESSED |
| LIF-TBD-021 Branch/workspace location identity | Apply baseline; preserve tenant-parent boundaries | Verify branch parent, status/closure, historical associations and scoped access after restore | Branch-parent integrity report; closure and membership overlay evidence | Parent mismatch, cross-tenant association or stale branch access | UNASSESSED |
| LIF-TBD-022 Platform entitlement/restriction | Apply baseline; entitlement state must match authoritative policy | Reconcile current entitlement version, suspension/restriction, expiry, reinstatement and tenant-exit overlay before protected capability resumes | Entitlement version/state reconciliation; policy reference and negative access test | Entitlement source/version uncertain or restricted capability remains enabled | UNASSESSED |
| LIF-TBD-023 SaaS subscription/billing | Apply baseline; preserve platform-commercial evidence | Reconcile subscription/invoice versions and provider payment/refund/dispute references; separate confirmed, failed and unknown outcomes without duplicate charge/refund action | Subscription/billing ledger reconciliation; provider references and uncertainty report | Financial state mismatch or uncertain external effect could be repeated | UNASSESSED |
| LIF-TBD-024 Platform policy/version/approval | Apply baseline; policy deployment remains fenced | Verify exact approved version, effective interval, supersession and rollback target; ensure restored services do not load obsolete policy | Policy registry/version digest; approval/effective-interval and deployed-version comparison | Missing approval provenance, overlapping/conflicting versions or unverified rollback | UNASSESSED |
| LIF-TBD-025 Workspace ownership-transfer case | Apply baseline; ownership changes require independent decision | Reconcile claimant/successor case, dispute/hold state, acceptance and all grant/revocation effects; do not infer ownership from restored account possession | Transfer-case decision/acceptance evidence; before/after grant reconciliation | Disputed/incomplete authority, missing acceptance or partial grant/revocation | UNASSESSED |
| LIF-TBD-026 Break-glass activation/session/review | Apply baseline; emergency privilege is never presumed active | Revoke expired emergency grants, reconcile session actions and alerts, verify independent post-use review and incident closure | Break-glass grant/session/alert log; expiry and independent review evidence | Emergency privilege survives expiry or review/actor attribution is missing | UNASSESSED |
| LIF-TBD-027 Retention schedule/expiry/deletion evidence | Apply baseline; current schedule and holds overlay restored copies | Reconcile approved schedule version/effective interval, trigger state, expiry decisions and deletion evidence; never restart clocks at restore time | Schedule/version reference; hold/expiry overlay and deletion verification evidence | Schedule unresolved, hold conflict or expiry/deletion status cannot be established | UNASSESSED |
| LIF-TBD-028 Workload/service identity | Apply baseline; secret values remain outside registry/evidence | Revalidate workload owner, environment/resource scope, consumer inventory and credential/federation reference; rotate or revoke stale trust before resumption | Workload identity inventory; rotation/revocation and dependency reauthorization evidence | Owner/scope unknown, stale credential active or trust cannot be re-established safely | UNASSESSED |
| LIF-TBD-029 Key/certificate/trust-anchor metadata | Apply baseline; cryptographic material is not copied into this register | Verify approved trust-anchor availability, version/validity/revocation and independent recovery access; re-establish trust only through approved facility | Non-secret trust metadata; facility recovery/rotation/revocation evidence; independent security verification | Trust chain invalid, revoked/expired certificate accepted or key custody unavailable | UNASSESSED |
| LIF-TBD-030 Integration registration/configuration | Apply baseline; provider configuration is version-bound | Verify provider/account/environment binding, approved configuration/schema version, endpoint identity and deprecation/rollback state; reacquire credentials securely | Integration registry/configuration digest; provider reconciliation and credential revalidation | Provider/account mismatch, unapproved config version or stale credential | UNASSESSED |
| LIF-TBD-031 Alert definition/routing/override | Apply baseline; alert policy is versioned | Restore approved route/owner and objective linkage; expire emergency suppression/override and verify prior approved state or raise a critical exception | Alert config version/digest; route test; override expiry/rollback evidence | Suppression remains active without valid approval/expiry or no accountable route | UNASSESSED |
| LIF-TBD-032 Notification preferences/permissions | Apply baseline; latest privacy/preference version controls | Apply post-point preference withdrawal, purpose/channel changes and account/tenant closure before queued work is rebuilt or sent | Preference-version checkpoint; suppression/withdrawal reconciliation; queued-work negative test | Current preference/permission version unavailable or withdrawn channel remains eligible | UNASSESSED |
| LIF-TBD-033 Notification intent/delivery/receipt | Apply baseline; no stale send is resumed | Reconcile intent idempotency, provider attempt/receipt/unknown outcome, current recipient resolution, preference version, expiry and suppression; avoid duplicate dispatch | Intent/attempt/provider reconciliation; preference-version proof; no-duplicate-send test | Unknown provider outcome, stale preference, expired intent or duplicate-send risk | UNASSESSED |

**Applicability and closure rules**

- A row may rely on the shared baseline for a control only when the evidence package explicitly identifies the relevant manifest/checkpoint component, scope and version. “Covered by backup” or a generic restore success statement is not sufficient.
- Row-specific checks are mandatory where the row has distinct authority, revocation, replay, external-side-effect, object-copy, privacy, retention, trust or derived-state behavior.
- Mark a row assessed only after the actual physical family and its copies are identified, its recovery dependencies are mapped, the exact evidence artifact is reviewed, and a verifier records the result for a named schema/registry/recovery version. Until then the status remains **UNASSESSED**.
- A failed or unknown check blocks only the affected family and dependent paths where isolation is proven; otherwise the recovery boundary remains isolated. Do not invent RPO/RTO, retention periods, physical object names or provider capabilities to close a row.
- This crosswalk does not make recovery available in production. The actual recovery architecture, manifests, independent control source, restore drills, named authorities and evidence must still be supplied and approved.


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

### 8.1 Lifecycle-to-verification reference audit (shared platform/control-plane scope)

This matrix links the 33 provisional lifecycle families to existing reconciliation assertions (PRR-001–PRR-030) and shared workflow requirements (WFC-001–WFC-007). It is a traceability audit of generic platform controls only. It does not extend or specify domain-specific business, regulated-product, procurement, dispensing, or fulfilment workflows.

**Interpretation rules**

- A PRR reference is an assertion defined in §8, not proof that an automated test exists or has passed.
- A WFC reference is a shared normative requirement, not a test-case ID.
- A reference is shared coverage only where the cited assertion/requirement addresses a common control. It does not replace lifecycle-specific acceptance criteria in §5.4 or eventual implementation-specific tests.
- GAP means the current register has no sufficiently specific, stable test-case reference for the row-specific behavior. It is not a claim that no prose or test idea exists elsewhere.
- No executable test suite, test-case implementation, CI run, build digest, environment, evidence artifact, or verifier was inspected. Therefore no row is marked verified.

| Lifecycle ID / family | Existing reconciliation references | Shared workflow references | Row-specific verification gap to close before implementation acceptance | Audit disposition |
|---|---|---|---|---|
| LIF-TBD-001 Person account/authentication | PRR-007, PRR-014, PRR-029, PRR-030 | WFC-001, WFC-005, WFC-007 | GAP — account closure/lock and session/recovery-factor invalidation across restore; actor attribution preserved | REFERENCES ONLY |
| LIF-TBD-002 Tenant/workspace | PRR-005, PRR-006, PRR-016, PRR-017, PRR-030 | WFC-001, WFC-003, WFC-007 | GAP — tenant parent/ownership/closure overlay and post-restore cross-tenant negative test | REFERENCES ONLY |
| LIF-TBD-003 Membership/invitation/role grant | PRR-005, PRR-006, PRR-007, PRR-029, PRR-030 | WFC-001, WFC-005, WFC-007 | GAP — post-point grant revocation, invitation expiry and branch-scope change before resumed access | REFERENCES ONLY |
| LIF-TBD-004 Device registration/trust | PRR-019, PRR-020, PRR-029, PRR-030 | WFC-005, WFC-007 | GAP — device trust revocation/re-establishment and stale device-session rejection | REFERENCES ONLY |
| LIF-TBD-005 Committed domain events | PRR-009, PRR-014, PRR-017, PRR-030 | WFC-002, WFC-005, WFC-006, WFC-007 | GAP — event ordinal, source-transition linkage, schema compatibility and recovery-epoch continuity | REFERENCES ONLY |
| LIF-TBD-006 Transactional outbox | PRR-009, PRR-014, PRR-030 | WFC-002, WFC-006, WFC-007 | GAP — source/outbox atomicity, stale publisher fencing and authoritative-range replay proof | REFERENCES ONLY |
| LIF-TBD-007 Delivery attempts/outcomes | PRR-004, PRR-009, PRR-014, PRR-021, PRR-026, PRR-030 | WFC-006, WFC-007 | GAP — transport acknowledgement versus source completion; ambiguous attempt reconciliation without duplicate effect | REFERENCES ONLY |
| LIF-TBD-008 Consumer inbox/deduplication | PRR-009, PRR-014, PRR-030 | WFC-002, WFC-006, WFC-007 | GAP — inbox receipt and local side effect atomicity; deduplication after checkpoint reset | REFERENCES ONLY |
| LIF-TBD-009 Dead-letter/quarantine/replay | PRR-009, PRR-014, PRR-030 | WFC-001, WFC-002, WFC-006, WFC-007 | GAP — replay authorization freshness, quarantine closure and no-repeat side-effect test | REFERENCES ONLY |
| LIF-TBD-010 Append-only audit/security | PRR-007, PRR-008, PRR-014, PRR-029, PRR-030 | WFC-005, WFC-007 | GAP — independent checkpoint tamper/gap detection and production-equivalent append-only permission test | REFERENCES ONLY |
| LIF-TBD-011 Attachment/object metadata | PRR-004, PRR-007, PRR-008, PRR-009, PRR-011, PRR-014, PRR-030 | WFC-003, WFC-007 | GAP — object-version/checksum/owner match, orphan quarantine, tombstone non-resurrection and stale-link denial | REFERENCES ONLY |
| LIF-TBD-012 Import jobs/manifests/temp artifacts | PRR-004, PRR-009, PRR-014, PRR-030 | WFC-001, WFC-002, WFC-003, WFC-007 | GAP — interrupted job recovery, source-lineage preservation, duplicate-acceptance prevention and temp-artifact expiry evidence | REFERENCES ONLY |
| LIF-TBD-013 Export jobs/manifests/artifacts/grants | PRR-004, PRR-007, PRR-008, PRR-011, PRR-014, PRR-030 | WFC-001, WFC-003, WFC-007 | GAP — exact recipient/scope/field-policy revalidation and revoked/expired artifact denial after restore | REFERENCES ONLY |
| LIF-TBD-014 Backup catalogue/recovery artifacts | PRR-004, PRR-008, PRR-010, PRR-014, PRR-030 | WFC-007 | GAP — catalogue-to-artifact integrity, recoverable-range proof and copy-expiry/hold reconciliation | REFERENCES ONLY |
| LIF-TBD-015 Restore jobs/manifests/checkpoints | PRR-010, PRR-014, PRR-029, PRR-030 | WFC-005, WFC-006, WFC-007 | GAP — isolated restore exercise, role separation, reconciliation exception handling and explicit release gate | REFERENCES ONLY |
| LIF-TBD-016 Privacy-control/request/hold | PRR-007, PRR-008, PRR-011, PRR-014, PRR-030 | WFC-003, WFC-005, WFC-007 | GAP — independent checkpoint freshness, sequence regression/conflict, hold/deletion overlay and anti-resurrection | REFERENCES ONLY |
| LIF-TBD-017 Support case/privileged access | PRR-007, PRR-014, PRR-029, PRR-030 | WFC-001, WFC-005, WFC-007 | GAP — time-bounded grant expiry, session revocation and independent post-use review | REFERENCES ONLY |
| LIF-TBD-018 Search/index/cache/read-model | PRR-004, PRR-007, PRR-009, PRR-011, PRR-014, PRR-030 | WFC-003, WFC-006, WFC-007 | GAP — gap-free rebuild watermark and proof that current restrictions remain applied before visibility | REFERENCES ONLY |
| LIF-TBD-019 Telemetry/alerts/incident correlation | PRR-007, PRR-009, PRR-014, PRR-022, PRR-027, PRR-030 | WFC-005, WFC-007 | GAP — telemetry continuity, route ownership and safe detection of missing signals after restore | REFERENCES ONLY |
| LIF-TBD-020 Callback ingress/provider reconciliation | PRR-004, PRR-009, PRR-014, PRR-021, PRR-026, PRR-030 | WFC-006, WFC-007 | GAP — callback identity/payload conflict, stale credential rejection and uncertain external outcome reconciliation | REFERENCES ONLY |
| LIF-TBD-021 Branch/workspace location identity | PRR-005, PRR-006, PRR-016, PRR-017, PRR-030 | WFC-001, WFC-003, WFC-007 | GAP — parent-tenant consistency, branch closure overlay and branch-scoped access after restore | REFERENCES ONLY |
| LIF-TBD-022 Platform entitlement/restriction | PRR-007, PRR-014, PRR-016, PRR-030 | WFC-001, WFC-007 | GAP — current entitlement version, restriction/expiry and deny-by-default behavior after recovery | REFERENCES ONLY |
| LIF-TBD-023 SaaS subscription/billing | PRR-007, PRR-008, PRR-014, PRR-030 | WFC-001, WFC-002, WFC-005, WFC-007 | GAP — platform subscription state and provider-side uncertain outcomes reconcile without duplicate external action | REFERENCES ONLY |
| LIF-TBD-024 Platform policy/version/approval | PRR-009, PRR-014, PRR-030 | WFC-001, WFC-004, WFC-005, WFC-007 | GAP — approval provenance, effective-interval conflict, deployment digest and rollback verification | REFERENCES ONLY |
| LIF-TBD-025 Workspace ownership-transfer case | PRR-005, PRR-006, PRR-014, PRR-018, PRR-029, PRR-030 | WFC-001, WFC-005, WFC-007 | GAP — disputed/incomplete transfer cannot alter ownership; acceptance and grant/revocation effects reconcile atomically | REFERENCES ONLY |
| LIF-TBD-026 Break-glass activation/session/review | PRR-007, PRR-014, PRR-018, PRR-029, PRR-030 | WFC-001, WFC-005, WFC-007 | GAP — expiry enforcement, emergency-session attribution, alert continuity and independent review | REFERENCES ONLY |
| LIF-TBD-027 Retention schedule/expiry/deletion evidence | PRR-008, PRR-010, PRR-014, PRR-018, PRR-030 | WFC-003, WFC-005, WFC-007 | GAP — effective schedule version, hold/expiry conflict and deletion verification across restored copies | REFERENCES ONLY |
| LIF-TBD-028 Workload/service identity | PRR-007, PRR-009, PRR-014, PRR-019, PRR-030 | WFC-001, WFC-005, WFC-007 | GAP — owner/scope/consumer inventory, credential rotation/revocation and trust re-establishment proof | REFERENCES ONLY |
| LIF-TBD-029 Key/certificate/trust-anchor metadata | PRR-007, PRR-009, PRR-014, PRR-020, PRR-030 | WFC-005, WFC-007 | GAP — independent trust-anchor recovery, validity/revocation check and proof that secret material is absent from evidence | REFERENCES ONLY |
| LIF-TBD-030 Integration registration/configuration | PRR-009, PRR-014, PRR-021, PRR-026, PRR-030 | WFC-001, WFC-006, WFC-007 | GAP — exact provider/account/environment binding, approved config digest and safe credential reacquisition | REFERENCES ONLY |
| LIF-TBD-031 Alert definition/routing/override | PRR-009, PRR-014, PRR-022, PRR-027, PRR-030 | WFC-005, WFC-007 | GAP — expired override/suppression cannot persist; deployed route/version must be independently verified | REFERENCES ONLY |
| LIF-TBD-032 Notification preferences/permissions | PRR-007, PRR-008, PRR-014, PRR-023, PRR-025, PRR-030 | WFC-001, WFC-003, WFC-007 | GAP — current preference version and withdrawal overlay must block stale queued dispatch | REFERENCES ONLY |
| LIF-TBD-033 Notification intent/delivery/receipt | PRR-004, PRR-007, PRR-008, PRR-014, PRR-023, PRR-024, PRR-025, PRR-026, PRR-030 | WFC-002, WFC-006, WFC-007 | GAP — intent/attempt/receipt deduplication, unknown provider outcome and no-duplicate dispatch after restore | REFERENCES ONLY |

**Audit conclusion:** existing PRR and WFC identifiers provide broad shared-control traceability, but none is an executable test result. All 33 rows still require row-specific test-case IDs or an explicitly reviewed reuse mapping to existing executable test cases. The most material missing evidence clusters are independent audit/control-checkpoint integrity, object and copy reconciliation, authorization/privacy freshness, replay and external-effect idempotency, and isolated restore/release verification.

**Closure rule:** do not change REFERENCES ONLY to verified based on document links. For each row, record exact test-case ID(s), test suite/version, requirement version, environment/build digest, execution ID, result, artifact/log reference and independent verifier as required by Specification 30 §5.0.1. Where a shared test is reused, document why its inputs and assertions cover the row's exact physical family and recovery boundary. Failed, blocked, stale or unrun evidence remains open.


### 8.1.1 Current repository-bound acceptance-evidence snapshot (2026-12-23)

**Repository/ref:** `kalaabalb/pharmalink`, `main` at `3d45cb15125399ae865123f7f542157b5d4c0c46` before this Phase 4 documentation update.  
**Method:** GitHub recursive Git tree inspection. This confirms tracked paths at that ref only; it is not a local checkout, build, CI run, deployment inspection or runtime test.

- The tree contained 33 tracked files: root `README.md` and 32 files under `docs/`.
- No application source, schema/DDL, ORM model, migration, automated-test source/fixture/configuration, dependency/build manifest, container/deployment configuration or CI workflow was present in the inspected tree.
- The 33 conceptual shared-platform lifecycle rows in this register therefore have no implementation-side physical objects to reconcile. Their mapping remains **UNMAPPED**.
- The 33-row lifecycle-to-verification matrix in §8.1 remains **REFERENCES ONLY**. PRR-001–PRR-030 are reconciliation assertions and WFC-001–WFC-007 are normative workflow requirements; neither set is an executable test suite or execution result.
- No test-case implementation, test-suite version, environment/build digest, execution ID, result artifact, CI record or independent verifier was available in the inspected tree. No row is verified and no schema-lock gate passes on this basis.
- This is a bounded repository observation. It does not assert that no untracked local work, other branch, external workspace or private artifact exists.

**Phase 4 disposition:** Physical mapping and executable acceptance evidence cannot be completed until implementation artifacts are added to the inspected repository/ref. When they exist, reconcile both directions (physical object to conceptual owner and conceptual family to all physical copies), then bind each applicable requirement to executable tests and exact-version evidence under Specification 30 §5.0.1. Do not invent table names, migrations, test IDs, passing results or verifier identities to fill the gap.

## 8.2 Schema-lock and migration-readiness matrix

**Assessment date:** 2026-12-09  
**Scope:** shared platform infrastructure and control-plane records covered by this register. Domain-owned business and product records remain subject to their own authoritative inventories and release gates. This matrix does not authorize or expand any domain capability.

**Status meanings:** **BLOCKED** means an explicit prerequisite is known to be unmet; **NOT ASSESSED** means the required implementation artifact or evidence has not been inspected; **PASS** requires current, independently reviewable evidence bound to the exact candidate schema/release. No row is PASS merely because a requirement is described in a specification.

| Gate | Required condition before schema lock / production migration | Authority | Current status | Evidence required to close |
|---|---|---|---|---|
| SLG-01 — Architecture and database decision | The database engine, hosting/topology assumptions, tenant-isolation strategy, and relevant data-path decisions are selected through approved decision records. A candidate choice must be tested against the actual workload and operational constraints. | Specification 29 §§5.2, 5.8; Specification 04 DQ-002–DQ-004 | **BLOCKED** | Approved, versioned decision records; threat-model comparison; selected-engine and topology rationale; architecture review. |
| SLG-02 — Physical object inventory | Every persistent table, view, object-metadata type, durable queue/event record, idempotency record, export dataset, and audit record in scope maps to a stable registry ID and one conceptual owner; reverse reconciliation identifies no unexplained objects. | Specification 29 §§5.6.2, 5.6.4–5.6.5, 5.8.1; this register §§3–5 | **BLOCKED** | Exact schema candidate, ORM/model metadata, migrations, object/event/queue/export inventories; reproducible bidirectional diff; zero unexplained missing/orphaned objects. Current register: 33 placeholders, 0 verified mappings. |
| SLG-03 — Ownership and accountability | Each physical record has one authoritative write owner, defined readers and write boundary, and an accountable appointment. Lifecycle author, approver, transition authority, verifier, and required specialist-review applicability are resolved with required independence. | Specification 29 §§5.6.1–5.6.3, 5.8.2; this register §§2.1–2.2 | **BLOCKED** | Completed physical registry; named appointments and acceptance; exact lifecycle versions; conflict/separation assessment; approval references. Current 33 provisional lifecycle rows have pending accountability dimensions. |
| SLG-04 — Tenant/branch scope and integrity enforcement | Every tenant/branch-owned object has an explicit authoritative scope key and concrete database or transaction enforcement. Parent/child references, uniqueness, worker access, and derived paths cannot cross scope boundaries. | Specification 29 §§5.2, 5.7, 5.7.1, 5.8.1 | **NOT ASSESSED** | Selected isolation design; ERD and constraint catalogue; production-equivalent database tests, including adversarial cross-tenant/branch references, pooled connections, workers, and migration roles. No physical schema or executable test evidence has been inspected. |
| SLG-05 — Classification, purpose, privacy and retention | Every in-scope personal, confidential, security-restricted, or public record has an approved purpose/classification, reader set, export rule, purpose-specific accountability allocation, and approved retention schedule ID/version or an explicit unresolved state with the affected path fenced. | Specification 22 §§2–4, 9.2; Specification 29 §§5.6.2, 5.8.1; Specification 04 DQ-007, DQ-012 | **BLOCKED** | Record/copy inventory; purpose and accountability decisions; qualified privacy/legal review where applicable; approved schedule references; location/transfer and deletion/hold treatment. Twelve retention-class decisions remain pending. |
| SLG-06 — Lifecycle and dependency completeness | Each durable authoritative family has a reviewed lifecycle definition covering creation, terminal states, correction, dependencies, deletion/restriction, holds, retention, closure, migration, and restore—or an explicit disabled/exception state. | Specification 29 §5.6.3; Specification 30 §§2 and 5.0.1; this register §§2, 5.4, 8.1 | **BLOCKED** | Approved versioned lifecycle registry; all required accountability appointments and authoritative governance bindings; row-specific transition/dependency/retention/restore verification. Current 33 rows are provisional and unapproved. |
| SLG-07 — Copy lineage, provider and location coverage | Every materially distinct replica, provider-held copy, projection, cache/index generation, export artifact, attachment, queue payload, and backup has source lineage, scope/classification, owner, location/transfer posture where applicable, expiry/deletion treatment, and restore reconciliation. | Specification 29 §§5.6.2, 5.6.4–5.6.5, 5.8.1; Specification 22; Specification 26 | **NOT ASSESSED** | Actual object-store, provider/subprocessor, event/queue, export, replica and backup inventories; copy-to-source mapping; location and access evidence; deletion/restore behavior. No such inventories have been reconciled. |
| SLG-08 — Constraint and concurrency design | Each applicable invariant has a selected enforcement point, exact constraint/transaction/locking pattern, deterministic conflict behavior, and negative test ID for the chosen database engine. | Specification 29 §§5.7–5.7.1 | **NOT ASSESSED** | Versioned ERD and constraint catalogue; transaction/lock protocol; database-engine-specific tests for uniqueness, idempotency, stale versions, concurrent claims and atomic outbox behavior. |
| SLG-09 — Migration readiness | Every migration is versioned, reviewed, deterministic, retry/partial-completion safe, and declares preconditions, transformation, duration/locking impact, validation, and rollback/forward-fix strategy. Destructive changes have verified recovery and explicit approval. | Specification 29 §5.5; Specification 26 §§1, 3–4 | **NOT ASSESSED** | Actual migration set and ordering; source/target inventory; transformation and reconciliation reports; retry/failure-injection results; approved execution and recovery plan. No migration set has been inspected. |
| SLG-10 — Backup, restore and recovery parity | Backup/restore manifests bind to the exact registry, schema, migration and application versions; recovery occurs in isolation; integrity, tenant boundaries, current privacy/revocation overlays and post-restore checks pass before promotion. | Specification 26 §§8.1, 9.1, 16.2; Specification 29 §§5.2.6, 5.8.1 | **NOT ASSESSED** | Actual backup manifests and dependency inventory; isolated restore-drill artifacts; independent checkpoints/verifier; post-restore reconciliation and promotion approval. Current 33 lifecycle recovery checks remain UNASSESSED. |
| SLG-11 — Verification and evidence freshness | Every applicable registry row and schema invariant links to stable executable test IDs and results bound to the exact schema, migration, policy and build versions; failed, stale, blocked or unrun evidence remains open. | Specification 29 §§5.7, 5.8.1–5.8.2; Specification 30 §5.0.1; this register §8.1 | **BLOCKED** | Test suite/version, environment/build digest, execution ID, result, artifact/log reference and independent verifier. All 33 lifecycle crosswalk rows currently say REFERENCES ONLY; PRR/WFC references are not test results. |
| SLG-12 — Registry/release binding and approval | A machine-reviewable registry snapshot is immutable and digest-addressable; the release manifest binds it to the exact migration set, application build, API/event versions and test evidence. Required owner/security/privacy reviews and bounded approval are recorded. | Specification 29 §§5.8.1–5.8.2; Specification 03 §4.1; Specification 04 DQ-011 | **NOT ASSESSED** | Candidate registry export and digest; physical-object diff; release manifest; version-mismatch rejection test; named accountable approver and reviewer decisions. No candidate release manifest or schema-lock approval package has been inspected. |

### Schema-lock decision rule

- **No production schema lock or production migration approval while any applicable gate is BLOCKED or NOT ASSESSED.** A gate may be marked NOT APPLICABLE only for a specific requirement, with scope, rationale, reviewer, date and evidence; it cannot conceal an unmapped object or bypass an isolation/privacy safeguard.
- A blocker may be scoped to a particular record family or capability only where the boundary is technically enforceable. The affected data path must remain disabled or isolated; a project note or UI-only restriction is insufficient.
- A PASS must identify the exact schema/registry/migration/build versions and evidence artifacts reviewed. Approval of a document, creation of a matrix, or a successful commit is not implementation or test evidence.
- This matrix is a readiness assessment, not a schema design, migration, legal approval, production release approval, or proof of a completed physical inventory. Reassess it whenever the candidate schema, registry, migration set, policy, provider topology or release changes.

## 8.3 Repository implementation-artifact inventory

**Inspection date:** 2026-12-09  
**Repository/ref inspected:** `kalaabalb/pharmalink`, `main`  
**Observed branch head:** `7682ec7547ce134fd5b48c6578361691d6150972`  
**Method:** GitHub recursive Git tree listing, followed by direct reads of the root README and documentation index. This is a repository-tree inventory, not a local checkout, build, dependency resolution, or runtime inspection.

### Observed repository contents

The recursive tree returned **33 tracked files**: one root `README.md` and 32 files under `docs/`. The documentation set comprises the 30 numbered draft specifications, the documentation index, and the physical-record reconciliation register. No other tracked paths were present in the returned tree.

| Artifact category | Repository-tree finding | Assessment |
|---|---|---|
| Application source directories/files | None observed | **ABSENT FROM INSPECTED TREE** |
| Database DDL/schema or ORM model definitions | None observed | **ABSENT FROM INSPECTED TREE** |
| Migration tooling/configuration or migration files | None observed | **ABSENT FROM INSPECTED TREE** |
| Automated test source, fixtures, or test configuration | None observed | **ABSENT FROM INSPECTED TREE** |
| Dependency/build manifests (for example package, Python, Go, or Rust manifests) | None observed | **ABSENT FROM INSPECTED TREE** |
| Container/build/deployment configuration | None observed | **ABSENT FROM INSPECTED TREE** |
| CI workflow definitions under `.github/workflows/` | No `.github` path or workflow file observed | **ABSENT FROM INSPECTED TREE** |
| Product and architecture documentation | Root README and 32 documentation files observed | **PRESENT** |

The root README describes the project phase as product discovery/specification and says implementation has not started. The documentation index labels all 30 numbered specifications Draft. These statements are consistent with the inspected tree; neither is evidence about untracked local files, other branches, private repositories, external build systems, or workspaces not included in this repository/ref.

### Reconciliation consequence

1. There is currently no implementation-side schema, migration, model, or test inventory in the inspected `main` tree to compare with the 33 conceptual shared platform/control-plane families.
2. No physical object can be marked MAPPED, VERIFIED, or test-passed based on this inspection. The existing 33 mapping placeholders remain UNMAPPED.
3. The schema-lock matrix in §8.2 remains the controlling readiness assessment. The repository inventory does not change any gate to PASS and does not authorize schema design, production migration, or deployment.
4. This is an absence finding limited to the inspected branch tree. It is not proof that no implementation exists in another branch, repository, local workspace, external service, or untracked location.
5. When implementation is intentionally started, add the chosen source, schema, migration, test, and CI artifacts to the authoritative repository; then repeat the inventory against a pinned commit and reconcile every persistent object bidirectionally. Do not create placeholder migration or test files merely to make the inventory appear complete.

**Disposition:** documentation-only repository at the inspected `main` revision; implementation artifact reconciliation is **NOT ASSESSED / NOT AVAILABLE**. No source code or domain-specific operational workflow was created or changed in this audit.

## 8.4 Bounded implementation-start boundary

**Assessment date:** 2026-12-09  
**Scope:** generic platform foundations and engineering governance only. This section does not specify, authorize, or expand regulated or domain-specific business workflows.

Implementation start, schema lock, staging verification, and production release are separate approvals. A repository may prepare implementation work without claiming that a production data path is approved. Conversely, a decision to begin bounded engineering work does not waive the architecture, schema, security, privacy, recovery, or release gates.

### 8.4.1 Current decision dependencies

| Dependency | Current evidence/status | Consequence for implementation |
|---|---|---|
| Technology baseline (DQ-002) | Deferred; backend, client, database and deployment choices remain open | **BLOCKS application-code baseline.** Do not select a framework, runtime, database, or hosting model implicitly through scaffolding or generated code. |
| Tenant-isolation model (DQ-004) | Deferred; no approved enforcement strategy or adversarial test evidence | **BLOCKS tenant-scoped persistence and authenticated tenant data paths.** A UI filter or request parameter is not an isolation control. |
| Data location/hosting posture (DQ-003) | Evidence pending | **BLOCKS deployment or processing of real personal/tenant data** to an unverified destination. |
| First-release scope (DQ-001) | Evidence pending | **BLOCKS enabling product capabilities or claiming a launch baseline.** Generic engineering preparation may proceed within this boundary. |
| Physical mapping and schema-lock evidence (DQ-011) | Evidence pending; 33 conceptual infrastructure families remain unmapped | **BLOCKS production schema lock and production migration approval.** |
| Verification evidence (DQ-015) | Evidence pending; references-only crosswalk, no implementation test runs inspected | **BLOCKS claims of verified lifecycle controls or release readiness.** |
| Recovery evidence (DQ-014) | Evidence pending; all 33 lifecycle recovery checks remain unassessed | **BLOCKS production recoverability claims and production release approval.** |
| Operational ownership (DQ-010) | Evidence pending | **BLOCKS production enablement** until named accountable coverage and exercised runbooks exist. |

### 8.4.2 Work permitted before an application stack is approved

The following are preparation activities, not application implementation and not approval to process real data:

- Maintain technology-neutral requirements, threat scenarios, architecture decision records, data-flow questions, and acceptance criteria.
- Define the engineering change-control process, code-review expectations, evidence naming, version pinning, and release-record templates.
- Prepare a stack evaluation using documented requirements, team capability, support lifecycle, security maintenance, testability, deployment/data-location constraints, and total operating cost.
- Prepare generic test scenarios for authentication/session boundaries, authorization denial, tenant separation, audit integrity, idempotency, event replay, backup/restore and failure handling without prescribing domain-specific operations.
- Inspect and reconcile repository contents, documentation consistency, and decision dependencies.

These activities may be recorded in documentation. They must not be represented as a working service, executable security control, tested database invariant, or production-ready capability.

### 8.4.3 Conditions for a bounded non-production engineering start

A bounded implementation task may be proposed only after all of the following are recorded for its exact scope:

1. **Approved technology baseline:** DQ-002 has a versioned decision approving the required runtime, application architecture, database choice if persistence is involved, development/test tooling, and deployment assumptions.
2. **Approved security boundary:** the relevant threat model, identity/session approach, authorization enforcement boundary, secrets handling, audit requirements, and tenant-isolation design are reviewed. Any task touching tenant data must have DQ-004 resolved for that data path.
3. **Explicit non-production boundary:** environments, synthetic-only fixtures, test identities, secrets, network exposure, and prohibited real-data sources are documented and enforceable.
4. **Task-level contract:** the task names its owning specification and requirement versions, allowed scope, exclusions, dependencies, acceptance criteria, negative tests, migration impact, and rollback/recovery expectations.
5. **Verification path:** executable tests and CI expectations are defined for the chosen stack. A test plan is not a passing test result.
6. **Accountability:** the task owner, reviewer, security reviewer where material, and evidence verifier are assigned according to the applicable separation rules.

Passing these conditions permits only the named non-production task. It does not approve the full application, a production schema, real personal/tenant data processing, or any excluded capability.

### 8.4.4 Work that remains blocked

Until its separate gate is passed, do not:

- lock or deploy a production schema, execute production migrations, or claim a physical record family is mapped or verified;
- connect non-production code to real tenant/personal data or unapproved provider destinations;
- enable tenant-scoped reads/writes before the selected isolation design is enforced and adversarially tested;
- expose privileged support, administrative, or cross-tenant access paths without approved scope, least privilege, audit, revocation, and independent verification;
- claim event delivery, offline synchronization, backup, restore, deletion, retention, or incident response is operational merely because a specification or placeholder exists;
- enable product/domain-specific or regulated capabilities through generic platform scaffolding.

### 8.4.5 Promotion sequence and evidence

| Stage | What it authorizes | Minimum evidence | What it does not authorize |
|---|---|---|---|
| Preparation | Documentation, evaluation and test-design work | Versioned requirements, decision records and scope boundary | Application code or data processing |
| Bounded non-production implementation | Named engineering task in isolated development/test environments | Conditions in §8.4.3; pinned source revision; synthetic-data boundary; executable task tests | Production schema lock, real data, staging or customer use |
| Schema lock | Exact schema/registry/migration baseline for the approved scope | All applicable §8.2 gates PASS or justified, approved N/A; exact version/digest; accountable approvals | Staging or production deployment |
| Staging verification | Exact candidate in isolated staging | Canonical Specification 11 gate record; isolated data boundary; test, security, migration and recovery evidence | Production data or customer traffic |
| Production release | Exact approved artifact/configuration/migration combination and scope | Canonical release-gate record, operations ownership, privacy/legal/security approvals as applicable, verified recovery and rollback | Any capability outside the approved scope |

No stage is implied by completion of the previous stage. A changed source commit, schema, migration, policy, provider, environment, or evidence version invalidates the relevant approval until re-evaluated under the owning gate.

**Current disposition:** preparation/documentation work is permitted. A bounded application-code baseline is **BLOCKED** pending the approved technology and security/tenant-isolation decisions. Production schema lock, real-data processing, staging and production release remain separately gated. This boundary does not approve any domain-specific operational workflow.

## 8.5 Technology and architecture evaluation protocol

**Assessment date:** 2026-12-09  
**Decision linkage:** DQ-002 (technology baseline), DQ-004 (tenant isolation), DQ-003 (hosting/data location), DQ-005 (event/realtime and queue architecture), DQ-006 (service/capacity/recovery objectives).  
**Authority:** This is an evaluation method, not a technology decision, procurement approval, architecture approval, or implementation authorization. Specification 29 §13 remains the technology decision inventory; Specification 03 §4.1 remains the decision lifecycle authority.

### 8.5.1 Evaluation rules

1. Evaluate only against an explicitly versioned release scope and its approved requirements. An option cannot be scored against imagined future scope.
2. Record evidence for each material claim. Vendor marketing, popularity, benchmark claims without reproducible conditions, and developer preference are not sufficient evidence.
3. Separate hard eligibility gates from comparative scoring. A high aggregate score cannot compensate for a failed mandatory security, privacy, data-location, integrity, recovery, or operational gate.
4. Score only after comparable evidence is available. Use **0 = no evidence / not evaluated**, **1 = materially inadequate**, **2 = weak with major gaps**, **3 = meets the stated requirement**, **4 = exceeds the requirement with evidence**, and **5 = strong evidence under representative conditions**. A zero is not a neutral score; it means the option is not yet comparable.
5. Record confidence separately from score: **High** (direct, reproducible project evidence), **Medium** (credible evidence with limited project validation), or **Low** (assumption, vendor assertion, or indirect evidence). Low-confidence claims cannot close a hard gate.
6. Do not compare unlike options using different workloads, versions, environments, cost horizons, or assumptions. Preserve test scripts, configuration, versions, result artifacts, and reviewer identity.
7. Document trade-offs, rejected alternatives, switching cost, lock-in, failure modes, and the conditions that would trigger reconsideration.
8. If a candidate fails a hard gate, mark it **Ineligible for this scope** regardless of weighted score. If evidence is missing, mark it **Not assessed**, not Pass.
9. The proposed weights below are an initial evaluation aid only. The accountable decision owner and required reviewers must approve or revise the weights before scoring begins. No score or preferred option is currently recorded.

### 8.5.2 Proposed cross-cutting scorecard

| Criterion | Proposed weight | Evidence to collect |
|---|---:|---|
| Security and privacy engineering | 20 | Supported security lifecycle; secure defaults; authentication/session controls; authorization integration; vulnerability response; encryption/key integration; auditability; privacy/data minimization support; independent security findings |
| Data integrity and transaction semantics | 15 | Transaction isolation and consistency behavior; constraints; uniqueness; concurrency control; idempotency; migration safety; backup/restore compatibility; failure-injection results |
| Tenant-isolation enforceability | 15 | Clear trusted-context model; enforcement coverage across API, persistence, workers, exports, caches and events; negative cross-tenant tests; operational and restore implications |
| Reliability and operational recoverability | 15 | Failure modes; observability; deploy/rollback behavior; backup and restore; incident tooling; queue/event recovery; support model; operational burden |
| Maintainability and team capability | 10 | Existing team competence; learning and hiring burden; ecosystem quality; documentation; testing ergonomics; upgrade path; maintainership and support horizon |
| Performance and constrained-device/network behavior | 10 | Reproducible measurements on representative devices, network conditions and workload; memory/CPU use; latency; reconnect behavior; client battery/rendering cost |
| Total cost of ownership | 10 | Comparable 12/36-month cost model covering hosting, data transfer, storage, backups, observability, support, engineering time, licensing and growth assumptions |
| Portability and exit capability | 5 | Exportability; standard interfaces; data portability; infrastructure-as-code; migration path; provider-specific coupling; tested exit/recovery procedure |
| **Total** | **100** | Weights remain proposed pending approval |

Weighted score, if approved, is calculated as the sum of (criterion score ÷ 5 × criterion weight). Report the raw score, confidence, hard-gate results, evidence gaps and dissenting review comments together. Do not publish a single winner without those qualifications.

### 8.5.3 Mandatory eligibility gates

Each candidate must be assessed against the gates relevant to its role. A failed or unassessed applicable gate prevents selection for the affected scope.

| Gate | Required outcome | Evidence / owner role |
|---|---|---|
| G-TECH-01 Security support | Supported release with a credible vulnerability and patch process for the intended service lifetime | Version/support policy and security review; technical owner + security reviewer |
| G-TECH-02 Privacy and data location | Intended data flows, storage, logs, backups, support access and subprocessors have known destinations and pass required review | Data-flow/location register and qualified review; privacy/data owner |
| G-TECH-03 Authorization integration | The option supports server-enforced authorization and revocation at every relevant access path | Threat model, architecture proof and negative tests; security owner |
| G-TECH-04 Tenant isolation | Selected design has explicit ownership enforcement and demonstrated negative isolation tests before tenant data paths are enabled | DQ-004 decision and test evidence; architecture + security owners |
| G-TECH-05 Integrity and recovery | Transaction, migration, backup and restore semantics can satisfy the approved data-class requirements | Representative tests and recovery evidence; data + operations owners |
| G-TECH-06 Operational viability | A named operating function can monitor, patch, recover and support the option within approved capacity/cost | Runbook exercise, staffing/coverage and cost evidence; operations owner |
| G-TECH-07 Provider exit | Data and configuration can be recovered or migrated within approved continuity and legal constraints | Export/restore or exit rehearsal; architecture + data owners |
| G-TECH-08 Scope fit | Candidate supports the approved release requirements without silently enabling excluded capabilities | Versioned scope-to-capability mapping; product owner |

A gate may be marked **Not applicable** only with a written scope-specific rationale and approval by the accountable role. “Not assessed” is not equivalent to “Pass”.

### 8.5.4 Decision-specific comparison worksheets

Complete a separate comparison for each decision row in Specification 29 §13. Do not collapse all choices into one vendor or framework ranking.

| Decision area | Minimum candidates to compare | Decision-specific evidence |
|---|---|---|
| Application architecture | Modular monolith; selectively separated services | Atomic transaction needs, module ownership, deployment/failure boundaries, team size, service-operation burden and measured scaling needs |
| Backend runtime/framework | At least two viable supported options from the team's maintainable shortlist | Security support, dependency health, type/validation model, testability, performance under representative load, hiring/maintenance capacity |
| Client architecture | Responsive web/PWA; native or cross-platform only if an evidenced requirement warrants it | Target device/browser coverage, offline boundary, accessibility, update distribution, constrained-network behavior and support burden |
| API style | REST/JSON; typed RPC; hybrid only where justified | Client interoperability, contract tooling, authorization semantics, streaming/reconnect requirements, versioning and observability |
| Database | PostgreSQL candidate and at least one credible relational alternative | Required constraints, isolation/concurrency, migration tooling, operational expertise, managed availability, backup/restore, regional availability and comparable cost |
| Tenant isolation | Shared tables with tenant keys; schema per tenant; database per tenant | Threat model, enforcement coverage, cross-tenant negative tests, connection pooling, scale, restore/export, operational complexity and cost |
| Realtime transport | WebSocket; server-sent events; managed realtime | Authorization freshness, reconnect, replay/gap recovery, browser/mobile constraints, network behavior, cost and provider exit |
| Job/event transport | Database-backed outbox worker; managed queue/broker | Delivery guarantees, ordering, duplicate handling, retry/dead-letter behavior, throughput, recovery, monitoring and operational ownership |
| Object storage | Self-managed only if justified; qualified managed/S3-compatible candidates | Data location, encryption, access controls, lifecycle/deletion, malware scanning integration, backup, egress and exit |
| Hosting and region | Only providers/regions with verifiable location and contractual evidence | Primary/replica/backup/log/telemetry/support locations, transfer review, availability, latency, support, recovery and full cost |
| Search and reporting | Database-native search initially; dedicated search only with measured need | Language relevance, query scale, freshness, privacy, indexing/rebuild, data-copy lifecycle and operating cost |
| Monitoring and tracing | Viable managed and self-operated approaches | Sensitive-data redaction, access controls, retention, export, alert delivery, region, cost and operational ownership |

The candidate list is a comparison floor, not a requirement to select a named vendor or deploy every component. A simpler option may be preferred when it meets the approved requirements with lower operational risk.

### 8.5.5 Required decision package

Before DQ-002 can move from Deferred to Approved for a bounded architecture scope, the durable decision package must include:

- Decision ID, version, question, exact release scope, exclusions, and source requirement versions.
- Named accountable decision owner, technical author, required security/privacy/operations reviewers, and independent verifier where required.
- Candidate list and reasons for inclusion/exclusion.
- Approved scorecard weights and scoring definitions.
- Candidate-by-candidate scores, confidence, hard-gate results, evidence references, test conditions and results.
- Architecture diagrams and data-flow/location maps appropriate to the selected scope.
- Threat-model findings, tenant-isolation decision linkage, failure/recovery analysis and operational ownership.
- Comparable 12/36-month cost model with assumptions and sensitivity analysis.
- Rejected alternatives, trade-offs, portability/exit plan, reversibility and switching cost.
- Decision, rationale, consequences, effective date/version, review trigger, expiry/reopen conditions and approval evidence.
- Exact downstream specifications, registries, tests and release gates requiring updates.

A framework selection alone does not close DQ-003, DQ-004, DQ-005, DQ-006, DQ-010, DQ-011, DQ-014 or DQ-015. Each remains governed by its own evidence and closure condition.

### 8.5.6 Evaluation sequence

1. Confirm the first-release scope and exclusions through DQ-001; do not score against an unapproved scope.
2. Collect team capability, representative user/device/network assumptions, expected workload, operating constraints and cost inputs. Mark unsupported assumptions explicitly.
3. Approve the scorecard weights and shortlist with the accountable decision owner.
4. Run a paper evaluation to eliminate options that clearly fail hard gates; do not use paper review to claim a gate passed.
5. Build only isolated, synthetic-data evaluation spikes when needed to answer a specific decision question. Do not connect them to production data or enable excluded business capabilities.
6. Execute comparable tests, preserve evidence and independently review material security, data-location, integrity and recovery claims.
7. Record the decision under Specification 03 §4.1, update DQ-002 and all affected specifications, and obtain bounded approval.
8. Reassess when scope, workload, provider terms, security support, legal interpretation, team capability or operating cost materially changes.

**Current disposition:** evaluation criteria and evidence protocol are now documented; no candidate has been scored, no weights have been approved, and no technology has been selected. DQ-002 remains Deferred. DQ-004 and all other linked gates retain their existing statuses. This section does not authorize application implementation, production schema lock, real-data processing, or capability activation.

## 8.6 First-release scope decision evidence audit (DQ-001)

**Assessment date:** 2026-12-09  
**Decision:** DQ-001 — first-release cohort, geography, and included management capabilities.  
**Scope of this audit:** governance readiness and generic platform boundaries only. This section does not define, validate, or authorize medicine-related, regulated product, procurement, dispensing, sales, distribution, or other domain-operational capabilities.

### 8.6.1 Evidence observed in the repository

The inspected main branch contains a Draft Specification 25 that proposes a first-release candidate and lists evidence expected for a launch decision. Its own status states that the candidate is not approved for implementation. The current DQ-001 register row requires observed workflows, representative user research, a selected launch geography, and an explicit Included/Conditional/Deferred capability list.

The following evidence was not found in the repository material inspected for this audit:

| Required evidence | Repository finding | DQ-001 consequence |
|---|---|---|
| Defined launch cohort and establishment category | No approved cohort decision recorded | Open |
| Selected launch geography | No approved geography decision recorded | Open |
| Representative user research | No research protocol/results or validated user-session evidence identified in the inspected repository | Open |
| Observed workflow evidence | No linked observation records or approved evidence package identified | Open |
| Product-owner-approved capability classification | Specification 25 remains Draft and its candidate table is explicitly a proposal | Open |
| Product-owner decision record | No versioned DQ-001 approval record identified | Open |
| Named pilot participants and operating commitments | No approved pilot roster or support commitments identified | Open |
| Release exclusions and enforcement evidence | Candidate exclusions are described in draft prose; no deployed enforcement evidence exists in the inspected repository | Open |

This is a repository evidence finding, not proof that research or commitments do not exist elsewhere. Any external evidence must be supplied, versioned, reviewed for provenance and scope, and linked into the decision record before it can close a row.

### 8.6.2 Safe interim scope boundary

Until DQ-001 is approved, no product launch cohort, geography, commercial commitment, or domain-operational capability is approved.

For bounded planning, generic platform foundations may be evaluated independently: repository governance, identity and session architecture, organization membership concepts, generic role/permission administration, privacy/security controls, audit integrity, accessibility, deployment separation, and recovery governance. Even these are not authorized for application-code implementation until the relevant DQ-002, DQ-003, DQ-004 and task-level conditions in §8.4 are met.

All product-specific and regulated operational capabilities remain excluded from this interim boundary. Their requirements must not be converted into code, test fixtures, user journeys, seeded records, external integrations, or enabled navigation as a side effect of generic scaffolding. A future decision requires its own qualified review and separate authorization; this audit provides neither.

### 8.6.3 DQ-001 closure package

The accountable product owner must provide a versioned decision package containing:

1. A bounded problem statement describing the user group and operational problem at a non-sensitive, non-operational level.
2. The launch geography and cohort definition, with the source and date of supporting evidence.
3. A research-method record: participant selection rationale, consent/notice approach, interview or observation protocol, dates, synthesized findings, limitations, and reviewer.
4. A traceable evidence index linking each material requirement to an observed need or explicitly documented assumption.
5. An explicit capability register with **Included**, **Conditional**, or **Deferred** status, accountable owner, dependency, enforcement method, and acceptance gate for each approved generic platform capability.
6. A clear exclusions register stating that no excluded or unreviewed domain-operational capability may be exposed through UI, API, background work, integrations, marketing, or onboarding.
7. Pilot operating assumptions: device/connectivity context, training/support expectations, feedback process, data-handling boundary, and exit criteria.
8. Product-owner approval, required security/privacy/accessibility/operations reviews, decision version, effective date, known residual risks, and review trigger.

Evidence must distinguish direct observation from participant opinion, inferred need, secondary research, and unvalidated assumption. A completed template without source evidence does not close DQ-001.

### 8.6.4 Decision and promotion rule

DQ-001 may move from **Evidence pending** only when the closure package is complete, independently reviewed for traceability and internal consistency, and explicitly approved by the accountable product owner. Approval must bind the exact capability-register version and launch cohort. Any material change to cohort, geography, scope, legal interpretation, or operating model requires impact review and, where material, a new decision version.

DQ-001 approval does not close DQ-002 through DQ-015, approve a production architecture, establish legal permission, authorize real-data processing, or satisfy staging/production release gates.

**Current disposition (reconciled 2026-12-13):** DQ-001 is split into product-direction decisions and customer/release evidence; the former must not be treated as blocked by the latter.

- **Resolved product direction:** Pharmalink is an independently owned product intended for multiple future customer organizations. The product owner is the authority for product direction. The intended initial market is Ethiopia. The intended commercial model is reusable multi-tenant SaaS with strict server-enforced organization separation. These are product-owner directions, not evidence of implementation, legal clearance, a customer commitment, or production readiness. The repository records this ownership clarification in the documentation index.
- **Bounded current engineering scope:** generic platform foundations only. This does not authorize or include medicine/product, procurement, dispensing, inventory, sales, payment, distribution, clinical, or other domain-operational capabilities. Such capabilities remain excluded from implementation under the current project boundary.
- **Still evidence pending:** a named first customer cohort, customer-specific workflows, representative customer research, pilot participants/commitments, and a commercial launch decision. These are not prerequisites for the product owner to define the independent product direction or for separately authorized generic engineering work.
- **Specification status:** Specification 25 remains Draft. No customer pilot, commercial launch, or production capability is approved by this clarification.

DQ-001 therefore remains **Evidence pending** for customer/release validation, but its product-ownership and intended-market assumptions are no longer open questions. Generic platform work must be evaluated against its own bounded task conditions and the relevant architecture, security, privacy, tenant-isolation, and verification gates; it must not be blocked solely because a future customer has not been appointed. This clarification does not authorize domain-operational implementation, real-data processing, schema lock, deployment, or production release.

## 8.7 Generic platform foundation dependency audit

**Assessment date:** 2026-12-09  
**Scope:** identity, organization membership, generic authorization, audit integrity, privacy controls, environment separation, and operational foundation dependencies.  
**Exclusion:** This audit does not specify or authorize medicine/product, procurement, dispensing, inventory, sales, payment, distribution, clinical, or other domain-operational workflows. It does not authorize application implementation.

### 8.7.1 Dependency order

The order below is a dependency sequence for planning and evidence collection, not a claim that any component exists or is approved.

| Order | Foundation | Depends on | Required decision/evidence before implementation | Current disposition |
|---:|---|---|---|---|
| 0 | Scope and governance boundary | Approved bounded task scope and exclusions | DQ-001 evidence/decision for product scope; task-specific non-production boundary under §8.4; accountable owner and reviewer assignments | BLOCKED for application baseline; preparation only |
| 1 | Technology and environment baseline | Order 0 | DQ-002 approved technology decision; DQ-003 verified environment/data-location posture for any personal data; isolated development/test environment and secret-handling design | BLOCKED |
| 2 | Global person/account identity | Orders 0–1 | Identity subject and lifecycle ownership; account recovery, authentication-factor, session and device model; privacy purpose/minimization; global closure versus tenant membership separation | NOT READY; design evidence incomplete |
| 3 | Organization/tenant boundary | Orders 0–2 | DQ-004 approved isolation model; explicit tenant ownership/context derivation; legal-entity versus workspace concepts; cross-tenant negative-test strategy | BLOCKED |
| 4 | Membership and invitation lifecycle | Orders 2–3 | Invited/active/suspended/revoked/expired transitions; invitation binding and expiry; membership revocation; historical actor continuity; owner succession/recovery authority | NOT READY; policy and authority decisions incomplete |
| 5 | Role, permission and resource authorization | Orders 2–4 | Stable permission vocabulary; server-side policy evaluation; resource/branch scope; default-deny rules; separation of duties; grant/revocation and policy-version semantics | BLOCKED pending approved policy and tenant enforcement |
| 6 | Session/token revocation and privileged access | Orders 2–5 | Defined revocation objective; refresh/session invalidation; re-authentication policy; support/break-glass purpose, approval, expiry and review; tested revocation path | BLOCKED pending DQ-010 and security decisions |
| 7 | Audit integrity and security evidence | Orders 1–6 | Event schema and actor attribution; trusted timestamps/correlation; append/correction model; audit access controls; redaction; retention and evidence verification | NOT READY; audit physical mapping and lifecycle evidence incomplete |
| 8 | Privacy lifecycle controls | Orders 2–7 | Approved purposes and classification; notice/rights workflows; controller/processor and data-location decisions; retention schedule; deletion/hold/restore ordering | BLOCKED for personal-data processing pending DQ-003 and DQ-007 |
| 9 | Environment, workload identity and secret lifecycle | Orders 1 and 7–8 | Separate development/test/staging/production trust domains; non-human identity inventory and owner; least privilege; credential rotation/revocation; redaction and deployment controls | NOT READY; provider and operations evidence incomplete |
| 10 | Operations, monitoring and recovery assurance | Orders 1–9 | Named operational coverage; service inventory; alert and incident runbooks; DQ-006 objectives; DQ-014 restore evidence; DQ-015 executable verification evidence | BLOCKED for production |

### 8.7.2 Cross-foundation invariants

The following must hold across every future implementation slice. They are acceptance requirements, not evidence that controls have been implemented:

- A person identity is distinct from an organization, membership, role grant, branch assignment, or professional/establishment evidence record.
- Tenant context is derived from authenticated, active membership and verified server-side. A client-supplied tenant or branch identifier is a selector at most, never proof of access.
- Authorization is evaluated for the requested action, resource, scope, current membership, policy version and resource state at execution time. Missing, stale, revoked, expired or ambiguous context fails closed.
- Revoking membership or a permission grant must invalidate the relevant sessions, tokens, subscriptions, queued work and cached authorization within an approved measurable objective.
- Global account closure and tenant membership revocation are separate workflows. Neither silently deletes tenant-owned records or rewrites historical actor attribution.
- Platform administration and support do not receive implicit access to tenant records. Exceptional access must be exact-purpose, scoped, time-limited, approved, logged, reviewable and revocable.
- Audit evidence records actor/system identity, action, target, tenant scope, time, outcome, reason and correlation reference while minimizing sensitive payloads. Ordinary correction paths cannot erase or rewrite the evidence of prior actions.
- Development, test, staging and production have separate credentials, data boundaries and workload identities. Synthetic fixtures are the default outside production.
- Personal-data processing is not enabled until purpose, minimization, notices, location, processor, retention, rights and incident controls have the required approvals.
- Security and privacy controls apply to APIs, background jobs, event subscriptions, exports, files, caches, logs, analytics and operational tooling—not only interactive screens.

### 8.7.3 Minimum dependency evidence package

Before any generic platform foundation task is proposed for bounded non-production implementation, its task record must identify:

1. Exact requirement/specification versions and the foundation row(s) it implements.
2. The upstream dependency rows that are already approved, and evidence references for each.
3. The applicable DQ and schema/release gates, with status copied from the authoritative risk register rather than inferred.
4. Threat scenarios, trust boundaries, data classification and synthetic-data constraints.
5. Positive and negative acceptance cases, including cross-tenant, cross-organization, revoked-session, stale-grant, privilege-escalation and unauthorized-support-access cases where relevant.
6. Audit events and privacy effects, including log redaction and evidence retention dependencies.
7. Migration, rollback, recovery, observability and operational ownership implications.
8. Named task owner, reviewer, security/privacy review applicability, and independent evidence verifier.

A design document, mock, generated fixture, or passing unit test in isolation cannot prove tenant isolation, revocation effectiveness, audit integrity, or production recoverability. Claims require evidence at the actual enforcement boundary and exact version being reviewed.

### 8.7.4 Current readiness result

- **Preparation permitted:** requirements reconciliation, threat-model review, permission-vocabulary review, architecture decision preparation, synthetic test design, and documentation validation.
- **Application-code baseline:** BLOCKED by unresolved DQ-001/DQ-002 and the relevant security/tenant decisions.
- **Tenant-scoped persistence or data access:** BLOCKED pending DQ-004 and adversarial evidence.
- **Real personal-data processing:** BLOCKED pending DQ-003, DQ-007 and the applicable privacy/security approvals.
- **Production enablement:** BLOCKED pending accountable operations, recovery, verification, and release-gate evidence.

This audit does not appoint owners, approve policy, close any DQ item, mark any lifecycle row mapped or verified, or authorize a domain-operational capability. It is a dependency map to guide the next evidence-gathering work.

## 8.8 Identity and membership lifecycle consistency audit

**Assessment date:** 2026-12-09  
**Repository/ref inspected:** `kalaabalb/pharmalink`, `main`  
**Scope:** generic person identity, account state, organization membership, invitations, role-grant lifecycle, revocation and historical attribution. This is a documentation consistency audit, not an implementation or security test. Domain-operational permission catalogs remain outside this audit.

### 8.8.1 Documents and contracts inspected

- Specification 05 §§6, 8–10: account and membership lifecycle, acceptance criteria, and separation between platform membership and professional credentials.
- Specification 20 §§2–4, 6–8, 11.2–11.3, 18–19: tenant identity, organization states, invitation/membership, role assignment, account closure, revocation, workspace authority and data-transfer boundaries.
- Specification 10 §§4–5, 12, 17: authentication/session requirements, authorization, current membership enforcement and audit provenance.
- Specification 22 §§16.1–16.7: global account closure, membership revocation, privacy requests and acceptance criteria.
- Specification 28 §§19.4–20: restore-time revocation/privacy reconciliation and operational revocation assurance.
- Specification 29 §§5.2.1–5.2.4: trusted request context and tenant/branch enforcement contracts.

### 8.8.2 Consistency findings

| ID | Finding | Evidence and consequence | Required resolution |
|---|---|---|---|
| IAM-A01 | Membership state vocabulary is not yet canonical across specifications. | Specification 05 lists invited, active, suspended, revoked and expired. Specification 20 adds accepted/pending activation and restricted. These may describe different lifecycle phases, but no single authoritative state dictionary or mapping is declared. | Publish one versioned membership state model with definitions, terminal/re-entry behavior, transition authority and cross-document mapping. |
| IAM-A02 | Invitation and membership lifecycles are described together but their separate authoritative state machines are not fully normalized. | Specification 20 defines invitation expiry/revocation/supersession rules and separately lists membership states; acceptance is distinct from role assignment. The invitation terminal states and the atomic handoff from accepted invitation to pending/active membership are not consolidated in one transition table. | Separate invitation state from membership state; specify single-use consumption, expiry/revocation races, duplicate acceptance, wrong-identity acceptance and activation prerequisites. |
| IAM-A03 | Account-level states and account-closure operations need a canonical identity lifecycle contract. | Specifications 05, 20 and 22 consistently distinguish global account closure from tenant membership revocation, and distinguish temporary security lock from permanent closure. They do not present one complete global identity state/transition table covering recovery, suspension, deactivation, closure and re-registration. | Define identity/account states and transition guards separately from membership; specify reversibility, recovery authority, duplicate-account handling and effects on credentials/devices. |
| IAM-A04 | Revocation propagation is specified across many channels, but measurable objectives remain unapproved. | Specifications 05, 10, 20 and 28 require session/token, subscription, queued-work, worker, approval and support-grant invalidation. Specification 28 requires per-channel objectives, owners, alerts and evidence; DQ-010 remains Evidence pending and security objectives remain unresolved. | Approve channel-by-channel propagation objectives, authoritative version/epoch semantics, measurement sources, alert thresholds and containment behavior before claiming revocation effectiveness. |
| IAM-A05 | Role/grant versioning and membership versioning need a shared concurrency contract. | Specification 20 §18 requires atomic advancement of relevant membership/grant/security version and durable invalidation intent; Specification 10 §17.1 requires the authorization decision and relevant membership/role version in audit provenance. The shared version ownership, monotonicity, commit ordering and stale-context rejection contract is not consolidated. | Define authoritative version owners and atomic transition boundary; test concurrent grant reduction/revocation against in-flight commits, workers, retries and approvals. |
| IAM-A06 | Cross-tenant identity privacy is a required invariant but needs explicit end-to-end proof. | Specifications 20 and 22 prohibit disclosure of unrelated memberships during account closure; Specification 10 and 29 require tenant-scoped authorization. No inspected implementation exists to prove that recovery, support, account discovery, notifications and closure responses all preserve this boundary. | Add negative test cases for cross-tenant membership enumeration and notification leakage across account recovery, closure, support and audit paths. |
| IAM-A07 | Historical actor attribution is consistently required, but physical identity-reference and retention treatment remains unresolved. | Specifications 05, 10, 20 and 22 require stable attribution without retaining active authentication or indiscriminately retaining personal fields. DQ-007, DQ-011, DQ-012 and DQ-013 remain open; the infrastructure registry reports no verified physical mappings. | Map identity references, audit references, pseudonymization boundaries, retention class, deletion/hold treatment and restore behavior before schema lock. |
| IAM-A08 | Recovery and ownership succession are specified as requirements but lack appointed authorities and operational evidence. | Specification 20 requires owner recovery, disputed-ownership escalation and emergency access; Specification 28 requires runbooks and operational acceptance. DQ-010 and DQ-013 remain Evidence pending. | Name accountable authorities and independent reviewers; define evidence standards, escalation, time limits, post-event review and tested recovery scenarios. |

### 8.8.3 Consolidated generic lifecycle model required

The specifications should be reconciled into separate, linked state machines rather than a single overloaded “user status”:

1. **Person identity/account:** authentication eligibility, temporary security lock, recovery, voluntary deactivation, permanent closure and any approved re-registration process.
2. **Invitation:** created, delivered/pending, accepted, expired, revoked or superseded, with explicit terminal and retry semantics.
3. **Organization membership:** pending activation, active, restricted, suspended, revoked or expired, with a defined distinction between restricted and suspended.
4. **Role/permission grant:** proposed, active, time-limited, reduced/revoked or expired, with delegation authority and effective-time semantics.
5. **Session/device credential:** issued, active, rotated, revoked or expired, bound to identity and current authorization versions.
6. **Recovery/support grant:** requested, approved, active, expired/revoked and reviewed, separately scoped from ordinary membership.

These are proposed lifecycle categories for reconciliation, not an approved schema or final state vocabulary. A transition in one state machine must affect another only through an explicit, auditable contract.

### 8.8.4 Required transition and concurrency test inventory

Before implementation evidence can be accepted, the generic test design must cover at minimum:

- invitation acceptance by the intended identity, wrong identity, duplicate acceptance, expired/revoked invitation and concurrent acceptance;
- role assignment by an actor with insufficient delegation authority, self-escalation, overlapping grants, expiry and revocation;
- one person's memberships in multiple tenants, including revoking one membership while preserving unrelated memberships and sessions;
- account security lock, recovery, voluntary deactivation and permanent closure as distinct operations;
- membership/grant revocation racing with an in-flight request, transaction commit, pending approval, worker retry, scheduled job, subscription and offline command;
- branch-scope removal without unintentionally revoking valid tenant-wide or other-branch grants;
- support/emergency access with independent approval, exact scope, expiry, revocation and post-event review;
- account closure and rights-request processing without exposing unrelated tenant memberships or erasing required historical attribution;
- backup restoration followed by reconciliation of revocations and privacy changes made after the recovery point.

Each eventual test result must be bound to the exact implementation, schema/policy version, environment, execution ID and independently reviewable evidence. This section records test requirements only; no tests were executed.

### 8.8.5 Readiness disposition

- **Documentation work may proceed:** canonical state dictionary, transition tables, authority mapping, event/audit contract reconciliation and synthetic negative-test design.
- **Generic identity implementation:** not approved by this audit; DQ-002 and applicable scope/ownership prerequisites remain open.
- **Membership/authorization data paths:** blocked pending DQ-004 and approved tenant enforcement; DQ-013 owner appointments remain outstanding.
- **Revocation effectiveness claims:** blocked until measurable per-channel objectives and executable evidence exist; DQ-010 and DQ-015 remain open.
- **Physical schema lock:** blocked; DQ-007, DQ-011, DQ-012 and the applicable schema-lock gates remain unresolved.
- **Production account lifecycle:** blocked pending named operational ownership, recovery, privacy and release evidence.

This audit closes no decision, appoints no owner, approves no state vocabulary, and authorizes no application or domain-operational implementation.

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

## 8.9 Draft canonical identity and membership state dictionary

**Assessment date:** 2026-12-09  
**Scope:** generic identity, invitations, organization membership, role grants, sessions/device credentials, and scoped recovery/support grants.  
**Status:** proposed reconciliation artifact only; not an approved state contract, schema, permission grant, or implementation authorization.

### 8.9.1 State-machine separation

The audit finding IAM-A01–IAM-A03 requires separate state machines. The labels below are normalized working terms for review; they do not override the authoritative specifications until the named decision authority approves a versioned contract.

| Aggregate | Proposed states | Meaning and boundary |
|---|---|---|
| Person account | pending_activation; active; security_locked; deactivated; closure_pending; closed | Global authentication eligibility. A security lock is temporary and distinct from voluntary deactivation or permanent closure. |
| Invitation | pending_delivery; pending_acceptance; accepted; expired; revoked; superseded | A one-time offer to join a specific organization with a fixed proposed scope. Acceptance consumes the invitation but does not itself grant active membership or allow scope expansion. |
| Organization membership | pending_activation; active; restricted; suspended; revoked; expired | One person's relationship with one organization. Restricted means only explicitly named permissions/scopes are narrowed; suspended means the membership is temporarily unable to exercise its ordinary grants under an approved policy. Neither changes the global account or unrelated memberships. |
| Role/permission grant | proposed; active; reduced; revoked; expired | A versioned, scoped authorization grant delegated by an authorized actor. The grant cannot exceed the delegator's authority and scope. |
| Session/device credential | issued; active; rotated; revoked; expired | Authentication credential lifecycle bound to one global account and the current relevant security/authorization versions. |
| Recovery/support grant | requested; approved; active; expired; revoked; reviewed | Exceptional, purpose-bound access or recovery authority. It is separate from ordinary membership and must be independently authorized where required. |

### 8.9.2 Cross-aggregate transition rules

| Trigger | Required state change | Must not happen implicitly |
|---|---|---|
| Invitation accepted by intended authenticated identity | Invitation becomes accepted; a separate membership record is created in pending_activation or the explicitly approved activation state | Do not activate an unapproved role, trust a different identity, or reuse the invitation. |
| Invitation expires, is revoked, or is superseded | Invitation becomes terminal in the corresponding state | Do not revoke an already active membership merely because the originating invitation is no longer active. |
| Membership restricted or suspended | Only that membership and its dependent grants/sessions are narrowed or invalidated according to the approved policy | Do not lock the person's global account or affect unrelated organization memberships. |
| Membership revoked or expired | That membership becomes non-authorizing; dependent grants and scoped access are invalidated; revocation intent is durably recorded | Do not delete the global identity, unrelated memberships, or historical actor attribution. |
| Grant reduced, revoked, or expired | The grant's effective authorization version advances and dependent access is re-evaluated | Do not silently modify other grants or rewrite past audit events. |
| Global account security lock | Authentication is blocked for the global identity; active sessions/credentials are invalidated under the approved security objective | Do not represent the lock as a tenant membership decision or erase membership history. |
| Global account deactivation/closure | Authentication is disabled and all memberships/grants are explicitly resolved under the approved closure workflow | Do not cascade-delete tenant records, remove other people's access, or rewrite historical attribution. |
| Session/device credential rotated or revoked | Old credential is no longer accepted; replacement, if any, is separately issued and bound to current versions | Do not allow stale credentials or queued work to regain authority. |
| Recovery/support grant expires or is revoked | Exceptional access ends and dependent sessions/queued work are invalidated; review evidence is retained under its approved class | Do not convert exceptional access into standing platform or tenant access. |

### 8.9.3 Mandatory transition-table fields

Every approved transition must specify: source state; target state; initiating actor class; authorization/delegation rule; subject and tenant scope; preconditions; effective time; concurrency/version condition; atomic writes; emitted durable event or invalidation intent; dependent sessions/subscriptions/queued-work treatment; notification rule; audit evidence; retry/idempotency behavior; rollback or compensating action; appeal/recovery route; retention class; and positive/negative verification cases.

A transition must be rejected when its source state is stale, its actor lacks authority, the target scope is ambiguous, a required independent approval is absent, or the concurrency precondition fails. Retrying the same semantic command must not create a second invitation acceptance, grant, closure, or recovery action.

### 8.9.4 Unresolved semantics requiring decision

- Whether pending_activation is a membership state or a distinct onboarding case linked to membership.
- Whether restricted and suspended are mutually exclusive states or whether restriction is a separately scoped overlay; the state model must avoid ambiguous combinations.
- Whether deactivated accounts can be reactivated, and under what identity-proofing and authority requirements.
- Whether closed identities may ever be re-registered, and how duplicate detection and historical attribution work without exposing unrelated tenant membership.
- The exact role-grant reduction semantics and effective-time rules for scheduled changes.
- The authoritative version/epoch owner and atomic ordering for membership, grant, account-security and session changes.
- Per-channel revocation objectives and evidence, including active requests, workers, subscriptions, caches and restore procedures.
- Named decision owners, transition authorities, independent approvers and evidence verifiers.

No unresolved item is selected by this draft. In particular, it does not invent revocation time limits, retention durations, legal identity-proofing requirements, or recovery authorities.

### 8.9.5 Required next verification package

Before these terms can be promoted into Specifications 05, 10, 20, 22, 28 and 29, prepare:
1. A signed/versioned state dictionary and transition matrix approved by named architecture, security, privacy and product authorities as applicable.
2. A mapping from every existing state label in the affected specifications to the approved canonical term, with deprecated synonyms identified.
3. A transition-authority and separation-of-duties matrix, including owner recovery and exceptional access.
4. A concurrency/version contract with failure and retry semantics.
5. A channel-by-channel revocation objective and measurement plan.
6. Synthetic positive/negative test cases for wrong-identity acceptance, duplicate/concurrent acceptance, cross-tenant privacy, membership isolation, stale grants, account closure, recovery grants and post-restore revocation.
7. Exact-version review evidence and updates to the relevant DQ items; no status changes by implication.

### 8.9.6 Readiness disposition

- **Documentation preparation:** may continue using this draft as a review checklist.
- **Canonical state approval:** pending named authority and review evidence.
- **Identity/membership implementation:** remains blocked by the applicable scope, technology and tenant-isolation decisions.
- **Revocation effectiveness:** remains unverified until measurable objectives and runtime evidence exist.
- **Schema lock and production account lifecycle:** remain blocked by the existing schema, privacy, accountability, recovery and release gates.

This section resolves no IAM finding or DQ item. It does not appoint an owner, approve a state vocabulary, or authorize implementation.

## 8.10 Canonical identity-state reconciliation across Specifications 05, 10, 20 and 22

**Assessment date:** 2026-12-10  
**Repository/ref inspected:** `kalaabalb/pharmalink`, `main`  
**Scope:** generic person/account, invitation, organization membership, role/grant, session/device credential and privacy-request state vocabulary. This is a document-to-document reconciliation; it is not legal review, implementation verification, or approval of the proposed §8.9 dictionary.

### 8.10.1 Source vocabulary and reconciliation

| State domain | Specification 05 | Specification 10 | Specification 20 | Specification 22 | Reconciliation finding |
|---|---|---|---|---|---|
| Person/account | §6 distinguishes account closure from tenant membership; §11 lists pending activation, active, locked, closed | §§4 and 12 require authentication, lock/recovery and revocation but do not define a complete account state table | §§1 and 3.1 distinguish person/account security lock from tenant membership restriction | §§16.1–16.7 distinguish temporary lock, voluntary deactivation, permanent closure and rights deletion/anonymization | **Partial alignment, incomplete canonical vocabulary.** §8.9 proposes a more explicit account lifecycle, but deactivation/closure reversibility and re-registration remain unresolved. |
| Invitation | §6 refers to invited and invitation acceptance | §4 names invitation abuse/rate-limiting controls; no invitation state machine | §6 defines invitation rules and membership labels but does not publish a complete invitation-state table | Rights-request invitations are not the same identity invitation aggregate; no identity-invitation vocabulary is established here | **Gap.** Separate invitation states from membership states and specify delivery, acceptance, expiry, revocation, supersession and single-use consumption. |
| Organization membership | §6 lists invited, active, suspended, revoked, expired; §11 lists invited, active, suspended, revoked | §§5 and 10 require current membership authorization and revoked-access enforcement; no membership state dictionary | §6 lists invited, accepted/pending activation, active, restricted, suspended, revoked, expired | §9.1 distinguishes membership/authorization history; §16.1–16.7 distinguishes membership revocation from account closure | **Material vocabulary mismatch.** Specification 05 uses invited as a membership label while Specification 20 also models invitation acceptance/pending activation. Restricted is absent from Specification 05's tables; expired is absent from its §11 table. |
| Role/permission grant | §3–5 defines role/permission concepts; §6 refers to role grants but no grant lifecycle | §§5, 12 and 17 require current authorization and version provenance; no grant state dictionary | §7 defines role.assign/role.revoke and delegation constraints; no complete grant-state table | §9.1 includes role/grant history and §16.1–16.7 requires explicit resolution on account closure | **Gap.** Proposed, active, reduced, revoked and expired in §8.9 are draft terms only; scheduled/effective-time semantics remain open. |
| Session/device credential | §6 requires session invalidation; §11 does not list a separate session state | §4 requires session/refresh-token protection and revocation; no lifecycle table | §§7 and 18 require change propagation to sessions/subscriptions and queued work; no complete credential state table | §9.1 includes session/device-security records and §16.1–16.7 requires global closure resolution | **Gap.** Credential lifecycle labels and relationship to account/security/grant versions are not canonical. |
| Recovery/support grant | §2 and §5 describe scoped support and separation of duties; §9 leaves emergency-access process open | §§4–5 require recovery and purpose-bound privileged support access; no state table | §8 defines recovery/emergency access requirements and ownership succession; no consolidated grant state table | §16 defines rights-request case/work-item states, which must not be reused as recovery-grant states | **Gap.** Keep exceptional access separate from membership and rights-request case state machines; approval and review authority remain unappointed. |
| Privacy rights-request case | Not an identity or membership state | §9 states privacy lifecycle requirements but defers detailed mechanics | Offboarding/exit is separate from account closure | §§16.8–16.10 define case and per-system work-item lifecycles | **Separate aggregate.** In particular, the repeated “Verification pending” case label in §16.8 is a rights-case phase, not account or membership status. |

### 8.10.2 Contradictions, overlaps and terminology hazards

1. **Invited is overloaded.** Specification 05 §6 and §11 use it in membership state lists, while Specification 20 §6 separately describes invitation acceptance and an accepted/pending-activation membership phase. The approved model must decide whether “invited” is an invitation state only, a compatibility label, or a separately defined pre-membership relationship. It must not remain an ambiguous state shared by two aggregates.
2. **Restricted and suspended are not interchangeable.** Specification 20 §3.1 defines restrictions by subject and scope, while §6 lists restricted and suspended membership states. Specification 05's membership table omits restricted. The final contract must define whether restriction is a membership state or a scoped overlay and must preserve the distinction between narrower permissions and temporary inability to act.
3. **Expired has different possible meanings.** An invitation expiry, membership expiry and grant expiry are separate events with different authorities and consequences. A single generic “expired” event must not cascade across aggregates without explicit rules.
4. **Account lock, deactivation and closure must remain distinct.** Specifications 05 and 20 distinguish account security lock from tenant membership restriction; Specification 22 §16.1–16.7 further separates temporary lock, voluntary deactivation, permanent closure and privacy deletion/anonymization. These are aligned in principle but require one complete transition table and explicit reversibility rules.
5. **Organization, branch, entitlement, evidence and public-participation states are not identity states.** Specification 05 §11 and Specification 20 §§3–5 define independent dimensions. They must not be merged into an account or membership enum.
6. **Rights-request case states are not identity states.** Specification 22 §16.8–16.10 governs case/work-item processing and anti-resurrection controls; these labels must remain separate from account, invitation, membership and recovery-grant lifecycles.

### 8.10.3 Controlled reconciliation actions

Do not directly replace source-specification labels until the canonical vocabulary and transition authority are approved. The next document revision should:

- amend Specification 05 §6 and §11 to distinguish invitation from membership and map every listed membership/account label to the approved state dictionary;
- amend Specification 20 §6 to provide independent invitation and membership state tables, including terminal states and the atomic acceptance handoff;
- add explicit account/session/grant lifecycle references in Specification 10 without duplicating the authoritative state definitions;
- align Specification 22 §16.1–16.7 to the approved global account lifecycle while preserving the separate privacy-rights case and work-item states in §16.8–16.10;
- retain organization, branch, entitlement, credential, public-participation and privacy-case state machines as separate aggregates;
- update affected acceptance criteria and traceability references in the same controlled revision.

### 8.10.4 Readiness and evidence disposition

- **Document comparison:** completed for the sections listed above.
- **Canonical vocabulary:** not approved; §8.9 remains a proposal.
- **Source-specification amendments:** not made because no named decision authority or approved canonical state contract is recorded.
- **Implementation/runtime evidence:** not inspected or available in the repository inventory; no behavior is verified.
- **Decision status:** IAM-A01–IAM-A08 remain open. DQ-002, DQ-004, DQ-007, DQ-010, DQ-011, DQ-012, DQ-013 and DQ-015 retain their existing statuses.
- **Implementation boundary:** no identity, membership, authorization, privacy-request or domain-operational implementation is authorized by this reconciliation.

This section records a bounded cross-document comparison and a controlled change plan. It does not approve state names, transition behavior, retention, legal interpretation, or release readiness.


## 8.11 Generic identity and membership transition-authority matrix

**Assessment date:** 2026-12-10  
**Repository/ref inspected:** `kalaabalb/pharmalink`, `main`  
**Scope:** Generic platform person-account security, invitations, tenant membership, role grants, sessions/devices, recovery/support access, and independent control verification. This matrix reconciles authority language in Specifications 05, 10, 18, 20 and 22. It does not assign named people, approve the proposed state dictionary, or authorize implementation.

### 8.11.1 Authority vocabulary and rules

| Function | Meaning | Evidence required |
|---|---|---|
| Initiator | Authenticated person or approved service that submits a transition request | Stable actor, target, scope, reason, request identity and current authority |
| Approver | Distinct authority that decides whether the requested transition is permitted | Named appointment, policy/version, evidence, decision and separation check |
| Executor | Authoritative service or explicitly appointed operator that commits the transition | Command identity, revalidation, atomic state/version change and durable audit outcome |
| Independent verifier | Reviewer who checks the committed result and supporting evidence without being the requester, approver or executor where independence is required | Verification scope, exact version/result, evidence reference, reviewer and timestamp |

Role labels in the specifications are candidate functions, not appointments. A software service may execute an approved command, but that does not make the service the decision authority. A human operator remains attributable where a service executes a human-authorized action. Automated policy decisions must identify the policy version and accountable owner.

### 8.11.2 Transition-authority matrix

| Transition / command | Initiator | Approver | Executor / accountable system owner | Independent verifier | Separation-of-duties constraint | Current status |
|---|---|---|---|---|---|---|
| Self-registration and invitation acceptance | Person using their own authenticated identity | No discretionary tenant approver for acceptance; invitation must already be valid and addressed to that person | Identity/membership service | Periodic control reviewer for acceptance, expiry and replay evidence | Invitee cannot accept for another identity; acceptance cannot enlarge the invitation's scope | Role candidates described; identity and system owners unappointed |
| Issue, revoke or supersede an invitation | Authorized tenant owner or explicitly delegated administrator | Tenant authority defined by approved membership policy; elevated grants require stronger review | Membership service | Independent reviewer for disputed, exceptional or high-impact invitation cases | Inviter cannot grant beyond their own delegation; revoked/expired invitations cannot be reused | Owner/delegation concept documented; named authority and delegation ceiling unapproved |
| Activate or change ordinary tenant membership | Authorized tenant administrator; invitee completes their own acceptance where required | Tenant authority under approved policy; second-person approval for defined high-impact changes | Membership service | Control reviewer checks target, tenant scope, grant and event/version consistency | No self-activation into elevated authority; requester cannot approve their own exceptional elevation | Candidate roles documented; final approval thresholds and appointments absent |
| Restrict, suspend or revoke one tenant membership | Authorized administrator for that tenant; security authority may initiate a security containment action within its mandate | Tenant authority for ordinary offboarding; designated security authority for compromise containment; legal authority only for its exact lawful direction | Membership/authorization service | Independent reviewer for contested, emergency or broad-impact decisions; routine control sampling otherwise | Tenant authority affects only its own membership; no global account closure or unrelated-tenant access | Scope boundaries documented; named decision owners and review appointments absent |
| Assign, reduce or revoke a role/permission grant | Authorized grant administrator within their delegation | Separate approver for privileged grants, owner changes, or policy-defined high-impact elevation | Authorization service | Independent access reviewer checks effective permissions, scope and audit/version evidence | No grant beyond the initiator's delegation; no self-approval of privileged elevation; grant reduction must not be bypassed by cached sessions | Permission vocabulary exists as Draft; delegation model and approvers unapproved |
| Revoke a person's own session or device | Authenticated account holder for their own session/device | No separate approver for ordinary self-service revocation | Session/device service | Automated evidence check; security reviewer for incident-related cases | User may revoke own credentials, not another person's or another tenant's authority | General security requirement documented; exact session/device authority and execution evidence absent |
| Revoke another person's device/session under tenant control | Authorized tenant administrator only for tenant-scoped device grants; security authority for compromised platform credentials | Policy-defined tenant/security authority | Session/device service | Independent security/control reviewer for privileged or incident actions | Tenant administrator cannot close global identity or revoke unrelated tenant memberships | Partial authority language; global-vs-tenant device boundary needs a canonical contract |
| Lock an account for suspected compromise | Account holder may request; designated security/incident authority may initiate containment | Security authority under an approved incident policy; urgent containment may be followed by independent retrospective review | Identity/security service | Independent security reviewer verifies evidence, scope, restoration decision and revocation | Lock is not permanent closure; containment authority must not silently become account ownership or data-deletion authority | Security concepts documented; named incident authority and review coverage unappointed |
| Voluntary global account deactivation or permanent closure | Authenticated account holder or a legally authorized representative through an approved identity-proofing route | Designated identity/privacy authority confirms request type, authority and applicable exceptions | Identity service executes global authentication/session shutdown and explicit membership/grant resolution | Independent privacy/security reviewer verifies global scope and that no tenant data or historical attribution was improperly erased | A tenant owner cannot close a global identity; executor cannot silently skip unresolved memberships or lawful exceptions | Separation documented in Specifications 20 and 22; identity-proofing policy and named authorities absent |
| Exceptional identity recovery / sole-owner recovery | Claimant submits through a controlled recovery case; support may collect evidence but cannot act as claimant | Independent recovery authority; dual review for high-impact recovery where approved policy requires it | Identity/organization command service after revalidation; no manual owner-field edit | Reviewer independent of claimant, proposed successor, support operator and executor | Support cannot approve and execute the same recovery; claimant/successor cannot approve their own evidence; disputed claims remain on hold | Workflow controls described; no named recovery authority, approved evidence policy or dual-review threshold |
| Workspace ownership transfer | Current verified workspace owner; if unavailable, claimant enters the separate recovery path | Independent authority review where recovery, dispute or evidence validation is required; successor explicitly accepts | Authoritative ownership-transfer service | Independent reviewer verifies atomic transfer, grant revocation, version advance and preserved attribution | Transfer cannot be delegated; requester cannot self-approve exceptional recovery; successor cannot approve own authority evidence | Detailed Draft contract exists; no approved authority appointments or implementation evidence |
| Temporary support access to tenant data | Support operator requests exact case-bound access; customer request may be recorded but is not itself a platform grant | Independent authorized approver, not the requesting operator | Access-grant service enforces exact tenant/resource/action scope, expiry and read-only default | Independent reviewer checks every grant/use and expiry/revocation evidence | Requester cannot approve own access; platform admin or support role alone grants no standing data access | Permission constraints documented; named approvers, access owner and review service unappointed |
| Platform break-glass access | Designated incident commander initiates for an active incident | Independent emergency approver where feasible; if prior approval is impossible, mandatory retrospective independent review | Separate break-glass control service with narrow scope, shortest approved expiry and immediate alert | Independent post-use reviewer, not the operator; incident evidence and actions reconciled | Cannot transfer customer ownership, bypass tenant boundaries, create permanent admin access, or bypass audit | Permission candidate documented; incident authority, emergency policy and review appointments absent |
| Privacy rights request affecting identity records | Verified data subject or authorized representative | Responsible controller/privacy authority determines scope, lawful exceptions and outcome | Designated privacy workflow/system owners execute approved scoped work | Independent completion verifier reconciles active systems, processors, projections and restore controls | Tenant administrator cannot decide platform identity deletion; request handler cannot certify their own unverified completion | Workflow documented; controller allocation, named privacy owner and execution evidence unresolved |

### 8.11.3 Authority conflicts and required resolutions

1. **Owner self-approval:** The organization owner may initiate ordinary tenant administration, but ownership recovery, exceptional ownership transfer, privileged self-elevation and disputed authority require independent review. A current owner role is not a universal approval bypass.
2. **Delegated manager overreach:** A manager's ability to invite members or assign ordinary roles does not imply authority to transfer workspace ownership, close a global identity, approve exceptional recovery or issue platform support access.
3. **Support operator conflict:** Support may collect evidence and coordinate a case. It must not approve and execute the same recovery or tenant-data grant, edit ownership directly, impersonate a customer, or convert a support ticket into proof of authority.
4. **Platform administrator conflict:** Configuration, entitlement and scoped restriction powers do not imply customer-data access, identity recovery, customer ownership decisions or permission to export tenant records. Break-glass remains a distinct incident control.
5. **Global closure versus tenant revocation:** A tenant administrator can revoke only that tenant's membership. Global account closure is an identity-domain decision that resolves all memberships/grants without exposing unrelated tenant relationships.
6. **Requester/approver/executor/verifier collapse:** For high-impact or exceptional transitions, the same person must not occupy incompatible roles. The final policy must define which low-risk routine transitions may be automated and which require a separate human decision and independent verification.
7. **Service identity accountability:** A system executor cannot be the unaccountable owner of a transition. Every automated decision and execution must retain the initiating actor, authorizing decision/policy, service identity, target scope, resulting version and evidence lineage.
8. **Urgent containment:** Emergency security action may need to precede normal approval, but it requires narrow scope, recorded reason, expiry/review trigger and independent retrospective review. It cannot become a permanent exception.

### 8.11.4 Required appointment and evidence package

Before any authority model is approved, record for each applicable function:
- named primary and backup appointment, organizational authority and effective dates;
- exact scope (platform, identity, tenant, branch, resource and action);
- delegation ceiling and prohibited combinations;
- approval threshold, dual-control trigger and emergency exception;
- conflict-of-interest declaration and replacement approver;
- executor/service identity, accountable human owner and tested failure behavior;
- independent verifier and evidence-access boundary;
- audit event, policy/version reference, revocation and appeal route;
- periodic access review, appointment expiry and removal procedure.

A role name, permission row, signed-in account, job title or software capability is not proof of appointment. No person or service should be treated as appointed merely because a proposed matrix names the function.

### 8.11.5 Readiness disposition

- **Document reconciliation:** completed against the cited identity, security, permission, membership and privacy sections.
- **Authority matrix:** proposed and ready for named-owner review; not approved.
- **Appointments:** none evidenced by this repository audit; DQ-013 remains Evidence pending.
- **State vocabulary:** §8.9 remains a draft; §8.10 terminology findings remain open.
- **Policy decisions:** dual-review thresholds, recovery proofing, emergency approval, verifier independence and delegation ceilings remain unresolved.
- **Implementation/runtime evidence:** not inspected or available; no transition behavior, authorization enforcement, audit integrity or revocation timing is verified.
- **Decision status:** this audit closes no DQ item and authorizes no implementation, production schema lock, tenant-data processing or production release.

This section records a generic platform governance matrix only. It does not approve a named authority, legal interpretation, business workflow, state transition, or operational capability.


## 8.12 Session revocation and authorization-version consistency audit

**Assessment date:** 2026-12-10  
**Repository/ref inspected:** `kalaabalb/pharmalink`, `main`  
**Sources compared:** Specification 10 §§4, 18.1–18.5; Specification 18 §13; Specification 20 §18; Specification 22 §§9.2 and 16.1–16.7; and register §§8.9–8.11.  
**Scope:** Generic platform account/session/device and tenant authorization freshness only. This audit does not define or enable domain-specific business permissions or operational workflows.

### 8.12.1 Executive finding

The specifications consistently require current authorization, revocation across synchronous and asynchronous channels, revalidation at consequential commit boundaries, and preservation of committed historical attribution. They also prohibit treating token expiry or cache TTL as sufficient revocation.

They do not yet establish one approved, implementable consistency contract. The principal gap is the absence of an agreed mapping from each authoritative state change to its version/epoch, invalidation scope, propagation objective, stale-read behavior and independently verified evidence. The existing language is a requirement baseline, not proof that sessions or queued work can actually be revoked within a defined time.

### 8.12.2 Cross-specification consistency matrix

| Concern | Specification 10 | Specification 18 | Specification 20 | Specification 22 | Audit finding |
|---|---|---|---|---|---|
| Authoritative dependencies | §18.1 lists account/session, membership, grant, branch/resource, policy, evidence, support and entitlement dependencies | §13 requires current dependency versions | §18 requires relevant membership/grant/security version advance | §16.1 requires global closure to resolve sessions/devices and memberships/grants | Broadly aligned; no canonical dependency registry or owner |
| Version/epoch behavior | Monotonic versions or equivalent invalidation signals | Requires authoritative version/epoch or equivalent | Relevant version advances atomically | No version algorithm | Required property exists; version domains and concurrency contract undefined |
| Cache and active contexts | Full-scope keys; TTL insufficient | Complete actor/tenant/branch/resource/action/policy scope | Durable invalidation/audit intent | No cache contract | Requirement aligned; no measured invalidation behavior |
| API requests and protected reads | Separate propagation objective | Included in revocation scope | New API requests covered | Not separately detailed | Objective and read-consistency guarantee unapproved |
| Sessions and refresh tokens | Revocation mechanism with consistency/propagation bound | Explicitly included | Explicitly included | Prompt credential revocation required at closure | Token/session lifecycle and refresh-token reuse handling incomplete |
| Realtime subscriptions and replay | Reconnect and each replay page re-check scope | Both included | Both included | Not separately detailed | Cursor fencing, in-flight delivery and reconnect evidence unspecified |
| Offline commands and queued work | Reauthorize at receipt and execution | Retries and dead-letter redrive included | Scoped worker identities and revalidation | Not separately detailed | Accepted/unaccepted command semantics and restore behavior need one contract |
| Pending approvals | Revalidate requester/approver and policy | Included | Revalidation required | Not separately detailed | Invalidation outcome and fresh-approval policy remain open |
| External side effects | Reconcile dispatched operations | Same | Same | Not separately detailed | Aligned; provider-specific behavior remains outside this audit |
| Failure behavior | Fail closed for protected mutations if freshness unavailable | Same | Revalidation required | Not separately detailed | Consistent for protected mutations; safe read/draft behavior needs classification |
| Restore/recovery | Recovery epoch and restore tests | Restore/replay tests | Restore after post-backup revocation | Current deletion/restriction overlays | Requirement exists; revocation reconciliation and anti-rollback proof unspecified |
| Objective measurement | Per-channel maximum objective required | Must be approved and measured | Explicit approval and measurement | No objective | No numeric objective or baseline evidence approved |

### 8.12.3 Dependency-to-invalidation coverage

| Authoritative dependency | State changes | Required invalidation scope | Unresolved contract |
|---|---|---|---|
| Global person account | Security lock, deactivation, closure, compromise recovery | All account sessions and refresh credentials; dependent authorization contexts; each membership/grant resolved under its own authority | Account-wide epoch ownership, closure ordering and global propagation bound |
| One tenant membership | Activation, restriction, suspension, revocation, expiry | Only that membership's tenant-scoped sessions, grants, subscriptions, replay and pending work; preserve unrelated memberships | Membership version/epoch and multi-tenant session representation |
| Role/permission grant | Grant, reduction, revocation, expiry, delegation change | Decisions and caches depending on affected grant/scope | Grant-set versioning, delegation lineage and atomic effective-permission recomputation |
| Branch/resource scope | Assignment, removal, boundary change | Affected branch/resource contexts and subscriptions | Parent/child scope propagation and resource-version relationship |
| Device credential | Registration, loss, compromise, revocation | Device-bound sessions, refresh credentials, realtime authorization and device-specific queued work | Device identity versus session identity; shared-device cleanup evidence |
| Action-policy version | Policy activation, withdrawal, correction | Decisions and pending approvals relying on superseded policy | Activation ordering and approval re-review rule |
| Support/recovery grant | Activation, reduction, expiry, revocation | Support sessions, cached access, file capabilities, subscriptions and queued support work | Grant epoch ownership and case-closure coupling |
| Service entitlement | Capability change or suspension | Decisions for capabilities gated by that entitlement | Entitlement-to-permission dependency and effective-time semantics |
| Recovery/security epoch | Account recovery, credential reset, compromise response, restore fencing | Credentials, commands or worker contexts invalidated by recovery | Canonical meaning, issuer, monotonicity and restore anti-rollback behavior |

A single global counter is not assumed sufficient because it could over-invalidate unrelated tenant memberships. Independent counters are not assumed sufficient either: a decision depending on several scopes must detect a change in every relevant dependency. The selected design must prove both isolation and freshness.

### 8.12.4 Consistency rules requiring approval

1. **Canonical dependency registry:** enumerate each versioned dependency, authoritative owner, identifier/scope, incrementing events, persistence boundary, readers and recovery source. Define how a decision captures and compares every dependency it uses.
2. **Monotonicity and concurrency:** define whether increments are transactionally coupled to the underlying state change. Concurrent updates must not lose increments, reuse a version, or expose new state with an old version.
3. **Atomic commit boundary:** define the serialization rule for a protected mutation racing with revocation. Once revocation wins the authoritative boundary, the mutation cannot commit on stale authority. If the mutation commits first, preserve its historical actor and authorize later actions under current state.
4. **Token and session semantics:** distinguish access-token expiry, refresh-token rotation, refresh-token reuse detection, server-side session revocation, device credential revocation and account recovery. A validly signed token must not override newer authoritative revocation state.
5. **Tenant isolation:** one tenant membership change must not invalidate or disclose another tenant's unrelated membership. A global account event may invalidate all sessions while historical tenant memberships remain separately governed.
6. **Cache and realtime fencing:** define maximum stale interval, invalidation acknowledgement, reconnect checks, subscription reauthorization, replay-page reauthorization, cursor invalidation and treatment of messages already in flight.
7. **Asynchronous command fencing:** define command acceptance, commit boundary, initiating actor and authority reference, and checks repeated at execution. Worker identity remains distinct from the initiating human.
8. **Pending approval behavior:** define whether changed requester/approver grant, policy or evidence causes rejection, expiry or return to review. No approval snapshot may silently survive a material authority change.
9. **Failure classification:** enumerate which reads, writes, drafts, reconnects and background operations fail closed, pause or remain safely available when the authorization store, invalidation channel or version source is unavailable or stale.
10. **Restore and rollback protection:** after restore, reconcile restored versions with durable revocation events and current account/membership/grant overlays before serving traffic. Restore must not lower a security version or resurrect a revoked credential, session, subscription, command or support grant.
11. **Objective and evidence:** approve a maximum propagation objective per channel, measurement boundaries, sampling/alert thresholds, outage treatment, environment equivalence and independent verifier. Do not claim instant or zero-delay revocation without measured evidence.

### 8.12.5 Required verification scenarios

Consolidate the overlapping Specifications 10, 18 and 20 test lists into uniquely identified cases covering:

- account-wide lock/closure with multiple tenant memberships;
- revocation in one tenant while another membership remains usable;
- concurrent membership/grant revocation versus protected mutation commit;
- refresh-token rotation, replay/reuse detection, session and device revocation;
- stale access token after authoritative revocation;
- cache hit after grant reduction and invalidation delivery failure;
- realtime subscription during revocation, reconnect after revocation, replay cursor reuse and in-flight event handling;
- offline command before server acceptance, after acceptance but before commit, and during delayed retry;
- pending approval after requester or approver authority changes;
- worker retry, scheduled execution and dead-letter redrive after revocation;
- support-grant expiry while session, file capability or queued task remains;
- authorization-store unavailability and stale replica/read path;
- restore from before revocation followed by current revocation-overlay reconciliation;
- monotonic version behavior under concurrent updates and recovery;
- measured revocation propagation for every approved channel.

Each result must identify test case, requirement/specification version, environment/build digest, execution ID, outcome, artifact/log reference and independent verifier. A prose criterion or mocked unit test alone does not establish production-equivalent revocation.

### 8.12.6 Open decisions and evidence gaps

| Gap | Required decision/evidence | Current disposition |
|---|---|---|
| Canonical version domains and ownership | Approved dependency registry with named owners and authoritative stores | Not assessed / no appointment evidence |
| Increment and transaction semantics | Concurrency design and database-backed race tests | Not assessed |
| Access/refresh token and session lifecycle | Approved token/session contract, rotation/reuse and revocation tests | Not assessed |
| Per-channel propagation objectives | Approved measurable maximums and monitoring thresholds | Evidence pending |
| Cache/realtime invalidation | Invalidation/reconnect/replay contract and measured tests | Not assessed |
| Accepted command and worker semantics | Stable command state/authority snapshot contract and retry tests | Partially specified; implementation evidence absent |
| Restore anti-rollback | Recovery epoch and post-restore revocation reconciliation proof | Evidence pending |
| Failure modes | Approved fail-closed and safe-draft behavior matrix | Not assessed |
| Independent verification | Named security/quality verifier and evidence package | DQ-013/DQ-015 remain open |

### 8.12.7 Readiness disposition

- **Cross-specification comparison:** completed for the cited sections.
- **Requirement alignment:** substantially aligned at principle level; no direct contradiction found in the inspected revocation clauses.
- **Implementation contract:** incomplete. Version-domain ownership, concurrency semantics, token lifecycle, realtime fencing, failure behavior, restore anti-rollback and measurable objectives remain unresolved.
- **Runtime evidence:** none inspected; no revocation latency, session termination, cache invalidation, event fencing, worker rejection or restore behavior is verified.
- **Decision status:** this audit closes no DQ item and approves no database schema, authentication implementation, tenant-data path, production access path or release.

This is a generic security-foundation audit only. It does not add or enable domain-specific business permissions or operational capabilities.


## 8.13 Generic platform audit-event integrity and evidence-chain consistency audit

**Assessment date:** 2026-12-10  
**Repository/ref inspected:** `kalaabalb/pharmalink`, `main`  
**Sources compared:** Specification 10 §§8 and 17.1–17.5; Specification 18 audit-access and permission constraints; Specification 20 identity/membership history and transition requirements; Specification 22 §§9.1–9.2 and privacy-rights execution requirements; Specification 24 §15; Specification 29 §§5.6, 17.1–17.3 and 18; and register §§2.1–2.2, 5.2–5.4, 8.1 and 8.11–8.12.  
**Scope:** Generic platform security, identity, access-governance and audit-evidence integrity only. This review does not define or enable domain-operational pharmacy capabilities.

### 8.13.1 Executive finding

The inspected specifications are substantially aligned on the required audit properties: material committed transitions require durable provenance; local state, audit success, idempotency outcome and outbox intent share a transaction; denial events use a separate durable path; human and non-human actors remain distinguishable; corrections append linked evidence; audit reads and administration are themselves audited; and retention is purpose-bound rather than indefinite.

The documents also correctly distinguish audit evidence from domain event delivery and from authoritative business records. They reject wall-clock timestamps as a causal-ordering mechanism and require independently protected integrity checkpoints because a hash chain alone cannot resist privileged full-history rewriting.

The principal gap is not a missing high-level requirement. It is the absence of an approved, physically mapped and independently verified implementation contract. No deployed audit store, write path, sequence/checkpoint mechanism, key-custody arrangement, archive, retention schedule, access policy, or executable verification evidence was available in the inspected repository. The specification is therefore a strong requirements baseline, not evidence that audit history is tamper-evident or complete.

### 8.13.2 Cross-specification consistency matrix

| Concern | Specification 10 | Specifications 18/20/22 | Specifications 24/29 | Finding |
|---|---|---|---|---|
| Provenance and actor attribution | §17.1 requires typed actor, scope, action, authority, lineage, state and time | Identity and membership history preserve prior actor attribution; privacy controls constrain exposed data | §17.2 requires human, service and delegated identity references | Aligned; physical identity references, owner and retention mapping remain unverified |
| Commit atomicity | §17.2 requires state, audit success, idempotency and outbox in one transaction or proven durable handoff | Transition history must remain attributable | Spec24 §15 and Spec29 §17.1 require the same commit boundary and prohibit fire-and-forget audit | Aligned; no selected database, transaction trace or durable handoff proof |
| Denial and rejected-attempt evidence | §17.2 requires durable bounded security-event ingress | Permission denials and sensitive access require controlled evidence | Spec29 §17.1 requires explicit failure policy and separate ingress | Aligned at principle level; ingress durability, overload and outage behavior untested |
| Append-only and tamper evidence | §17.3 requires append-only application access and independent checkpoint/archive protection | Role and support access must remain purpose/scope limited | Spec29 §§17.1–17.2 require DB permission enforcement, stable IDs, sequence/digest, independent checkpoints and protected archive | Aligned; no actual roles, storage controls, checkpoint custodian or key custody evidence |
| Ordering and time | §17.1 distinguishes server, effective and source time; §17.4 requires gap/anomaly detection | Lifecycle state histories require explainable transitions | Spec29 §17.2 and §18 require authoritative aggregate version/causation ordering, not wall-clock or broker order | Aligned; audit partition/stream sequence semantics and cross-stream ordering contract remain unselected |
| Access and tenant isolation | §17.3 requires purpose-bound audit reads and records audit access | Spec18 and Spec20 constrain tenant/branch authority; Spec22 constrains personal-data exposure | Spec29 §17.2 requires filtering before joins/aggregation and audit evidence for queries, exports and administration | Aligned; physical query paths, index/search isolation and privileged-view controls unverified |
| Retention, hold and deletion | §17.3 delegates event-specific schedule and restore rules to Spec22 | Spec22 §§9.1–9.2 require record-class schedules, holds, copy mapping and restore controls | Spec29 §17.1 requires physical registry entries for partitions, archives, checkpoints and evidence stores | Aligned; no approved audit schedule or complete physical-copy map |
| Recovery and verification | §17.4–17.5 require reconstruction, reconciliation and tests | Spec22 requires current privacy/hold controls on restore | Spec29 §17.3 requires restore/replay tests and independent checkpoint verification | Aligned; no recovery drill or post-restore audit continuity evidence |

### 8.13.3 Audit evidence chain and ordering requirements

The specifications imply distinct ordering domains that must not be conflated:

1. **Authoritative state order:** aggregate version and, where necessary, transition-local event ordinal establish committed state progression.
2. **Causal lineage:** command, parent-command, causation and correlation references connect a human or system action to subsequent execution and delivery.
3. **Audit-store order:** a stable audit event ID and partition/stream sequence or digest support completeness checks within the selected audit storage boundary.
4. **Delivery order:** broker acknowledgement, retry and consumer arrival order describe transport behavior only; they cannot replace source commit order.
5. **Time observations:** server-recorded, effective/business and source-provided times describe different facts. Clock time alone cannot prove causal order.

The architecture must specify how these domains cross-reference one another, how multiple audit entries for one committed transition are ordered, and how legitimate retries are distinguished from missing, duplicate, late or conflicting evidence. It must not invent a global total order where the chosen architecture only guarantees per-aggregate or per-partition order.

### 8.13.4 Controls requiring an approved implementation decision

- **Physical inventory and ownership:** map every audit/security table, partition, archive, checkpoint, evidence-reference store, index/search copy, export, backup and recovery object to owner, scope, classification, lifecycle, access and retention.
- **Write-path guarantees:** identify the authoritative audit-writer boundary, transaction coupling, required-envelope validation, denial-event ingress, separate-store handoff if any, deduplication identity and gap-reconciliation behavior.
- **Append-only enforcement:** prove actual database and service-role permissions prevent update/delete of committed evidence. Separate ordinary application, support, worker, migration, audit-writer and emergency administration privileges.
- **Integrity and key custody:** select the digest/signature/checkpoint design, independent checkpoint destination and custodian, archive protection, key ownership/rotation/revocation, verifier identity and compromise procedure. Document the attacker capabilities not resisted by each control.
- **Sequence and clock semantics:** define sequence scope, allocation at the authoritative commit boundary, concurrency behavior, partition rollover, timestamp source/precision/skew limits, anomaly handling and causal-link validation.
- **Access isolation:** define purpose-bound tenant/platform audit views, filtering before joins and aggregation, search/index isolation, export authorization, break-glass boundaries and audit-of-audit event coverage.
- **Retention and rights handling:** assign approved schedule IDs and versions to each physical copy; define legal-hold authority/review, minimal evidence retention, deletion/anonymization treatment, archive expiry and post-restore control overlays. No universal duration is inferred.
- **Operational monitoring:** define missing-sequence, broken-digest/checkpoint, backlog, duplicate, clock anomaly, unauthorized read/export, retention override and restore reconciliation alerts, with accountable response and evidence preservation.
- **Failure behavior:** decide whether affected high-risk actions are blocked or placed in a restricted mode when audit persistence, checkpoint verification or durable denial ingress is unavailable. A silent fallback to ordinary logs is not acceptable.
- **Independent assurance:** name the accountable owner and independent verifier; bind evidence to exact schema, role grants, build, environment, archive/checkpoint version and recovery set.

### 8.13.5 Required verification scenarios

Create stable test-case IDs and execute against the selected database and production-equivalent roles. At minimum:

- committed state change, audit success, idempotency outcome and outbox intent commit atomically;
- forced rollback leaves no success audit record or success event;
- crash/timeout before and after commit resolves by stable command identity without duplicate success evidence;
- duplicate and reordered delivery is deduplicated without losing source commit lineage;
- missing audit intent, sequence gap, duplicate event ID, broken digest, invalid checkpoint and broken causation reference are detected and escalated;
- unauthorized application, tenant, support and generic worker roles cannot update/delete committed audit rows;
- correction creates a linked new event while preserving the original;
- privileged archive/checkpoint tampering is detected by an independently held verifier/checkpoint;
- actor and delegation attribution survive retries, worker continuation, migration and recovery;
- server/source/effective timestamp skew and implausible source times are handled without false causal ordering;
- tenant and branch filters hold across direct reads, joins, aggregates, search, exports and administrative tools;
- every audit query, export, archive retrieval, verification, retention override and privileged access creates attributable evidence;
- secrets and unnecessary personal/sensitive payloads are absent from audit fields, indexes, diagnostics and exports;
- retention expiry, legal hold, release, archive expiry and privacy-rights execution affect only approved scopes;
- backup/restore/replay preserves audit continuity, applies newer holds/deletion/restriction controls, and does not silently resurrect or duplicate evidence;
- audit-store or denial-ingress outage triggers the approved fail-safe behavior and observable alert.

Each result must record test ID, requirement and schema version, environment/build digest, database/service-role configuration, execution ID, result, trace/log/artifact reference, checkpoint or archive reference where relevant, and independent verifier. Mock-only tests do not establish database privilege, transaction, archive or recovery guarantees.

### 8.13.6 Evidence gaps and readiness disposition

| Area | Current evidence | Disposition |
|---|---|---|
| Requirements crosswalk | Specifications 10, 22, 24 and 29 contain detailed aligned requirements | Document comparison complete; approval remains pending |
| Physical audit inventory | Register contains a provisional audit/security evidence family; no actual schema/object mapping inspected | UNMAPPED / evidence pending |
| Selected storage and transaction boundary | No selected technology/database or application implementation in inspected main tree | BLOCKED by DQ-002 and related schema gates |
| Tenant isolation and audit access | Requirements exist; DQ-004 remains Deferred | Not approved for implementation |
| Integrity/checkpoint/key custody | Requirements exist; no selected mechanism, custodian or independent checkpoint evidence | NOT ASSESSED |
| Retention/legal hold | Spec22 defines required decision fields; exact schedule and copy mapping remain unresolved | DQ-007/DQ-012 remain Evidence pending |
| Ownership and independent verification | Role candidates exist; named appointments not evidenced | DQ-013 remains Evidence pending |
| Runtime and recovery tests | No application source, migrations, test suite, CI evidence or restore drill found in inspected main tree | DQ-014/DQ-015 remain Evidence pending |

- **Cross-specification consistency:** substantially aligned; no direct contradiction found in the inspected generic audit clauses.
- **Documentation outcome:** this section records ordering distinctions, control dependencies, test scenarios and evidence gaps.
- **Runtime outcome:** no audit implementation, database permission, archive, cryptographic checkpoint, key custody, alert, retention or recovery behavior was executed or verified.
- **Decision status:** this audit closes no DQ item and authorizes no application implementation, schema lock, tenant-data processing or production release.

This section is a generic platform security-governance assessment only. It does not add or enable domain-operational capabilities.


## 8.14 Account closure, privacy-rights execution and retained-attribution consistency audit

**Assessment date:** 2026-12-10  
**Repository/ref inspected:** `kalaabalb/pharmalink`, `main`  
**Sources compared:** Specification 10 §§9–10 and 17–18; Specification 20 §§18–19; Specification 22 §§9.1–9.2 and 16.1–16.10; Specification 26 recovery requirements referenced by Specification 22; Specification 29 account-closure command and recovery/privacy-control requirements; and register §§8.9–8.13.  
**Scope:** Generic platform identity closure, tenant membership offboarding, privacy-rights case execution, retention and recovery consistency only. No domain-operational capability is defined or enabled.

### 8.14.1 Executive finding

The inspected documents make the essential separation correctly: account deactivation/closure, tenant membership revocation, organization offboarding, subscription termination, consent withdrawal, correction, restriction, deletion and anonymization are not interchangeable operations. Global identity closure removes authentication and resolves each active membership/grant; it does not automatically erase tenant-owned records or decide every controller's retention obligations. Conversely, retained records do not justify retaining active credentials or routine access.

Specification 22 provides a comparatively detailed rights-request case lifecycle and per-system work-item model, including legal review, scoped holds, processor confirmation, evidence, backup expiry and anti-resurrection controls. Specifications 20 and 29 preserve historical attribution and distinguish workspace control/transfer from legal-entity or record-controller authority.

No direct contradiction was identified in the inspected clauses. The remaining gap is orchestration and state binding: the canonical identity/membership state dictionary, account-closure request lifecycle, rights-request case lifecycle, per-system work-item lifecycle, tenant exit and subscription lifecycle, and recovery/privacy-control version are described in separate places but are not yet joined by one approved transition/evidence contract. This creates a risk that an implementation could mark an account closed while membership dispositions, external obligations or privacy work remain unresolved, or incorrectly treat a completed rights case as proof that the identity itself is closed.

### 8.14.2 Cross-specification consistency matrix

| Concern | Specification 20 | Specification 22 | Specification 29 / register | Finding |
|---|---|---|---|---|
| Global identity versus tenant membership | §18 requires scoped membership/grant revocation and preserves unrelated tenant memberships | §16.1 requires global authentication closure and explicit resolution of each membership/grant | Register §8.9 separates person-account and membership state machines | Aligned; no single closure orchestration state or completion manifest is approved |
| Account closure versus deletion | §19 distinguishes workspace ownership transfer and legal-entity/operator changes | §§16.1–16.2 explicitly separate identity closure from data-rights scope | §4.9.2 and account-close command distinguish access revocation from record retention decisions | Aligned; account-close command's end-state semantics and linked case requirements need explicit binding |
| Rights-request lifecycle | Membership/tenant lifecycle must not masquerade as deletion | §§16.8–16.10 define case states, per-system work items, evidence and control ordering | Register §8.9 records separate identity state machines | Detailed rights-case model exists; canonical identity dictionary does not include the case/work-item lifecycle, appropriately, but cross-links and completion dependencies remain unspecified |
| Historical attribution | §18 preserves committed facts under original actor | §§16.1 and 16.4 preserve minimum lawful attribution and controlled corrections | §8.13 covers audit evidence integrity | Aligned; approved pseudonymization and stable-reference retention rules remain unapproved |
| Legal holds and retention | No membership transition grants blanket retention authority | §§9.1–9.2 and 16.3 require scoped holds and schedule-based decisions | DQ-007/DQ-012 remain open | Aligned; no approved schedule, physical-copy map or named hold authority |
| Processors, exports and copies | §19 limits workspace-owner authority over third-party records | §§16.5–16.9 distinguish external acknowledgement, verified completion, downloads and backup expiry | DQ-007 and DQ-008 remain open | Aligned; provider capability and customer-exit obligations lack verified evidence |
| Restore and anti-resurrection | §18 requires revocation after restore | §16.5 and §16.9–16.10 require current privacy controls before restored data becomes available | Register §§8.12–8.13 identify recovery evidence gaps | Aligned in principle; no integrated restore/privacy/identity drill exists |
| Case completion and account closure | Membership revocation does not close global identity | §16.8 defines Completed only when all required work items have verified terminal outcomes | Spec29 exposes an account-close request command but no inspected proof of end-to-end implementation | Distinct terminal outcomes are not yet bound by a common evidence contract |

### 8.14.3 Lifecycle boundaries that must remain separate

The implementation contract must preserve at least these independent aggregates and outcomes:

1. **Person account:** authentication eligibility and global identity status. Closure must revoke credentials and stop authentication; it is not a deletion assertion.
2. **Tenant membership and grants:** per-tenant/per-scope access status. Every active membership/grant receives an explicit disposition under its own authority; unrelated tenant relationships must not be exposed or implicitly terminated.
3. **Account-closure request/orchestration:** the request, verification, global credential revocation, membership-resolution tracking, outstanding dependencies and final account status. This lifecycle is not yet canonically specified.
4. **Privacy-rights case:** the authorized request, controller/processor analysis, legal review, scope, decision and requester-facing outcome.
5. **Per-system work item:** one scoped action against a system/copy/processor, with independent execution, retries, evidence and verification.
6. **Retention/hold decision:** record-class and purpose-specific preservation or expiry authority. A hold does not authorize unrelated access or processing.
7. **Tenant/customer exit:** commercial and operational offboarding, export/access obligations and service termination. It must not be inferred from an individual person's account closure.
8. **Audit and retained attribution:** minimum evidence needed to explain prior authorized actions, under its own lawful purpose, access boundary and retention schedule.

A single boolean such as `deleted`, `closed` or `offboarded` cannot represent these distinct outcomes. A UI may present a concise summary, but the underlying case and work-item evidence must preserve partial completion, held/retained items, processor-pending items, backup-expiry milestones and unresolved exceptions.

### 8.14.4 Required cross-lifecycle contract

Before schema lock, approve a versioned contract that specifies:

- **Request authority and verification:** who may request global account closure, tenant membership removal, workspace/customer exit or a privacy right; proportionate identity/authority verification; delegated and disputed requests; and which authority can approve each action.
- **Closure orchestration:** the exact sequence and durable milestones for authentication shutdown, session/device/recovery credential revocation, API credential treatment, membership/grant dispositions, pending invitations, support access, exports and outstanding asynchronous work. Define which steps are immediate, retryable, independently verified or allowed to remain as a disclosed exception.
- **Terminal-state semantics:** distinguish account closure requested/in progress/blocked/closed from rights-case completed/partially completed/refused/withdrawn and from per-system work-item outcomes. Specify whether and when an account can be closed while a lawful retention or processor work item remains open, without implying erasure.
- **Cross-case linkage:** stable non-sensitive references between closure request, rights case, membership transition, privacy-control version, audit events and per-system work items. Do not use one case ID as a substitute for the identity or tenant aggregate ID.
- **Concurrent authority and retention changes:** deterministic handling of closure racing with account recovery, new membership changes, role changes, legal holds, correction, deletion, subscription exit, and workspace ownership transfer. Revalidate authority and privacy-control versions at each commit/irreversible boundary.
- **Historical attribution:** define the minimum stable actor reference retained after closure, when pseudonymization/unlinking is lawful, how re-identification risk is assessed, and how audit integrity is preserved without retaining unnecessary identity data.
- **External and off-platform copies:** distinguish instruction sent, processor acknowledged, processor completed, independently verified, recipient copy outside platform control, and backup expired. A missing response is not completion and must not cause an unsafe duplicate destructive instruction.
- **Restore ordering:** before restored services, exports, search, caches, workers or integrations become available, reconcile the newest account revocation, membership/grant, privacy-control, hold, retention and processor state. Restoring an old snapshot must not reactivate access or resurrect data.
- **Customer exit and ownership transfer:** define separate commercial policy, notice, export and dispute obligations. A workspace owner or subscription payer cannot automatically authorize disclosure or deletion of all tenant/third-party records; disputed authority must preserve existing boundaries.
- **Evidence and independent review:** identify the accountable controller/privacy owner, identity owner, tenant owner, operations executor and independent verifier; bind every completion claim to exact systems, record classes, copies, versions, attempts and verification evidence.

### 8.14.5 Required verification scenarios

Create stable test IDs and execute against the selected implementation and production-equivalent roles:

- global account closure disables authentication and revokes sessions/devices/recovery credentials while recording each membership/grant disposition independently;
- closure of one global identity does not reveal other tenant memberships to a tenant administrator or remove unrelated tenant records;
- tenant membership revocation does not close the global identity or initiate a global deletion case;
- account closure may reach its explicitly defined closed state while lawful retained records or a separately tracked processor/backup work item remain, without reporting that all personal data has been erased;
- a rights case cannot be marked Completed while any required work item is queued, held without a final disposition, awaiting processor confirmation, failed or unverifiable;
- a completed rights case does not silently close or reactivate the person account; later discovered scope uses a linked correction/new case;
- account recovery or reactivation cannot silently override a completed closure, revoked credentials or newer privacy-control state;
- a legal hold racing with a queued deletion pauses only the affected destructive work item and does not restore already deleted content;
- a concurrent write/import or stale projection cannot reintroduce data after a newer privacy-control version commits;
- a lost processor response is reconciled using the original instruction identity before retry; acknowledgement alone is not treated as verified deletion;
- backup restore applies the latest identity revocation, membership, retention, hold and privacy-control state before access or processing resumes;
- tenant/customer exit and workspace ownership transfer do not automatically close individual accounts, disclose all tenant records, or cascade deletion across shared identities;
- retained audit attribution remains minimally sufficient and cannot be used as a route to restore routine account access or expose unrelated identity data;
- each final status, partial outcome, exception, hold release and reviewer decision is auditable and independently verifiable.

Evidence must include case and work-item IDs, policy/schedule/control versions, exact system/copy scope, command and idempotency identities, build/schema/recovery version, execution results, processor evidence where applicable, and independent review. Simulated state transitions or documentation references alone do not establish operational completion.

### 8.14.6 Evidence gaps and readiness disposition

| Area | Current evidence | Disposition |
|---|---|---|
| Conceptual separation | Specifications 20 and 22 distinguish identity, membership, rights, retention and tenant exit | Requirements substantially aligned |
| Canonical account-closure orchestration | Account and membership state dictionaries exist; no approved closure request/orchestration state machine or end-to-end completion contract | NOT ASSESSED |
| Rights-case/work-item lifecycle | Specification 22 §16.8 defines separate case and work-item states and completion rules | Documented; not implemented or executed |
| Retention and legal holds | Specification 22 §§9 and 16.3 define required decision fields; no approved schedules/appointments | DQ-007/DQ-012 remain Evidence pending |
| Processor and external copies | Specification 22 §16.9 defines evidence distinctions; no provider-specific capability evidence | NOT ASSESSED; DQ-007 remains open |
| Customer exit and transfer authority | Specification 20 §19 defines authority boundaries; commercial exit policy not approved | DQ-008 remains Evidence pending |
| Recovery/anti-resurrection | Specification 22 §16.10 defines control ordering; no integrated restore drill | DQ-014 remains Evidence pending |
| Ownership and independent verification | Function candidates exist; named appointments not evidenced | DQ-013 remains Evidence pending |
| Runtime acceptance evidence | No implementation, migrations, executable test suite or independent execution artifacts inspected | DQ-015 remains Evidence pending |

- **Consistency outcome:** no direct contradiction found in the inspected clauses; lifecycle integration and closure completion semantics remain incomplete.
- **Documentation outcome:** this section records the separate state boundaries, orchestration decisions, race conditions, verification scenarios and evidence gaps.
- **Runtime outcome:** no account closure, rights request, deletion, processor, backup expiry, restore or reactivation behavior was executed or verified.
- **Decision status:** this audit closes no DQ item and authorizes no application implementation, schema lock, personal-data processing or production release.

This is a generic platform privacy and identity-governance assessment only. It does not add or enable domain-operational capabilities.


## 8.15 Environment and workload identity consistency audit

**Assessment date:** 2026-12-10  
**Repository/ref inspected:** `kalaabalb/pharmalink`, `main`  
**Sources compared:** Specification 10 §7 and §8; Specification 18's human role and privileged-access boundaries; Specification 28 §§2–6, 10–12 and 24.1–24.5; Specification 29 §§10.1–10.3 and 11; register §§2.1–2.2 and 3 (CRF-SVC-001 / CRF-KEY-001).  
**Scope:** Generic platform service principals, environment separation, credential/trust-material lifecycle, deployment identity, emergency access and evidence ownership. No domain-operational capability is defined or enabled.

### 8.15.1 Executive finding

The inspected documents are substantially aligned. They distinguish human sessions from non-human workload identities; require distinct identities across production, staging, development, CI/CD, migrations, workers, scheduled jobs and provider adapters; prefer short-lived scoped federation; separate runtime from migration and break-glass authority; require attributable secret operations; and make rotation, emergency revocation, redaction and recovery checks production gates.

Specification 28 §24 is the most complete operational contract. Specifications 10 and 29 correctly point to it rather than duplicating a second credential lifecycle. The reconciliation register separately identifies CRF-SVC-001 for service identity/credential references and CRF-KEY-001 for cryptographic trust material, with LIF-TBD-028 and LIF-TBD-029 respectively.

No direct contradiction was identified in the inspected generic clauses. However, the requirements are not yet an approved, implementable identity inventory or deployment trust design. Several important boundaries remain underspecified or lack evidence: exact principal-to-workload mapping, CI build versus deployment authority, artifact provenance/signing trust, emergency-access activation and expiry semantics, federation issuer/audience/subject constraints, and recovery of trust anchors independently from application configuration. No named owners, selected providers, physical mappings or operational drills were evidenced.

### 8.15.2 Cross-specification consistency matrix

| Concern | Existing requirement | Finding |
|---|---|---|
| Human versus workload identity | Spec10 §7; Spec28 §§24.1–24.2 | Aligned: machine principals are not interactive human accounts; worker identity does not inherit the initiating person's permissions. |
| Environment separation | Spec10 §7; Spec29 §§10.1 and 10.3; Spec28 §24 | Aligned: separate databases, credentials, provider accounts and callback endpoints; production identity must not be reused below production. |
| Service inventory and accountability | Spec28 §§2–3 and 24.1; CRF-SVC-001 | Aligned in concept; exact deployed principal inventory, immutable provider IDs, accepted named owners and last-use evidence are absent. |
| Least privilege and credential form | Spec29 §11; Spec28 §24.2 | Aligned: short-lived federation/scoped tokens preferred; runtime, migration, backup, restore and break-glass privileges separated. Actual provider support and effective grants are not assessed. |
| Rotation and compromise | Spec10 §7; Spec28 §24.3–24.5 | Aligned: planned replacement, consumer verification, old-credential rejection and emergency containment are required. No drill evidence exists. |
| CI/CD and release authority | Spec29 §10.2; Spec28 §10 | Partially specified: immutable artifacts and deployment attribution are required, but build identity, artifact-signing authority, deployment approval identity and production-environment protection are not joined in one trust chain. |
| Keys, certificates and issuer trust | CRF-KEY-001; Spec28 §24.4 | Separate record family is correct; issuer trust, key custody, rotation dependencies and independent recovery trust-anchor restoration have no verified physical mapping or appointed custodian. |
| Emergency access | Spec28 §24.3; CRF-BRK-001 and transition matrix | Conceptual controls exist, but activation authority, independent approval/notification, maximum grant duration, scope ceiling, automatic expiry and post-use review are not bound to one approved runbook. |
| Restore and failover | Spec28 §24.4; Spec29 §§10.1 and 10.3 | Aligned in principle: identity and trust must be re-established before workers/provider dispatch resume. No recovery drill proves the ordering or anti-reuse behavior. |
| Accountability and verification | Register §§2.1–2.2 | Not closed: named service owners, approvers, transition authorities and independent verifiers remain pending. |

### 8.15.3 Controls that must remain distinct

1. **Human identity:** individual account, session, device and delegated-access state. A human must not authenticate interactively using a workload credential.
2. **Workload principal:** immutable principal identity, owning service, environment, permitted actions/resources, tenant scope where applicable, and network boundary. A process name or secret reference alone is not an identity.
3. **Credential instance:** token, certificate or static credential reference, issuer, validity, audience/scope, storage reference, consumers, rotation and revocation state. Do not store secret/private-key material in the register.
4. **Cryptographic trust material:** signing/encryption keys, certificates, issuer trust and recovery trust anchors, with custody, purpose, validity, rotation and compromise lineage separate from workload credential inventory.
5. **Build identity:** authority to read source and dependencies, produce an immutable artifact and attest its provenance. It must not implicitly receive production deployment or runtime privileges.
6. **Deployment identity:** narrowly scoped authority to deploy an approved artifact to a named environment. Production deployment approval and execution must be attributable and independently reviewable.
7. **Runtime identity:** authority available to the deployed service only for its required resources. It must not inherit build, deployment, migration, backup or cloud-administrator privileges.
8. **Migration/recovery/emergency identity:** separately provisioned, bounded, time-limited where feasible, and unavailable to ordinary application runtime. Restore must not copy production credentials wholesale into a recovery environment.

### 8.15.4 Required decisions and evidence before production approval

- **Principal inventory:** enumerate every deployed API, worker, scheduled task, integration adapter, CI job, deployment agent, migration process, backup/restore process, observability agent and emergency operator principal. Bind each to immutable provider/principal ID, exact service, environment, owner, scope, network boundary, credential reference, consumers, dependencies and retirement evidence.
- **Federation trust:** for each federated identity, approve issuer, audience, subject/repository/environment constraints, token lifetime, claim mapping, replay protection and failure behavior. A valid token signature alone does not prove that the intended workload or environment requested it.
- **Build-to-deploy chain:** bind reviewed source commit, dependency inputs, build identity, artifact digest/provenance, approval record and deployment identity. A build job must not be able to self-authorize an unreviewed production deployment merely because it can publish an artifact.
- **Credential lifecycle:** define issue, activation, use, expiry, planned rotation, emergency revocation, consumer discovery, derived-token/session invalidation, retirement and evidence retention. Specify what happens when a consumer is unknown or cannot be rotated.
- **Scope integrity:** replacement credentials inherit only the approved prior scope. Any change to environment, tenant/resource scope, audience, action or privilege is a separately reviewed policy change.
- **Emergency access:** specify activation trigger, requester, independent approver or documented emergency exception, permitted target/actions, maximum duration, notification, automatic expiry/revocation, session fencing and independent post-use review. Emergency access must not become a standing shared administrator account.
- **Trust-material recovery:** define separate custody and recovery for keys, certificates, issuer trust and trust anchors; prove that a restored environment rejects expired, revoked, lower-environment and superseded material.
- **Secret redaction:** test redaction before persistence across application logs, CI output, traces, crash reports, metrics, callback diagnostics, support bundles and backups. Dashboard masking alone is insufficient.
- **Named accountability:** appoint the human owner for every service principal and trust-material family, the security approver, operational executor and independent verifier. Record conflict/recusal and backup coverage.
- **Physical and runtime evidence:** reconcile CRF-SVC-001 and CRF-KEY-001 to actual identity-provider, secret-manager, certificate/key, CI/CD and deployment configurations; verify effective permissions and consumer lists, not only declared configuration.

### 8.15.5 Required verification scenarios

Assign stable test IDs and execute against the selected identity provider, deployment system and production-equivalent configuration:

- production workload credentials are rejected in staging, development and CI, and lower-environment credentials are rejected in production;
- one workload cannot authenticate as another workload or exceed its registered resource/action/audience scope;
- a worker cannot inherit a human actor's authorization, and a human cannot use a machine principal for interactive login;
- build authority cannot independently grant itself production deployment authority or alter an approved artifact after provenance verification;
- deployment records bind the exact reviewed commit, artifact digest, environment, configuration version and deployment principal;
- planned rotation verifies every registered consumer on the replacement and proves rejection of the old credential; an unknown consumer is detected and blocks closure;
- emergency revocation fences active and derived credentials and prevents queued work from crossing its next authorization boundary with stale authority;
- a scope-expanding replacement is rejected unless separately approved and recorded;
- secret-manager or federation outage does not trigger fallback to hard-coded, default, stale or lower-environment credentials;
- representative synthetic secrets are absent from persisted logs, traces, metrics, build output, crash reports and support exports;
- restore/failover cannot resume privileged workers or provider dispatch before environment identity, issuer trust, certificate validity and current revocation state are reconciled;
- emergency access expires automatically, is attributable, and creates independently reviewable post-use evidence;
- ownerless, unused, expired, over-scoped, duplicate and unknown principals are detected and receive tracked dispositions.

Each result must bind test ID, requirement/version, provider and policy configuration version, environment/build digest, execution ID, principal and scope (without secret material), outcome, trace/artifact reference and independent verifier. Mock-only checks do not establish effective provider, CI/CD, secret-manager or cloud permissions.

### 8.15.6 Evidence gaps and readiness disposition

| Area | Current evidence | Disposition |
|---|---|---|
| Cross-specification requirements | Specs 10, 28 and 29 contain aligned generic controls | Documentation comparison complete; approval pending |
| Service-principal physical inventory | CRF-SVC-001 exists as a conceptual family; no deployed principal/configuration inventory inspected | UNMAPPED |
| Key and issuer-trust inventory | CRF-KEY-001 exists separately; no physical custody/rotation/recovery evidence inspected | UNMAPPED |
| Environment isolation | Requirements exist; no environment/provider configuration or adversarial test evidence inspected | NOT ASSESSED |
| CI/build/deploy provenance | Immutable artifacts and deployment attribution are required; end-to-end trust chain not approved or tested | NOT ASSESSED |
| Rotation and emergency revocation | Detailed runbook and acceptance criteria exist in Spec28 §24; no executed drill evidence inspected | DQ-015 remains Evidence pending |
| Emergency-access governance | Break-glass family and role candidates exist; activation policy and named appointments are not evidenced | DQ-013 remains Evidence pending |
| Ownership and independent verification | Register appointment dimensions remain pending | DQ-013 remains Evidence pending |
| Recovery/failover | Ordering requirements exist; no trust-material recovery drill inspected | DQ-014 remains Evidence pending |

- **Consistency outcome:** no direct contradiction found in the inspected generic clauses; the main gaps concern implementable trust-chain semantics, named ownership and physical/runtime evidence.
- **Documentation outcome:** this section records cross-specification alignment, separate identity boundaries, missing decisions, acceptance scenarios and evidence gaps.
- **Runtime outcome:** no provider configuration, secret store, credential, key, certificate, CI/CD pipeline, deployment permission, rotation, revocation or recovery behavior was executed or verified.
- **Decision status:** this audit closes no DQ item and authorizes no application implementation, schema lock, production credential issuance, privileged access or production release.

This is a generic platform security-governance assessment only. It does not add or enable domain-operational capabilities.


## 8.16 Cross-specification consistency and contradiction review — generic platform foundations

**Assessment date:** 2026-12-10  
**Repository/ref inspected:** `kalaabalb/pharmalink`, `main`  
**Review boundary:** Generic platform foundations only: document authority/status, scope governance, identity and authorization, tenant boundaries, event delivery, offline security, privacy lifecycle, API/transaction contracts, deployment, operations, migration and recovery. Domain-specific medicine, inventory, dispensing, sales, purchasing, payment and clinical workflows were not reviewed or expanded in this audit.  
**Documents inspected:** Specifications 01–05, 08, 10–12, 18, 20, 22–26, 28–30, `docs/README.md`, and this register. Inspection was limited to generic platform clauses and relevant cross-references; it is not a line-by-line legal or domain-module certification.

### 8.16.1 Executive result

No confirmed direct contradiction was identified among the inspected generic platform requirements. The central authority model in Specification 03, cross-module contract in Specification 24, architecture contract in Specification 29 and transition/recovery contract in Specification 30 is broadly compatible: owner specifications control their domain facts; cross-cutting specifications impose shared constraints; unresolved conflicts block affected capability; and no later document automatically wins.

The review did identify **four status/dependency ambiguities** that should be made explicit before implementation, plus **three areas that remain unverified because they depend on approved decisions or runtime evidence**. These are not grounds to infer approval. All 30 numbered specifications remain Draft in `docs/README.md`; several individual decisions and constraints have different statuses, which Specification 03 §4.2 correctly says must not be conflated.

### 8.16.2 Consistency matrix

| Cross-cutting concern | Documents compared | Result | Required interpretation |
|---|---|---|---|
| Specification authority and conflict resolution | Spec03 §§4.1–4.2; Spec24 §1; Spec29 §1; Spec30 §1 | Consistent | Law and bounded approved decisions govern; owner specifications control domain details; cross-cutting contracts control assigned shared concerns; conflicts block the affected capability. |
| Document status versus decision status | `docs/README.md`; Spec03 §4.2; individual specification headers | Consistent rule, easy to misread | A Draft document can contain a separately approved bounded decision, but the document as a whole remains Draft. A commit, audit section or passing test does not approve a document. |
| Modular architecture and technology choice | Spec03 D-003 and §3; Spec29 §§1, 10, 13–16 | Status ambiguity | Modular monolith is a proposed direction, not a selected implementation baseline. Database, framework, broker, hosting, realtime transport and other listed technology choices remain deferred/provisional. |
| Event subscriptions and polling | Spec03 D-004; Spec08 §§1–4; Spec24 §8; Spec23 §10; Spec29 §§6 and 18 | Compatible requirement, status ambiguity | The product requirement against routine short-interval polling is stated in draft specifications; the concrete transport/topology remains unselected. Do not interpret the preference as a completed WebSocket/SSE/provider decision. |
| Offline and online authority | Spec08 §§6–8; Spec23 §10; Spec24 §9; Spec29 §7; Spec30 WFC-001/002 | Consistent | Offline drafts are not committed facts; operation eligibility is capability-specific; the server revalidates authority and state at synchronization; unknown operations remain online-only. |
| Tenant isolation and authorization | Spec10; Spec18; Spec20 §§12–13; Spec24; Spec29; Spec30 | Consistent requirements, approval dependency | Server-side scope enforcement and revalidation are required. Spec18 remains Draft, and DQ-004 remains Deferred; permission identifiers and proposed grants cannot be treated as a production-approved policy baseline. |
| Privacy, retention and recovery | Spec22 §§9 and 9.2; Spec26 §§8–9 and 16; Spec28 recovery clauses; Spec30 WFC-003 | Consistent | Retention schedule, processor copies, backup expiry, post-restore overlays and active access revocation are distinct controls. Restore cannot restart retention or resurrect withdrawn/restricted data. |
| Transaction, event and idempotency boundaries | Spec08; Spec24 §§8–10; Spec29 §§5–7 and 18; Spec30 WFC-001/002 | Consistent at contract level | Authoritative writes and outbox records share a transaction where applicable; delivery is at-least-once; consumers deduplicate; replay does not repeat a business effect. Physical implementation remains unverified. |
| Production deployment and release readiness | Spec11; Spec12; Spec25; Spec28 §§10 and 24; Spec29 §§10–16 | Consistent | Functional completeness, architecture approval, measurable objectives, migration/recovery, security evidence and release authorization are separate gates. A proposed first-release candidate is not approved scope. |
| Identity closure, privacy requests and retained records | Spec20; Spec22; Spec26; Spec28; Spec30 WFC-003; register §8.14 | Consistent with known orchestration gap | Account, membership, privacy case, retention/hold, tenant exit and audit attribution remain distinct; the cross-lifecycle orchestration contract and execution evidence remain open. |
| Audit, workload identity and recovery trust | Spec10; Spec18; Spec28 §§2–6, 10 and 24; Spec29; register §§8.13 and 8.15 | Consistent with evidence gaps | Append-only evidence, named accountability, separate machine identities, credential revocation and recovery fencing are requirements, not verified runtime controls. |

### 8.16.3 Status and dependency ambiguities to resolve

1. **D-003 versus the architecture contract:** D-003 is explicitly Proposed, while Specification 29 describes a modular architecture posture. Keep the modular-monolith language as a candidate design principle until DQ-002 technology/architecture evaluation is approved. No implementation team should treat it as a final stack or deployment decision.
2. **D-004 versus event/offline specifications:** D-004 is Proposed and transport selection is deferred, while Specifications 08, 23 and 24 state a strong requirement against routine frequent polling. Preserve the distinction: subscription-oriented behavior is a draft product constraint; the transport, broker, topology, reconnect strategy implementation and provider choice are not selected. The product owner must approve the requirement baseline and architecture owner must approve the implementation design.
3. **Spec30 permission dependency:** WFC-001 requires canonical permission identifiers from Specification 18, whose document and role-grant baseline remain Draft. Before implementation, freeze a versioned permission registry and approved scope semantics, or explicitly mark dependent transitions blocked. Do not infer that identifiers in a proposed matrix are approved grants.
4. **API operation inventory versus release scope:** Specification 29 §4.7 lists logical candidate operations and correctly warns they are not final routes or authorization to launch. Specification 25 remains Draft and DQ-001 is Evidence pending. Keep the operation inventory non-executable and do not use it as a first-release implementation backlog until scope approval.

### 8.16.4 Unverified matters that are not document contradictions

- **Technology and deployment:** DQ-002 remains Deferred and DQ-003 Evidence pending. No provider, database, hosting region, event transport, local encryption implementation or deployment topology is approved by this review.
- **Tenant isolation:** DQ-004 remains Deferred. Textual agreement across specifications does not prove database constraints, API guards, cache/realtime partitioning, object access or adversarial tenant-isolation tests.
- **Operational objectives and recovery:** DQ-006, DQ-010 and DQ-014 retain their existing open statuses. Requirements do not prove named on-call ownership, measured RTO/RPO, restore integrity, credential fencing or operational drills.
- **Privacy and retention:** DQ-007 and DQ-012 remain Evidence pending. No approved schedule, processor-copy inventory, jurisdiction-specific advice or deletion/restore evidence was supplied.
- **Acceptance and traceability:** DQ-015 remains Evidence pending. Referenced tests and scenarios are not execution results; no test suite/build/environment evidence was produced in this review.

### 8.16.5 Required closure actions

| Action ID | Required action | Owner/approval dependency | Closure evidence |
|---|---|---|---|
| XCR-01 | Reconcile D-003 status with the final architecture evaluation | Authorized architecture decision owner; DQ-002 | Versioned decision, options/evidence, approval, affected-spec updates |
| XCR-02 | Separate event product requirement from transport/topology selection | Product owner and architecture decision owner | Approved requirement baseline plus separately approved transport/topology record |
| XCR-03 | Freeze canonical permission identifiers and grant-scope semantics before transition implementation | Security/identity owner; DQ-004 | Versioned permission registry, role-grant approval, tenant/branch scope tests |
| XCR-04 | Keep the API operation inventory explicitly non-authoritative until first-release scope is approved | Product owner; DQ-001 | Approved release capability matrix mapped to enabled operations and acceptance tests |
| XCR-05 | Complete generic platform evidence for isolation, privacy, recovery, operations and acceptance | Named owners and independent verifiers; relevant DQ items | Exact-version physical mappings, executed tests, provider/configuration evidence and review records |

### 8.16.6 Readiness disposition

- **Direct contradictions confirmed in reviewed generic platform clauses:** 0.
- **Status/dependency ambiguities recorded:** 4.
- **Implementation, runtime or external-provider claims verified by this audit:** 0.
- **Numbered specification documents promoted to Approved:** 0.
- **DQ decisions closed by this audit:** 0.
- **Implementation/schema-lock/production authorization granted:** none.

The audit is limited to generic platform foundations. It does not certify the entire product specification set, establish legal compliance, approve domain workflows, or enable any deferred capability. Domain-specific operational specifications require qualified review and a separate safe scope decision before they can be assessed for implementation.


## 8.17 Acceptance-criteria and traceability review — generic platform foundations

**Assessment date:** 2026-12-10  
**Repository/ref inspected:** `kalaabalb/pharmalink`, `main` at `ef029eca56cfe03f88aac8e9582eb3d51b4a5a66`  
**Review boundary:** Generic SaaS/platform foundations only: identity, membership, authorization, tenant isolation, session revocation, workload identity, audit integrity, privacy lifecycle, event delivery, migration/backup/restore, and production operations. Domain-specific medicine, inventory, dispensing, sales, purchasing, payment, clinical and supply-chain workflows are excluded.  
**Method:** Compared the generic requirements and acceptance clauses in Specifications 10, 11, 18, 20, 22, 24, 26, 28, 29 and 30 with the open-decision register and prior audits in §§8.1–8.16. This is a documentation traceability review; no application, database, provider configuration or test suite was available for execution.

### 8.17.1 Traceability rules

A requirement is not implementation-ready merely because a document contains a test-like sentence. For each generic requirement, readiness requires: a stable requirement identity; an authoritative source and version; an observable pass/fail condition; positive and negative test cases; an evidence package bound to the tested build/configuration; an accountable owner and independent verifier; and closure of every prerequisite decision. Where the source documents do not assign stable requirement IDs, the identifiers below are **review-local trace IDs**, not canonical product requirement IDs.

“Test specified” means a test condition is documented or proposed. It does not mean a test was executed or passed. “Evidence required” describes the artifact needed for a future claim; no such execution artifact was supplied in this review.

### 8.17.2 Generic foundation traceability matrix

| Review trace ID | Authoritative source and current status | Observable acceptance condition | Positive test to specify | Negative/adversarial test to specify | Required evidence artifact | Owner / independent verifier | Approval dependency and current gap |
|---|---|---|---|---|---|---|---|
| GTR-01 Identity and membership | Spec20 §§4–11; Spec10 §§4–5; Spec30 WFC-001. Source documents Draft; canonical state dictionary and authority matrices remain proposals. | Account, invitation, membership and grant states remain distinct; only an authorized transition changes each state; revocation takes effect at the defined authorization boundary. | Exercise approved invitation acceptance, membership activation, role reduction and membership revocation; verify resulting effective access. | Reuse an expired/revoked invitation; let a former member use an existing session; attempt self-approval or an out-of-scope transition. | Versioned transition table; test IDs/results; identity and membership event/audit references; build/configuration digest; reviewer record. | Named identity/membership owner and independent access-control verifier are required; appointments not evidenced. | DQ-013 Evidence pending; DQ-015 Evidence pending. Canonical states, transition authority and measurable revocation objectives are not approved as an executable baseline. |
| GTR-02 Authorization and tenant isolation | Spec10 §§5, 16; Spec18; Spec20 §§12–13; Spec24; Spec29. All relevant specifications Draft; DQ-004 Deferred. | Every tenant-owned read/write, query, export, file grant, subscription and background job enforces current server-derived tenant/branch scope; cross-tenant access is denied without resource-existence disclosure. | Verify an authorized organization-wide and branch-scoped member can access only resources within each granted scope, including through asynchronous and export paths. | Substitute another tenant/branch identifier; reuse a foreign object reference or export; replay a queued command after membership revocation; attempt cache, subscription, worker or storage cross-scope access. | Production-equivalent database/service-role test report; endpoint/query/job/export/cache/subscription coverage; schema/configuration digest; adversarial execution logs; independent security sign-off. | Named security/tenant-isolation owner and independent verifier required; not appointed. | DQ-004 Deferred; DQ-002 Deferred; DQ-015 Evidence pending. No selected database enforcement design or executed adversarial isolation evidence. |
| GTR-03 Session revocation and workload identity | Spec10 §§4, 8; Spec28 §24; Spec29; register §§8.12 and 8.15. Draft requirements; provider and architecture decisions unselected. | Revoked or superseded human and workload credentials are rejected at every protected channel and worker boundary within an approved, measured objective; machine identities cannot inherit human authority. | Rotate a workload credential and revoke a user session; verify authorized replacement credentials work and old credentials fail across API, event, job and recovery paths. | Reuse revoked credentials; cross environment or workload audience; fall back to stale/default credentials during issuer outage; allow queued work past its next authorization boundary. | Principal inventory; trust-policy/configuration versions; credential-consumer map; rotation/revocation drill; channel-specific test evidence; deployment provenance; independent verification. | Named security owner, workload owner and independent trust verifier required; appointments not evidenced. | DQ-002 Deferred; DQ-013 Evidence pending; DQ-014 Evidence pending; DQ-015 Evidence pending. Physical principals, trust chain, objectives and recovery drill are unverified. |
| GTR-04 Audit-event integrity | Spec10 §§17.1–17.3; Spec24 transaction/event clauses; Spec28 operations; register §8.13. Requirements are Draft; physical mapping remains unresolved. | Authoritative state change and required audit/outbox evidence are committed consistently; application roles cannot rewrite prior audit events; integrity verification detects unauthorized alteration. | Commit a representative state change and verify actor, service, correlation, causal lineage and audit record; verify an independent checkpoint/archive can validate the record. | Force audit/outbox write failure; attempt application-role update/delete; tamper with archived evidence; submit an event without attributable actor/service context. | Versioned event contract; database grants and production-equivalent role test; transaction-failure test; checkpoint/archive verification report; retention policy and independent review. | Named audit/data owner and independent integrity verifier required; not appointed. | DQ-011, DQ-012, DQ-013 and DQ-015 remain Evidence pending. Physical audit store, permissions, independent checkpoint and retention evidence absent. |
| GTR-05 Privacy lifecycle and retention | Spec22 §§3–16; Spec10 §9; Spec26 §§8–9 and 16; register §8.14. Draft; retention and privacy decisions unresolved. | Each approved data class has a documented purpose, access boundary, retention/hold rule and verified disposition across primary, derived, processor, export and backup copies; restore does not resurrect withdrawn access or expired data. | Process a fully authorized rights/closure case through all mapped systems and verify completion/exception evidence, access revocation and retained-record rationale. | Attempt deletion contrary to an active hold; restore a pre-deletion snapshot; replay stale work after withdrawal; let an unauthorized actor inspect or export a rights case. | Approved data-class/purpose/retention schedule; copy/processor inventory; case/work-item reconciliation; deletion/hold and restore test results; privacy/legal approval and independent verifier. | Named privacy decision owner and independent execution verifier required; appointments not evidenced. | DQ-007, DQ-012, DQ-013, DQ-014 and DQ-015 remain Evidence pending. No approved schedule or end-to-end execution evidence. |
| GTR-06 Event delivery and offline security | Spec08; Spec24 §§8–9; Spec29 §§6–7 and 18; Spec30 WFC-001/002. Draft requirements; D-004 Proposed and transport/topology unselected. | A committed change is eventually delivered or visibly placed into a bounded failure/reconciliation state; duplicate delivery does not repeat an effect; offline commands are re-authorized and reconciled before acceptance. | Disconnect/reconnect a client and verify missed-event reconciliation, ordered aggregate handling and idempotent processing of a repeated delivery. | Deliver duplicate/out-of-order events; replay an expired or revoked offline command; alter tenant metadata; exhaust retries and verify no silent success claim. | Versioned event contract; delivery/replay/dead-letter test run; idempotency records; reconnect reconciliation logs; environment/build digest; owner/verifier sign-off. | Named event/platform owner and independent delivery/replay verifier required; not appointed. | DQ-005 Deferred; DQ-004 Deferred; DQ-013 and DQ-015 Evidence pending. Transport, topology, canonical permission baseline and runtime delivery evidence absent. |
| GTR-07 Migration, backup and restore | Spec11 §§6–7; Spec26; Spec28 recovery clauses; Spec29. Draft; recovery evidence incomplete. | A declared recovery point can be restored in isolation, reconciled and verified against approved integrity criteria; migration is reversible or has a documented compensating recovery path; post-restore security/privacy controls remain current. | Restore a representative protected backup and verify integrity, reconciliation, access fencing and measured recovery objectives. | Restore corrupted/incomplete artifacts; attempt to restart workers before trust and revocation reconciliation; replay already-applied work; restore expired or withdrawn access. | Backup catalogue/manifest; immutable artifact digest; restore execution ID; reconciliation report; measured RTO/RPO; security/privacy overlay checks; independent recovery approval. | Named recovery owner and independent restore verifier required; not appointed. | DQ-006, DQ-007, DQ-013, DQ-014 and DQ-015 remain Evidence pending. No representative restore drill or approved measurable objectives. |
| GTR-08 Production operations and release evidence | Spec11 §§9–13; Spec28; Spec29 §§10–16; Spec03 §4.2. Draft; operational decisions and appointments unresolved. | Every production gate binds exact scope, artifact, configuration, migration, current evidence, named approver and independent verifier; critical alerts reach an accountable responder and produce auditable disposition. | Run an alert-routing exercise and approve a release package for a precisely bounded environment/scope using current evidence. | Reuse staging approval in production; activate an unlisted capability; deploy an unreviewed artifact; suppress or misroute a critical alert without detection. | Versioned gate record; artifact/configuration digest; test and review references; alert exercise log; on-call/owner appointments; exception and rollback records. | Named service owner, release approver and independent verifier required; not appointed. | DQ-001, DQ-002, DQ-003, DQ-006, DQ-010, DQ-013 and DQ-015 retain their recorded statuses. No approved release scope, provider topology, objective record or runtime gate evidence. |

### 8.17.3 Cross-cutting traceability findings

1. **Stable requirement IDs are incomplete.** The source documents contain acceptance clauses and workflow identifiers, but the review did not find one approved, versioned canonical requirement registry covering all generic foundations. GTR-01 through GTR-08 are temporary review references only.
2. **Acceptance observability is uneven.** Some clauses state outcomes such as isolation, revocation, restore validity or audit immutability, but measurable thresholds, exact test boundaries and evidence freshness rules depend on unresolved decisions.
3. **Negative testing is required in principle but not evidenced.** Specification 11 §8 requires negative tests, and Specification 10 §16 provides detailed tenant-isolation attack surfaces. No executed suite, build digest, environment record or independent result was supplied.
4. **Authority is not fully assigned.** Existing matrices identify functional roles, not named accountable people or accepted appointments. DQ-013 remains Evidence pending.
5. **Approval dependencies are material.** DQ-002 and DQ-004 remain Deferred; DQ-005 remains Deferred. Evidence-pending items retain their existing statuses. A trace row cannot pass while its prerequisite policy or architecture is unapproved.
6. **Evidence must be bound to the exact implementation.** A future passing result must identify requirement/version, test ID, suite/version, environment, build and configuration digest, execution ID, result, artifact/log reference, verifier and date. A prose scenario or mock-only test is insufficient.
7. **No test outcome is inferred.** This review specified traceability expectations; it did not execute tests, inspect a deployed environment, or validate external providers.

### 8.17.4 Closure actions

| Action ID | Required action | Dependency | Closure evidence |
|---|---|---|---|
| GTC-01 | Establish an approved canonical generic-platform requirement registry and stable IDs, with source/version links. | Product and architecture governance; DQ-001/DQ-002 as applicable. | Approved registry version and source-to-requirement coverage report. |
| GTC-02 | Convert each generic requirement into observable positive and negative acceptance cases with explicit boundaries and measurable objectives. | Relevant security, privacy, identity and operations owners; DQ-004–DQ-007. | Reviewed test specifications and approved objective records. |
| GTC-03 | Assign named owners, approvers and independent verifiers without author/implementer self-approval. | DQ-013. | Accepted appointment records and conflict/backup coverage. |
| GTC-04 | Map conceptual record families to physical stores, copies, constraints and lifecycle controls. | DQ-011 and relevant schema/architecture decisions. | Bidirectional physical-to-requirement mapping and evidence review. |
| GTC-05 | Execute production-equivalent negative tests and recovery/operational drills against the exact selected build and configuration. | DQ-002, DQ-004, DQ-006, DQ-014, DQ-015 and applicable approved policies. | Immutable execution package and independent verification record. |

### 8.17.5 Readiness disposition

- **Review-local trace rows created:** 8.
- **Rows with source references:** 8; source documents remain Draft.
- **Rows with specified positive and negative test expectations:** 8; not executed.
- **Rows with required evidence artifacts defined:** 8; no execution evidence supplied.
- **Rows with named accountable owner and independent verifier evidenced:** 0.
- **Canonical product requirement registry approved by this review:** no.
- **Runtime tests executed or passed by this review:** 0.
- **DQ items closed:** 0.
- **Document approvals, schema lock, implementation authorization or production release authorization:** none.

This review is limited to generic platform foundations and traceability. It does not certify the complete specification set, establish legal compliance, approve domain-specific workflows, or enable deferred capabilities.



## 8.19 Generic platform owner-decision package

**Prepared:** 2026-12-10  
**Repository/ref baseline:** `kalaabalb/pharmalink`, `main` at the revision containing §8.18  
**Purpose:** Organize the remaining generic SaaS/platform decisions into bounded decision packets for the accountable owners and reviewers already identified by the specification set.  
**Boundary:** This package covers generic identity, tenant security, architecture, event infrastructure, privacy/data governance, recovery and operations only. It does not define, prioritize, authorize or validate medicine, inventory, dispensing, purchasing, sales, clinical, payment or supply-chain capabilities.  
**Status:** Prepared for owner review. It is not a decision, appointment, approval, legal opinion, architecture selection or implementation authorization.

### 8.19.1 Decision-handling rules

1. The accountable role in Specification 04 remains the decision owner unless a versioned governance record formally changes it. The author of this package is not the decision owner.
2. A packet may be marked **ready for owner review** only when its required evidence is assembled and its required reviewers are identified. This package does not assert that any packet meets that condition.
3. An owner must record one of: **Approved**, **Rejected**, **Evidence pending**, or **Deferred**, using Specification 03 §4.1. A candidate option, meeting note or verbal preference is not approval.
4. Each approval must state the exact question, scope, exclusions, effective version/date, evidence considered, rejected alternatives, residual risks, required controls, accountable owner, approver, specialist reviews, independent verifier and reconsideration trigger.
5. A decision must not be broadened by implication. Approval of a generic platform control does not approve any domain-specific workflow or data path.
6. Where a required specialist review, physical inventory, test or named appointment is absent, preserve the existing open status and the existing safe interim restriction.
7. No decision packet authorizes production personal-data processing, production schema lock, credential issuance, privileged access, release or activation of a deferred capability.

### 8.19.2 Owner decision packets

| Packet | Open decision(s) | Accountable decision role | Required contributors/reviewers | Decision question and evidence to bring | Safe interim disposition |
|---|---|---|---|---|---|
| ODP-01 Architecture baseline | DQ-002 (Evidence pending) | Product owner for bounded product direction; technical owner for architecture acceptance | Product owner, independent security reviewer, operations owner, implementation maintainers | Review proposed D-007 baseline (TypeScript/Node.js 24 LTS, Fastify, React/TypeScript with Vite, PostgreSQL, versioned REST/JSON, database-backed outbox/worker, OCI containers) against generic platform requirements, current support lifecycles, team maintainability, security, operational fit and measured architecture fitness. Realtime transport and hosting/data location remain separate decisions. | D-007 is a proposed candidate, not an approved implementation baseline. No production schema lock, real-data processing, production deployment, or excluded domain capability. Obtain bounded owner acceptance and required security/architecture evidence. |
| ODP-02 Tenant isolation | DQ-004 (Evidence pending) | Product owner for bounded product direction; technical owner for architecture acceptance, with independent security approver | Data/architecture owner, independent security verifier, recovery/export reviewers | Review D-008: shared PostgreSQL schema with mandatory tenant_id, server-derived membership scope, transaction-local fail-closed RLS, composite tenant-aware constraints, restricted runtime role, and tenant-scoped workers/caches/events/exports/support/restore. Complete threat model, physical record inventory, executable adversarial tests and independent verification. | D-008 is a candidate only. No tenant-scoped production persistence, real customer data path, production schema lock or deployment until implementation and negative tests prove isolation. |
| ODP-03 Event and delivery architecture | DQ-005 (Evidence pending) | Product owner for bounded product direction; technical owner for architecture acceptance, with independent security and operations review | Platform operations owner, security reviewer, application maintainers | Review D-009 generic platform event contract: atomic PostgreSQL outbox, durable consumer inbox/deduplication, aggregate version ordering, scoped replay cursors, snapshot watermark handoff, revocation, bounded retry/poison handling and measured client lifecycle/network/battery behavior. Keep transport and broker comparisons evidence-driven. | D-009 is a candidate contract, not a verified delivery system. SSE/WebSocket/push and dedicated broker remain unselected. No production event channel or cross-tenant fan-out until tenant isolation and recovery controls are implemented and independently verified. |
| ODP-04 Hosting and data-location evidence | DQ-003 (Evidence pending) | Product owner with security/privacy and qualified legal review | Provider owner, operations owner, data owners, qualified privacy/legal reviewer | Assemble a verified location and custody register for every proposed generic platform store and service, including primary data, replicas, backups, object storage, logs, telemetry, support tooling and subprocessors. Record applicable transfer review and provider evidence. | Do not route personal data to an unverified location or provider. |
| ODP-05 Privacy, retention and copy governance | DQ-007 and DQ-012 (Evidence pending) | Privacy/data owner with qualified legal review; retention decisions require the appropriate governance approver | Physical data owners, provider owner, security reviewer, recovery owner, qualified legal/privacy reviewer | For each generic platform record/copy family, establish purpose, controller/processor responsibility, source and destination, copy lineage, approved schedule reference, hold treatment, provider deletion limits and restore behavior. Do not invent periods or infer a lawful basis. | Keep unresolved data paths and copy families blocked or restricted as already required. No deletion or compliance claim without evidence. |
| ODP-06 Service and recovery objectives | DQ-006 and DQ-014 (Evidence pending) | Product owner and operations/recovery owner | Technical owner, data owners, security/privacy reviewers, independent recovery verifier | Define measurable service indicators, measurement windows, service scope, alert thresholds and data-class recovery objectives. Supply representative workload assumptions, backup manifests, isolated restore results, reconciliation and post-restore security/privacy checks. | Objectives remain unapproved. Do not claim recoverability from backup-job success or infer RTO/RPO. |
| ODP-07 Accountability and separation of duties | DQ-013 (Evidence pending) | Architecture/governance owner with each relevant record-family owner | Product owner, security/privacy/operations specialists, independent governance reviewer | Produce named appointments for owner, author, approver, executor, verifier and specialist reviewer where applicable. Record authority, scope, backup coverage, conflicts and independence controls. | Functional role labels remain proposals; no person receives authority by appearing in a matrix. |
| ODP-08 Operational ownership and incident response | DQ-010 (Evidence pending) | Product owner / operations owner | Service/provider owners, security/privacy owners, support lead, independent exercise reviewer | Provide named primary and backup coverage, service/provider inventory, alert routes, escalation contacts, access boundaries, runbooks, incident simulation and evidence of corrective actions. | No production enablement without accountable coverage and tested escalation. |
| ODP-09 Physical mapping and acceptance evidence | DQ-011 and DQ-015 (Evidence pending) | Architecture owner and quality owner, with each generic data/control owner | Security/privacy/recovery reviewers and independent test verifier | Reconcile conceptual records to actual physical stores and copies when implementation artifacts exist. Bind each acceptance test to a stable requirement, test/suite version, environment, build/configuration digest, execution ID, result, artifact and verifier. | Registry placeholders and proposed test scenarios are not physical mappings or passing tests. No schema lock or verification claim. |


**ODP-01 progress note (2026-12-13):** Specification 03 D-007 now records a proposed initial baseline for generic SaaS foundations: TypeScript/Node.js 24 LTS, Fastify, React/TypeScript with Vite, PostgreSQL, versioned REST/JSON, a database-backed transactional outbox with a separately runnable worker, and OCI-compatible containers. This is a candidate architecture, not a production approval. DQ-002 moves from Deferred to Evidence pending because a concrete candidate is now recorded; owner acceptance, current-version verification, architecture-fitness evidence, and independent security review remain outstanding. DQ-003, DQ-004 and DQ-005 are not changed. No schema lock, real-data processing, production deployment, or domain-operational capability is authorized.


**ODP-02 progress note (2026-12-13):** Specification 03 D-008 records a proposed shared-schema PostgreSQL tenant-isolation baseline: server-derived tenant membership, mandatory tenant identifiers, transaction-local fail-closed RLS, tenant-aware composite constraints, restricted runtime privileges, and explicit scope propagation across workers, caches, events, exports, support access and restore. DQ-004 moves from Deferred to Evidence pending because an enforceable candidate is now recorded. No implementation, adversarial test pass, independent security approval, production persistence, schema lock or deployment is claimed. The candidate remains blocked from production until its record inventory, threat model, implementation and negative verification are complete.

**ODP-03 progress note (2026-12-22):** Specification 03 D-009 records the proposed generic platform event contract: transactionally committed PostgreSQL outbox, immutable event identity, aggregate-version ordering, durable consumer deduplication, bounded retries and explicit poison handling, scoped replay cursors, snapshot watermark handoff, and authorization revalidation. DQ-005 moves from Deferred to Evidence pending because a candidate durable contract is now recorded. Client transport and dedicated broker remain unselected pending representative measurements. No implementation, delivery test pass, independent approval or production event path is claimed.

**ODP-04 progress note (2026-12-22):** Specification 03 D-010 now records a provider-neutral generic SaaS hosting/data-location baseline. It defines the service-by-service location and custody register, complete copy/access-flow inventory, fail-closed treatment of unknown destinations, provider/contract review criteria, portability and exit evidence, and the validation needed before a provider decision. The external discovery snapshot records AWS Africa (Cape Town, `af-south-1`) and Google Cloud Africa (Johannesburg, `africa-south1`) from their official public region inventories; these are not provider selections and do not prove service-specific storage, backup, support or subprocessor locations. DQ-003 remains Evidence pending. No provider account, service configuration, contract, DPA, subprocessor list, data flow or legal/privacy review was independently verified. No personal-data path, production deployment, cross-border copy, telemetry export, support access or recovery destination is authorized.

**Phase 1 / ODP-05 progress note (2026-12-23):** Specification 03 D-011 now records a proposed generic SaaS control-plane privacy, retention and copy-governance framework. It covers purpose/minimization, source-to-copy lineage, retention authority without invented durations, rights-request workflow, scoped holds, provider-held copies, audit minimization and post-restore governance overlays. DQ-007 and DQ-012 remain Evidence pending. No schedule, lawful basis, named privacy appointment, provider deletion capability, legal review or runtime deletion/restore behavior is approved or verified. The §8.19.4 review sequence is reorganized into five execution phases covering ODP-05; ODP-06; ODP-07/08; ODP-09; and final consolidation/release-gate review. This is sequencing only, not a new parent workstream or approval.
### 8.19.3 Decision packet submission template

Use one record per decision. Do not combine unrelated decisions merely to obtain one approval.

| Field | Required content |
|---|---|
| Decision ID and title | Existing DQ identifier and exact question |
| Decision status | Proposed status under Specification 03 §4.1 |
| Scope and exclusions | Exact platform boundary, environment, data classes and capabilities affected |
| Decision owner / approver | Named person, role, authority source and accepted appointment |
| Contributors and specialist reviewers | Named technical, security, privacy, legal, operations or other required reviewers |
| Evidence register | Evidence identifier, source, version/date, integrity reference and limitation |
| Options considered | Viable alternatives, comparative criteria, consequences and rejected options |
| Security and privacy impact | Trust boundaries, access, data location, copy lifecycle, misuse and residual risks |
| Operational impact | Ownership, support, observability, recovery, provider exit and cost |
| Acceptance and verification | Observable conditions, positive/negative test IDs, execution evidence and independent verifier |
| Interim controls | What remains disabled, restricted or unselected until implementation and verification |
| Decision rationale | Why the selected outcome is proportionate to the evidence and stated scope |
| Effective version and review trigger | Start date/version, expiry or reconsideration trigger, and change owner |
| Approval record | Approver identity, approval date, linked record and any dissent or conditions |

### 8.19.4 Five-phase execution plan

This five-phase execution plan groups the remaining existing ODP packets; it does not create new parent workstreams or imply approvals. Each phase is limited to generic SaaS control-plane foundations. Domain-operational capabilities remain excluded from this work.

1. **Phase 1 — Data governance:** ODP-05 (DQ-007/DQ-012): purpose/minimization, record and copy lineage, provider-held copies, retention authority, rights-request handling, holds, deletion and restore overlays.
2. **Phase 2 — Service and recovery:** ODP-06 (DQ-006/DQ-014): measurable service indicators, workload assumptions, recovery objectives, backup manifests, isolated restore and post-restore reconciliation.
3. **Phase 3 — People and operations:** ODP-07 (DQ-013) and ODP-08 (DQ-010): role appointments, separation of duties, primary/backup coverage, incident ownership, escalation and operational exercises. No names or appointments are fabricated.
4. **Phase 4 — Physical evidence:** ODP-09 (DQ-011/DQ-015): map conceptual record families to actual generic platform stores and copies when implementation artifacts exist; bind requirements to executable tests and independently reviewable results.
5. **Phase 5 — Consolidation and release-gate review:** reconcile all five phases with the existing decision register, architecture, risks, evidence references and release gates; identify what is document-complete versus externally blocked. Do not mark any item approved without its actual authority and evidence.

A phase is complete only to the extent its scoped documentation and evidence work has actually been performed. Provider contracts, legal opinions, named external appointments, implementation artifacts, runtime tests, restore drills and independent reviews cannot be manufactured by documentation work; those remain explicit evidence dependencies.

### 8.19.5 Decision status at preparation

- **Packets organized:** 9.
- **Decision IDs represented:** DQ-002 through DQ-015, excluding DQ-001 because first-release product scope is outside this generic-foundation package.
- **Decision approvals made by this package:** 0.
- **Named appointments created:** 0.
- **External specialist reviews completed:** 0.
- **Evidence packages supplied or independently verified:** 0.
- **Open decision statuses changed:** 0.
- **Implementation, schema-lock, production-data, privileged-access or release authority granted:** none.

This package makes the remaining generic decisions easier to route and evaluate. It does not remove any existing blocker.
## 8.18 Final documentation maturity and readiness assessment

**Assessment date:** 2026-12-10  
**Repository/ref inspected:** `kalaabalb/pharmalink`, `main` at `306467e184ce8c8f01f708cd0201aaa01428072a`  
**Assessment type:** Repository-bounded documentation and governance assessment. It is not a legal opinion, product validation, domain-workflow certification, security certification, architecture approval, or implementation audit.  
**Scope:** Document inventory, specification status, accumulated review evidence in §§8.1–8.17, open decisions in Specification 04, and implementation/release prerequisites. The assessment does not validate domain-specific medicine, inventory, dispensing, sales, purchasing, payment or clinical workflows.

### 8.18.1 Executive determination

**Disposition: Comprehensive draft specification package; not approved and not implementation-ready.**

The documentation set is substantial and has accumulated focused cross-document audits, traceability work, risk records and explicit readiness gates. However, repository evidence does not support declaring the documentation 100% mature or the product ready for implementation or release:

- All 30 numbered specifications remain marked **Draft** in `docs/README.md`.
- The root README identifies the project phase as product discovery/specification and states implementation has not started.
- The inspected `main` tree inventory recorded 33 tracked files, all documentation (root README plus 32 files under `docs/`); no application source, schema/models, migrations, automated tests, dependency/build manifests, deployment configuration or CI workflow were present in that inspected tree.
- The 15 cross-cutting decisions DQ-001–DQ-015 remain open: 12 are **Evidence pending** and 3 are **Deferred** (DQ-002, DQ-004 and DQ-005).
- Prior audits §8.1–§8.17 are documentation reviews, not proof of runtime behavior. No application test, provider configuration, production-equivalent isolation test, restore drill or operational exercise was executed by those reviews.
- Named accountable appointments and independent verifiers remain un evidenced in the repository review; DQ-013 remains Evidence pending.
- The first-release scope, architecture/technology baseline, tenant-isolation enforcement strategy, data-location posture, retention schedule, measurable service/recovery objectives and operational coverage do not have the approvals/evidence needed to close their respective gates.

**Documentation maturity: NOT SCORED.** The previously used 95% figure is withdrawn because no approved scoring rubric, weighted evidence model or reproducible calculation supports it. Overall project progress is also **NOT SCORED**; the former 15% figure is withdrawn for the same reason. Document review does not count as implemented product functionality.

### 8.18.2 Maturity dimensions

| Dimension | Assessment | Evidence and limitation |
|---|---|---|
| Repository/document inventory | REVIEWED | The inspected main tree contains the README and documentation set; this says nothing about untracked workspaces or other branches. |
| Specification coverage | SUBSTANTIAL DRAFT COVERAGE | Thirty numbered specifications exist and are indexed; all remain Draft. Presence does not prove completeness or validation. |
| Cross-document consistency | PARTIALLY REVIEWED | Generic platform reviews §§8.8–8.17 record findings and dependencies. These are bounded reviews, not line-by-line certification of all specifications. |
| Requirements and acceptance traceability | PARTIALLY DEFINED | §8.17 maps eight generic foundation areas to source clauses, acceptance conditions, positive/negative test expectations and evidence needs. Trace IDs are review-local, not an approved canonical registry. |
| Product-owner validation and first-release scope | NOT CLOSED | DQ-001 remains Evidence pending; research, cohort and approved capability boundary are not evidenced. |
| Architecture and technology baseline | NOT CLOSED | DQ-002 remains Deferred; DQ-005 remains Deferred; no final technology or event transport decision is recorded. |
| Tenant/security implementation baseline | NOT CLOSED | DQ-004 remains Deferred; no selected physical enforcement design or executed adversarial test evidence exists. |
| Privacy, retention and regulatory review | NOT CLOSED | DQ-007 and DQ-012 remain Evidence pending; applicable qualified review and physical-copy evidence are absent. Domain-specific legal/regulatory certification was not performed. |
| Operations, continuity and recovery | NOT CLOSED | DQ-006, DQ-010 and DQ-014 remain Evidence pending; no measured service objectives, named coverage or representative restore drill is evidenced. |
| Ownership and independent verification | NOT CLOSED | DQ-013 remains Evidence pending; proposed role matrices are not named appointments. |
| Implementation and automated verification | NOT STARTED IN INSPECTED MAIN TREE | No application implementation, migrations, tests or CI evidence was present in the recorded repository inventory. |
| Production release readiness | BLOCKED | No approved first-release baseline, implementation evidence, test evidence or release authorization exists. |

### 8.18.3 Open-decision summary

| Status | Count | IDs |
|---|---:|---|
| Evidence pending | 12 | DQ-001, DQ-003, DQ-006–DQ-015 |
| Deferred | 3 | DQ-002, DQ-004, DQ-005 |
| Closed by this assessment | 0 | None |

No status is changed by this assessment. In particular, a completed documentation review does not close the decision it describes.

### 8.18.4 What is complete, and what is not

**Completed as documentation work:** repository inventory; a schema-lock readiness matrix; lifecycle, retention and accountability audits; generic identity/membership state and authority reviews; session-revocation, audit-integrity, privacy-lifecycle and workload-identity consistency reviews; generic cross-specification review; and generic acceptance/traceability mapping. The exact scope and limitations of each are recorded in §§8.1–8.17.

**Still required before any bounded implementation proposal can be considered:** resolve the applicable product scope and safe capability boundary; approve the architecture/technology and data-location decisions; approve tenant-isolation design; establish the canonical requirement and permission baselines; complete privacy/data-class and retention decisions; assign accountable owners and independent verifiers; and define an implementation boundary that excludes every unapproved capability.

**Still required before production release:** implement the approved scope; reconcile actual physical stores and copies to the register; execute positive, negative, integration, migration, privacy, isolation and recovery tests; complete independent security/privacy/legal reviews where applicable; measure and approve service/recovery objectives; demonstrate alerting and support coverage; and obtain a scope-specific production release decision. These are future requirements, not work claimed complete here.

### 8.18.5 Gate decision

| Gate | Current result | Reason |
|---|---|---|
| Continue bounded documentation/governance work | ALLOWED | Does not require choosing unresolved technical or domain behavior. |
| Declare documentation 100% mature | NOT JUSTIFIED | All numbered specifications remain Draft; material decisions and evidence are open. |
| Approve a complete product implementation baseline | BLOCKED | First-release scope, architecture, tenant isolation and accountable approvals remain unresolved. |
| Lock production schema or process real tenant data | BLOCKED | Applicable schema, isolation, privacy, retention and evidence gates remain open. |
| Authorize production release | BLOCKED | No implementation, execution evidence or release approval exists. |

### 8.18.6 Final conclusion and next governance work

The documentation phase has produced a substantial reviewable draft, not a finished approved specification. The correct next step is not to start implementation or inflate the maturity indicator. It is to obtain explicit owner decisions and qualified evidence for the open gates, then revise only the affected authoritative specifications and acceptance records.

**Maturity and overall project progress are NOT SCORED.** The former 95% and 15% figures are withdrawn because no approved, reproducible scoring method supports them. No DQ item is closed, no specification is promoted to Approved, and no implementation, schema-lock or production-release authority is granted by this assessment.

This conclusion is limited to the repository and documents inspected on `main`. It does not establish whether work exists elsewhere, and it does not certify domain-specific operational specifications or legal compliance.



### 8.19.6 GOV-01 bootstrap and DQ-001 scope decision worksheet

**Purpose:** Convert the first dependency in §8.21.3 into one bounded, fillable decision record. This worksheet is part of ODP-07 and DQ-001; it creates no additional workstream or standalone decision. It is intentionally not pre-filled with a person's identity, organization, authority, geography, customer cohort, research findings or product approval.

#### A. GOV-01 appointment evidence — required before DQ-001 approval

| Required field | Authorized organization to complete |
|---|---|
| Appointment record ID | [Assign controlled identifier] |
| Appointing organization / legal entity | [Enter exact entity] |
| Delegating authority | [Named person, role and evidence of authority to delegate] |
| Appointee | [Full name; individual identity, not shared mailbox] |
| Role | GOV-01 — Product decision owner |
| Exact remit | Generic platform product scope, priorities, customer outcome trade-offs and DQ-001 decision record only |
| Explicit exclusions | No authority to approve legal conclusions, privacy/security findings, technical architecture, independent verification or any excluded domain-operational capability |
| Authority granted | [Propose / approve DQ-001 within documented delegation / execute / verify / advise — specify each separately] |
| Scope and environment | [Systems, environment, geography and decision classes covered] |
| Effective date / review date / expiry | [Complete] |
| Delegation evidence reference | [Controlled record ID and location] |
| Written acceptance reference | [Controlled record ID and location] |
| Competence and conflict review | [Evidence reference and reviewer] |
| Primary / backup coverage | [Named backup and separate acceptance, or explain why not yet required before non-production decision work] |
| Independent review of delegation | [Reviewer, basis of independence, conclusion and evidence reference] |
| Appointment status | UNASSIGNED until valid delegation and written acceptance are evidenced; do not mark ACTIVE from this worksheet alone |

**Bootstrap acceptance test:** GOV-01 is usable for DQ-001 only when the delegating authority is evidenced, the appointee has accepted the exact remit, conflicts and role combinations are reviewed, and any required independent review has concluded. If any field is missing, record **OPEN — AUTHORITY MISSING** and do not infer authority from repository authorship, account ownership or participation in this project.

#### B. DQ-001 first-release scope decision — complete only by the accepted GOV-01

| Decision field | Required authorized entry |
|---|---|
| Decision ID / version | DQ-001 / [Version] |
| Decision owner / appointment | [GOV-01 name and accepted appointment ID] |
| Decision date / effective date | [Complete] |
| Launch geography | [Specific country/region and rationale; do not infer from project name or developer location] |
| Initial customer cohort | [Precisely bounded organization/customer type, size or eligibility criteria; evidence required] |
| Research evidence | [Interview/observation summary, dates, sample and limitations; link controlled evidence, do not invent findings] |
| Generic platform foundation included | [Select only explicitly approved shared capabilities, with exact boundaries and acceptance criteria] |
| Conditional items | [Item, unmet prerequisite, owner and condition for reconsideration] |
| Deferred / excluded items | [Explicit exclusions and confirmation they remain disabled/unavailable] |
| Data and environment boundary | [Synthetic/non-production or approved data class; provider/location approval remains separately gated by DQ-003 and privacy decisions] |
| Support and operating assumptions | [Evidence-backed coverage and hours; do not promise unsupported service levels] |
| Risks and mitigations | [Risk IDs, controls, residual risks and acceptance authority] |
| Required reviews | [Security, privacy, qualified legal, architecture or other review as applicable to the exact scope] |
| Acceptance criteria | [Observable, testable conditions and evidence IDs; do not claim tests passed before execution] |
| Decision outcome | [Approved / Rejected / Evidence pending / Deferred] |
| Rationale and alternatives | [Evidence-based rationale, including defer/no-change] |
| Reopen triggers | [Scope, geography, cohort, provider, data, security or operating change triggers] |
| Approval record | [Named approver, authority basis, signature/record reference and version] |

**Non-negotiable scope constraints for this worksheet:**

1. This generic foundation worksheet does not define, approve or enable medicine, inventory, dispensing, purchasing, sales, clinical, payment or supply-chain operations.
2. Do not interpret a broad label such as “pharmacy platform” or “management capabilities” as an approved capability list. Every included capability requires a precise boundary and explicit approval.
3. A geography or cohort cannot be selected solely because it is convenient for development. Record the actual intended launch boundary and supporting evidence.
4. DQ-003, DQ-004, DQ-007, DQ-013 and other applicable gates remain independent. DQ-001 approval cannot waive hosting, tenant isolation, privacy, appointment, security or verification requirements.
5. If research, authority or required review is unavailable, the correct outcome is **Evidence pending** or **Deferred — disabled**, not a guessed decision.

#### C. DQ-001 closure check

DQ-001 may be presented for closure only when all are true:

- [ ] GOV-01 appointment is accepted and its delegation evidence is verified.
- [ ] Geography and initial cohort are exact and supported by dated evidence.
- [ ] Included, conditional, deferred and excluded items are individually enumerated.
- [ ] Every included item has a bounded description and observable acceptance criteria.
- [ ] Required specialist reviews are recorded, with unresolved issues visible.
- [ ] Data/environment boundaries and dependencies on other DQ gates are explicit.
- [ ] The authorized owner records a versioned outcome, rationale, approver and reopen triggers.
- [ ] The decision is reconciled into affected authoritative specifications and the risk register.

**Current worksheet result:** NOT SUBMITTED. No person, delegation, cohort, geography, research evidence, capability list or approval was supplied by this document update. GOV-01 remains UNASSIGNED in repository evidence; DQ-001 remains Evidence pending. This worksheet reduces ambiguity and gives the authorized organization a single record to complete; it does not close either item.


## 8.20 Generic platform owner appointment and responsibility register

**Review date:** 2026-12-10  
**Status:** Proposed appointment framework; no person or organization has been appointed by this section.  
**Scope:** Generic SaaS platform governance and shared infrastructure only. This section does not assign ownership for tenant business operations, regulated workflows, professional decisions, or domain-specific records.

### 8.20.1 Purpose and appointment boundary

Sections 2.1–2.2 and 8.19 identify functional destinations and owner-decision packets. This section converts those destinations into a controlled appointment register: it states which accountable functions must exist, the authority each function may exercise, the independence constraints, and the evidence required before an appointment is treated as accepted.

A role definition is not an appointment. A person’s authorship of repository commits, possession of an account, job title, technical contribution, or participation in a discussion does not establish acceptance, competence, delegated authority, or independence. No individual is appointed by this document. The organization with authority to operate the platform must make and record each appointment explicitly.

Use one appointment record per person-role-scope assignment. A person may hold more than one role only where the combination is expressly permitted by the separation rules below and supported by a documented conflict/risk assessment. Do not use a generic team mailbox or shared account as the accountable person.

### 8.20.2 Required generic platform functions

| Role ID | Required function | Purpose and bounded scope | May propose / decide / execute / verify | Prohibited authority or combination |
|---|---|---|---|---|
| GOV-01 | Product decision owner | Owns platform-level product priorities, approved scope boundaries, customer outcome trade-offs and decision records | Propose scope/options; approve only the product decisions formally delegated to this role; request implementation; verify that product evidence is considered | Cannot approve legal/privacy/security conclusions solely by product authority; cannot unilaterally waive technical release gates |
| GOV-02 | Technical architecture owner | Owns platform architecture proposals, technology evaluation, interface boundaries and architecture decision records | Propose and document architecture; approve bounded architecture decisions if formally delegated; review implementation conformance | Cannot self-certify independent security, privacy, recovery or production acceptance evidence |
| GOV-03 | Security owner | Owns platform security policy, threat/risk treatment, security exception recommendations and security review coordination | Propose security controls; approve only delegated security-policy decisions; require containment or recommend disabling affected platform capability; review security evidence | Cannot independently verify controls that this role designed, configured or operated where independent verification is required; cannot grant itself privileged access |
| GOV-04 | Privacy and data-governance owner | Owns platform-level data-purpose inventory, privacy-control coordination, data-subject process governance and retention decision preparation | Propose data governance and retention decisions; approve only delegated internal privacy controls; coordinate qualified legal review; verify that evidence and processor/copy inventories are complete | Cannot substitute internal approval for legal advice, competent-authority approval or a data subject’s rights; cannot self-approve a high-impact privacy exception |
| GOV-05 | Service operations owner | Owns service health, operational runbooks, incident coordination, support coverage and customer communications for the SaaS platform | Propose service objectives and operational procedures; execute approved operational changes; coordinate incident response; report service evidence | Cannot approve its own recovery success or independently close incidents where independent review is required |
| GOV-06 | Database and recovery owner | Owns generic platform persistence operations, backup/restore procedures, recovery dependencies and database change execution | Propose data-platform controls; execute authorized migrations/backups/restores; maintain recovery evidence; request recovery acceptance | Cannot independently verify a restore or approve its own production data migration; cannot hold unrestricted runtime and recovery authority in one credential |
| GOV-07 | Quality and acceptance owner | Owns requirement-to-test traceability, test strategy, release evidence collation and acceptance reporting | Propose acceptance criteria; coordinate test execution; reject incomplete evidence; verify traceability completeness | Cannot mark tests passed without execution artifacts; cannot independently verify a test suite it authored or executed where independence is required |
| GOV-08 | Independent security verifier | Independently assesses defined security controls and their evidence for a specified version/environment | Inspect evidence; execute or witness independent tests; report findings and limitations; recommend pass/fail | Must not be the sole author, implementer, or operator of the control being independently verified; has no authority to silently waive findings |
| GOV-09 | Independent recovery verifier | Independently reviews or witnesses restore/recovery exercises and validates the stated recovery evidence | Inspect recovery plan and artifacts; witness representative exercises; verify integrity and dependency checks; report residual risks | Must not be the restore operator or sole author of the recovery procedure for the same exercise; cannot approve a recovery objective on behalf of the accountable business owner |
| GOV-10 | Qualified legal/privacy specialist reviewer | Provides jurisdiction-specific legal/privacy advice when the data, processing, contracts, transfers or regulatory questions require it | Advise on applicable obligations and evidence; identify uncertainty and conditions; issue a bounded written review within competence | Advice is not platform product approval, technical implementation, or competent-authority authorization; do not represent an unqualified internal role as qualified counsel |
| GOV-11 | Platform customer-support owner | Owns ordinary SaaS customer support intake, case routing, communication standards and support quality | Propose support procedures; coordinate case handling; execute only approved, case-scoped support actions | Cannot grant itself tenant access, bypass authorization, alter customer records outside approved workflows, or approve its own exceptional access |

The organization may combine compatible responsibilities only after recording the exact scope and rationale. It may add roles where scale, law, contract or risk requires them. It must not remove a required independent verifier merely to reduce staffing.

### 8.20.3 Authority model

Every appointment must distinguish the following authority types rather than treating “owner” as unrestricted permission:

1. **Propose:** prepare an option, change, control, risk treatment or decision for review.
2. **Approve:** make a bounded decision only where a documented delegation grants that decision authority.
3. **Execute:** perform an approved operational or technical action through an individually attributable identity and least-privilege grant.
4. **Verify:** assess whether a defined requirement or action is supported by sufficient evidence; independent verification must be separate from the work being verified where required.
5. **Advise:** provide specialist input within demonstrated competence; advice does not itself grant approval or execution authority.

A role appointment must name the exact decision classes, environments, systems, data scope and effective period. Approval authority does not imply permission to execute. Execution permission does not imply authority to approve. A technical administrator is not automatically a product, privacy, legal or security decision owner.

### 8.20.4 Separation-of-duties and independence rules

| Control situation | Required separation | Allowed exception |
|---|---|---|
| High-impact security, privacy, identity, authorization, audit, recovery or privileged-access policy | Author and approver are different people; independent verifier is separate from implementation/operation where the verification objective requires it | No exception where law, contract or the stated control objective requires independence |
| Production migration or restore | Executor is separate from the person granting approval; independent verifier reviews the outcome before dependent service reactivation where required | A documented emergency procedure may permit a bounded executor action, but retrospective independent review and evidence remain mandatory |
| Release acceptance | Implementer cannot be the sole acceptance authority for their own work | Small-team compensating review may be considered only for low-risk scope, with documented rationale and no waiver of mandatory controls |
| Privacy/legal determination | Qualified reviewer is distinct from the person proposing the commercial or technical change | Internal roles may gather facts but cannot claim specialist approval without the required competence |
| Support or emergency access | Requester, approver and executor are separated where practicable; access is case-bound, purpose-bound, least-privilege and time-limited | Emergency containment may proceed under a pre-approved break-glass policy; independent retrospective review is required |
| Routine low-risk documentation maintenance | Author and reviewer may be combined only if no material policy, security, privacy, legal, financial or release decision is being made | Record the low-risk classification and review rationale |

No blanket role-combination exception is granted here. When staffing makes required separation impossible, the affected decision or capability remains pending/disabled until an acceptable independent control is documented.

### 8.20.5 Appointment and acceptance evidence

For each role assignment, retain an access-controlled appointment record containing:

- unique appointment ID and role ID;
- named individual and the organization legally/accountably delegating the role;
- exact responsibility, decision classes, system/environment and data scope;
- authority type(s): propose, approve, execute, verify or advise;
- effective date, expiry/review date and appointment status;
- evidence of the delegating authority’s power to make the appointment;
- written acceptance by the appointee, including acknowledgement of boundaries and conflicts;
- competence evidence appropriate to the role and risk, without inventing or assuming credentials;
- conflict-of-interest and role-combination assessment;
- primary and named backup, with separate acceptance and equivalent bounded authority;
- access/permission grant references, if any, and confirmation that grants match the appointment;
- required training or briefing completion where applicable;
- specialist-review applicability and reviewer reference;
- revocation, handover and records-custody arrangements.

A role is **UNASSIGNED** until delegation and acceptance evidence are both recorded. It is **ASSIGNED_PENDING_ACCESS_REVIEW** until technical grants, if needed, are checked against the appointment. It is **ACTIVE** only for the recorded scope and period after required checks. These are appointment-register statuses, not user-account or membership states. An expired, suspended or revoked appointment must not continue to authorize new decisions or privileged actions.

### 8.20.6 Backup coverage, review and revocation

Every critical function must have a named primary and a named backup before the relevant service or control is relied upon in production. Backup coverage is not shared credentials: each person uses an individual identity and receives only the minimum authority needed for the coverage period. Delegation, activation, expiry and return of backup authority must be recorded.

Review an appointment at least when its scheduled review date arrives and whenever the person changes role, leaves the organization, changes scope, has a material conflict, fails a required review, or when the relevant system, jurisdiction, service provider or risk changes. Revoke or reduce authority promptly when the appointment ends or its basis no longer applies. Record handover of open decisions, incidents, evidence, keys or custody references without copying secret material into the appointment register.

### 8.20.7 Current appointment status and DQ-013 evidence

| Required role | Named primary evidenced in repository | Accepted appointment evidenced | Named backup evidenced | Current result |
|---|---|---|---|---|
| GOV-01 Product decision owner | No | No | No | UNASSIGNED |
| GOV-02 Technical architecture owner | No | No | No | UNASSIGNED |
| GOV-03 Security owner | No | No | No | UNASSIGNED |
| GOV-04 Privacy/data-governance owner | No | No | No | UNASSIGNED |
| GOV-05 Service operations owner | No | No | No | UNASSIGNED |
| GOV-06 Database/recovery owner | No | No | No | UNASSIGNED |
| GOV-07 Quality/acceptance owner | No | No | No | UNASSIGNED |
| GOV-08 Independent security verifier | No | No | No | UNASSIGNED |
| GOV-09 Independent recovery verifier | No | No | No | UNASSIGNED |
| GOV-10 Qualified legal/privacy specialist reviewer | No | No | No | UNASSIGNED |
| GOV-11 Platform customer-support owner | No | No | No | UNASSIGNED |

“Not evidenced in the inspected repository” is not a claim that the organization has no such personnel. It means this review has no appointment record on which to rely. No person is nominated, inferred from commit metadata, or appointed by this register. DQ-013 remains **Evidence pending**.

### 8.20.8 Closure criteria and interim restrictions

DQ-013 may be reconsidered only when the appointment records for every role applicable to the approved release scope contain delegation, acceptance, competence/conflict assessment, primary/backup coverage and bounded authority; role combinations satisfy the independence rules; required specialist reviews are evidenced; and technical access grants match the accepted appointments. A role that is genuinely not applicable must have a recorded scope-based rationale and accountable reviewer, not a blank cell.

Until then:
- do not treat proposed function labels as named accountability or grant permissions;
- do not grant production, tenant-data, migration, backup, restore, key-custody or emergency access based on this register;
- do not self-approve high-impact policy, security, privacy, recovery or release decisions;
- do not declare operational coverage or independent verification complete;
- keep affected decisions and release gates open, and preserve the safe interim restrictions in §8.19.

This section is a governance template and repository-bounded status assessment. It is not a legal opinion, organizational appointment, security assessment, or authorization to implement or operate any product capability.


## 8.21 Governance approval and evidence-gap closure review

**Review date:** 2026-12-10  
**Status:** Review framework; no approval, decision closure, test pass, specialist opinion or implementation authority is created here.  
**Scope:** Generic platform governance and shared infrastructure. Product-domain and regulated operational capabilities remain outside this review and must remain excluded/disabled unless separately and appropriately authorized.

### 8.21.1 Purpose and method

Sections 8.19–8.20 define owner-decision packets and the required appointment framework. This section consolidates DQ-001–DQ-015 into a closure plan that distinguishes (a) an accountable decision, (b) supporting evidence, (c) specialist advice or external authorization, (d) technical verification, and (e) release approval. These are different acts and cannot substitute for one another.

A document update, proposed design, repository commit, meeting note, or role label is not an approval. A decision closes only when the authorized decision owner records an exact-scope, versioned decision under Specification 03 §4.1, supported by the required evidence and reviews. Evidence is accepted only for the exact system, build, schema, provider, environment and scope it describes. An approval for one scope does not imply approval for adjacent capabilities or jurisdictions.

### 8.21.2 Decision-by-decision closure map

| Decision | Current status | Decision authority required | Minimum closure evidence | External/specialist or independent review | Safe interim boundary |
|---|---|---|---|---|---|
| DQ-001 First-release scope | Evidence pending | Authorized product decision owner | Versioned Included / Conditional / Deferred scope; bounded cohort/geography; explicit capability exclusions; research evidence and acceptance criteria | Qualified review for any capability whose legal, privacy or safety status requires it | No unapproved product-domain capability is enabled or treated as part of launch scope |
| DQ-002 Technology baseline | Deferred | Technical architecture decision owner | Comparative evaluation, constraints, cost/operability evidence, selected baseline, architecture fitness rationale and revisit triggers | Security and operations review; independent review where material risk warrants | Candidate technologies remain unselected; no production implementation baseline |
| DQ-003 Hosting and data location | Evidence pending | Authorized platform/product owner with security/privacy accountability | Provider/subprocessor inventory; verified country/region and physical location for each relevant store/copy; access and transfer map; contract and deletion evidence | Qualified legal/privacy review and any required competent-authority approval before affected transfer | No personal-data path to an unverified destination |
| DQ-004 Tenant isolation | Deferred | Technical architecture owner and security approver | Threat model; tenant/branch boundary model; selected enforcement design; adversarial negative tests; pooled-connection/cache/realtime/export/restore evidence | Independent security verifier | No production tenant-data path or production schema lock |
| DQ-005 Event and realtime architecture | Deferred | Technical architecture decision owner | Transport/topology comparison; durable event identity; authorization freshness; reconnect/replay, ordering, duplicate and missed-event tests; operational/provider-exit plan | Security and operations review; independent verification of critical delivery guarantees | No transport selected; no reliability claim based on a prototype |
| DQ-006 Service and recovery objectives | Evidence pending | Product/service owner and operations owner | Workload assumptions; measurable service indicators; approved service classes; explicitly approved RTO/RPO by data class; load and recovery exercise results | Independent recovery verifier and relevant customer/contract review | No unmeasured availability or recoverability claim |
| DQ-007 Retention and replicated copies | Evidence pending | Privacy/data-governance decision owner | Record/copy inventory; purpose and authority analysis; controller/processor allocation; approved schedule references; provider deletion and restore treatment | Qualified legal/privacy review; independent evidence verification where needed | No invented retention periods; affected unassessed data paths remain blocked |
| DQ-008 Subscription, suspension and customer exit | Evidence pending | Product/commercial decision owner | Approved SaaS policy; notices; dispute handling; access/export/exit rules; support and offboarding tests | Legal and operations review | No destructive suspension or silent removal of required customer access/export paths |
| DQ-009 Localization baseline | Evidence pending | Product decision owner | User/device research; language and script selection; date/calendar/timezone/currency conventions; accessibility and translation acceptance tests | Qualified language/translation and accessibility review as applicable | Do not infer supported locales from framework defaults |
| DQ-010 Operations and incident ownership | Evidence pending | Product owner and service operations owner | Accepted primary/backup appointments; service/provider inventory; alert routing; runbooks; on-call/coverage evidence; escalation and incident exercise | Independent review of incident/recovery exercise where required | No production enablement without accountable coverage |
| DQ-011 Physical record registry and schema evidence | Evidence pending | Architecture owner with each applicable data owner | Actual schema, migration, object, event, audit, export and backup inventories reconciled to the register; constraints and lifecycle mapping; exact-version evidence | Security/privacy reviewers and independent schema/recovery verification | Register templates remain unmapped; no production schema lock |
| DQ-012 Retention-class gap decisions | Evidence pending | Privacy/data-governance owner with applicable data owners | Each §5.3 queue item resolved by exact-scope decision; purpose, copy lineage, schedule, physical mapping and post-restore treatment | Qualified legal/privacy review where applicable; evidence verifier | No forced classification, invented period or enablement of affected path |
| DQ-013 Accountability appointments | Evidence pending | Authorized organizational delegator and governance owner | Accepted named appointments; scope/delegation; competence and conflict assessment; primary/backup coverage; access-grant alignment; all six accountability dimensions resolved where applicable | Independent verifier and qualified specialist roles appointed where required | Proposed role labels do not grant authority; no production or privileged access based on templates |
| DQ-014 Recovery and post-restore evidence | Evidence pending | Operations/recovery owner and authorized service/release approver | Exact recovery set and manifests; schema/registry versions; dependency and control checkpoints; isolated restore exercise; reconciliation and post-restore revocation/privacy/retention checks | Independent recovery verifier | No recoverability claim or resumption of affected paths on template-only evidence |
| DQ-015 Acceptance-test execution evidence | Evidence pending | Quality/acceptance owner with requirement owners | Stable test IDs; approved criteria; suite/version; build/environment digest; execution IDs; results; logs/artifacts; defect disposition and traceability | Independent verifier for high-impact controls and release-critical claims | Requirements and test references are not test execution or passing evidence |

“Decision authority required” identifies a functional destination, not an appointment. The accepted appointment evidence in §8.20 is a prerequisite to relying on a named decision owner. Where one decision requires multiple approvals, all required approvals must be recorded; the table does not collapse them into a single sign-off.

### 8.21.3 Closure sequence and dependencies

Use the following sequence to avoid approving downstream work without its prerequisites:

1. **Establish the minimum decision authority:** evidence the accepted GOV-01 product decision-owner appointment (and any reviewer required to validate that delegation) so DQ-001 can be decided without self-appointment or inferred authority. Do not treat this bootstrap appointment as closure of DQ-013.
2. **Bound the scope:** resolve DQ-001 with an explicit, safe first-release boundary and identify which governance functions are applicable to that scope. Any unapproved or restricted capability remains excluded; this generic infrastructure review does not authorize product-domain capabilities.
3. **Complete scope-applicable appointments:** resolve the applicable parts of DQ-013, including technical, security, privacy, operations, quality, independent-verification and specialist roles, with accepted appointments and backups before relying on their decisions, privileged actions or production coverage. Record any role deemed not applicable with a scope-based rationale and authorized review.
4. **Set the architecture envelope:** evaluate DQ-002, DQ-004 and DQ-005 together where dependencies overlap. A technology choice cannot bypass tenant-isolation or event-security requirements.
5. **Approve data and service constraints:** resolve DQ-003, DQ-006, DQ-007, DQ-008 and DQ-009 with the relevant qualified reviews and evidence.
6. **Reconcile physical implementation artifacts:** only after an authorized bounded design exists, address DQ-011 and applicable DQ-012 queue items against actual schema/provider/copy inventories.
7. **Verify operational readiness:** execute the DQ-014 recovery evidence plan and DQ-015 acceptance suites against exact versions, with independent review where required.
8. **Make a separate release decision:** the authorized release owner records the exact scope, build, environment, residual risks, evidence references, exclusions and rollback/disable conditions. Closing a DQ item does not itself authorize release.

Dependencies may be prepared in parallel where safe, but a downstream gate must not be marked complete until its prerequisites are met. If an upstream decision is deferred, record the affected downstream items and preserve their disabled/blocked status.

### 8.21.4 Required decision record and evidence package

For every DQ closure, the evidence package must contain:

- stable DQ ID, decision title, exact question and bounded scope;
- accountable decision owner and appointment reference under §8.20;
- options considered, including defer/no-change and the reason alternatives were rejected;
- source evidence, collection date, version, provenance and known limitations;
- required specialist advice, reviewer identity, competence basis and written conclusion;
- exact affected specification sections and versions, requirements, data classes, services and environments;
- selected outcome, consequences, residual risks, safe interim behavior and excluded scope;
- approval identity, authority basis, decision date, effective version and review/reopen triggers;
- implementation and verification references, where relevant, tied to exact build/schema/provider versions;
- independent verifier conclusion where required;
- status change rationale and change history.

Do not store secrets, credentials, private keys, or unnecessary personal data in the decision package. Link to controlled evidence repositories using stable references and access controls.

### 8.21.5 Closure status rules

A DQ item may move from Evidence pending or Deferred to Approved/Closed only when its own closure criteria are satisfied and recorded. Use the following outcomes accurately:

- **OPEN — AUTHORITY MISSING:** no valid appointed decision owner or delegation is evidenced.
- **OPEN — EVIDENCE MISSING:** owner exists, but required facts, tests, specialist review or artifacts are incomplete.
- **OPEN — REVIEW REQUIRED:** evidence exists but a required independent or specialist review has not concluded.
- **APPROVED — BOUNDED:** the authorized owner approved an exact scope/version with exclusions and evidence references.
- **DEFERRED — DISABLED:** no decision is made; the capability remains technically and operationally fenced.
- **REJECTED:** the proposal is explicitly rejected with rationale; it must not be silently reintroduced.
- **SUPERSEDED:** a later approved version replaces the earlier decision while preserving history.

A checklist, packet, template, completed audit, or repository commit is not itself a status transition. No status is changed by §8.21.

### 8.21.6 Current review result

At this review, DQ-001, DQ-003, DQ-006–DQ-015 remain Evidence pending, while DQ-002, DQ-004 and DQ-005 remain Deferred. No new appointment evidence, external specialist opinion, provider/location evidence, executed test result, restore exercise, or formal organizational approval was supplied with this task. Therefore, **zero DQ items are closed by this review**.

The repository's latest inspected state still does not establish named role appointments, application implementation, physical schema mapping, executed acceptance tests, or production operations. The review does not infer that such evidence cannot exist elsewhere; it records that it was not supplied or verified here.

### 8.21.7 Gate conclusion

| Activity | Result |
|---|---|
| Continue generic documentation and governance preparation | ALLOWED |
| Prepare evidence packages and obtain authorized reviews | ALLOWED |
| Treat proposed role labels as appointments | NOT ALLOWED |
| Declare any open DQ item closed from this review | NOT ALLOWED |
| Approve production schema, real tenant-data processing or privileged access | BLOCKED |
| Enable excluded or unapproved product-domain capabilities | BLOCKED |
| Declare production release readiness | BLOCKED |

This is a repository-bounded governance review, not legal advice, an organizational approval, an independent technical assessment, or a production authorization. Documentation maturity and overall project progress estimates are unchanged by this section.


## 8.22 Documentation dependency and contradiction closure audit

**Review date:** 2026-12-10  
**Status:** Bounded documentation audit; no decision approval, DQ closure, test pass or implementation authority is created.  
**Scope:** Generic governance, cross-cutting decision status, specification index and readiness reporting. Domain-operational and regulated workflows were not reviewed or authorized.

### 8.22.1 Cross-document status reconciliation

The following records were compared on the inspected `main` revision: Specification 03 decision-status definitions; Specification 04 §9 and its dated review summaries; the specification index; and this register §§8.18–8.21.

| Check | Finding |
|---|---|
| DQ inventory | DQ-001–DQ-015 are present in the decision map and risk register. |
| Status counts | 12 Evidence pending and 3 Deferred; Deferred IDs are DQ-002, DQ-004 and DQ-005. |
| DQ-013 appointments | The appointment register reports no evidenced named primary, accepted appointment or named backup for GOV-01–GOV-11; DQ-013 remains Evidence pending. |
| DQ-014 recovery | The recovery crosswalk is an evidence framework; lifecycle rows remain unassessed and no restore exercise is evidenced. |
| DQ-015 acceptance | Traceability references and proposed tests are not execution results; no passing execution evidence is recorded. |
| Specification status | The index lists all 30 numbered specifications as Draft. |
| Readiness reporting | Documentation maturity and overall project progress are NOT SCORED; prior 95% and 15% estimates are withdrawn because no approved reproducible scoring method exists. |
| Gate language | Schema lock, production data processing, privileged access and production release remain blocked pending their applicable evidence and approvals. |

No conflicting DQ status or count was found in the reviewed summary records. This is a bounded cross-reference check, not a full content certification of all 30 specifications.

### 8.22.2 Dependency-order defect and correction

The prior §8.21.3 sequence placed completion of all scope-applicable GOV-01–GOV-11 appointments before DQ-001 scope approval, while also defining appointment applicability by the approved release scope. That ordering could be read as circular: the scope determines which appointments are applicable, but the scope decision itself requires an authorized product decision owner.

The sequence is corrected to require a narrowly bounded GOV-01 appointment first, then DQ-001 scope definition, followed by the remaining scope-applicable appointments and independent reviewers before their decisions, privileged actions or production coverage are relied upon. The initial GOV-01 appointment does not close DQ-013; DQ-013 remains open until all applicable appointment evidence and any justified non-applicability decisions are recorded.

This correction clarifies dependency order only. It does not appoint anyone, reduce independence requirements, change a DQ status, or authorize implementation.

### 8.22.3 Editorial and scope limitations

The risk-register DQ rows are not numerically ordered at the end (DQ-015, DQ-014, DQ-013). This is an editorial ordering issue only; the IDs, meanings and statuses reconcile with the closure map. It is not changed here because reordering the rows would create unrelated churn and no ambiguity in identity.

The audit did not inspect external appointment records, legal opinions, provider contracts/location evidence, application code, deployed infrastructure, physical schemas, test runs or recovery artifacts. “Not evidenced” means not available in the inspected repository materials; it does not assert nonexistence elsewhere.

### 8.22.4 Result

- Confirmed status contradictions in reviewed records: **0**.
- Dependency-order ambiguity corrected: **1**.
- Editorial DQ row-order issue recorded: **1**.
- DQ items closed by this audit: **0**.
- Specification documents promoted to Approved: **0**.

All prior DQ statuses and readiness restrictions remain unchanged. Continue only bounded documentation and evidence preparation; do not infer technical, legal, organizational or production approval from this audit.

### 8.22.5 Correction to progress reporting

The earlier 95% documentation-maturity and 15% overall-progress figures are withdrawn. Neither was produced by an approved rubric or reproducible calculation, and repeating them created a misleading impression of measured completion. Current reporting uses evidence-based counts and gate states instead: 30 numbered specifications are Draft; 12 DQ items are Evidence pending; 3 are Deferred; and no DQ item is closed. These counts describe repository status, not a percentage. Do not substitute a new percentage until an explicit scoring rubric, weights, evidence requirements and calculation method are approved.

**Phase 2 / ODP-06 progress note (2026-12-23):** Specification 03 D-012 now records the proposed generic SaaS control-plane SLI, capacity and recovery-evidence baseline. It defines reproducible measurement contracts, synthetic critical journeys, service/capacity evidence, per-data-class RTO/RPO decision records without numeric assumptions, recovery-set manifests, isolated restore and reconciliation steps, post-snapshot governance overlays, stop conditions and independent verification. Existing Specification 11 §12.1 remains the detailed objective-measurement contract; D-012 scopes the decision to generic platform control-plane services. DQ-006 and DQ-014 remain Evidence pending. No representative load measurements, approved numeric objectives, provider backup configuration, recovery manifest, executed restore drill, measured RTO/RPO, accepted owner appointment or independent verifier evidence was supplied or verified. No production recovery claim is authorized.

**Phase 3 / ODP-07/08 progress note (2026-12-23):** Specifications 03 D-013 and D-014 now provide the proposed generic SaaS accountability and operations baseline. D-013 maps the existing GOV-01–GOV-11 role vocabulary to bounded authority, compatible early-stage combinations, mandatory separation for high-impact controls, primary/backup appointment evidence, access alignment and revocation. The project owner is identified as product owner and initial technical decision-maker for planning only; formal appointment/delegation evidence is not present, and no additional person has been invented. D-014 defines the service ownership register, incident-command roles, severity and escalation records, verified customer communications, restricted support access, synthetic exercises and corrective-action follow-through. The existing Specification 28 remains the detailed operational runbook owner. DQ-013 and DQ-010 remain Evidence pending: no accepted named appointment set, backups, access review, provider/service inventory, staffed coverage, executed alert-routing or incident exercise, or independent review has been supplied or verified. Production support, on-call and SLA claims remain unapproved.

**§8.20.7 clarification (2026-12-23):** The project owner has identified the product-owner and initial technical-decision functions for the independent Pharmalink product. This is recorded as project context only; the repository still lacks the formal delegation, written acceptance, competence/conflict record, named backup and access-review evidence required for an ACTIVE appointment. The GOV-01/GOV-02 formal appointment status therefore remains UNASSIGNED for governance approval and production authority. This clarification does not appoint anyone, infer a legal entity or grant privileged access.

**Phase 4 / ODP-09 progress note (2026-12-23):** A fresh recursive Git tree inspection of `kalaabalb/pharmalink` `main` at pre-update head `3d45cb15125399ae865123f7f542157b5d4c0c46` returned 33 tracked files: root README plus 32 documentation files. No application source, schema/DDL, ORM models, migrations, test suite/fixtures/configuration, build/dependency manifests, container/deployment files or CI workflows were present in that inspected tree. Accordingly, the 33 conceptual control-plane lifecycle rows remain UNMAPPED; the 33-row PRR/WFC crosswalk remains REFERENCES ONLY; no test execution or schema-lock PASS is evidenced. This is a repository-bounded finding, not a claim about untracked files or other branches. DQ-011 and DQ-015 remain Evidence pending. Physical reconciliation and executable acceptance verification are blocked until actual implementation artifacts and exact-version test evidence exist; no physical objects, test IDs, pass results or verifier identities are fabricated.

**Phase 5 / five-phase consolidation and release-gate review (2026-12-23):** The five-phase execution plan has been reconciled against Specification 03 decisions D-007–D-014, Specification 04 DQ-001–DQ-015, the physical-record register, Specifications 11/26/28/29/30 and the current repository tree. The result is:
- **Phase 1 / ODP-05:** documentation baseline recorded in D-011 for generic control-plane purpose/minimization, copy lineage, retention authority, rights-request handling, holds and restore overlays. External legal/privacy, provider and runtime evidence remains outstanding.
- **Phase 2 / ODP-06:** documentation baseline recorded in D-012 for measurable SLI/SLO evidence, capacity assumptions, data-class recovery objectives and isolated restore evidence. Numeric objectives and recovery claims remain unapproved and untested.
- **Phase 3 / ODP-07/08:** documentation baselines recorded in D-013/D-014 for bounded accountability, separation of duties, service ownership and incident command. Formal appointments, backups, access review, staffed coverage and exercises remain unevidenced.
- **Phase 4 / ODP-09:** repository inspection found no tracked implementation, schema, migration, test or deployment artifacts. All 33 conceptual control-plane families remain UNMAPPED; the 33 lifecycle crosswalk rows remain REFERENCES ONLY.
- **Phase 5:** current summaries and release-gate consequences reconciled. The risk register contains 15 open decisions, all Evidence pending; zero are Deferred and zero are Closed. All 30 numbered specifications remain Draft. No specification is promoted to Approved.

**Release-gate determination:** The documentation-only work is complete for the five scoped review phases to the extent possible from available repository evidence. The project is **not implementation-ready and not production-ready**. Production schema lock, real personal-data processing, privileged production access, provider-dependent data paths, production support commitments, backup/recovery claims and release remain blocked by their applicable decisions and evidence. No legal opinion, provider selection, appointment, implementation, runtime test, restore drill, independent verification or release approval is inferred. Documentation maturity and overall progress remain NOT SCORED; no percentage is substituted.

**Current open-decision reconciliation:** DQ-001–DQ-015 are all **Evidence pending** in Specification 04 as of this review. The previous 12 Evidence pending / 3 Deferred count in §8.18/§8.22 is a historical 2026-12-10 snapshot, not the current register state; the current count is 15 Evidence pending / 0 Deferred / 0 Closed. DQ-002, DQ-004 and DQ-005 now have candidate baselines recorded but remain unapproved and unverified. Phase work changed no DQ status.



**Post-Phase-5 implementation update (2026-12-23):** A bounded generic SaaS tenant-isolation verification fixture was added to `main` at commit `4d5dfe31957225683c2a0fac9471968721e1f455`. Files: `foundation/tenant-isolation/README.md`, `compose.yaml`, `init/001_schema.sql`, `tests/run.sh`, `tests/tenant-isolation.sql`, and `.github/workflows/tenant-isolation.yml`. The fixture uses synthetic tenant records and a restricted PostgreSQL runtime role. It is intended to exercise fail-closed RLS behavior, tenant-scoped reads/writes, composite same-tenant foreign-key integrity, runtime-role privilege constraints and transaction-local context reset. The workflow is configured for pushes to `main`, pull requests and manual dispatch; no successful or failed workflow run was returned by the repository check at the time of this update, so **no test execution or pass is claimed**. The fixture does not test authentication, active membership/permission validation before setting tenant context, application HTTP handlers, workers, caches, exports, realtime, support access, backup/restore, or independent verification. It is not a production schema or an approved tenant-data path. DQ-004 and DQ-015 remain Evidence pending; all 33 conceptual lifecycle families remain UNMAPPED because the fixture's synthetic table is not a mapping of application records. The historical Phase-4 finding above describes the inspected pre-implementation tree and is not a description of the current tree.


**Generic foundation implementation evidence update (2026-12-23):** The PostgreSQL tenant-isolation fixture initially failed because its synthetic seed inserts ran after `FORCE ROW LEVEL SECURITY` was enabled but before a tenant context was set. The seed setup was corrected to insert each synthetic tenant's rows in a separate transaction with transaction-local context. GitHub Actions run `51284281160` for commit `2cdaa3291b6ac1107078235029d2876859ac30c1` completed successfully. The job log confirms both tenant seed transactions, all RLS assertions, and the terminal result `PASS: generic PostgreSQL tenant-isolation fixture`. This is a verified pass for that isolated fixture only; it is not an application integration test, independent review, or production authorization.

A separate dependency-free generic authorization-context policy was then added under `foundation/authorization-context/`. Its unit tests cover absent principal, server-defined permission, ambiguous tenant selection, explicit active membership, client-selected tenant without membership, suspended/revoked membership, missing permission, duplicate membership records, single eligible membership selection and invalid tenant selector. The workflow was extended to run both the PostgreSQL fixture and the Node.js policy suite. GitHub Actions run `51284490679` completed successfully for both jobs. The Node.js job completed syntax checks and reported 10 tests passed, 0 failed, 0 skipped; the PostgreSQL RLS job also completed successfully. These results are limited to the exact isolated fixtures and commit `37dbc2f1e9ceb257c344bd665b1bc15020ebc074`.

The policy helper accepts only a principal that trusted server-side authentication middleware has already constructed and whose memberships/permissions were loaded from a trusted source. It does not implement authentication, session validation/revocation, membership persistence, HTTP middleware, PostgreSQL context propagation, CSRF, rate limiting or cross-process authorization. A client-provided tenant ID remains a selector only and must never be treated as proof of membership. The helper is not a production authentication or authorization system.

DQ-004 and DQ-015 remain Evidence pending. The 33 conceptual generic control-plane lifecycle families remain UNMAPPED; the synthetic fixture table and policy unit tests do not constitute physical application-record mapping or the full acceptance suite. No DQ status, specification approval, schema lock, production data path, privileged access, independent verification or release authorization is changed by these implementation updates.


**Generic identity/session foundation update (2026-12-23):** Added `foundation/identity-session/` with Node.js scrypt password-hash/verification primitives, cryptographically random opaque session-token creation, SHA-256 token hashing for server-side persistence, host-only `__Host-` Secure/HttpOnly/SameSite=Lax cookie serialization, logout-cookie expiry, a generic control-plane principal/session SQL migration, a disposable PostgreSQL migration test fixture, and Node.js unit tests. The Node.js syntax checks and 8 unit tests passed locally on Node.js 22.16.0 in the review environment. GitHub Actions workflow configuration was extended to run the identity/session Node.js tests and apply the migration twice to PostgreSQL 17 before checking normalized login uniqueness, session lookup/revocation and token-hash constraints. No GitHub Actions run was returned for the latest workflow changes during this review, and Docker/PostgreSQL was unavailable in the local runtime; therefore the PostgreSQL migration test is **not verified as executed**. The scrypt profile and password length bounds are an initial test baseline, not an independently reviewed production password policy. Session lifetime remains caller-supplied; no product lifetime was selected. The SQL migration is a non-production candidate and has not been approved or applied to a production database.

The module does not provide login/register/reset HTTP handlers, database repository methods, authentication/session middleware, identifier verification, MFA, CSRF protection, rate limiting, session rotation/refresh, membership persistence, audit delivery or independent security review. The caller must validate a server-side session, load current memberships/permissions, resolve tenant authorization, and set PostgreSQL tenant context transaction-locally before protected queries. No raw session token is stored in the SQL schema. This work changes no DQ status, specification approval, production data authorization or release gate.


**Identity/session CI verification (2026-12-23):** GitHub Actions run `51285014282` completed successfully across all three workflow jobs: `postgres-rls`, `authorization-context`, and `identity-session`. The identity/session job ran syntax checks, then Node.js tests reporting 8 passed / 0 failed / 0 skipped, then the PostgreSQL 17 disposable migration fixture. The SQL log confirms `001_identity_sessions.sql` applied twice (second application safely skipped existing tables/indexes), the active-session lookup and revocation assertions passed, the normalized duplicate-login constraint rejected a duplicate, the 32-byte token-hash constraint rejected a short hash, and the terminal output was `PASS: generic identity/session schema migration`. This verifies the isolated module and schema fixture at the workflow's source revision; it is not production deployment, independent security review, or end-to-end HTTP authentication evidence.
