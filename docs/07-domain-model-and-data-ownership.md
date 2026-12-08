# 07 — Domain model and data ownership

**Status:** Draft — conceptual model, not a database schema  
**Purpose:** Establish domain boundaries and authoritative ownership before selecting technology.

## 1. Modeling rules

- Give every durable entity a stable identifier independent of its display name.
- Store timestamps with timezone-aware semantics; preserve the original business-local date/time where relevant.
- Represent money with exact decimal/minor-unit semantics and an explicit currency. Do not use binary floating-point for financial amounts.
- Store source, provenance, review state, and effective dates for externally sourced or regulated data.
- Distinguish master/reference data from tenant-owned configuration and branch-owned operational facts.
- Use explicit state machines for records with lifecycle transitions.
- Avoid denormalized copies as independent sources of truth. Derived views must be rebuildable from authoritative records.
- Sensitive personal data must be minimized and separated from general operational metadata.

## 2. Identity and organization domain

Candidate entities:
- **Person identity:** account-level identity and authentication linkage.
- **Organization:** customer/legal business grouping; tenant security boundary.
- **Branch:** operating location belonging to one organization.
- **Membership:** relationship between a person and organization, including state and dates.
- **Role assignment:** role and scope granted to a membership.
- **Permission grant:** explicit capability and resource scope where role templates are insufficient.
- **Credential claim:** a person's claimed professional credential and supporting evidence.
- **Credential verification:** a separate decision record with reviewer, source, date, outcome, and validity.
- **Establishment evidence:** licence or other required evidence tied to an organization/branch and issuing authority.
- **Device registration:** approved device identity, tenant/branch assignment, trust state, and revocation state.
- **Customer tenant:** server-enforced data-isolation boundary and service customer workspace.
- **Legal entity:** real-world legal person/business, distinct from a Pharmalink tenant and from an establishment.
- **Organization authority record:** evidence of a person's authority to create/manage a customer workspace where required.
- **Invitation:** single-use, time-limited offer to join a tenant with proposed scope and permissions.
- **Service entitlement:** separately versioned software capability entitlement, not a legal licence.


Identity is not the same thing as organization membership. A person may belong to multiple organizations. Revoking one membership must not delete the person's account or historical attribution.

## 3. Medicine and sellable-item domain

Keep these concepts separate:

- **Canonical catalogue item:** shared reference identity for a regulated product, with source and review provenance.
- **Product presentation/pack:** the exact presentation or pack identity where the source data distinguishes it.
- **Brand/generic naming attributes:** names and aliases with provenance; not unique identifiers by themselves.
- **Barcode/identifier mapping:** code, issuing/source context, scope, and confidence; one item may have multiple codes and codes may be reused or incorrectly captured.
- **Tenant catalogue entry:** a pharmacy's local enablement and display configuration linked to a canonical item.
- **Price record:** branch/tenant-owned value with currency, effective period, author, and approval where required.
- **Regulatory classification metadata:** source-backed classification with jurisdiction and effective date; not free-form user authority.
- **Catalogue correction proposal:** a proposed change with source evidence and review outcome.

The catalogue must not treat two items as equivalent merely because their names look similar. No automated clinical substitution or recommendation is in scope.

## 4. Inventory and traceability domain

Candidate entities:
- **Stock batch/lot:** a traceability grouping with the identifiers and dates available from source documentation.
- **Stock position:** a derived quantity view for a branch and eligible stock grouping.
- **Stock movement:** immutable event/ledger record describing an accepted change.
- **Stock reservation:** excluded from initial public discovery; only introduce if a separately approved reservation workflow exists.
- **Stock count session:** observed quantities and counted-by attribution.
- **Adjustment proposal:** a reviewed explanation for a discrepancy.
- **Transfer:** source branch, destination branch, line items, dispatch/receipt states, and custody trail.
- **Quality/hold case:** reason, scope, status, evidence, decision authority, and disposition.
- **Recall notice:** source and affected scope, with matching confidence and review outcome.

The stock position is a projection of accepted movements, not the primary record. A correction appends a compensating movement; it does not rewrite historical movement rows. The system must prevent negative or duplicated stock through concurrency control and explicit policy.

## 5. Supplier and purchasing domain

Candidate entities:
- Supplier; supplier contact; supplier document.
- Purchase order and revision.
- Purchase order line.
- Goods receipt and receipt line.
- Supplier invoice.
- Supplier payment/reconciliation record.
- Discrepancy case.

Order, receipt, invoice, and payment are different business facts. Their relationships must be explicit; none is proof of another.

## 6. Sales and finance domain

Candidate entities:
- Sale; sale line; sale state transition.
- Payment attempt; provider transaction; payment confirmation; reconciliation.
- Receipt/invoice document and document numbering sequence.
- Return; return line; void request; approval; reversal.
- Cash session/shift and cash movement.
- Journal/ledger entry; account mapping; reconciliation item.
- Tax configuration/version and applied tax snapshot.

Finalized financial entries should be immutable. A correction creates linked entries with a reason and actor. Store the tax/pricing configuration version applied to the transaction so later configuration changes do not rewrite history. Accounting and tax treatment require local professional review.

## 7. Public discovery domain

Candidate entities:
- Public pharmacy profile and publication settings.
- Public branch listing and location.
- Public catalogue listing.
- Availability snapshot with branch, item, status, confirmation time, source revision, and freshness expiry.
- Publication event and pause/suppression reason.

Public availability is a time-bounded assertion, not a promise. It must not expose exact stock quantities by default. The public projection must be derived only from explicitly publishable data and must not leak patient, staff, supplier, or internal financial information.

## 8. Platform and commercial domain

Candidate entities:
- Onboarding application and evidence.
- Verification case, review, decision, appeal, and re-review.
- Subscription plan/version; subscription; invoice; payment; entitlement; grace/suspension state.
- Support case; access grant; privileged access session.
- Platform policy and policy version.
- Security event and operational incident.

A commercial entitlement is not a data-ownership boundary. Subscription changes must not transfer or erase ownership of tenant data.

## 9. Event and audit domain

- **Domain event:** a fact that has occurred and is committed, with a stable event ID, aggregate ID/version, tenant/branch scope, event type, schema version, occurrence time, and correlation/causation metadata.
- **Outbox record:** event publication intent committed atomically with the domain transaction.
- **Delivery attempt:** destination, attempt number, status, timing, and error class.
- **Consumer inbox/deduplication record:** processed event identity and outcome.
- **Audit record:** actor/system identity, action, scope, target, time, outcome, reason, and relevant before/after references.

Domain events and audit records serve different purposes. Events communicate state changes; audit records provide a controlled accountability trail. Do not assume an event bus is a permanent audit archive. Before schema lock, their separate physical records and the related outbox, delivery, inbox, attachment, export, and recovery artifacts must be covered by [Specification 29 §5.6.4](29-application-architecture-api-database-and-deployment-contract.md).

## 10. Data ownership and access

The table below is a concise conceptual summary. Where it is less specific than the entity-family registry in §10.1, the more specific scope and boundary in §10.1 governs. The initial authoritative record-family owner baseline and the required physical registry row template are maintained in [Specification 29](29-application-architecture-api-database-and-deployment-contract.md), §§5.6.1–5.6.2; those implementation records must preserve this conceptual model and must not introduce a second write owner.

| Data class | Authoritative owner | Default access |
|---|---|---|
| Account identity | Platform identity service | Account holder and narrowly authorized security operations |
| Organization and branch | Tenant organization | Authorized tenant members within scope |
| Staff membership and roles | Tenant organization | Authorized owner/admin roles |
| Canonical catalogue | Platform-controlled, source-governed reference data | Read access; controlled correction proposals |
| Local catalogue and prices | Tenant/branch | Authorized tenant members |
| Stock movements and sales | Tenant/branch | Authorized operational roles; audited |
| Patient/customer records, if ever approved | Not defined; excluded pending legal and clinical review | No implementation until purpose, lawful basis, retention, and access are approved |
| Public profile | Publishing pharmacy, subject to platform moderation | Public fields only |
| Payment credentials | Payment provider where possible | Never store raw provider secrets or payment credentials unnecessarily |
| Platform security logs | Platform operator | Restricted security/compliance access |



## 10.1 Scope and ownership classification registry (conceptual, pre-schema)

The following is the required conceptual scope baseline. It assigns a scope and owning domain, not a physical table design or an automatic permission grant. Specification 29's physical ownership registry must translate each row into exact records, fields, constraints, access paths, retention, and projections before schema lock. If an entity is not listed or its scope is ambiguous, implementation must not infer ownership from a nullable tenant/branch column.

| Entity/data family | Scope classification | Authoritative owner | Boundary / rule |
|---|---|---|---|
| Account identity, authentication references, account recovery | Person/platform identity | Identity domain | Person identity is not tenant-owned; tenant membership is separately authorized. |
| Tenant/workspace, organization lifecycle, legal-entity relationships | Tenant | Organization domain | Tenant workspace is isolation boundary; legal entity and licence links remain explicit, time-bounded relationships. |
| Branch/establishment, branch evidence and branch lifecycle | Tenant + establishment/branch | Organization domain | Branch belongs to tenant; evidence and closure history retained; never transfer historical transactions by rewriting scope. |
| Membership, invitation, role grants, branch assignments, device authorization | Tenant; individual membership/device records linked to person | Organization/access domain | Effective scope derived from active grants and membership state. Device identity is not a user permission. |
| Platform entitlement, restriction, support case, exceptional access grant | Platform-owned, with tenant reference | Platform operations | Tenant reference does not make these tenant-writable; tenant operational data access requires separate scoped grant. |
| Canonical product identity, global identifier mappings, classification evidence | Platform reference/governance | Catalogue domain | Platform-controlled, evidence-backed, versioned. Tenant proposals are separate records. |
| Tenant-local catalogue entry, local alias, private supplier catalogue | Tenant | Catalogue/tenant catalogue domain | Private to tenant unless specifically published; branch variation must be explicit rather than inferred. |
| Branch price, price policy, local commercial configuration | Branch-owned or explicitly tenant-wide | Commercial configuration | Every price/configuration declares scope; finalized transaction snapshots are immutable. |
| Batch/lot identity, stock movement, hold, count, adjustment, receipt disposition | Branch-owned | Inventory domain | Stock ledger is authoritative; projections cannot be edited as source. Ownership remains attached to original branch. |
| Purchase order, goods receipt, supplier invoice source evidence, supplier return | Tenant + branch or declared tenant-wide purchasing scope | Purchasing | Purchasing owns commercial source documents, receipt evidence, matching and exception workflow; inventory movements and financial effects remain separately owned. |
| Payable recognition, supplier payment, payment allocation, supplier credit application | Tenant + declared accounting scope | Finance | Finance owns accounting recognition, settlement allocation and financial posting; source invoice/receipt evidence remains linked and immutable. |
| Sale, sale line, price/tax snapshot, void and sale correction | Branch-owned with tenant parent | Sales | Sales owns the committed sale and its immutable commercial snapshot; stock issue and payment evidence are separate linked facts. |
| Customer return request, review and decision | Original sale branch with tenant parent | Returns/Sales | Return eligibility and customer decision are separate from physical stock disposition and refund. |
| Payment attempt, confirmation evidence and refund | Tenant + originating sale/branch reference | Payments | Payment initiation, provider evidence, confirmation, settlement and refund are distinct linked states. |
| Receipt/invoice document and fiscal evidence | Tenant + originating branch/sale | Sales for issued sale documents; Finance for statutory accounting records where applicable | Issued document snapshots are immutable; legal document requirements and ownership depend on reviewed jurisdictional rules. |
| Cash session, cash count and variance | Branch-owned with tenant parent | Finance/Cash | Session and cash movements are separately versioned; cash evidence does not rewrite sale/payment facts. |
| Operational report, inventory valuation, reconciliation and dashboards | Projection scoped to source ownership | Owning domain/read-model service | Projection declares tenant/branch scope, source/cursor, calculation version, freshness, and rebuild/reconciliation method. |
| Tenant export/import artifact and job | Tenant-bound job and artifact | Data portability service | Immutable approved scope, expiry, authorization, manifest and audit; no cross-tenant dependency inclusion. |
| Audit/domain event/outbox/inbox/idempotency record | Owner module; tenant/branch scope inherited from committed fact where applicable | Event/transaction owner | Audit/security/platform events may be platform-owned; business events cannot lose ownership context. Payloads are classified and minimized. |
| Public profile, listing, product/public availability projection, public enquiry | Explicit public projection plus tenant source | Public discovery | Only separately approved/published fields; no direct public reads from private operational source tables. |
| User-generated support communication or privacy request | Person/platform case with tenant association as necessary | Support/privacy domain | Minimize sensitive content; case association does not grant access to linked tenant records. |
| Personal data and contact details embedded in business records | Record owner with privacy classification | Owning business domain | Data minimization, purpose and retention apply; identity linkage must not imply broader access. |
| Attachments, images, import source files, export archives | Scope inherited from owning record/job; platform security evidence separately restricted | Owning domain/storage metadata service | Every file has metadata owner, scope, classification, retention and access-grant lifecycle; object key is not authority. |
| Analytics and telemetry | Platform operational data or privacy-reviewed aggregate | Platform analytics/operations | No raw tenant records by default; tenant-specific diagnostics are separately authorized and minimized. |
| Backup/recovery copy | Environment/recovery domain; source scope preserved | Operations/data recovery | Backup administration is separate from tenant access; restore remains isolated until validation. |

### 10.1.1 Branch scope is explicit

Every branch-sensitive fact must be either (a) branch-owned with a validated branch reference, or (b) tenant-wide with a documented business reason, read/write policy, and explicit organization-wide permissions. A missing branch ID must not be interpreted as unrestricted organization-wide scope. Cross-branch workflows such as centralized purchasing, organization-level reports, transfers, and shared configuration require explicit scope definitions, allocation rules, authorization, and audit. They must not silently reassign branch ownership of finalized records.

### 10.1.2 Person ownership and tenant ownership are distinct

A person may hold multiple memberships, roles, branch assignments, professional credentials, or device authorizations. None is inherited merely because the person is an owner, professional, staff member, or account holder. Personal identity/recovery data remains distinct from tenant business records. When a person leaves a tenant, membership and access are revoked; records that must remain under legal/business retention remain attributed to the historical actor and are not erased or transferred to a different person. Data-subject rights and lawful retention are resolved under Specification 22.

### 10.1.3 Shared reference data and public projection are not shared private data

Canonical catalogue reference data is platform-governed and may be readable under its policy, but tenant aliases, pricing, suppliers, stock, transaction history, private notes, and local configuration are not made globally readable by sharing a product identity. Public profile or availability data exists only through an explicitly publishable projection, with source field, publication state, moderation, freshness, and withdrawal rules. Public and canonical projections cannot serve as a shortcut into tenant source records.

### 10.1.4 Schema-lock prerequisites

Before schema lock, the physical ownership registry must cover every table, object-storage metadata record, projection, queue/job payload, export, and event type. It must specify: owning module; tenant/branch/person/platform/public scope; authoritative or projection status; aggregate and version; write entry point; authorized readers; required tenant/branch constraints; relationships and deletion/retention behavior; classification; indexes; emitted events; and migration/recovery requirements. Reviewers must reconcile the registry against the operation matrix, permission matrix, privacy inventory, event registry, and export/restore contract. Unmapped data is a schema-lock blocker.

### 10.1.5 Lifecycle and dependency invariants

Every authoritative record family must have a lifecycle registry entry before schema lock, using the fields and completion rule in [Specification 29](29-application-architecture-api-database-and-deployment-contract.md) §5.6.3. The owning module must define creation/activation, stable states and terminal states, permitted transitions, immutable commit boundary, correction/reversal path, required dependent records, retention class, archive/deletion behavior, tenant/branch closure behavior, and restore reconciliation. Specification 30 supplies the cross-module transition and recovery contract; it does not replace domain-specific lifecycle rules.

Apply these distinctions consistently:

- **Deactivate/restrict** prevents specified future use while preserving historical references; it is not deletion.
- **Close** ends a defined operational workflow only after its required work is resolved or explicitly recorded as outstanding under an approved exception; it is not proof that every linked payment, invoice, return, or external effect succeeded.
- **Archive** changes ordinary operational access/discoverability under policy; it does not remove authoritative history or satisfy a privacy deletion request.
- **Correct/reverse** appends a linked fact after commitment; it does not overwrite the original transaction or its original actor, scope, or applied commercial snapshot.
- **Delete/anonymize** acts on the personal/business data elements and record classes that are eligible under the approved legal and retention analysis; it must not cascade into unrelated lawful business evidence.
- **Projection rebuild/withdrawal** affects derived data only and must apply current privacy, publication, and authorization restrictions.

A parent/master record becoming inactive or closed must not cascade-delete committed child facts. Examples: supplier deactivation preserves purchase orders, receipts, invoice evidence, payables, and payments; catalogue retirement preserves historic sale lines, batch identity, and applied price/product snapshots; branch closure preserves branch-owned stock movements, sales, receipts, cash sessions, and audit history; membership revocation preserves the account and historical actor attribution; organization offboarding preserves records subject to retention and verified export obligations. Dependencies must remain navigable to authorized reviewers without reopening operational write access.


### 10.1.6 Retention-class and physical-record reconciliation

The conceptual families in §10.1 are the domain ownership baseline, not a complete physical inventory. Before schema lock, reconcile every record class in [Specification 22](22-privacy-and-personal-data-lifecycle-specification.md) §9.1 to the retention-class crosswalk and physical registry in [Specification 29](29-application-architecture-api-database-and-deployment-contract.md) §§5.6.1–5.6.4. Expand grouped families into separate authoritative records, append-only evidence, projections, caches, provider copies, attachments, export artifacts, and backup/recovery objects whenever their owner, scope, purpose, lifecycle, access, or deletion behavior differs.

For the shared platform/control-plane subset, the [Physical Record Reconciliation Register](physical-record-reconciliation-register.md) separately tracks branch identity, platform service entitlement/restriction, SaaS subscription-billing evidence, platform policy versions, workspace ownership-transfer/recovery, break-glass access evidence, and retention-schedule governance in addition to identity, tenant, event, audit, privacy, support, and recovery families. These entries remain conceptual placeholders until physical evidence is available. The register is not a substitute for the domain owners' separate physical crosswalks, and its SaaS billing scope does not include tenant business transactions or regulated product workflows.

The domain owner is the sole technical write authority for its authoritative facts; that designation does not determine the legal controller, processor, joint-controller, or retention-approval role. Record those legal/accountability roles per processing purpose and provider under Specifications 21 and 22. A tenant or person reference does not make a platform-owned support, security, privacy, or integration record tenant-writable. Likewise, a public projection, provider copy, analytics aggregate, or backup is not an authoritative source merely because it contains source-derived data.

At minimum, preserve separate ownership for: Purchasing's supplier invoice source evidence versus Finance's payable/payment allocation/posting; Sales' committed sale and issued document versus Returns' customer decision, Inventory's physical disposition, Payments' payment/refund evidence, and Finance's cash/accounting records; and private publication settings versus Public Discovery projections and their serving copies. Do not collapse these into one generic transaction, customer, supplier, or attachment record family.

If a record class, physical copy, owner, scope key, controller/processor allocation, retention schedule, or restore/deletion path is unmapped or unresolved, the affected schema/workflow remains blocked or explicitly disabled. Do not infer a legal duration, authorize collection of patient/prescription data, or grant access merely to make the registry appear complete. The registry and crosswalk are versioned design evidence and must be reviewed alongside migrations and release gates.

## 11. Retention, deletion, and export

Define retention by record class and applicable law before implementation. Account deletion must not silently erase records that must lawfully be retained; retained records should be minimized, access-restricted, and de-identified where legally appropriate. Tenant exit must support a documented export process, integrity verification, and deletion schedule after retention obligations are satisfied.

## 12. Acceptance criteria

- A medicine catalogue item cannot be confused with a batch, stock position, or local price.
- Every stock position can be reconstructed from accepted movements.
- Every finalized sale and financial correction has traceable linked records.
- Public projections cannot expose private tenant or personal data.
- Every record has an explicit tenant/branch ownership rule or is explicitly platform-global.
- No sensitive patient-data domain is introduced without a separate approved specification.
- Domain events are versioned and distinct from audit records.

## 13. Independent access and verification aggregates

The model must represent the following independently. Avoid a single organization `verified` boolean.

- **PersonAccount:** authentication identity and account lifecycle.
- **Organization/Tenant:** customer workspace and its platform relationship.
- **Membership:** person-to-organization relationship, invitation state, activation/revocation, and attribution.
- **Branch:** operational location under an organization, with its own configuration and lifecycle.
- **BranchAssignment:** membership-to-branch scope, including effective dates and revocation.
- **PermissionGrant:** explicit permission, scope, grantor, reason, effective period, and revocation.
- **ManagementEntitlement:** organization capability/plan state and contractual limits. It does not represent legal or professional authorization.
- **EstablishmentEvidence:** evidence concerning an organization or branch, including type, issuer, jurisdiction, identifier, evidence reference, validity dates, verification method, status, reviewer, and decision history.
- **ProfessionalCredential:** evidence concerning an individual, including credential category, issuer, jurisdiction, identifier, evidence reference, validity dates, and asserted scope.
- **CredentialVerificationDecision:** immutable decision record tied to a credential version, with source, method, reviewer, timestamp, outcome, reason, and limitations.
- **PublicParticipationSetting:** explicit opt-in and field/capability-level publication settings for an organization or branch.
- **PublicProjection:** derived public-safe representation with publication version, source revision, visibility state, and suppression/pause reason.
- **CapabilityReview:** review of a particular operation or public capability, with required evidence and outcome. It must not become a universal tenant gate.
- **VerificationAppeal:** appeal and re-review history linked to the original decision without overwriting it.

### State and data invariants

1. An account can exist without any organization membership.
2. A membership can be active without a professional credential.
3. An organization can maintain private management configuration without public publication.
4. A branch record can exist in a draft/private setup state without the product claiming that the branch is legally authorized to operate.
5. Establishment evidence belongs to the organization or branch and jurisdiction it actually describes; it is not copied to staff members as their credential.
6. Professional credentials belong to a person and have a defined category and scope; they are not inherited by the organization, owner, or coworkers.
7. Verification decisions are versioned and attributable. New evidence or a re-review creates a new decision record rather than silently rewriting the old one.
8. Public projections are derived data. Pausing or withdrawing publication removes or suppresses the public projection but does not delete private source records or historical publication events.
9. A failed public review cannot mutate account, membership, stock, sales, supplier, or finance lifecycle.
10. Expiry/revocation of one credential affects only actions whose authorization rules depend on that credential. Historical actions retain their original actor and authorization context for audit.
11. Subscription/entitlement state is separate from ownership and retention of tenant data. Suspension must not erase records or prevent lawful export and required record access.
12. Every verification decision and every change to permission, membership, publication, or entitlement has actor, time, reason, scope, and correlation metadata.

### Ownership and deletion additions

The tenant owns its private operational records subject to applicable law and service terms. The platform is a processor/service provider where the applicable legal relationship so determines; that role must be confirmed contractually and legally, not hard-coded as an assumption. The platform controls its own security, billing, moderation, and verification decision records, while evidence supplied by a tenant must retain provenance and access restrictions.

Deleting a public profile is not deleting the tenant. Closing a membership is not deleting the person's identity. Expiring a credential is not deleting its verification history. Tenant exit must preserve records that must lawfully be retained, provide a verified export, and apply a documented deletion schedule to remaining data.


## 14. Organization and tenant relationship invariants

The organization, tenant, legal-entity, establishment, membership, role assignment, professional credential, establishment evidence, public participation, and service entitlement relationships are specified in [Specification 20](20-organization-branch-and-membership-lifecycle-specification.md).

The data model must not assume one tenant equals one legal entity, one licence, one branch, one owner, or one professional. The customer/tenant relationship must be explicit and reviewed before schema lock. A branch is a real-world establishment record and may have its own evidence, status, and public projection.

Model the following relationships as separate, versioned associations rather than overloaded owner or organization columns:

- A customer tenant has one or more customer-side workspace controllers under its membership/ownership rules.
- A legal entity may be associated with one or more customer tenants only where the approved customer contract and isolation model permit it; a tenant may relate to one or more legal entities only through explicit, effective-dated links.
- A real-world establishment/branch is linked to the legal entity or entities and operating party supported by the evidence and applicable law for the relevant period. A tenant's branch record is the platform representation of that establishment, not proof of the legal relationship.
- A person may be a workspace owner, legal representative, beneficial owner, professional, technical manager, employee, or authorized operator in different combinations. Each claim has its own subject, evidence, scope, effective dates, reviewer and revocation history.
- Workspace control, legal ownership, establishment licence holder, day-to-day operator, professional authority, service payer and data controller are distinct relationship types. Never infer one from another.

A change to any real-world relationship is an append-only, effective-dated transition. It does not rewrite the tenant ID, original branch identity, historic transaction scope, source actor, or record owner. If a business or establishment moves to a different customer tenant, treat the destination as a new data-access boundary and use a separately authorized, dataset-specific portability/migration process; never reparent source records by bulk tenant-ID update.

Every tenant-owned record has an authoritative tenant owner. A branch-owned record has a branch reference or a documented organization-wide scope. Legal-entity links and evidence must retain effective dates and provenance so ownership changes do not rewrite historical transaction attribution.


## Architecture implementation boundary

This document remains the conceptual domain and data-ownership model, not a physical schema. Module ownership, dependency direction, database integrity, tenant-isolation implementation, API contracts, and deployment boundaries are governed by [Specification 29](29-application-architecture-api-database-and-deployment-contract.md). A physical schema must preserve the ownership and projection rules defined here; it must not turn conceptual entities into shared writable tables without an explicit owner.
