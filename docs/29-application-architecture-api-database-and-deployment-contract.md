# 29 — Application architecture, API, database, and deployment contract

**Status:** Draft — architecture contract; technology choices remain provisional  
**Purpose:** Translate the approved domain and cross-module rules into an implementable system architecture without prematurely selecting vendors or splitting the product into distributed services.

## 1. Authority and design posture

This specification complements, and does not override:
- Specification 07 — domain model and data ownership.
- Specification 08 — event-driven updates and offline requirements.
- Specification 10 — security, privacy, and threat model.
- Specification 11 — non-functional requirements and release gates.
- Specification 12 — functional product and production deployability contract.
- Specification 21 — external integrations and provider lifecycle.
- Specification 22 — privacy and personal-data lifecycle.
- Specification 24 — cross-module transaction and implementation contract.
- Specification 25 — first-release scope and launch decision framework.
- Specification 26 — migration, import/export, backup, and restoration.
- Specification 28 — production operations and service continuity.

If a conflict is found, resolve it in the authoritative documents before implementation. This document is a proposed architecture contract, not evidence that any technology has already been selected or deployed.

**Proposed starting posture:** one deployable application organized as enforceable domain modules, one authoritative transactional database for the initial release, and separately managed asynchronous workers only where operationally justified. A modular monolith is a hypothesis to validate against workflows, team capability, reliability, scale, and deployment constraints. Microservices are not a default goal.

## 2. System context and trust boundaries

The system contains these logical actors and boundaries:

1. **Web and mobile clients:** untrusted presentation and local-draft surfaces. They never own authoritative stock, payment, membership, permission, or financial state.
2. **Application/API boundary:** authenticates requests, derives actor identity, validates input, authorizes tenant/branch scope, invokes domain use cases, and returns stable response contracts.
3. **Domain modules:** own business rules and authoritative state transitions. A module may not directly mutate another module's private tables or bypass its command/query interface.
4. **Transactional database:** authoritative persistence for committed server-side facts, constraints, idempotency records, audit references, and transactional outbox entries.
5. **Background processing:** handles outbox publication, notifications, imports, exports, scheduled controls, and other retryable work. Workers are not an alternate authority for business rules.
6. **Realtime delivery:** transports authorized change notifications to clients. It is not a source of truth; clients reconcile against authorized API state or durable cursors.
7. **External providers:** payment, messaging, maps, storage, identity, and other third parties. Treat all callbacks, files, and responses as untrusted inputs until authenticated, validated, correlated, and deduplicated.
8. **Operations boundary:** monitoring, deployment, support, incident response, and backup access are privileged, purpose-limited, and audited.

No client, event channel, worker, support tool, or external provider may bypass server-side authorization and domain validation.

## 3. Domain module boundaries and dependency rules

The initial logical modules are:

| Module | Owns | Must not own |
|---|---|---|
| Identity and access | Account linkage, sessions, device trust, memberships, role/permission grants | Pharmacy stock, sales, or commercial entitlement |
| Organization | Tenant, legal-entity links, establishments, branches, invitations, ownership and lifecycle | Individual authentication secrets or pharmacy transactions |
| Catalogue | Canonical identity, source provenance, presentations, identifiers, correction governance | Tenant stock balances or sale history |
| Tenant catalogue and commercial configuration | Local item enablement, aliases, branch prices and policy snapshots | Canonical catalogue authority or finalized sale edits |
| Inventory | Batch/lot, movements, holds, counts, transfers, stock projections and valuation references | Payment confirmation or independent financial posting |
| Purchasing | Suppliers, purchase orders, receipts, supplier invoices and returns | Payment-provider truth or independent stock balance edits |
| Sales | Sale lifecycle, sale lines, price/tax snapshots, void and return linkage | Provider settlement truth or direct stock projection mutation |
| Payments | Attempts, provider references, confirmation evidence, refunds and reconciliation states | Sale creation or arbitrary sale status mutation |
| Finance | Cash sessions, financial postings, reconciliation, period controls and report definitions | Rewriting source transactions owned by other modules |
| Public discovery | Explicit publication settings, privacy-filtered projections, availability freshness and moderation | Direct access to private operational tables as a public read model |
| Platform operations | Onboarding decisions, service entitlements, support cases, privileged-access grants and platform policy | Tenant business facts |
| Audit and compliance services | Accountability records, policy evidence, retention controls and security events | Replacing domain-owned transaction ledgers |

### 3.1 Dependency direction

- Shared kernel content must remain small and stable: identifiers, money/currency primitives, quantity/unit primitives, time abstractions, tenant/branch scope types, and common result/error types.
- Domain modules expose explicit application interfaces (commands, queries, or published events).
- A module may depend on another module's public interface, never its private persistence implementation.
- Circular module dependencies are prohibited. If two modules require each other's internal details, redesign the ownership boundary or introduce a narrowly defined application-level orchestration.
- Cross-module workflows are coordinated by an application use case or explicit process manager. Do not hide multi-module side effects inside database triggers.
- Database constraints may enforce referential integrity and local invariants, but triggers must not become undocumented business workflows.
- Shared tables are not a shortcut for shared ownership. Every table has one owning module and documented read/write policy.

### 3.2 Modular monolith fitness checks

Before choosing a modular monolith, validate:
- transaction boundaries that must be atomic;
- expected deployment and team size;
- independent scaling needs of realtime, imports, and background work;
- operational ability to run, monitor, and recover multiple services;
- security boundaries and data isolation;
- failure blast radius and provider dependency behavior.

Split a component into a separate service only when a measurable requirement justifies independent deployment, scaling, security, or failure isolation and the cost of distributed transactions, observability, networking, and operations is accepted. A separate worker process may share the application code and database while remaining logically non-authoritative.

## 4. API surface and contract

The exact API style and transport remain open. Whether REST/JSON, typed RPC, or a combination is selected, the following semantics are mandatory.

### 4.1 API design rules

- Use explicit resource and command semantics. Queries do not mutate business state; commands identify the intended state transition.
- Publish an API contract (for example OpenAPI for HTTP endpoints) and validate implementation against it in CI.
- Version externally consumed contracts deliberately. Prefer additive compatible changes within a version; breaking changes require an explicit version, migration window, and consumer plan.
- Do not expose database table names, ORM models, internal exception messages, provider secrets, or unrestricted domain objects as public API contracts.
- Validate request shape, type, length, allowed values, relationships, and business preconditions on the server.
- Reject unknown or unauthorized fields rather than silently accepting privileged mass assignment.
- Derive actor identity from the authenticated session. Never trust client-supplied actor, tenant, branch, role, or permission claims.
- Tenant and branch scope are derived from authorized context and verified against every referenced resource.
- Responses include stable resource identifiers and explicit state. Avoid ambiguous booleans that collapse independent state machines.
- Use timezone-aware timestamps in a documented format. Preserve business-local date/time where the domain requires it.
- Represent money as exact decimal strings or integer minor units with explicit currency; document rounding and scale. Never use binary floating-point.
- Represent quantities with explicit unit identifiers and precision rules; do not assume all quantities are integers.
- Do not return sensitive fields merely because they exist on an internal model.

### 4.2 Command safety and idempotency

Every retryable state-changing command must define:
- a stable idempotency key supplied or generated by the client;
- key scope (authenticated actor, tenant, operation, and relevant resource);
- canonical request fingerprint and behavior if the same key is reused with a different payload;
- retention period at least as long as the maximum supported retry/reconciliation window;
- durable result reference and replay behavior;
- concurrency preconditions and conflict response.

A duplicate command with the same key and same semantic request returns the original outcome or a stable reference to it. Reuse with a different request body is rejected. Idempotency records must be committed atomically with the business transaction they protect.

An HTTP timeout or disconnected client means the outcome may be unknown. The client must query the command/resource by idempotency reference before issuing a new command. It must not assume that a timeout rolled back the transaction.

The workflow-level command identity, payload binding, concurrent-retry, result-retrieval, and retention requirements are specified in [Specification 30 §2.3](30-workflow-state-transition-and-recovery-contract.md). Each implemented command must satisfy both contracts: this section defines the API/database enforcement, while Specification 30 defines the workflow transition and recovery obligations. The operation traceability record must link the command to its idempotency and recovery tests; neither document alone is sufficient evidence of implementation.

### 4.3 Concurrency and conditional updates

- Use aggregate versions, conditional updates, or equivalent compare-and-swap semantics for concurrent edits.
- Expose an explicit version or ETag where a client needs to detect stale updates.
- A stale write receives a conflict response with enough safe information to refresh and resolve; it must not overwrite newer authoritative state.
- Critical stock and money invariants are protected by database transactions, uniqueness/foreign-key/check constraints, and appropriate row-level or equivalent locking.
- Define lock ordering for multi-resource transactions to reduce deadlocks.
- Deadlock and serialization failures may be retried only when the operation is safe and idempotent; retries are bounded and observable.

### 4.4 Query behavior

- List endpoints use bounded pagination. Prefer opaque cursor pagination for changing/high-volume datasets; offset pagination may be used for small stable reference lists with explicit limits.
- Every list query requires authorized tenant/branch scope where applicable.
- Filters and sorting are allow-listed and validated. Never interpolate untrusted SQL identifiers.
- Search results disclose their freshness/source limitations where relevant.
- Exports are asynchronous for large datasets, permission-checked at request and execution time, and produce an auditable completion record.
- Avoid N+1 query patterns and unbounded nested response graphs.
- Define maximum page size, request body size, query complexity, and export size based on measured usage.

### 4.5 Standard errors and request tracing

Every API error must provide:
- stable machine-readable error code;
- safe human-readable message suitable for localization;
- correlation/request ID;
- field-level validation details when appropriate;
- retryability classification where meaningful;
- current resource version/state only when the caller is authorized to see it.

Do not expose stack traces, SQL, secrets, personal data, provider payloads, or internal hostnames. Distinguish validation, unauthenticated, forbidden, not found, conflict, rate limit, dependency unavailable, and unexpected server failure. Avoid leaking resource existence across tenant boundaries.

Every request has a server-generated correlation ID propagated to logs, traces, background jobs, outbox delivery, and provider calls. A client-provided trace value may be retained only as untrusted correlation metadata, not used as an authorization input.

### 4.6 Rate limits and abuse controls

- Apply configurable limits by account, tenant, endpoint class, and source-risk signal.
- Use stricter limits for authentication, invitation, search, public enquiry, export, and expensive operations.
- Return a stable rate-limit error and retry guidance without exposing detection rules.
- Limits must not create a bypass around tenant isolation or prevent authorized emergency recovery.
- Record aggregate abuse signals without collecting unnecessary sensitive content.

### 4.7 Required command and query inventory

The following is the minimum application-operation inventory implied by the current first-release candidate and module specifications. Names are logical operation identifiers, not final HTTP routes or a claim that every operation is approved for launch. The API contract/OpenAPI document must define the exact request, response, authorization, idempotency, concurrency, error, and audit behavior for every enabled operation.

| Domain | Commands (state-changing) | Queries (read-only) |
|---|---|---|
| Identity and organization | Register/sign in; create/update organization; create/update branch; invite/accept/restrict/revoke membership; assign/revoke role; transfer ownership; register/revoke device; change organization lifecycle state | Current account/session; organizations and memberships; branches; invitation state; effective permissions; device/session state |
| Catalogue | Create/update/disable tenant item; propose/review/approve canonical correction; propose/review barcode mapping; review regulatory classification; publish approved catalogue projection | Canonical search/detail; tenant catalogue search/detail; product presentation and unit conversion; barcode lookup; correction/evidence history |
| Inventory | Create/post goods receipt; open/record/post count; request/approve adjustment and internally commit the approved movement; create/dispatch/receive/cancel transfer; place/release hold; request/approve disposal; process customer return disposition; process recall decision | Stock position by branch/batch/status; movement history; receipt/transfer/count detail; expiry/recall queue; discrepancy and reconciliation report |
| Purchasing | Create/update/block supplier; create/submit/approve requisition; record quotation; create/submit/approve/issue/cancel/close purchase order; create/accept receipt; record/match/resolve exception/approve supplier invoice; create/approve supplier return; initiate/confirm/reconcile supplier payment | Supplier list/detail; requisition and quotation status; purchase-order status; receipt/invoice matching; supplier balances; payment/reconciliation status |
| Sales and payments | Create/update sale draft; validate sale; commit sale; request/approve void (conditional on approved void thresholds, separation, and accounting treatment); initiate payment; confirm permitted manual payment; process authenticated provider callback; create/submit/review customer return; request/approve refund; reissue receipt; open/count/close cash session | Sale and line detail; sale history; payment attempt/status; receipt; return/refund status; cash session and variance |
| Finance | Create cash movement; create/approve expense; post/reverse journal; reconcile source; resolve reconciliation exception; close accounting period; initiate authorized export | Cashbook; finance summary; journal and posting history; payment/settlement reconciliation; expense list; period status; finance reports |
| Public discovery | Configure/publish/pause profile; configure/publish/pause catalogue; confirm/publish/pause availability; receive enquiry; submit report; triage/suppress content; record moderation decision/appeal; submit/review evidence; publish verification claim | Public pharmacy and catalogue search; public profile; availability state and freshness; enquiry inbox; moderation queue; verification case |
| Platform operations | Create support case; approve/revoke scoped support access; manage service entitlement; restrict/reinstate organization capability under policy; record platform security action | Support case; access-grant history; service health and incident view; tenant entitlement and restriction history |

**Support-access control boundary:** support case creation, access request, independent approval, grant issuance, scoped use, and revocation are distinct recorded steps. The requester cannot approve their own tenant-data access. A grant is bound to a case/incident, tenant, exact resources or bounded query, permitted actions, purpose, named operator, approver, and expiry; read-only is default. Every read/export/write and failed attempt is attributable to the operator and grant. Closing the case, expiry, scope change, incident containment, or revocation invalidates active sessions and queued work. Platform roles never receive standing tenant-data access.

#### Command rules

- A command is named for one intended business transition. Do not expose a generic `update` endpoint that can mutate arbitrary lifecycle fields.
- Draft creation/editing and final commitment are separate operations wherever the module defines approval or commit states.
- Approval commands carry the approver identity from the authenticated session and enforce separation of duties server-side.
- A command that crosses module boundaries is orchestrated by an application use case; each domain module retains authority over its own facts.
- External callbacks are ingress commands into a provider adapter. They must be authenticated, schema-validated, correlated to a known attempt, deduplicated, and recorded as untrusted provider evidence before any domain transition is accepted.
- Export requests are commands that create an asynchronous export job. Download is a separately authorized query against a completed, unexpired artifact.
- Every command must declare whether it is idempotent, its idempotency-key scope, resource-version precondition, authorization permissions, audit event, emitted domain events, and retry/unknown-outcome behavior.
- Queries must declare tenant/branch scope, sensitive fields, freshness, pagination, sorting/filter allowlists, and whether the result is a source record or a derived projection.

#### Event catalogue requirement

The candidate event taxonomy is maintained in [Specification 08](08-event-driven-and-offline-requirements.md), Section 3. Before implementation, create a versioned event registry with one entry per event type. Each entry must define producer/owning module, triggering committed transition, schema version, stable event ID, aggregate ID/version, tenant/branch scope, payload classification, consumers, ordering assumptions, retention, replay policy, and compatibility/deprecation plan.

The event names already proposed in module specifications—such as `GoodsReceiptAccepted`, `PurchaseOrderApproved`, `PublicAvailabilityUpdated`, and `PublicAvailabilityBecameStale`—are candidate names, not an approved complete catalogue. No consumer may infer a business transition from a generic notification such as `RecordUpdated`.

#### Operation coverage gate

For every enabled first-release workflow, maintain traceability from:
1. user-visible action and workflow step;
2. logical command/query;
3. API contract operation and schema;
4. permission identifier and scope;
5. authoritative module and persistence transaction;
6. emitted event(s) and consumer/projection;
7. failure, retry, and recovery behavior;
8. automated contract, authorization, and end-to-end tests.

An operation without this traceability is not implementation-ready. A UI control must not be built as a working feature until its operation contract and backend behavior exist.

The shared workflow control requirements are identified as WFC-001 through WFC-007 in [Specification 30 §5.0.2](30-workflow-state-transition-and-recovery-contract.md). Each operation-level record must link to the applicable WFC requirement IDs as well as its own operation ID and source requirement IDs. WFC identifiers do not replace operation IDs, and an operation may map to multiple shared controls. This cross-reference establishes navigation only; implementation and verification evidence remain mandatory.

## 4.8 Workflow transition registry alignment

The command/query inventory in this specification is complemented by [Specification 30](30-workflow-state-transition-and-recovery-contract.md), which defines candidate aggregate transitions, guards, transaction ordering, event semantics, and failure recovery. API contracts must represent each approved transition as an explicit command with expected version, server-derived actor/scope, canonical permission, idempotency behavior, and stable result. Do not expose generic status mutation.



## 4.9 First-release workflow-to-operation traceability matrix

This is a logical traceability baseline for the proposed private-operations release in Specification 25. It is **not an approved launch scope, final route list, or final event registry**. Operation IDs are stable design identifiers; HTTP paths and schemas are defined later in the API contract. Candidate event names must be registered and versioned before implementation. A workflow not approved for the release must not be exposed merely because an operation appears here.

| Workflow / step | Logical command or query ID | Required permission(s) | Authoritative owner and transaction boundary | Candidate committed event(s) | Minimum acceptance-test IDs |
|---|---|---|---|---|---|
| Create private organization workspace | `organization.create` | `organization.manage` | Identity/Organization; create tenant, initial owner membership, and bootstrap grants atomically | `OrganizationCreated`, `MembershipActivated` | ORG-001, ORG-002 |
| Request personal account closure | `account.close.request` | `account.close.request` | Identity/Privacy; authenticated self-service request only; identity workflow verifies and coordinates global session/device/membership revocation, while tenant records follow separate retention/privacy decisions | `AccountClosureRequested`, `AccountAccessRevocationStarted` | 53, 57 |
| Create branch | `branch.create` | `branch.manage` | Organization; branch belongs to tenant; no legal operating claim inferred | `BranchCreated` | ORG-003, TENANT-001 |
| Close and archive branch | `branch.close`, `branch.archive` | `branch.manage` | Organization; closure manifest accounts for stock/custody, cash and financial obligations, sales/returns, purchasing/payables, memberships/devices, integrations/public projections, exports and retention; unresolved items block closure unless explicitly tracked under approved exception; archival follows closure preconditions | `BranchClosureStarted`, `BranchPermanentlyClosed`, `BranchArchived` | 42, 43 |
| Read organization, branch, and effective access | `organization.detail`, `branch.list`, `branch.detail`, `membership.effective_permissions` | `organization.read`, `branch.read` | Identity/Organization; tenant and assigned-branch scope; effective permissions are calculated server-side and expose no secret policy data | No business event; access/projection telemetry only | ORG-QRY-001 through ORG-QRY-004 |
| Register or revoke tenant device | `device.register`, `device.revoke` | `device.manage` | Identity/Organization; device ownership, session revocation, and lost-device recovery are audited | `DeviceRegistered`, `DeviceRevoked` | DEVICE-001 through DEVICE-004 |
| Invite and accept member | `membership.invitation.create`, `membership.invitation.accept` | `membership.invite`, `membership.accept` | Identity/Organization; invitation token single-use; acceptance bound to intended account | `MembershipInvitationCreated`, `MembershipActivated` | ORG-004, AUTH-001, AUTH-002 |
| Assign and revoke member roles | `role.assign`, `role.revoke` | `role.assign`, `role.revoke` | Identity/Organization; explicit bounded grant allowlist, assigner delegation, tenant/branch scope, no self-escalation, and immediate effective-permission re-evaluation | `RoleGrantChanged` | AUTH-004 through AUTH-008 |
| Restrict or revoke membership | `membership.restrict`, `membership.revoke` | `membership.restrict`, `membership.revoke` | Identity/Organization; session, subscription, and queued-command invalidation is coordinated and versioned | `MembershipRestricted`, `MembershipRevoked` | AUTH-003, OFFLINE-001 |
| Read branch stock position and movement history | `inventory.stock_position`, `inventory.movement_history` | `inventory.read` | Inventory projections; branch/batch/status scope and as-of/freshness metadata | No business event; projection freshness/lag telemetry only | INV-QRY-001 through INV-QRY-005 |
| Read catalogue | `catalogue.search`, `catalogue.item.detail` | `catalogue.search`, `catalogue.read` | Catalogue; tenant and shared catalogue visibility filtered by grants and provenance | No business event; query/projection telemetry only | CAT-QRY-001 through CAT-QRY-003 |
| Propose canonical catalogue correction | `catalogue.correction.propose` | `catalogue_correction.propose` | Catalogue; proposal preserves source evidence and cannot mutate canonical data or approve its own proposal | `CatalogueCorrectionProposed` | CAT-CORR-001 through CAT-CORR-004 |
| Read supplier and purchasing records | `supplier.list`, `purchase_order.detail`, `goods_receipt.detail`, `supplier_invoice.detail`, `supplier_payment.status` | `supplier.read`, `purchase_order.read`, `goods_receipt.read`, `supplier_invoice.read`, `supplier_payment.read` | Purchasing/Finance; invoice/payment fields separately classified and authorized | No business event; query/projection telemetry only | PUR-QRY-001 through PUR-QRY-006 |
| Read requisition and quotation records (conditional) | `requisition.detail`, `quotation.detail` | `requisition.read`, `quotation.read` | Purchasing; enable only if the pilot includes requisition/quotation workflows; otherwise disable both queries | No business event; query/projection telemetry only | PUR-REQ-QRY-001 through PUR-REQ-QRY-003 |
| Read sales, payment, return, and receipt records | `sale.detail`, `payment.status`, `customer_return.status`, `receipt.detail` | `sale.read`, `payment.read`, `customer_return.read`, `receipt.read` | Sales/Payments; payment and return visibility follows original sale scope and sensitive-field rules | No business event; query/projection telemetry only | POS-QRY-001 through POS-QRY-006 |
| Create and maintain supplier records | `supplier.create`, `supplier.update`, `supplier.block` | `supplier.create`, `supplier.update`, `supplier.block` | Purchasing; duplicate detection and historical reference preservation | `SupplierChanged` | SUP-001 through SUP-005 |
| Create requisitions and record quotations (conditional) | `requisition.create`, `requisition.submit`, `requisition.approve`, `quotation.record` | `requisition.create`, `requisition.submit`, `requisition.approve`, `quotation.record` | Purchasing; include only if the pilot requires internal requisition/quote comparison; otherwise disable | `RequisitionSubmitted`, `RequisitionApproved`, `QuotationRecorded` | PUR-REQ-001 through PUR-REQ-006 |
| Record and review supplier invoice (conditional) | `supplier_invoice.record`, `supplier_invoice.match`, `supplier_invoice.exception.resolve`, `supplier_invoice.dispute`, `supplier_invoice.approve` | `supplier_invoice.record`, `supplier_invoice.match`, `supplier_invoice.exception.resolve`, `supplier_invoice.dispute`, `supplier_invoice.approve` | Purchasing owns supplier invoice source, matching, and exception facts; Finance owns any separately recognized payable, payment allocation, and posting. The cross-module use case coordinates owner commands; neither module writes the other's authoritative records. Enable only after invoice matching, payable treatment, and accountant review are approved | `SupplierInvoiceRecorded`, `SupplierInvoiceMatched`, `SupplierInvoiceExceptionResolved`, `SupplierInvoiceDisputed`, `SupplierInvoiceApproved` | INV-AP-001 through INV-AP-008 |
| Maintain tenant catalogue | `catalogue.item.create`, `catalogue.item.update`, `catalogue.item.disable` | `tenant_catalogue.create`, `tenant_catalogue.update`, `tenant_catalogue.disable` | Catalogue; tenant-local identity, source provenance, and versioned presentation/unit mapping | `TenantCatalogueItemCreated`, `TenantCatalogueItemUpdated`, `TenantCatalogueItemDisabled` | CAT-001 through CAT-006 |
| Create and approve purchase order | `purchase_order.create`, `purchase_order.submit`, `purchase_order.approve`, `purchase_order.issue`, `purchase_order.cancel`, `purchase_order.close` | `purchase_order.create`, `purchase_order.submit`, `purchase_order.approve`, `purchase_order.issue`, `purchase_order.cancel`, `purchase_order.close` | Purchasing; each approved/issued version is immutable; order approval never creates stock | `PurchaseOrderSubmitted`, `PurchaseOrderApproved`, `PurchaseOrderIssued`, `PurchaseOrderCancelled`, `PurchaseOrderClosed` | PUR-001 through PUR-008 |
| Record and accept goods receipt | `goods_receipt.create`, `goods_receipt.accept`, `goods_receipt.commit` (internal continuation after all lines are resolved; not a client-invoked or separately role-granted action) | `goods_receipt.create` for draft creation; `goods_receipt.accept` plus `inventory.receive` for authorized acceptance/receipt posting | Purchasing + Inventory orchestration; the server invokes the internal commit only after accepted quantities, batch evidence, and policy checks are complete; receipt result, stock movements, audit, and outbox commit atomically | `GoodsReceiptAccepted`, `StockMovementCommitted` | REC-001 through REC-008, INV-001 |

**Receipt authority boundary:** this operation covers operational receipt data and the software acceptance/posting transition only. It does not represent professional inspection, product-suitability attestation, or technical-manager sign-off. If an approved jurisdiction/category/action policy requires such a decision, it must be separately modeled with its own actor, evidence, authorization and audit boundary before affected quantities can become sale-eligible. The exact operation/permission and delegation model remain unresolved pending qualified local review; no current receipt permission or role grant substitutes for them. Where the policy is unresolved, the affected stock remains unavailable for sale, without blocking permitted delivery capture or quarantine.
| Count stock and post adjustment | `inventory.count.record`, `inventory.adjustment.request`, `inventory.adjustment.approve`, `inventory.adjustment.commit` (internal continuation only after approval; not a client-invoked or separately role-granted action) | `inventory.count`, `inventory.adjust.request`, `inventory.adjust.approve` | Inventory; count snapshot/cutoff preserved; adjustment is a linked movement, not a balance overwrite | `StockCountRecorded`, `StockAdjustmentRequested`, `StockMovementCommitted` | INV-002 through INV-009 |
| Transfer stock between branches (conditional on multi-branch pilot approval) | `inventory.transfer.create`, `inventory.transfer.dispatch`, `inventory.transfer.receive`, `inventory.transfer.cancel` | `inventory.transfer.create`, `inventory.transfer.dispatch`, `inventory.transfer.receive`, `inventory.transfer.cancel` | Inventory; dispatch creates in-transit quantity; destination receipt is a separate leg | `StockTransferDispatched`, `StockTransferReceived`, `StockTransferCancelled`, `StockMovementCommitted` | XFER-001 through XFER-007 |
| Hold and release stock; disposal only if separately included | `inventory.hold.apply`, `inventory.hold.release`, `inventory.disposal.request`, `inventory.disposal.approve` | `inventory.hold`, `inventory.release`, `inventory.disposal.request`, `inventory.disposal.approve` | Inventory; eligibility recalculated against expiry, recall, quality, and evidence rules; disposal actions remain disabled unless separately approved in Specification 25 | `StockHoldApplied`, `StockHoldReleased`, `StockMovementCommitted` | INV-010 through INV-015 |
| Request and approve sale discount (conditional on discount policy) | `sale.discount.request`, `sale.discount.approve` | `sale.discount.request`, `sale.discount.approve` | Sales; threshold, reason, and requester/approver separation; disable if discount policy is not approved | No event until approved discount is committed with sale; candidate `SaleDiscountApproved` | POS-DISC-001 through POS-DISC-005 |
| Request and approve sale void (conditional on approved void thresholds, reason capture, separation, and accounting treatment) | `sale.void.request`, `sale.void.approve`, `sale.void.complete` (internal continuation after approval and validated correction/disposition; not a client-set status) | `sale.void.request`, `sale.void.approve` | Sales + Inventory + Finance orchestration; linked correction, no deletion, stock restoration only by validated disposition | `SaleVoidRequested`, `SaleVoided`, `StockMovementCommitted` | POS-VOID-001 through POS-VOID-007 |
| Create and validate sale | `sale.draft.create`, `sale.validate`, `sale.commit` | `sale.create`, `sale.commit` | Sales orchestrates Inventory; sale lines, price/tax snapshots, stock issue, audit, and outbox commit atomically | `SaleCommitted`, `StockMovementCommitted` | POS-001 through POS-009 |
| Reissue transaction receipt | `receipt.reissue` | `receipt.reissue` | Sales; reissue references the original finalized sale; receipt detail is covered by the sales/receipt read query above and reissue never creates a new sale | `ReceiptReissued` only when reissue record commits | RECPT-001 through RECPT-004 |
| Initiate and confirm payment | `payment.initiate`, `payment.confirm.manual`, `payment.provider.callback` | `payment.initiate`; `payment.confirm_manual` for manual confirmation; provider callback uses a dedicated authenticated service identity | Payment adapter + Payments; external confirmation is verified and persisted independently from sale commit | `PaymentInitiated`, `PaymentConfirmed`, `PaymentFailed`, `PaymentDisputed` | PAY-001 through PAY-010 |
| Initiate and reconcile supplier payment (only if approved for the release) | `supplier_payment.initiate`, `supplier_payment.confirm`, `supplier_payment.reconcile` | `supplier_payment.initiate`, `supplier_payment.confirm`, `supplier_payment.reconcile` | Purchasing + Finance; supplier obligation and payment evidence remain separate; confirmation requires authoritative provider/bank evidence | `SupplierPaymentInitiated`, `SupplierPaymentConfirmed`, `SupplierPaymentReconciled` | SUPPAY-001 through SUPPAY-008 |
| Request and complete refund | `payment.refund.request`, `payment.refund.approve`, `payment.refund.execute` (internal execution continuation after approval; not a client-invoked or separately role-granted action) | `payment.refund.request`, `payment.refund.approve` | Payments; refund references original payment; the server-side execution continuation starts only after committed approval and policy/provider revalidation; provider/cash completion requires authoritative evidence | `RefundRequested`, `RefundApproved`, `RefundConfirmed`, `RefundFailed` | PAY-011 through PAY-016 |
| Process customer return and stock disposition | `customer_return.create`, `customer_return.submit`, `customer_return.review`, `inventory.return.disposition` | `customer_return.create`, `customer_return.submit`, `customer_return.review`, then `inventory.return.disposition` for stock action | Sales owns customer return; Inventory owns stock disposition; refund remains a separate Payments aggregate | `CustomerReturnSubmitted`, `CustomerReturnAccepted`, `CustomerReturnRejected`, `CustomerReturnDispositionRecorded`, `StockMovementCommitted` | RET-001 through RET-010 |
| Open, count, and close cash session | `cash_session.open`, `cash_session.count`, `cash_session.close` | `finance.cash_session.open`, `finance.cash_session.count`, `finance.cash_session.close` | Finance; session snapshot and cash movements are authoritative; close records variance without rewriting sales | `CashSessionOpened`, `CashSessionCounted`, `CashSessionClosed` | CASH-001 through CASH-009 |

**Cash-session authorization boundary:** close commits the cutoff/count/variance snapshot only. It is not independent variance approval or provider/bank reconciliation. Own-session close is denied by default; permit it only under a versioned, explicitly approved low-risk policy with thresholds, evidence, late-movement rules, escalation and independent review. Preserve separate actor attribution for opener, counter, closer and reviewer; where one person performs multiple steps under an approved exception, record that fact and the exception policy.
| Record operational cash movement | `cash_movement.create` | `finance.cash_movement.create` | Finance; requires assigned session/context, movement type, source reference where applicable, reason, actor and idempotency; never edits source sale/payment facts | `CashMovementRecorded` | CASH-MOVE-001 through CASH-MOVE-005 |
| Reconcile payment/cash evidence | `finance.reconciliation.import`, `finance.reconciliation.match`, `finance.reconciliation_exception.resolve` | `finance.reconcile`, `finance.reconciliation_exception.resolve` | Finance; source file/event provenance, idempotent import, unmatched and disputed rows retained | `ReconciliationImported`, `ReconciliationMatched`, `ReconciliationExceptionResolved` | FIN-001 through FIN-008 |
| Read cash-session and cashbook detail | `cash_session.detail`, `cashbook.detail` | `finance.read`, `finance.cashbook.read` | Finance; cashier sees assigned session only; finance/auditor visibility follows explicit scope | No business event; projection freshness/lag telemetry only | CASH-QRY-001 through CASH-QRY-004 |
| Read operational reports | `inventory.report.read`, `sales.report.read`, `purchasing.report.read`, `finance.report.read` | Domain read permissions such as `inventory.read`, `sale.read`, `supplier.read`, `finance.read` | Read models are projections; each report states tenant/branch, as-of time, filters, freshness, and calculation basis | No business event; projection freshness/lag telemetry only | REPORT-001 through REPORT-008 |
| Export tenant records | `tenant.export.request`, `tenant.export.download` | Requested dataset's explicit export permissions: `catalogue.export`, `inventory.export`, `sales.export`, `purchasing.export`, and/or `finance.export`; tenant/branch scope | Export service; asynchronous job, immutable artifact manifest, expiry, access audit and integrity check | `TenantExportRequested`, `TenantExportCompleted`, `TenantExportExpired` | EXP-001 through EXP-006 |
| Generate profile-bound portability package | `portability.export.request`, `portability.export.generate`, `portability.export.deliver` | Existing domain export/read permissions for the requested dataset, plus verified customer authority; personal-data access requests remain Privacy-owned | Data Portability; profile, recipient, dataset, branch scope, snapshot watermark, field policy and schema version persisted; import preserves source provenance and does not reparent history | `PortabilityExportRequested`, `PortabilityExportReady`, `PortabilityExportDelivered` | 61, 62, 63 |

**Sensitive-field export boundary:** ordinary dataset export permissions do not include sensitive payment/bank fields, raw provider payloads, credentials, secrets, or unrelated personal identifiers. `finance.sensitive_payment_data.read` is not an export grant. The export policy must bind dataset ID/version, purpose, exact fields, tenant/branch scope, recipient and expiry; authorization is rechecked at request, generation and download. Until a separately reviewed sensitive-export permission/policy exists, such fields are excluded.

### 4.9.0 Deferred real-world establishment relationship changes

Real-world legal-entity, licence-holder, establishment-operator, and representative changes are deliberately **outside the private first-release operation baseline**. Specification 20 defines the required conceptual lifecycle, and the physical ownership registry reserves the authoritative record family, but no client route, command, role grant, background job, or self-service mutation may be exposed until jurisdiction/category evidence rules, accountable reviewer authority, effective-date semantics, and acceptance evidence are approved. The existing workspace ownership-transfer command is not a substitute.

Before that future workflow is enabled, its operation IDs, permission mapping, reviewer separation, evidence sources, appeal/recovery path, event schemas, and tests must be added to the relevant registries and reconciled against Specification 18. Until then, existing relationship evidence may be retained and reviewed through the separately approved governance process; an unresolved or disputed relationship blocks only the dependent capability under its approved policy. No manual database edit or generic branch profile update may change the legal relationship.

### 4.9.1 Operation contract completion requirements

Operation IDs are not automatically client commands. Each operation must be classified as **client-invoked**, **authenticated provider callback**, or **internal continuation**. Internal continuations are invoked only by their owning server module after a committed prerequisite and policy revalidation; they have no public/client endpoint, no independent tenant-role grant, and no client-controlled state transition. The prerequisite human action carries the relevant permission(s), while the continuation enforces a service/module trust boundary, committed approval or acceptance reference, expected aggregate version, and stable idempotency identity. Provider callbacks use a dedicated authenticated service identity and are not tenant-user permissions.

Before implementation, each logical command/query above must have a versioned API schema that specifies:
- request fields, validation, canonical identifiers, and prohibited client-controlled fields;
- response shape, aggregate version, stable operation ID, and error codes;
- authentication, tenant/branch/resource scope, required permissions, and action-specific evidence gates;
- idempotency key and payload binding for writes;
- optimistic concurrency/version preconditions;
- transaction boundary, authoritative writes, unique constraints, and outbox event;
- audit record, actor, reason, policy version, and correlation ID;
- timeout/unknown outcome, retry, compensation, and reconciliation behavior;
- rate limits, data classification, retention, and observability;
- contract, authorization, concurrency, failure-injection, and end-to-end tests.

Queries must define field-level visibility, source versus projection semantics, pagination/filter allowlists, freshness, cache behavior, and export restrictions. A report query must not be implemented by giving the client unrestricted database access.

### 4.9.2 Test identifier convention

The IDs in the matrix are planning identifiers, not evidence that tests already exist. The implementation test registry must map each ID to an automated test, test owner, build, result, and defect link. Tests must include successful, denied, duplicate, stale-version, concurrent, timeout-after-commit, event replay, cross-tenant, cross-branch, revoked-permission, and recovery cases wherever applicable.

### 4.9.3 First-release exclusions

Public profile/catalogue/availability publication, public enquiries, moderation, verification claims, platform support data access, full general-ledger posting, statutory tax filing, fiscal-device integrations, and regulated product workflows remain outside this matrix unless Specification 25 is formally amended and the relevant legal, operational, security, and product gates pass.



## 4.10 Common command, query, and response envelope

The transport is not selected yet. The following is a transport-neutral semantic contract. REST/JSON, typed RPC, or another transport must preserve these meanings. It is not permission to expose a generic command endpoint that accepts arbitrary domain mutations.

### 4.10.1 Command request envelope

Every state-changing application command has:
- **operation ID:** stable logical operation identifier from the operation registry;
- **command ID:** unique client-generated identifier for this attempted business intent;
- **idempotency key:** stable across retries of the same semantic request; scoped to authenticated actor, tenant, operation, and resource as appropriate;
- **resource reference:** aggregate type and ID for existing resources; creation commands omit an existing ID;
- **expected version:** required for updates/transitions against an existing aggregate, except where a create command has no prior version;
- **payload:** only operation-specific business fields, validated against an explicit schema;
- **reason/evidence references:** mandatory for corrections, exceptions, disputes, restrictions, adjustments, and other policy-defined actions;
- **client context:** optional client version, locale, timezone, and device reference for diagnostics and presentation only.

The server derives authenticated actor, tenant membership, branch scope, effective permissions, service identity, and trusted device/session state. Client-supplied actor IDs, role names, permission lists, tenant IDs, branch IDs, professional status, approval identity, and authoritative timestamps must be rejected or ignored as authorization inputs. Where tenant/branch identifiers are needed for routing, the server verifies them against the authenticated membership and resource ownership before processing.

The request schema for each operation must state whether each field is required, optional, nullable, server-generated, immutable after submission, or prohibited. Unknown fields are rejected. A client cannot set aggregate status directly.

### 4.10.2 Command result envelope

A successful command response identifies:
- operation ID and command ID;
- authoritative aggregate type, ID, and new version;
- committed domain state and a safe result summary;
- server commit timestamp;
- durable result reference for later retrieval after timeout/reconnect;
- whether an external side effect remains pending;
- correlation ID.

A response may report a committed internal sale while payment remains pending, or an approved refund while provider execution remains pending. It must never collapse these into a generic “success” boolean that implies every downstream effect is complete.

A duplicate request with the same idempotency key and semantic payload returns the original durable result/reference. The same key with a different semantic payload returns a stable conflict error. A client timeout triggers outcome lookup by the original command/idempotency reference; it never justifies a new business command.

### 4.10.3 Query request and response envelope

Queries declare:
- logical query ID and API contract version;
- server-derived tenant/branch/resource scope;
- explicit field-level permission requirements;
- allow-listed filters, sort fields, and maximum page size;
- opaque cursor where cursor pagination is used;
- source-of-truth versus projection/read-model designation;
- freshness/as-of metadata and stale/unknown state where relevant;
- data classification and permitted export behavior.

A query response includes the requested resource/list, stable IDs, resource versions where relevant, server as-of time, projection freshness when applicable, and a next cursor when another page exists. It does not include fields that the caller is not authorized to see. The server must not disclose whether a foreign-tenant resource exists through different error messages or timing behavior.

### 4.10.4 Standard error code vocabulary

The following stable codes are the minimum semantic set; exact HTTP/RPC status mapping depends on the transport:

| Error code | Meaning | Client behavior |
|---|---|---|
| **UNAUTHENTICATED** | No valid authenticated identity/session | Re-authenticate through the approved flow |
| **FORBIDDEN** | Authenticated but lacks the required permission/scope/evidence | Do not retry unchanged; show a safe denial |
| **NOT_FOUND_OR_NOT_VISIBLE** | Resource absent or intentionally hidden by scope policy | Do not infer cross-tenant existence |
| **VALIDATION_FAILED** | Field or business-rule validation failed before commit | Correct the identified fields; no authoritative change |
| **RESOURCE_STATE_INVALID** | Command is not allowed from the current aggregate state | Refresh authorized state and use a valid workflow |
| **VERSION_CONFLICT** | Expected version is stale | Refresh and explicitly resolve; never overwrite silently |
| **IDEMPOTENCY_KEY_REUSED** | Same key was used with a different semantic request | Stop; create a new key only for a genuinely new intent |
| **APPROVAL_REQUIRED** | An independent approval transition is required | Create/continue the approval workflow; do not retry as the same actor |
| **EVIDENCE_REQUIRED** | Required source/credential/establishment evidence is missing or invalid | Provide/verify evidence for this exact capability only |
| **OUTCOME_PENDING** | An external side effect or durable command result is not yet resolved | Query/reconcile the original attempt; do not repeat collection or execution |
| **DEPENDENCY_UNAVAILABLE** | Required provider/service is unavailable | Preserve pending state and use bounded retry/recovery guidance |
| **RATE_LIMITED** | Configured request limit reached | Honor retry guidance; do not create duplicate commands |
| **INTERNAL_ERROR** | Unexpected server failure | Show correlation ID; do not expose internal details |

Error responses include a server-generated correlation ID and localized safe message. They must not expose SQL, stack traces, provider secrets, raw provider payloads, hidden resource identifiers, or sensitive evidence.

### 4.10.5 External callback and asynchronous job envelopes

Provider callbacks and asynchronous job completions are not ordinary user commands:
- callbacks authenticate a provider/service identity, verify provider signature/authenticity, validate schema, correlate to a known attempt, deduplicate, and persist evidence before a domain transition;
- background jobs run under narrowly scoped service identities and revalidate job ownership, tenant scope, resource version, and idempotency;
- job status is distinct from the business aggregate state;
- retries are bounded and observable; unknown external outcomes enter reconciliation rather than being guessed;
- the UI subscribes to authorized state-change events and may query a job status as a bounded recovery action, not poll continuously.


The API contract/OpenAPI or equivalent schema must instantiate these envelopes per operation before coding. This common contract does not replace operation-specific request/response schemas, authorization rules, or acceptance tests.

### 4.10.6 Action-specific regulatory evidence evaluation

The authorization service must evaluate professional and establishment evidence through a versioned **action-policy registry**, not a global tenant/person verification boolean.

Each policy entry must contain:
- a distinct evidence subject/type model: establishment licence (establishment), professional competency licence (person), and establishment-linked certificate of competence/technical-manager designation (person-to-establishment relationship). These types are not interchangeable; the exact certificate issuer, legal subject, and scope require jurisdiction-specific confirmation.
- stable policy ID/version and exact logical action(s);
- jurisdiction and effective-from/effective-to dates;
- establishment category and product/regulatory classification predicates, where relevant;
- evidence mode: `no_evidence_required`, `evidence_required`, or `unresolved`, plus an explicit `required_evidence_types` list containing zero or more of `establishment_licence`, `professional_competency_licence`, and `establishment_linked_certificate_of_competence`;
- establishment evidence type, issuer/source, legal entity/branch binding, licence scope, validity and verification method, if required;
- professional credential type, issuer/source, person identity match, professional scope, jurisdiction, validity and current status, if required;
- permitted actor/role and any delegation, approval, witness, re-authentication, or separation constraints;
- source citations, accountable legal/regulatory reviewer, decision rationale, approval date, and regression-test references.

The server derives the applicable policy from trusted resource and tenant context, including jurisdiction, establishment category, product classification, action, and effective date. The client cannot choose a policy version, claim an exemption, set a verification result, or substitute a different establishment/person. If classification or policy resolution is ambiguous, the affected regulated action fails closed with a safe `EVIDENCE_REQUIRED` or policy-review denial; unrelated management operations remain available.

Evidence evaluation returns an internal decision reference containing policy ID/version, evidence record references, verification method/result, checked-at time, and expiry/recheck boundary. The decision reference is auditable and revalidated for delayed approvals/execution. Do not expose raw credential or establishment documents in API responses, events, logs, analytics, or push payloads. Only the minimum decision and reference metadata needed by authorized consumers may cross module boundaries.

No regulated action may be enabled in production while its policy is `unresolved`, lacks an authoritative/manual verification method, or lacks accountable legal/regulatory approval and positive/negative tests. A change in law, issuer source, establishment category, product classification, or policy version must trigger impact analysis and controlled reauthorization; it must not silently rewrite historical decisions.



### 4.10.7 Regulatory action granularity and decision lifecycle

An action-policy key must be narrower than a screen, module, or broad permission whenever the legal responsibility differs within that workflow. Do not treat “POS”, “sale”, “goods receipt”, “inventory”, “purchase”, or “return” as a single regulatory action.

| Operational stage | Meaning | Credential/evidence rule |
|---|---|---|
| Administrative preparation | Drafting a purchase, receipt, stock count, sale basket, return, or other operational record | No professional credential solely for data entry; normal membership, permission, scope, and management-entitlement checks still apply |
| Physical observation/data capture | Recording observed quantities, batch identifiers, expiry, condition, or discrepancy | No blanket professional credential for ordinary capture; any legally reserved inspection or accountable attestation is a separate action |
| Operational acceptance/posting | Accepting a receipt, committing a stock movement, or finalizing an administrative record | Evaluate the exact action and establishment/product context; do not infer a credential requirement or exemption from the word “accept” |
| Professional inspection/sign-off | Attesting to quality, suitability, procurement, storage, dispensing, or another matter assigned by applicable law/standard to a qualified professional or designated technical manager | Require the exact verified person credential and/or establishment-linked designation only where the approved jurisdiction/category/action policy says so |
| Sale recording/payment | Recording a permitted in-branch transaction and processing its financial lifecycle | Separate ordinary transaction recording from medicine dispensing, professional counselling, prescription validation, or handover |
| Regulated dispensing/handover | Performing the legally reserved professional act associated with a medicine or restricted product | Disabled unless the action-specific legal matrix identifies the allowed actor, product class, establishment eligibility, evidence types, scope, and verification source and receives accountable legal/regulatory approval |
| Disposal/recall execution | Recording and carrying out regulated stock destruction, return, quarantine, or recall steps | Separate ordinary record preparation from professional authorization, witness, and execution requirements; unresolved category-specific rules keep the affected action disabled |

Mandatory rules:

1. **No permission implies professional authority.** A grant such as `goods_receipt.accept`, `inventory.receive`, or `sale.commit` authorizes only the software operation described by that permission. It cannot substitute for legally required inspection, professional sign-off, dispensing, or handover authorization.
2. **Split mixed operations.** If one interaction combines ordinary data entry with a regulated attestation, define separate logical operations and permission/evidence decisions. The server must not treat a cashier, purchasing operator, or inventory operator as the professional approver.
3. **Do not over-gate.** Where legal review confirms that an administrative step needs no professional credential, encode an explicit `no_evidence_required` policy for that precise action, jurisdiction, establishment category, and product class. Do not inherit a credential requirement from an adjacent regulated action.
4. **Do not infer exemptions.** If law, standards, regional rules, or product classification remain unresolved, mark only the affected action policy `unresolved` and disable that action. Keep unrelated private management and independently lawful record preparation available.
5. **Represent delegation explicitly.** Where a qualified professional may delegate supporting tasks, record the delegated task, delegator, delegate identity, scope, validity, limits, and source policy. Delegation does not transfer credential ownership or exceed the delegator's lawful scope.
6. **Separate decision from execution.** Revalidate identity, credential status, establishment relationship, policy version, resource state, and witness/separation conditions at the legally accountable action boundary, including delayed execution.
7. **Preserve provenance.** Store policy decision reference, evidence references, actor, exact operation, resource/product classification, jurisdiction, checked-at time, and policy version. Never copy raw credential documents into domain events or operational logs.

Before enabling a regulated workflow, its action decomposition must be reflected consistently in the operation inventory, canonical permission registry, role-grant baseline, transition contract, API schema, audit event, and positive/negative tests. A broad UI action must not conceal multiple actors or legal responsibilities.

## 4.11 Critical command schema minimums

The following are minimum semantic request/response requirements for high-impact operations. They are not final field names or wire schemas. The approved API contract must turn them into exact versioned schemas and operation tests.

| Logical operation | Minimum request information | Server-controlled or prohibited client claims | Commit/result semantics |
|---|---|---|---|
| goods_receipt.commit (internal) | Receipt ID, expected receipt version, committed accepted-line references, stable internal command/idempotency identity | Client invocation, client-selected accepted quantities, client-supplied actor identity, direct stock balance, or bypass of receipt acceptance | Purchasing/Inventory server-side continuation only after all lines are resolved and acceptance/receipt authorization succeeds; atomically persist receipt result, accepted stock movements, audit, and outbox exactly once |
| sale.void.complete (internal) | Committed void approval reference, linked correction ID, expected sale/correction versions, stable internal command/idempotency identity | Client invocation, client-selected sale status, client-supplied approval, direct stock restoration, refund completion, or altered original sale | Sales server-side continuation only after committed approval and policy revalidation; coordinate separately authorized Inventory disposition and Payments refund workflows; complete the sale correction once without deleting original facts |
| sale.void.approve | Void/correction request ID, expected correction and sale versions, approve/reject decision, reason/evidence, idempotency key | Client-supplied approval identity, direct sale status, automatic stock restoration, refund completion, or altered original sale | Commit only the authorized approval decision; the internal `sale.void.complete` continuation may proceed only after approval and policy revalidation; inventory restoration and payment refund remain separately validated workflows |
| sale.commit | Sale ID, expected sale version, idempotency key, optional explicit client confirmation of the reviewed draft | Final total, tax result, payment status, stock balance, batch eligibility, cashier identity, tenant/branch authorization | Revalidate draft and current batch eligibility; atomically commit sale lines, price/tax snapshots, stock issue, audit, and outbox |
| goods_receipt.commit | Receipt ID, expected receipt version, idempotency key | Accepted quantity, batch validity, available stock balance, supplier acceptance, actor identity | Revalidate inspected lines; atomically post accepted stock movements and receipt result; rejected/quarantined quantities stay unavailable |
| payment.initiate | Sale ID, amount/currency intent, enabled method, idempotency key | Provider transaction ID before provider response, paid/confirmed status, settlement status | Create durable payment attempt; provider request outcome may remain pending/unknown |
| payment.confirm.manual | Payment ID, expected payment version, amount/currency evidence, source/evidence reference, reason where required, idempotency key | Client assertion that payment is confirmed; fabricated bank/provider reference; initiator/approver identity | Independently authorize and verify evidence; commit confirmation or leave pending/disputed; audit reviewer |
| payment.provider.callback | Authenticated provider identity, provider event/reference, signed payload, correlation to known attempt | User-supplied tenant/actor, unsigned status, arbitrary payment ID without correlation | Verify signature/schema/correlation; persist untrusted evidence; deduplicate; only then commit a valid payment transition |
| payment.refund.execute (internal) | Committed refund approval reference, expected refund/payment versions, stable internal command/idempotency identity, approved execution method | Client invocation, client-supplied approval, fabricated provider/cash completion, altered original payment, or client-selected settlement status | Payments service-side continuation only after approval and policy revalidation; initiate the approved provider/cash action once, preserve pending/unknown outcomes, and mark complete only after authoritative confirmation/reconciliation |
| payment.refund.approve | Refund request ID, expected version, approve/reject decision, reason/evidence where required | Refund-completed status, provider settlement, altered original payment | Commit approval decision only; execution remains asynchronous and separately confirmed |
| customer_return.review | Return ID, expected version, accept/reject decision, reason, evidence and inspected line/condition facts | Client-created original sale relationship, automatic restock, automatic refund | Commit customer-return decision; inventory disposition and payment refund remain separate |
| inventory.return.disposition | Accepted return ID, return-line IDs, actual quantity/unit, batch/condition, disposition decision, evidence, idempotency key | Client assertion that returned stock is saleable; fabricated batch/expiry; refund status | Inventory validates physical and regulatory eligibility; any stock movement is committed through the inventory ledger |
| inventory.adjustment.commit (internal) | Committed approval reference, expected adjustment version, stable internal command/idempotency identity | Client invocation, client-supplied approval, direct on-hand balance, or bypass of approval policy | Inventory-only continuation; verify committed approval and unchanged source facts, then atomically append exactly one linked stock movement and outbox event |
| inventory.adjustment.approve | Adjustment request ID, expected version, approve/reject decision, reason/evidence | Direct on-hand balance, fabricated count, requester identity | Commit approval; on approval, the Inventory module invokes the internal `inventory.adjustment.commit` continuation with the approved decision reference and stable idempotency identity; posting creates a linked stock movement and cannot overwrite the ledger |
| inventory.transfer.dispatch / receive | Transfer ID, expected version, dispatched/received line quantities, batch/condition, discrepancy evidence, idempotency key | Client-computed source/destination balances; simultaneous availability at both branches | Dispatch moves quantity to in-transit; receipt posts accepted destination movement; discrepancy remains explicit |
| supplier_invoice.approve | Invoice ID, expected version, match result reference, approve/reject decision, reason/evidence | Client assertion that a mismatch is resolved or payable has been paid | Commit invoice approval/dispute state under accounting policy; payment and settlement remain separate |
| finance.cash_session.close | Session ID, expected version, counted amounts by currency/tender as supported, variance reason/evidence | Rewritten sale/payment totals, expected cash supplied by client as authority, silent variance suppression | Commit immutable close/count snapshot; variance is a linked exception, not a rewrite of source transactions |

### 4.11.1 Server-side authority and derived values

For the operations above and all other state-changing commands:
- the server calculates authoritative totals, stock availability, eligibility, and state transitions from current records and approved policy;
- clients may submit observed facts (for example, a physical count or received quantity), but the server validates scope, version, unit, evidence, and allowed transition;
- provider/bank evidence is verified independently and remains linked to the source;
- no command may set a status field directly;
- the response identifies which aggregate committed and which dependent aggregates remain pending;
- outbox events are emitted only for committed facts and are not proof of external settlement.

### 4.11.2 Required operation-specific negative tests

At minimum:
- sale commit rejects stale price/tax configuration, expired/recalled/held stock, duplicate command, and concurrent oversell;
- goods receipt rejects duplicate receipt, invalid batch/expiry, unit mismatch, and unaccepted/rejected lines; the internal `goods_receipt.commit` continuation rejects client invocation, missing accepted-line references, stale receipt version, and duplicate posting; it runs only after the initiating acceptance action passes `goods_receipt.accept` and `inventory.receive` authorization;
- manual payment confirmation rejects insufficient/invalid evidence, wrong amount/currency, wrong scope, and prohibited self-confirmation;
- provider callback rejects invalid signatures, unknown attempts, replay, duplicate, and out-of-order events without corrupting state;
- refund approval does not mark refund complete and cannot be replayed into duplicate execution; the internal `payment.refund.execute` continuation rejects client invocation or missing committed approval, is idempotent, and cannot mark a refund complete without authoritative provider/cash confirmation;
- return acceptance cannot directly make stock saleable or trigger refund;
- stock disposition rejects mismatched batch/quantity and requires inventory permission independently of return review;
- stock adjustment approval cannot be replayed into a second posting; the internal commit continuation is idempotent, version-checked, and cannot run without a committed approval; transfer enforces expected versions and prevents duplicated or negative movements;
- invoice approval cannot clear unresolved dispute or mark supplier payment settled;
- cash close cannot rewrite source sales/payments or conceal variance;
- sale void approval cannot directly set a sale to voided; the internal completion step requires the committed approval, linked correction, policy checks, and validated inventory disposition. The internal `sale.void.complete` continuation rejects client invocation and duplicate completion, and cannot complete a refund or stock restoration as an implicit side effect.

The operation-specific schema and test set must be approved with the relevant domain specification. A generic JSON schema alone does not establish business correctness.

## 5. Database architecture and integrity contract

The database technology and hosting provider remain open. A relational transactional database, with PostgreSQL as a candidate, is the leading hypothesis because the domain requires relational integrity, multi-row transactions, uniqueness, concurrency control, and reporting. Validate it against hosting, operations, backup, regional availability, cost, and team expertise before selection.

### 5.1 Authoritative persistence

- One authoritative write owner per business fact, as defined in Specifications 07 and 24.
- No critical business fact may exist only in browser storage, a cache, a search index, an event broker, or an analytics store.
- Caches and read models are disposable projections with explicit invalidation/rebuild/reconciliation behavior.
- Critical transaction records and their outbox events commit in one database transaction.
- Do not use cross-database distributed transactions for first-release workflows unless a documented requirement makes them unavoidable.
- Use database constraints as a final integrity boundary, not only application validation.

### 5.2 Tenant isolation

The tenant security boundary must be enforced in every query and write path, not inferred from UI navigation.

The implementation decision between shared tables with tenant keys, schema-per-tenant, or database-per-tenant remains open pending operational and security analysis. Whichever model is selected:
- every tenant-owned record has an unambiguous tenant ownership path;
- branch-owned records have validated branch-to-tenant consistency;
- foreign keys and unique constraints include tenant scope where needed to prevent cross-tenant references;
- background jobs, exports, imports, event delivery, and support tools enforce the same scope;
- cross-tenant administrative access is a separate privileged workflow with purpose-bound grants and audit;
- automated tests attempt guessed identifiers, swapped tenant IDs, nested-resource attacks, and cross-tenant joins.

Database row-level security may be an additional defense if its operational and connection-pooling behavior is verified. It must not replace application authorization or tests.


### 5.2.1 Trusted request context and resource resolution

Every authenticated request must resolve a server-side authorization context containing the authenticated person or service identity, active tenant membership, effective permission set, permitted branch scope, session/device state, and applicable policy versions. The client may request a tenant or branch context when a person belongs to multiple organizations, but the server must verify active membership and scope before accepting the context. A resource ID, URL path, filter, header, token claim supplied by an untrusted client, or previously cached selection is never proof of ownership or authorization.

For every resource operation, resolve the resource from its authoritative owner and verify that its tenant and (where applicable) branch match the trusted context. Nested-resource operations must validate the complete ownership chain, not merely the parent ID supplied by the client. Bulk operations must independently constrain every selected record; one authorized record must not authorize neighboring IDs. When a resource is outside scope, return the same externally observable not-found/not-visible behavior used for absent resources, without revealing its existence through response detail, count, or materially different timing.

### 5.2.2 Branch scope and organization-wide records

Every operational record must be classified as tenant-wide, branch-owned, platform-owned, person-owned, or a deliberately public projection. Branch-owned records must carry a branch reference or an equivalent enforceable ownership path. A branch reference must be proven to belong to the same tenant as the record; a valid branch ID from another tenant is invalid even if both IDs exist. Organization-wide access is a separate explicit scope, not a wildcard inferred from missing branch ID. A member assigned to one branch receives no access to another branch unless an explicit organization-wide or multi-branch grant permits the requested action. Cross-branch reports and exports must apply the same explicit scope and disclose the included branches to the requester.

### 5.2.3 Persistence constraints and transaction enforcement

The physical ownership registry must identify the authoritative tenant and branch path for every tenant-owned table and projection. Where records reference other tenant-owned records, use tenant-scoped composite foreign keys or an equivalent database-enforced constraint so that a child in tenant A cannot reference a parent in tenant B. Uniqueness constraints must include tenant scope where values are only unique within a tenant. Branch-scoped references must enforce branch-to-tenant consistency at the database boundary where supported. Application checks remain necessary but are not a substitute for these constraints.

If row-level security is selected, define the trusted session context, transaction-local setup/reset behavior, connection-pool hygiene, migration/maintenance bypass, worker identity, and test coverage. Context must be set from authenticated server state within the transaction and reliably cleared; pooled connections must never carry one request's tenant context into another. Table-owner, superuser, migration, and service roles that can bypass row policies require separate controls and adversarial tests. RLS is defense-in-depth, not the sole authorization layer.

### 5.2.4 Secondary data paths and derived systems

The same authorization boundary applies to every derivative or transport of tenant data:
- **Search and reports:** filter before aggregation and pagination; never compute global totals and then filter visible rows if the result can reveal hidden counts or values. Every projection records source ownership, tenant/branch scope, transformation version, and freshness/cursor.
- **Caches:** include tenant, branch scope, effective authorization/version, resource identity, and relevant query parameters in cache identity. Never cache an authorization decision or private response under a key that can collide across tenants or memberships. Permission, membership, branch, and resource visibility changes invalidate or version affected entries; cache misses must reauthorize.
- **Realtime and event delivery:** authorize subscription creation, every channel/topic/resource binding, and reconnect. Derive destinations from committed event ownership, not client-selected topic strings. Filter payloads for the subscriber's current branch/tenant scope; re-check after membership or permission changes and on durable replay. A notification is not authority to fetch a resource.
- **Files and exports:** resolve metadata and ownership before issuing a short-lived grant. Bind download grants to a specific object, tenant, intended purpose, and expiry; re-check authorization when feasible at download time. Opaque object keys do not replace authorization. Temporary artifacts and generated previews inherit source sensitivity and scope.
- **Background jobs and queues:** each job carries an immutable initiating tenant/scope reference, initiating actor or service identity, operation, resource references, and correlation/idempotency identity. Workers load current authorization/policy as required, verify every resource's ownership, and use narrowly scoped service credentials. Queue routing, retries, dead letters, scheduled jobs, and replay must not broaden scope. A global worker credential is not a license for unrestricted data access.
- **Analytics and telemetry:** tenant data is excluded or minimized by default. Any tenant-specific operational view is separately authorized; metric labels must not expose confidential identifiers or permit reconstruction of private activity.

### 5.2.5 Platform operations and exceptional access

Platform support, verification, billing, security, and operational functions must access only the platform-owned records required for their function. A platform role does not imply a standing right to browse pharmacy operational records. Exceptional tenant-data access requires a recorded case or incident, stated purpose, exact tenant and resource scope, named requester and approver, minimum necessary permission, read-only default, re-authentication, short expiry, and tamper-evident audit. Mutating access requires a separate explicit grant and approved change procedure. Emergency break-glass access must be time-limited, immediately alerted, restricted to the incident scope, and independently reviewed after use. Impersonation must never be silent: the system must preserve both the human operator identity and the tenant context, visibly label the session, and record all reads and writes. No support workflow may ask for or use a customer's password or OTP.

The customer ownership-transfer command is authorized only by organization.ownership.transfer and the §8.1/§8.2 evidence/acceptance workflow in Specification 20; platform support and break-glass grants cannot substitute for it. Break-glass is a separate authorization path from the ordinary support case grant. It requires the dedicated platform.break_glass.activate permission, an active incident ID, named incident commander, recorded necessity and alternatives considered, exact tenant/resource/action scope, explicit expiry, immediate security/operations alert, and independent post-use review. It must not create a standing support grant, transfer customer ownership, alter professional/establishment decisions, bypass tenant/branch isolation, disable audit, or weaken database constraints/RLS. The break-glass session is visibly marked and preserves the real operator identity; no shared emergency account or silent customer impersonation is permitted. If exact scope enforcement, operator attribution, alerting, or audit persistence is unavailable, deny break-glass and use a safer isolated recovery procedure.


Platform administration is a control-plane authority, not a general customer-data query role. Organization restriction and entitlement commands operate on versioned tenant/capability metadata and must not expose tenant business records or authorize their mutation. Customer operational data, financial details, health/prescription content, attachments, exports, and audit payloads remain inaccessible unless an independently approved support.tenant_data.access or platform.break_glass.activate grant authorizes the exact resource and action. Impersonation is not an authorization mechanism and must preserve the operator identity; it cannot be used to inherit customer permissions. Platform administrators cannot issue or approve their own exceptional data grant.

Restriction scope is a typed subject (account, membership, branch assignment, branch capability, tenant capability, entitlement, public projection, or platform service boundary). The enforcement layer must reject scope widening from a branch decision to tenant-wide or platform-wide impact without a separate authorized command, evidence and review. Customer export/portability and retained-record continuity use the Data Portability owner and current customer authorization, not platform-admin database browsing.

### 5.2.6 Tenant-safe import, export, backup, and restore

Import jobs must bind to one authorized tenant and explicitly declared branch scope; every row is validated against that scope before commit. Export manifests must identify the requesting tenant, included branches, dataset, filters, schema version, record counts, checksums, creation time, expiry, and authorized requester. An export must not include another tenant's rows through joins, attachments, shared identifiers, or aggregate queries. Download authorization is re-evaluated and artifacts expire and are deleted according to policy.

Backup and restore procedures must preserve tenant/branch ownership, stable identifiers, uniqueness, foreign-key integrity, audit provenance, and event/outbox relationships. A tenant-level restore or export/import must not copy platform secrets, unrelated tenants, or global records the tenant does not own. If a full-database restore is used, the restored environment remains isolated from production until reconciliation, tenant-boundary checks, and duplicate/out-of-order event controls pass. Selective tenant restore must be treated as a dependency-aware migration, not a raw row copy. See Specification 26 for the operational procedure and evidence. The cross-system recovery manifest, object-version consistency, provider-effect reconciliation, broker/checkpoint rebuild, recovery epoch, and stale-worker fencing requirements are mandatory under Specification 26 §§8.1 and 9.1. Projection rebuild/catch-up after recovery must follow §5.4.1; a restored database or broker offset alone does not authorize event delivery or worker resumption.

### 5.2.7 Required negative and isolation test matrix

The architecture test registry must include automated adversarial cases for each applicable interface and data path:
1. Tenant A user substitutes Tenant B IDs in path, query, body, header, nested reference, pagination cursor, or bulk list; read and write are denied without existence disclosure.
2. A branch-A-only member attempts branch B resources, reports, search, exports, files, and subscriptions within the same tenant; denied unless a current explicit grant covers branch B.
3. A child record in tenant A attempts to reference a parent, branch, attachment, or aggregate in tenant B; database constraint or transaction rejects it.
4. Search, dashboard, aggregate, count, autocomplete, and pagination cannot leak foreign tenant or branch data.
5. Cache keys cannot collide across tenants, branches, memberships, permission versions, or query scopes; revocation invalidates or makes stale entries unusable.
6. Realtime topic guessing, reconnect, replay, cursor reuse, and membership revocation cannot expose out-of-scope events.
7. A user cannot download another tenant's file by guessing an object key, reusing an expired grant, changing an export ID, or following an attachment reference.
8. A queued job cannot be reassigned to another tenant by editing payload metadata; retries, dead-letter redrive, and scheduled execution revalidate scope and idempotency.
9. Support staff cannot browse tenant data without an active case-bound grant; grant expiry/revocation stops access, and every exceptional read/write is attributable.
10. Import, export, backup, full restore, and tenant-selective restore preserve tenant boundaries and reconcile record counts, hashes, relationships, and event state.
11. RLS, if used, is tested under pooled connections, transaction rollback, worker/service roles, migration roles, and attempted policy bypass.
12. Revoking membership, role, branch assignment, or support grant takes effect across API, cache, subscriptions, files, and queued work within the approved revocation objective.

A test is not satisfied by a mocked authorization function alone. Persistence tests use the selected database engine and production-equivalent roles; integration tests exercise actual query, queue, storage, and realtime adapters. Record test ID, tenant/branch fixture identities, execution role, expected denial, observed result, and build evidence. Any confirmed cross-tenant disclosure or mutation is a critical security incident and release blocker.

### 5.3 Data types and schema rules

- Use exact decimal or integer-minor-unit representation for money, with explicit currency and documented scale.
- Use integer/decimal quantities with explicit unit and precision rules.
- Use timezone-aware instants for events and timestamps; store business dates separately when required.
- Use stable opaque identifiers for externally addressable records; do not expose sequential database keys as authorization.
- Store status as constrained enumerated values or reference records with explicit transition rules, not arbitrary strings.
- Define nullability intentionally. Unknown, not applicable, not collected, and zero are different states.
- Avoid overloaded JSON blobs for core business facts. JSON is appropriate for versioned provider payload evidence, extensible metadata with schema validation, and immutable snapshots where justified.
- Use explicit created/updated/committed timestamps and actor references; finalized records also preserve source and correction links.
- Define deletion behavior per entity: hard delete, soft delete, anonymize, or retain under a documented legal/business basis. Soft delete is not a substitute for retention policy.
- Index tenant/branch scope and high-value query paths; validate indexes using real query plans and representative data. Avoid speculative indexes on every field.

### 5.4 Ledger and projection separation

- Stock movements, finalized sales, payment evidence, and financial postings are durable source records with append-only correction semantics.
- Current stock, availability, dashboards, and report aggregates are projections that can be reconciled or rebuilt.
- A projection update failure never rolls back or rewrites a committed source fact; it creates an observable lag/recovery task.
- Projection rebuilds are versioned, bounded, idempotent, and safe to run without duplicating business effects.
- A projection must declare its source events/tables, transformation version, last processed cursor, and reconciliation method.
- Reports must state whether they are live, delayed, or as-of a defined cutoff.

### 5.4.1 Projection rebuild, catch-up, and generation cutover

The statement that a projection is rebuildable is not sufficient unless the rebuild has a deterministic source boundary and a safe cutover protocol. Every projection design must select and document the following:

1. **Authoritative input:** identify the exact authoritative tables/events and owning modules from which the projection is derived. A projection rebuild consumes committed facts; it must never invoke original business commands, repeat provider calls, reissue notifications, create stock movements, post money, or otherwise reproduce the original command's side effects.
2. **Consistent starting boundary:** establish a database-consistent snapshot and a durable source cursor/watermark that represents the same logical point. If a snapshot and event stream cannot share a consistent boundary, define a proven overlap/deduplication method; do not guess from wall-clock timestamps.
3. **Deterministic transformation:** pin the projection schema and transformation version, ordering rule, timezone/currency/unit interpretation where relevant, and treatment of corrections, reversals, deleted/restricted records, and unknown event versions. An unsupported schema or irreconcilable gap pauses the affected projection and raises an owned recovery task; it is not silently skipped.
4. **Isolated build generation:** construct the replacement generation separately from the currently served generation. Record build ID, source boundary, last applied cursor, transformation version, counts/checksums or domain reconciliation evidence, and failure state. A partial build is never served as complete.
5. **Catch-up:** after the snapshot is built, consume committed source changes after its watermark in the required per-aggregate order. Detect duplicate IDs, version gaps, conflicting versions, and missing source records. Deduplicate by stable source event/record identity and make projection writes plus consumer checkpoint advancement atomic where they share a transactional store.
6. **Cutover:** switch readers to the new generation only after catch-up reaches a declared cutover watermark and validation passes. The pointer/switch is atomic or uses an explicitly safe equivalent. If writes continue during cutover, define how the final watermark is captured and drained so no committed change is omitted or applied twice.
7. **Rollback and cleanup:** retain the previous generation for a bounded, policy-defined rollback window; record which generation served each query/export where reproducibility requires it. Remove abandoned generations only after verification, retention and legal-hold checks. Rollback changes the selected projection generation; it never rolls back authoritative business facts.
8. **Freshness and reconciliation:** expose the generation's source watermark, transformation version, build/cutover status and lag. Reconcile critical stock, availability and financial projections against their authoritative ledgers using domain-specific totals and exception rules, not row count alone.

A rebuild must not resurrect data that has since been deleted, restricted, unpublished, anonymized, or placed under a legal hold or processing restriction. Apply current lifecycle/privacy controls at build and catch-up time, using authoritative tombstones or current policy state where retained source history alone would otherwise reintroduce suppressed content. If a required restriction state is unavailable at the restored/rebuild boundary, keep the affected projection isolated until it is reconciled.

The same rules apply after disaster recovery, migration, event replay, search reindexing and analytics backfill. Operational replay of a business command queue is not a projection rebuild and remains subject to the command authorization, idempotency, expiry and external-side-effect reconciliation rules in Specifications 08, 24, 26 and 30.

### 5.5 Migrations and schema evolution

- Every schema change is version-controlled, reviewed, deterministic, and executed through a migration mechanism.
- Production schema changes are never performed manually as an undocumented fix.
- Migrations must declare preconditions, expected duration/locking impact, data transformation, validation, and recovery/forward-fix strategy.
- Prefer expand-migrate-contract for changes that must be deployed across rolling versions; do not retain compatibility code indefinitely. Remove transitional structures after all data is migrated and verified.
- Destructive changes require verified backup, row/count/checksum reconciliation, and explicit approval.
- A migration must be safe to retry or detect partial completion. Record migration version and outcome.
- Application startup must not run unbounded or destructive migrations automatically.
- Large backfills run as observable, resumable jobs with rate limits and checkpoints.


### 5.6 Physical ownership and cross-module write discipline

The conceptual ownership model in Specifications 07 and 24 must be translated into a physical schema ownership registry before the first production migration. The registry is a design artifact reviewed with the schema; it is not a requirement to create one database schema per module.

For every table or durable record family, the registry must state:
- owning domain module and accountable code owner;
- tenant/organization/branch ownership rule, including explicitly platform-global records;
- authoritative versus projection/cache/archive classification;
- aggregate root and version/concurrency strategy, where applicable;
- permitted write entry point and permitted readers;
- foreign-key and uniqueness scope;
- retention, deletion, export, and legal-hold class;
- event(s) emitted after commit and projection consumers, if any.

A module owns the meaning and mutation rules of its records. Another module must not bypass that owner by issuing direct writes to its tables, even when both modules share one relational database. Cross-module orchestration must call the owning module's application command/interface and participate in a documented local transaction where atomicity is required. Shared database access is not shared domain ownership.


### 5.6.1 Initial authoritative record-family ownership baseline

The following is the minimum logical ownership registry for schema design. It resolves the owning domain and scope for core record families; it does not prematurely prescribe physical table names or imply that every row must be a separate table. During schema design, expand each family into every physical table, join/association table, durable payload, and object-metadata record, then add exact identifiers, constraints, indexes, readers, retention class, and test IDs. A physical record may have only one authoritative write owner. Cross-module transactions coordinate owner-controlled writes; they do not create shared ownership.

| Record family | Authoritative owner | Scope and ownership key | Source/projection | Write boundary and key rule |
|---|---|---|---|---|
| Person account, authentication factor references, recovery state | Identity | Person/platform; stable person ID | Authoritative | Identity commands only; never tenant-owned; secrets stored separately from profile data. |
| Tenant/workspace and organization lifecycle | Organization | Tenant; tenant ID | Authoritative | Organization commands; tenant is the isolation root and cannot be inferred from legal-entity or branch identifiers. |
| Legal entity and organization-to-entity relationship | Organization | Tenant relationship to a real-world legal entity; effective-dated | Authoritative | Organization governance commands; legal entity may relate to more than one establishment or tenant only under an explicitly reviewed model. |
| Branch/establishment and branch lifecycle | Organization | Tenant + branch ID | Authoritative | Organization commands; branch ID must be tenant-consistent; closure preserves historical ownership. |
| Establishment evidence and verification decision | Regulatory governance / Organization evidence owner | Tenant + establishment/branch or legal-entity subject; platform review metadata separately platform-owned | Authoritative | Evidence submission and review commands; tenant evidence cannot write platform decision fields. |
| Membership, invitation, branch assignment, role/permission grant | Identity/Access | Tenant + membership ID; branch scope explicit; person ID is a relationship, not ownership | Authoritative | Access-control commands; effective permissions are derived and revocation-aware. |
| Workspace ownership-transfer request, successor acceptance, recovery case and decision | Organization governance + Identity/Access for grant/revocation | Tenant + transfer/recovery ID; claimant and successor are person references | Authoritative | Dedicated transfer/recovery commands; no direct owner-field update; evidence and review decision separate; commit advances security version and revokes stale owner authority. |
| Legal entity, establishment, licence-holder, operator, representative, and tenant-association relationship versions | Organization/Regulatory Evidence governance | Explicit legal-entity/establishment/tenant/person references; effective-dated relationship ID and jurisdiction | Authoritative relationship and evidence decision records | Versioned propose/review/activate/expire/revoke commands; evidence provenance and independent review; no relationship inferred from workspace ownership; no historical transaction reparenting; dependent capabilities re-evaluated at effective time. |
| Platform break-glass activation and use record | Platform security/operations | Platform incident + exact tenant/resource scope | Authoritative audit/control record | Dedicated incident permission and session issuer; distinct from support grant; time-bound, alerted, attributable and independently reviewed. |
| Professional credential claim and verification decision | Credential/Regulatory governance | Person-owned credential claim; platform-owned verification decision with person subject | Authoritative | Person controls permitted claim submission; only designated verification workflow writes decisions; no credential inherited by tenant. |
| Device registration and device-to-tenant assignment | Identity/Access | Device identity with explicit tenant and optional branch binding | Authoritative | Device registration/revocation commands; device trust never substitutes for member permission. |
| Non-human service identity, workload registration, credential reference and consumer/dependency inventory | Platform Security/Operations | Platform/environment with exact workload and optional tenant/resource scope | Authoritative security-control metadata | Dedicated identity governance; one principal per workload/environment boundary; store references and metadata only, never secret values; rotation/revocation evidence is attributable. |
| Cryptographic key, certificate, issuer-trust and independent recovery trust-anchor lifecycle metadata | Platform Security/Operations | Platform/environment and cryptographic purpose | Authoritative security-control metadata | Approved cryptographic/secret facility owns key material; registry records purpose, version/reference, owner, status, rotation/revocation and recovery verification, never private-key material. |
| External integration registration and contract/configuration version | Integration Governance | Provider + integration + environment; account/tenant scope only where required | Authoritative integration-control metadata | Approval, effective interval, endpoint/schema/configuration version, owner, dependencies, change/deprecation, rollback and exit evidence; credentials remain separate secret references. |
| Alert definition, signal/query, routing, suppression and rollback configuration | Platform Operations | Platform + environment + service/objective scope | Authoritative operational-control metadata | Versioned and approved; linked to objective or named risk control; owner, data source/query version, missing-data behavior, deployment, drift and rollback evidence. |
| Notification preference, channel permission, locale and template/policy version | Identity/Privacy Governance | Person or tenant preference owner; exact purpose/channel scope | Authoritative preference/policy metadata | Current preference and policy are checked before dispatch; changes and withdrawals are versioned and attributable. |
| Notification intent and delivery attempt/receipt evidence | Platform Messaging/Operations | Message + recipient reference + provider/environment; minimized content | Authoritative delivery evidence | Idempotent submission/retry; distinguish accepted, delivered, failed, unknown and expired; avoid storing unnecessary message content; preserve provider message reference and expiry evidence. |
| Service entitlement, platform restriction, support case, support-access grant | Platform operations | Platform-owned with tenant/person references | Authoritative | Platform operations only; references do not grant tenant data access; support grant is case-, resource-, and time-scoped. |
| Canonical medicine/product identity, global identifier mapping, regulatory classification | Catalogue governance | Platform/global jurisdictional reference | Authoritative | Governance commands only; tenant-local proposals and aliases remain separate. |
| Tenant catalogue item, local alias, private supplier catalogue | Catalogue | Tenant; optional explicit branch variation | Authoritative | Tenant catalogue commands; private by default; canonical reference is linked, not copied as tenant-owned authority. |
| Supplier identity and tenant supplier relationship | Purchasing | Tenant; optional branch allocation | Authoritative | Purchasing commands; platform-wide supplier directory, if any, is a separate governed reference and cannot expose private terms. |
| Purchase order, requisition, quotation, supplier return | Purchasing | Tenant + declared branch or explicit tenant-wide purchasing scope | Authoritative | Purchasing commands; shared purchasing must declare allocation and receiving branches. |
| Goods receipt and receiving evidence | Purchasing/Receiving | Tenant + receiving branch; linked to purchase/source | Authoritative | Receiving commands; inventory movement is written by Inventory within the approved transaction boundary. |
| Branch price, price policy, and local commercial configuration | Commercial Configuration | Branch-owned or explicitly tenant-wide; effective-dated scope | Authoritative | Commercial configuration commands only; finalized sale snapshots retain the exact applied values/version and are never rewritten. |
| Batch/lot, stock movement, hold, count, adjustment, disposition | Inventory | Tenant + owning branch + aggregate/lot identity | Authoritative | Inventory commands only; append-only movement/correction semantics; original branch attribution remains stable. |
| Stock position, availability, expiry queue, inventory dashboard | Inventory read model | Tenant + branch + product/batch/status dimensions | Projection | Rebuildable from accepted inventory facts; never independently writable or authorization authority. |
| Sale, sale line, price/tax snapshot, void/correction | Sales | Tenant + originating branch + sale aggregate | Authoritative | Sales commands own sale facts; sale commit coordinates Inventory movement without transferring sale ownership. |
| Issued sale receipt/invoice document snapshot and reprint history | Sales; Finance owns separate statutory accounting records where applicable | Tenant + originating branch + source sale/document identity | Authoritative issued-document evidence | Sales issues and preserves the exact document snapshot and reprint lineage; legal/fiscal document obligations require jurisdiction-specific review. |
| Payment attempt, confirmation evidence, refund | Payments | Tenant + originating sale/branch reference + provider/payment identity | Authoritative | Payments commands and authenticated provider callbacks; provider settlement remains external evidence. |
| Supplier invoice source document, supplier-stated lines/amounts, duplicate and matching review | Purchasing | Tenant + supplier + declared purchasing/accounting scope; branch allocation explicit | Authoritative | Purchasing commands own the received invoice evidence, source values, matching and exception workflow; immutable source values are not overwritten by accounting calculations. |
| Payable recognition, supplier payment, payment allocation, cashbook, financial posting | Finance | Tenant + declared accounting scope; branch allocation explicit | Authoritative | Finance commands own obligation recognition and all accounting/payment-allocation facts under approved policy; Purchasing supplies source evidence but cannot write financial ledgers. |
| Cash session and cash count/variance | Finance/Cash | Tenant + branch + assigned cashier/session | Authoritative | Finance commands; cashier scope is session/branch-specific; close is versioned and audited. |
| Customer return and review | Sales/Returns | Tenant + original sale branch; exception scope explicit if no original sale | Authoritative | Returns commands own customer decision; Inventory separately owns physical stock disposition. |
| Audit record | Audit/Security | Platform or tenant/branch scope inherited from the action; actor identity retained | Authoritative append-only | Audit writer only; business modules emit structured audit intent; no sensitive payload duplication. |
| Domain event, outbox, inbox, idempotency receipt | Producing module / integration boundary | Same tenant/branch and aggregate scope as source fact; platform events separately scoped | Authoritative delivery/evidence records | Producer writes outbox atomically with source fact; consumers own inbox/deduplication; payload schema and retention explicit. |
| Public profile settings and public projection | Public Discovery | Tenant/branch source plus separately public projection identity | Source settings authoritative; projection derived | Publication commands update source preferences; projection builder publishes allowlisted fields only and supports withdrawal. |
| Public enquiry, moderation decision, complaint, appeal and report | Public Discovery | Public case with tenant/branch association only where required; requester identity separately scoped | Authoritative case/workflow evidence | Public Discovery commands; keep enquiry content, requester contact, moderation outcome, appeal evidence and attachments separate; association never grants access to tenant records. |
| Platform support communication and case attachment | Platform Operations | Platform-owned case with person/tenant references; access grant separately scoped | Authoritative case metadata and evidence | Support-case commands; case-bound access only; redact/minimize message content and preserve attachments under their own classification and retention schedule. |
| Privacy request work item, legal-hold decision and execution evidence | Privacy | Person/platform case with explicitly scoped target system, tenant and record-class references | Authoritative privacy workflow evidence | Privacy commands; separate case from per-system work items and hold records; hold scope, authority, reviewer, review date and release event are mandatory. |
| Retention schedule, schedule version, expiry decision and deletion execution evidence | Privacy/compliance governance with technical enforcement by owning systems | Platform policy record; each decision references the affected tenant, jurisdiction, record class and purpose without granting tenant write access | Authoritative policy and execution metadata | Controlled schedule-governance commands; versioned source provision, trigger, approval, exceptions and evidence; owning system executes only an approved scoped decision. |
| Provider callback, webhook delivery attempt, reconciliation and processor-deletion confirmation | Integration boundary; source module owns accepted business facts | Provider/integration scope linked to tenant and source attempt; provider copy may remain externally controlled | Append-only ingress/delivery evidence; accepted domain fact remains source-module-owned | Integration adapter only; authenticate, correlate, deduplicate and persist untrusted evidence before source-module transition; track uncertain side effects and scoped processor confirmation. |
| Attachment/file metadata and object grants | Owning business module plus Storage boundary | Inherits exact owner-record/job scope and classification; object itself has no independent public scope | Metadata authoritative; object bytes stored externally | Owning module controls association; storage issues scoped expiring grants; object key is never authorization. |
| Import job, export job, manifest, temporary artifact | Data Portability | One tenant and immutable approved branch scope; platform jobs separately identified | Authoritative job/manifest; artifact derived | Portability service commands; workers revalidate stored scope; artifact expiry and deletion are explicit. |
| Privacy request and privacy case | Privacy | Person/platform case with verified tenant/record associations | Authoritative | Privacy workflow owns request status; case linkage never grants access to linked operational records. |
| Search index, analytics aggregate, operational report | Owning read-model/analytics service | Source tenant/branch scope or approved de-identified aggregate | Projection | Derived only; access filtered before aggregation; transformation, freshness, and rebuild cursor recorded. |
| Backup catalogue, recovery point, restore job | Operations/Data Recovery | Environment/recovery scope; source tenant boundaries preserved | Authoritative recovery metadata; backup bytes immutable artifact | Operations only; restore into isolation first; backup access is not tenant business-data access. |

**Ownership conflict resolution:** the owner listed above is the only module allowed to mutate the authoritative record family. A different module may own a workflow aggregate that references the family, maintain a projection, or coordinate an atomic transaction, but it must call the authoritative owner's command/interface. For example, Sales owns the sale; Inventory owns the stock movement; Payments owns payment/refund evidence; Returns owns the customer return decision; Inventory owns return-to-stock disposition; Finance owns payable and financial posting facts. No cross-module direct table writes are permitted to shortcut these boundaries.

**Unresolved physical-design decisions:** exact table decomposition, whether person identity is hosted in a separate identity provider, tenant key strategy, legal-entity normalization, shared canonical catalogue storage, and whether audit/event records share or separate physical stores remain architecture decisions. They do not change the ownership and scope rules above. Record each selected physical design and its enforcement evidence in the final registry; do not leave ownership unresolved merely because the storage technology is undecided.

### 5.6.2 Physical registry row template and completion rule

For each physical table, durable object metadata type, projection, queue payload, event type, and export dataset, record at minimum:

| Field | Required content |
|---|---|
| Registry ID and physical name | Stable design ID and exact table/object/topic/dataset name |
| Record family and owner | Family from §5.6.1; one accountable write-owning module |
| Scope key | Person, tenant, branch, platform, public, or explicitly composite scope; identify authoritative key columns/relationship |
| Classification and purpose | Internal/confidential/personal/sensitive/security-restricted classification plus approved processing purpose and policy reference |
| Accountability allocation | Controller/processor or other applicable accountable-party role for this processing purpose, responsible owner, approval/evidence reference, and any provider/subprocessor boundary; do not infer legal roles from technical ownership |
| Source status | Authoritative, append-only evidence, projection, cache, archive, or temporary artifact |
| Aggregate/version | Aggregate root, version strategy, idempotency and concurrency identity where relevant |
| Write/read contract | Sole write command/interface, permitted readers, service roles, and prohibited direct writes |
| Integrity constraints | Foreign keys, composite tenant/branch constraints, uniqueness, check constraints, indexes, and enforcement test IDs |
| Retention schedule binding | Retention class plus approved schedule ID/version, computable trigger, unresolved/approved state, and applicable hold authority; do not invent a duration |
| Copy lineage and location | Stable copy/object identity, source registry ID/version, derived/replicated status, provider/subprocessor where applicable, physical storage location and access/transfer policy reference |
| Lifecycle and end-of-life | Legal-hold scope/status, deletion or anonymization method, export eligibility, processor confirmation requirement, backup-expiry tier, restore tombstone/reconciliation rule, and completion evidence |
| Events and projections | Emitted event, schema version, consumers, cursor/rebuild/reconciliation rule, source lineage and privacy-control version |
| Verification evidence | Positive/negative test IDs, migration and restore evidence, reviewer, decision date, unresolved issue and accountable owner |

A registry row is not complete if it says only “tenant scoped”, “secure”, “audited”, or “validated by application”. It must name the actual scope key/relationship and the concrete enforcement point. Every physical foreign-key relationship between tenant-owned records must prove tenant consistency; every branch relationship must prove branch-to-tenant consistency. Every projection and artifact must preserve source scope and classification. A table without an owner, an object without an access policy, or an event/job without a tenant-scope rule blocks schema lock. A record or copy is also incomplete if its retention schedule ID/version, accountable controller/processor allocation, source-copy lineage, applicable location/transfer policy, or restore/deletion treatment is absent. Where a schedule or legal role is unresolved, record that state and the accountable reviewer explicitly; the unresolved item blocks only the affected schema or data path, which must remain disabled or isolated until approved. A provider-held or recipient-held copy must identify the party controlling it and the available confirmation/exception path; do not represent an unavailable deletion API as verified deletion.

### 5.6.3 Durable-record lifecycle and dependency registry

The physical ownership registry in §5.6.2 is not complete until every authoritative record family has an explicit lifecycle and dependency contract. State names scattered across workflow documents are not sufficient evidence: before schema lock, create a versioned lifecycle registry and reconcile each row to the owning module specification and the cross-module transition register in Specification 30.

For each authoritative aggregate and independently retained child record, the lifecycle registry must record:

| Lifecycle field | Required content |
|---|---|
| Lifecycle ID and conceptual owner | Stable aggregate/record-family ID, owning module, accountable product/operations owner; this is ownership of the underlying record family, not automatic approval authority |
| Lifecycle definition status | Separate placeholder/draft/review/approval/verification status; mapping status alone is not evidence that lifecycle states, authority, retention, or recovery are defined |
| Lifecycle-definition author | Named accountable role/person responsible for drafting and maintaining the exact lifecycle definition version; record author identity and versioned change history |
| Lifecycle approver | Role authorized to approve the lifecycle contract for its stated scope and version; identify decision basis and approval evidence; where independence is required, the approver must not be the author |
| Operational transition authority | Role/permission boundary authorized to execute each registered transition; specify command, scope, preconditions, and whether maker-checker or other separation applies; not the lifecycle-document approver by default |
| Evidence verifier | Role responsible for checking required tests, controls, and evidence against exact lifecycle/schema/policy versions; independent of author and implementer where risk or policy requires independent verification |
| Required specialist reviewers | Security, privacy, operations, architecture, data-owner, legal, or other qualified reviewers only where data, control, operational impact, or legal obligations make review applicable; record applicability and rationale |
| Exception and waiver record | Exact requirement and scope, rationale, risk owner, accountable approver, compensating controls, capability fence, effective date, expiry/review date, evidence, and closure/supersession outcome; no exception may waive a known tenant-isolation or privacy safeguard |
| Authoritative governance evidence references | Applicable decision ID/version/status under Specification 03 §4.1; retention schedule ID/version under Specification 22 §9.2; independent recovery-control evidence/checkpoint and approval package under Specification 26 §§8.1 and 16.2; incident/workstream decision IDs under Specification 28 §8.1 where incident-triggered; record `not applicable` with rationale when a reference is genuinely unnecessary |
| Creation and activation | Command/event that creates the record; whether it begins as draft, pending, active, or immediately finalized; prerequisites for operational use |
| State model | Stable machine state IDs, meanings, allowed transitions, forbidden transitions, terminal states, and whether terminal states are reversible only by a new linked workflow |
| Transition authority | Command IDs, permissions, scope, approval/separation rules, evidence/credential policy reference, expected version, and transaction boundary |
| Immutable facts | Fields/snapshots that become immutable at each commit boundary; mutable administrative metadata and their audit requirements |
| Correction path | Supported edit-before-commit rules; after-commit correction, cancellation, void, reversal, replacement, supersession, or compensation command; reason/evidence and original-record linkage |
| Dependencies | Parent/child and peer relationships, cardinality, required/optional status, lifecycle preconditions, and behavior when either side is restricted, closed, reversed, or retained |
| Deletion behavior | Whether physical deletion is permitted at all; logical deactivation, anonymization, unlinking, tombstone, or legal-hold behavior; prohibited cascade effects |
| Retention and archive | Retention class, approved schedule ID/version, computable trigger, legal-hold owner/scope, archive eligibility, minimum/maximum period only after review, purge authorization, processor/recipient confirmation where applicable, backup expiry tier, restore tombstone/reconciliation rule, and evidence of completion |
| Projection and artifact behavior | Projection invalidation/rebuild, search/cache removal, attachment/export handling, and whether historical snapshots remain reproducible |
| Tenant/branch closure | What new work is blocked, what in-flight work must resolve, what history remains readable/exportable, and who may access it |
| Migration and restore | Stable identity mapping, source-version compatibility, tombstone/revocation reconciliation, dependency validation, and safe replay boundary |
| Verification | Positive/negative transition tests, dependency and retention tests, restore tests, reviewer, evidence, and unresolved owner |

The following cross-record rules apply unless an approved domain-specific rule is stricter:

1. **No implicit cascade deletion of committed facts.** Deleting, deactivating, merging, or closing a parent/master record must not erase committed transactions, stock movements, payment evidence, financial postings, audit records, issued document snapshots, or legally retained evidence. Use restricted/deactivated source state, explicit unlinking where safe, or a new correction record.
2. **Preserve historical identity and scope.** A supplier, product, staff member, branch, or account becoming inactive does not rewrite the identity, branch, actor, price/tax, unit-conversion, or evidence snapshot of a historical transaction. Historical references remain resolvable under restricted read policy.
3. **Resolve dependencies before terminal closure.** A record cannot enter a terminal business-closure state while required child workflows remain pending/unknown, unless the state explicitly means administrative closure with named outstanding obligations and a durable owner. Do not equate “closed” with “all related effects succeeded”.
4. **Separate source closure from dependent outcomes.** Closing a purchase order does not cancel accepted receipts, supplier invoices, payables, or payments. Closing a branch does not erase its stock/cash/sales history. Revoking a membership does not delete the account or historical attribution. A sale void does not imply payment refund or stock restoration.
5. **Correction is additive after commitment.** Preserve the original source fact and append a linked correction/reversal/compensation with actor, reason, evidence, effective time, recorded time, policy version, and correlation. A projection rebuild is not a correction and cannot invent missing source facts.
6. **Archive is not deletion.** Archive changes operational discoverability or write eligibility under a defined policy; it does not remove required history, satisfy a privacy request, release a legal hold, or prove processor/backup deletion.
7. **Projection deletion is not source deletion.** Rebuildable projections, caches, indexes, and public views may be withdrawn/rebuilt from authorized source facts. Their removal must not erase authoritative facts; rebuilding must respect current privacy restrictions, publication state, and access policy.
8. **Privacy action is purpose- and record-specific.** Apply deletion, anonymization, restriction, or retention exception to the relevant personal-data elements and record classes under Specification 22. Do not retain all personal data merely because a business record survives, and do not erase a lawful business fact merely because an account closes.
9. **Restore cannot resurrect a superseded lifecycle state.** Reconcile post-backup closure, revocation, deletion, anonymization, legal hold, and export-grant changes before exposing restored data or replaying events. If current control evidence is unavailable, remain isolated.
10. **No orphaned retained evidence.** If a source record is restricted, anonymized, or purged, retain the minimum stable reference/tombstone needed to explain dependent records and enforce uniqueness, unless qualified legal review requires a different treatment.

A lifecycle row is schema-lock blocking when its terminal states, correction path, required dependencies, deletion semantics, retention class, or restore behavior are unknown. The lifecycle registry must expose definition/review/approval/verification status independently from physical mapping status; a stable ID crosswalk or a mapped table does not satisfy this gate. Product/accounting/legal policy may remain unresolved during discovery, but the affected transition must then be disabled or held in an explicit exception state; it must not receive an invented default.

**Accountability and separation of duties.** For every lifecycle row, record the conceptual owner, lifecycle-definition author, lifecycle approver, operational transition authority, evidence verifier, and applicable specialist reviewers as distinct fields. The Physical Record Reconciliation Register §2.1 is the current appointment-status crosswalk: its owner-domain labels are provisional, and all 33 lifecycle rows still have pending appointments for these accountability dimensions. A domain label or team name is not a named accountable appointment. The register's status must be reconciled with this lifecycle registry before any row is marked approved or owner-complete. A single role may hold more than one responsibility only where a documented risk assessment permits it and no applicable policy, legal obligation, or control objective requires separation. The author cannot self-approve a lifecycle definition where independent approval is required. The person or service that implements a control cannot be the sole verifier of its own evidence where independent verification is required. Transition authority is granted through runtime authorization and must never be inferred from document authorship or approval. Record explicit `not applicable` decisions with rationale rather than leaving reviewer roles ambiguous. This is a governance contract; it does not imply that any current provisional lifecycle row has been assigned or approved.

**Use authoritative approval records; do not create parallel approval truth.** The lifecycle registry stores references and version bindings, not a second copy of the decision. The Physical Record Reconciliation Register §5.1 defines the required per-lifecycle evidence-binding fields and applicability states for these references. A lifecycle row must not be marked approved or owner-complete until its evidence bindings are complete and reviewed; the register explicitly records that all 33 current provisional rows remain unbound. Material scope, architecture, privacy, or release decisions use the decision record and status model in Specification 03 §4.1. Retention and deletion schedule decisions remain governed by Specification 22 §9.2. Recovery-control freshness, integrity, and independent sign-off remain governed by Specification 26 §§8.1 and 16.2. Incident response uses the canonical incident record and separately accountable workstreams in Specification 28 §8.1. A lifecycle row must link the applicable authoritative record ID, exact version, status, and evidence location; a narrative note such as `approved`, an unversioned URL, or a copied approval statement is insufficient. Where a reference is not applicable, record the reason. If the authoritative record is missing, stale, superseded, disputed, or cannot be verified, the affected lifecycle transition or release gate remains blocked or isolated; do not infer approval from a local registry status.

The following minimum transaction map is required for the first-release workflow set. It identifies the minimum atomic boundary; provider/bank actions remain external and cannot be made atomic with the local database.

| Business operation | Authoritative write owners | Minimum local atomic boundary | Explicitly outside that boundary |
|---|---|---|---|
| Sale commit | Sales; Inventory; Audit/Outbox | Sale and immutable lines, exact stock issue movement(s), aggregate versions, audit reference, and outbox intent commit together | Payment-provider collection, settlement, analytics/search projection |
| Goods receipt acceptance | Purchasing/Receiving; Inventory; Audit/Outbox | Accepted receipt quantities and corresponding stock movements, source references, audit reference, and outbox intent commit together | Supplier invoice approval, payable recognition, supplier payment |
| Transfer dispatch | Inventory transfer workflow and stock ledger | Transfer state/version, source stock reduction, in-transit custody movement, audit, and outbox intent commit together | Physical transport and destination acceptance |
| Transfer receipt | Inventory transfer workflow and stock ledger | Accepted destination quantity, in-transit reduction/closure, discrepancy state, audit, and outbox intent commit together | Any later discrepancy settlement or supplier/financial claim |
| Customer-return disposition | Returns workflow; Inventory; Audit/Outbox | Approved disposition decision and exactly the resulting accepted inventory movement(s), linked to return line and audit/outbox | Customer refund or payment-provider reversal |
| Payment confirmation | Payment; Audit/Outbox | Verified, deduplicated payment evidence, payment state/version, correlation to the intended attempt, audit, and outbox intent commit together | Provider-side capture/settlement and later bank reconciliation |
| Refund confirmation | Payment; Audit/Outbox | Verified refund evidence, refund state/version, original payment linkage, audit, and outbox intent commit together | Physical returned-goods disposition |
| Supplier invoice approval | Purchasing/Finance under approved accounting policy | Invoice decision, duplicate/matching evidence, payable recognition or explicit no-posting outcome, audit, and outbox intent commit together | Supplier payment initiation and bank settlement |
| Supplier payment confirmation | Finance/Payment integration | Verified settlement evidence, allocation to approved obligations, payment state, reconciliation references, audit, and outbox intent commit together | Bank/provider settlement itself |
| Cash-session close | Finance/Cash; Audit/Outbox | Final counted snapshot, accepted cash movements/cutoff, variance decision, close state/version, audit, and outbox intent commit together | Later bank deposit and external statement reconciliation |

If the chosen workflow is not included in the approved first release, its row is a future design constraint, not permission to implement it. If an operation cannot meet its stated atomic boundary in the selected architecture, the architecture or workflow must be redesigned before implementation; do not weaken the invariant by silently splitting authoritative writes.


### 5.6.4 Mandatory coverage for shared infrastructure records and artifacts

The physical registry must not represent the following materially different records as one generic “event”, “file”, “export”, or “backup” row. Create separate registry entries wherever authority, scope, classification, access, retention, provider boundary, or lifecycle differs. This is a coverage contract, not a presumption that every capability is enabled in the first release.

| Record family | Minimum separate registry entries | Required ownership and lifecycle distinctions |
|---|---|---|
| Event delivery | Domain event envelope; outbox intent; delivery attempt; consumer inbox/deduplication outcome; dead-letter or quarantine record where implemented | Domain owner versus delivery infrastructure owner; source aggregate/version and tenant/branch scope; schema version; destination and consumer identity; idempotency key; retry/expiry policy; payload minimization; replay authorization; retention and terminal handling. An event bus or outbox is not automatically the audit archive. |
| Audit and security evidence | Business audit fact; authentication/security event; privileged-access or break-glass evidence; audit search/export job and artifact where implemented | Platform-owned versus tenant-context evidence; immutable source authority; actor and effective service identity; target/scope; outcome/reason; correlation/causation; append-only correction; separately authorized readers; integrity verification; retention and access audit. Business events cannot substitute for audit evidence. |
| Workload identity and cryptographic trust material | Service-principal inventory; workload/environment binding; credential or federation reference; consumer/dependency map; rotation/revocation record; key/certificate/issuer-trust version metadata; independent recovery trust-anchor reference and verification evidence | Separate human and non-human principals; distinct workload/environment ownership; exact resource/action/network scope; no secret/private-key values in registry or audit; attributable create/rotate/revoke/retire actions; old-credential rejection and consumer verification; key custody remains in approved cryptographic/secret facility; recovery re-establishes current trust before workers resume. |
| Provider integration registration/configuration | Integration ID; provider/environment/account binding; contract and schema version; endpoint/configuration version; approval/effective interval; owner/dependency map; change, rollback, deprecation and exit record | Separate integration configuration from service credentials and inbound callback receipts; configuration changes are reviewed/versioned; no secret values; production cannot inherit sandbox configuration; in-flight work is reconciled before provider exit. |
| Alert configuration | Alert definition/version; source signal/query version; objective/risk-control linkage; threshold/window/missing-data behavior; route/owner/escalation; suppression/override; deployment/drift/rollback evidence | Separate desired configuration from runtime alert occurrence and incident record; every production alert has accountable owner and runbook; emergency override is scoped, attributable and expires; missing telemetry is unknown. |
| Notification preference and delivery | Purpose/channel preference and policy version; notification intent; provider attempt and message reference; idempotency result; delivery/unknown/failure/expiry evidence | Preference and delivery are separate lifecycle records; recheck current preference immediately before dispatch/retry; do not expose sensitive content in previews; retries cannot duplicate a send; retain minimum evidence only. |
| Attachments and object storage | File/object metadata; object version; access grant/download token; thumbnail/preview/derived object; quarantine/scan result where implemented | Owning record/job and exact scope; metadata authority versus binary storage provider; object version and checksum; classification; upload/scan/availability state; access-grant expiry/revocation; source lineage; provider location; deletion and backup expiry; restore tombstone. Object keys and signed URLs are not authorization. |
| Import/export | Import request/job; source upload; validation/rejection report; export request/job; immutable export manifest; generated artifact; download grant and delivery evidence | Requester/approver and recipient; exact tenant/branch/resource scope; purpose and format; source snapshot/version; inclusion/exclusion rules; artifact checksum/counts; expiry; revocation; partial/failure state; recipient/provider copies; audit; retention and deletion. A completed job is not proof of successful delivery or recipient deletion. |
| Backup and recovery | Backup manifest; backup object/set; encryption/key reference; restore request/job; restored environment; reconciliation checkpoint/report; recovery exception | Operations/recovery ownership separate from tenant data ownership; source registry and release versions; recovery point and consistency boundary; location and access boundary; encryption/key custody; retention/expiry; integrity/freshness verification; restore isolation; post-restore privacy/access reconciliation; promotion approval and evidence. A successful backup job is not proof of a verified restore. |

For every applicable row, the physical registry must identify:
1. Stable registry ID, exact physical name/type, owner, scope key, source-of-truth status, and all parent/source references.
2. Command or service allowed to create/change it, authorized readers, service identities, and database/storage/queue enforcement point.
3. Data minimization, classification, processing purpose, accountability allocation, location, provider/subprocessor, and transfer-policy references where relevant.
4. Retention schedule ID/version, trigger, hold behavior, expiry, deletion/recipient-confirmation boundary, and restore/tombstone treatment.
5. Event/schema version, idempotency and concurrency identity, retry/replay policy, terminal/quarantine behavior, and observability evidence where applicable.
6. Positive and negative tests for cross-tenant/branch access, stale grants, duplicate delivery, partial failure, revocation, deletion, and restore/replay; mark genuinely inapplicable tests with a reason.
7. Dependencies and closure behavior so tenant closure, account closure, provider termination, or capability disablement cannot silently orphan artifacts or erase required evidence.

**Hard coverage rule:** no schema lock for an enabled capability while any required physical record, object, payload, queue/dead-letter record, export dataset, audit evidence type, or backup/recovery artifact is absent from the registry. If a capability is deferred, record it as disabled and do not create production data paths for it. If a provider-held or recipient-held copy cannot be enumerated or verified, record the limitation and keep any claim of complete deletion or portability completion blocked.

**Required acceptance tests:**
1. Every deployed persistent table, object metadata type, event/queue payload, export dataset, and backup/recovery artifact maps to exactly one current registry ID and owner.
2. Domain event, outbox, delivery attempt, inbox/deduplication and audit records cannot be collapsed into a single row when their authority, retention or access differs.
3. A replayed event cannot repeat a consumer effect; a dead-letter replay requires current authorization, current scope and a recorded replay decision.
4. An attachment or derived object cannot be read using a guessed object key or stale download grant, including after tenant/branch membership revocation.
5. An export manifest cannot include records or attachments outside its immutable approved scope; download rechecks current grant, expiry and authorization.
6. Backup/restore evidence identifies the exact source registry snapshot and release/migration versions; unknown object lineage prevents promotion.
7. A restore cannot re-enable expired export grants, revoked credentials, deleted/restricted projections or stale access tokens.
8. Tenant closure and capability disablement preserve required audit/recovery evidence while tracking outstanding artifact, provider-copy and expiry work as owned obligations.
9. Every deployed non-human workload identity maps to an owner, exact environment/resource scope, credential or federation reference, consumer/dependency inventory, rotation/revocation evidence, and recovery disposition; secret values never appear in the registry or audit evidence.
10. Every key, certificate, issuer-trust reference, and independent recovery trust anchor has a purpose-bound version and owner; rotation, revocation, compromise response, and restore verification are evidenced before dependent workloads resume.
11. Every enabled provider integration maps to an approved, versioned configuration record with provider/environment/account scope, owner, contract version, effective interval, dependency and rollback/exit evidence; credentials and webhook receipts remain separate records.
12. Every production alert maps to a versioned alert configuration and approved objective/risk control; deployed configuration drift, unowned routes and expired emergency suppressions are detectable.
13. Notification preferences/policies and delivery attempts/receipts remain separate; dispatch and retry recheck current preference, use idempotency, preserve unknown outcomes, and minimize message content.

### 5.6.5 Bidirectional conceptual-to-physical reconciliation register

The versioned working register is maintained in [Physical Record Reconciliation Register](physical-record-reconciliation-register.md). It is a separate design artifact, not a database schema and not evidence that physical mappings have been verified.

The register establishes stable conceptual family IDs, physical mapping rows, lifecycle IDs, status vocabulary, bidirectional reconciliation steps, completeness invariants, and automated check IDs. Its scope is deliberately limited to shared platform infrastructure and control-plane records; it explicitly excludes domain-owned business and product records, which must be reconciled in their own owning-domain inventories. An exclusion is not evidence of domain inventory completeness and does not relax security, privacy, or release controls. This register does not authorize or expand any product-domain capability. In particular, non-human workload identity and credential-lifecycle metadata map to CRF-SVC-001; cryptographic trust metadata maps to CRF-KEY-001; provider configuration versions map to CRF-ICF-001; alert configuration maps to CRF-ALR-001; notification preferences map to CRF-NPF-001; and notification delivery evidence maps to CRF-NDL-001.

**Current evidence state:** the register template exists, but its 33 listed shared platform/control-plane families are still marked UNMAPPED; its 33 physical mapping rows and 33 deliberately separate provisional lifecycle rows are placeholders. Lifecycle rows must not be merged unless a recorded equivalence review proves that transition authority, immutable facts, correction, dependencies, retention/hold/deletion, closure, and recovery semantics match; a shared technical table or owner is not sufficient. No schema candidate, migration set, ORM metadata export, deployed database inventory, object-store inventory, or provider-copy inventory has been reconciled. Therefore, this addition closes the documentation-artifact gap only. It does not close DQ-011, pass schema lock, or authorize production data paths.

For every schema candidate and persistence-affecting release, the reconciliation package must:
1. Freeze and hash the exact source inventories and version identifiers.
2. Map every conceptual durable family to one or more physical representations.
3. Map every physical persistent object back to exactly one conceptual owner and one write authority.
4. Link every physical representation to a lifecycle entry.
5. Register each materially distinct copy, projection, queue payload, export, provider-held copy, archive, and backup with source lineage, scope, classification, location/transfer posture where applicable, and retention/deletion/restore treatment.
6. Produce explicit unmapped, orphaned, missing-lifecycle, and incomplete-copy reports.
7. Bind enforcement and test evidence to the exact schema, policy, and migration revisions.
8. Keep affected capabilities disabled or isolated until gaps are resolved and reviewed.

NOT_APPLICABLE is valid only for a specific mapping dimension and requires a reason, reviewer, date, and evidence. It cannot be used to suppress an unmapped family or unexplained physical object. A zero-difference report is necessary but not sufficient unless source-inventory extraction is itself complete, reproducible, and reviewed.

The register's PRR-001 through PRR-030 checks supplement—not replace—the schema-lock checks in §5.8.1, lifecycle requirements in §5.6.3, and migration/restore evidence in Specification 26. The register version and source-inventory digests must be attached to the schema/release manifest.

### 5.7 Database constraint and concurrency checklist

For each physical aggregate and relationship, schema review must identify the concrete database enforcement mechanism for the following applicable invariants:

- **Tenant and branch consistency:** tenant-owned rows carry or reach one unambiguous tenant; branch references prove that the branch belongs to the same tenant. Composite foreign keys or an equivalent database-enforced design prevent cross-tenant parent/child links.
- **Scoped uniqueness:** business identifiers are unique in their actual scope (for example, tenant, branch, provider, or document issuer), not accidentally global. The scope and treatment of reused external identifiers are documented.
- **Idempotency:** command idempotency keys are unique within a documented actor/tenant/operation scope; the stored request fingerprint prevents reuse with a materially different payload; outcome and retention behavior are defined.
- **Aggregate concurrency:** state-changing commands use a version or equivalent conditional-write guard. A stale write cannot silently overwrite a newer committed transition.
- **Stock integrity:** movement identity and source-command identity prevent duplicate posting; stock allocation and availability checks are concurrency-safe; a cached position is never the only negative-stock guard.
- **Financial integrity:** currency, precision, sign, allocation, and balancing constraints are explicit; finalized financial records cannot be updated through ordinary application paths.
- **Outbox/inbox integrity:** outbox identity is unique to its source fact/transaction; consumer deduplication identity is stable and scoped to consumer plus event; retry does not create a second business effect.
- **Reference integrity:** finalized records retain valid links to their source, correction, reversal, and evidence records; deletion behavior cannot orphan legally or operationally required history.
- **State integrity:** persisted states are constrained to registered values; legal transitions are enforced by the owning application service and protected by version checks, not by arbitrary client-supplied status values.
- **Temporal integrity:** effective periods and expiry windows are represented consistently; overlapping or impossible periods are rejected where the domain requires it.

The schema review must distinguish constraints that can be expressed directly in the selected database from invariants that require a transaction, application service, or controlled workflow. Every invariant must have one named enforcement point and a negative test. “Validated in the UI” is never an enforcement point.

Do not introduce a generic cross-module foreign-key or shared writable table merely to simplify reporting. Read models may join authorized source data or consume events, but their rebuild and reconciliation procedure must remain explicit. Reporting access must not become a hidden write path into an owning module.

### 5.7.1 Enforcement-pattern decisions required for high-risk aggregates

The checklist in §5.7 is not satisfied by a generic statement that an invariant is protected by constraints, locking, or application validation. For each high-risk aggregate, the design review must select and document an enforcement pattern that can be implemented and tested against the chosen database engine. These are design requirements, not vendor-specific SQL or a premature schema choice.

| Aggregate / invariant | Minimum enforcement decision to record before schema lock |
|---|---|
| Tenant-owned parent/child references | Every relevant tenant-owned table carries the tenant key or an equivalent provable ownership path; composite FK targets and referenced unique keys are identified. Document any deliberate exception and its test. |
| Branch-owned records | Branch-to-tenant relationship is database-enforced; every child branch reference either uses a composite FK or equivalent constraint. Tenant-wide records use an explicit scope representation rather than interpreting null as unrestricted access. |
| Stock availability / sale allocation | Identify the authoritative stock bucket or allocation rows being locked/conditionally updated; lock or conditional-write order across branch, item, batch, status and location is explicit. Availability is rechecked within the committing transaction. Concurrent commits cannot consume the same available units, exceed approved negative-stock policy, or double-post movements. |
| Stock movement uniqueness | Define a stable movement ID and a source-transition identity, including the applicable movement type/line/disposition identity. Database uniqueness prevents replayed or concurrently retried source commands from creating duplicate movement effects. |
| Count and reconciliation posting | Count session cutoff/cursor and relevant ledger version are stored; approval/commit rechecks the cutoff and intervening movements. Posting uniqueness links each variance effect to the count-resolution decision. |
| Purchase-order receipt quantity | Receipt acceptance locks or conditionally versions the relevant PO line quantity-resolution aggregate; commit rechecks accepted, rejected, cancelled and unresolved quantities under the approved policy. Receipt-effect uniqueness prevents replay. |
| Sale, void, return, refund and payment | Each distinct owner aggregate has its own version and uniqueness boundary. Cross-module commit map names the owning command(s), the local atomic writes, the durable evidence, and the idempotent continuation/reconciliation mechanism; no status shortcut substitutes for verified evidence. |
| Cash session | Close locks or conditionally versions the session and its cutoff; the committed snapshot identifies the included movement cursor/epoch. Late movements cannot mutate it. Close uniqueness prevents competing finalizations. |
| Financial posting / reversal | Exact currency, precision, sign, balancing and source-link constraints are identified. Posted records are append-only; corrections use uniquely linked reversal/correction records. Any balancing rule spanning multiple rows is enforced in a transaction or controlled posting boundary, not an unsupported row CHECK. |
| Outbox / inbox / projection | Source transaction's event identity and aggregate version are defined; producer-side uniqueness prevents duplicate intent for one source transition. Consumer deduplication is unique per consumer/event and commits with the consumer's side effect where local. Projection rebuild is separated from authoritative write paths. |
| Idempotency result | Scoped unique key, fingerprint, command outcome and expiry/retention semantics are database-backed; concurrent claim behavior and safe handling of in-progress commands are tested. |
| Effective-dated grants, holds, policy and configuration | Define the key, overlap or exclusivity rule, version/approval boundary, and database or transaction enforcement that prevents concurrent contradictory active records. If the chosen database cannot express the rule declaratively, specify the locking/serializable procedure and its negative test. |

#### Transaction and lock protocol evidence

For each transaction touching more than one aggregate or table family, record a transaction design row with: command ID; aggregate(s) and authoritative owners; rows/keys locked or conditional-write targets; lock acquisition order expressed in stable key order; isolation level; constraints relied upon; expected conflict/deadlock/serialization errors; bounded retry rule; idempotency identity; atomic outbox records; and negative concurrency test IDs.

Lock ordering must be deterministic across all code paths that touch the same resources. A workflow may not rely on incidental query-plan order. If stable ordering cannot be guaranteed for a set of resources, sort the lock keys explicitly before acquisition. Retry only a fully rolled-back, known-safe transaction with the same command identity and bounded retry budget; do not retry external side effects blindly. Unknown commit outcome must resolve through durable command-result/idempotency lookup.

A DB constraint, row lock, advisory lock, conditional update, serializable transaction, or application-level guard is not interchangeable by assertion: the chosen mechanism, scope, database behavior, failure response and test must be documented for the invariant. The selected DB engine and production-equivalent role must be used for enforcement tests. Mock-only tests do not satisfy the evidence gate.

### 5.8 Schema-lock and migration evidence gate

Before the first production schema is approved, attach or link:
1. the physical table/record ownership registry required by §5.6;
2. an entity-relationship diagram showing tenant, legal-entity, organization, branch, and global-reference boundaries;
3. the constraint catalogue required by §5.7, including enforcement point and test ID;
4. the transaction map for every included workflow, with proof that all local atomic writes and outbox rows share the intended transaction;
5. representative query plans and index rationale for high-volume operational paths;
6. migration, backup, restore, and data-reconciliation procedures for the selected database and hosting topology;
7. a threat-test report covering cross-tenant references, guessed identifiers, duplicate commands, stale versions, and unauthorized background jobs.

This evidence gate is a prerequisite to schema lock and production migration design. It does not require choosing a database vendor prematurely, and it does not approve any unresolved first-release workflow or accounting/legal policy.


### 5.8.1 Schema-lock registry completeness and negative tests

The schema-lock evidence package must include a machine-reviewable registry export, not only narrative descriptions or an ER diagram. The export must be versioned and reconciled against migrations, ORM/model metadata, object-storage metadata definitions, event schemas, queue/job payload schemas, API operation inventory, export manifests, and the privacy data inventory. The reconciliation process must report both missing registry rows and stale/orphaned registry rows.

The following checks are blocking:

1. **Physical object coverage:** every persistent table, view/materialized view, object metadata type, durable queue record, event/inbox/outbox record, idempotency record, export dataset, and audit record is mapped to an owner, source status, classification, scope and lifecycle. Ephemeral in-memory values may be excluded only when their non-persistence is evidenced.
2. **Single write owner:** each authoritative record family has exactly one accountable write-owning module. Read models, caches, exports and replicas identify their source owner and cannot become independent write authorities.
3. **Scope enforcement:** each tenant- or branch-owned record identifies its authoritative scope key and concrete enforcement point. Composite foreign keys, uniqueness constraints, row policies or equivalent controls are tested; a client-supplied tenant/branch value is never accepted as authority.
4. **Purpose and classification coverage:** each personal, confidential, security-restricted or public record has an approved purpose/classification, authorized reader set, retention class and export rule. Missing classification is a blocker, not an implicit internal/public default.
5. **Lifecycle completeness:** every durable authoritative record family has creation, activation, terminal-state, correction, retention, deletion/restriction, legal-hold and restore semantics, or an explicit disabled/exception state where policy remains unresolved.
6. **Derived-data lineage:** each projection, cache, index, search document, analytics extract and stored artifact identifies its source, tenant/branch scope, freshness/rebuild behavior, deletion/restriction propagation and restore treatment.
7. **Migration and recovery parity:** schema migrations, backup manifests and restore inventories preserve registry IDs and versions. A restore or migration that introduces an unmapped physical object cannot be promoted to service.
8. **Evidence freshness:** each registry row links to current enforcement and test evidence for the deployed schema version. Evidence from an older schema, policy version or test fixture cannot silently satisfy the current gate.
9. **Retention and accountability referential integrity:** every retained physical record and materially different copy resolves to an approved retention schedule ID/version and a purpose-specific controller/processor/accountability record, or is explicitly marked unresolved with the affected capability fenced. A class label without a schedule reference does not pass.
10. **Copy, location, and recovery completeness:** every replica, provider-held copy, export artifact, cache/index generation, and backup object has source lineage, scope/classification, location/transfer policy where personal data is involved, lifecycle owner, expiry/deletion treatment, and restore reconciliation evidence. A source-record deletion result cannot be reported as complete while a required copy path remains unknown.

The schema-lock review must execute a negative-diff report after each schema-affecting change. New or altered physical objects without matching registry updates fail CI and block migration approval. Removal of a physical object requires proof that dependent records, retention obligations, export compatibility, recovery manifests and historical references have been handled.

These checks validate platform-wide data ownership and privacy engineering. They do not authorize implementation of a capability whose separate product, legal, safety or first-release approval remains unresolved.

### 5.8.2 Schema registry change control and approval evidence

The registry is a controlled engineering artifact and must evolve atomically with the schema, migration, and deployed application version. A registry update that is committed separately from the schema change may be reviewed in advance, but the release evidence must bind the exact compatible versions before migration approval.

For each schema-affecting change, retain a change record containing:
- change ID, author, accountable owning module, reason, affected registry IDs, and linked migration/application versions;
- before/after registry snapshots and a machine-generated physical-object diff;
- impact on tenant/branch scope, write ownership, constraints, classification, purpose, retention, export, projection lineage, and restore behavior;
- required test IDs and results from the production-equivalent database engine and relevant storage/queue adapters;
- review decisions from the data-owning module and the responsible security/privacy reviewer when scope, access, classification, retention, or personal-data handling changes;
- migration ordering, rollback/forward-fix strategy, backup/restore compatibility, and deployment sequencing;
- unresolved exceptions, compensating controls, accountable approver, expiry/review date, and affected capability fence.

The registry snapshot used for a release must be immutable and addressable by a content digest. The release manifest records that digest alongside the migration set, application build, API/event schema versions, and test-evidence references. Production startup or migration execution must reject a missing or mismatched required registry version; it must not silently substitute the latest registry or proceed with stale approval evidence.

No emergency change bypasses ownership, tenant-isolation, or privacy safeguards. An emergency may use an expedited review path only when the exact affected capability is fenced, evidence is preserved, an accountable approver is recorded, and a time-bounded follow-up review is assigned. An exception cannot waive a known cross-tenant isolation failure or authorize disclosure while classification or access scope is unknown.

Required acceptance tests:
1. A migration that adds a persistent object without a matching registry entry fails the schema-diff gate.
2. A registry-only change with no corresponding schema/application impact is flagged for reconciliation rather than silently treated as deployed truth.
3. A release manifest with a missing, stale, or mismatched registry digest cannot pass migration approval.
4. A change to tenant/branch scope, data classification, reader set, retention, or projection lineage requires the corresponding owner review and applicable security/privacy review evidence.
5. A migration that changes a foreign-key or uniqueness boundary without updating its enforcement tests is blocked.
6. An emergency exception without an accountable approver, capability fence, expiry/review date, and evidence reference is rejected.
7. A restore from a release manifest can identify the exact registry, migration, and application versions needed to interpret the restored data.
8. A lifecycle row missing its author, authorized approver, transition-authority definition, evidence verifier, or applicability decision for required specialist review cannot pass lifecycle/schema-lock review; author self-approval or implementer-only verification fails where separation is required.
9. A lifecycle approval that lacks the applicable authoritative decision, retention-schedule, recovery-control, or incident-workstream reference and exact version/status cannot pass review; a superseded or unverifiable reference blocks the affected gate.

## 6. Transactional outbox, event delivery, and realtime

- The domain transaction writes its authoritative facts and outbox rows atomically.
- Outbox publishers claim work safely across worker instances, publish with bounded retries, and mark delivery only after broker/transport acknowledgement.
- A crash after publish but before marking delivered may cause duplicate delivery; consumers deduplicate by stable event ID.
- Consumers record inbox/deduplication state atomically with their local side effect where possible.
- Event payloads are versioned, minimal, and free of secrets and unnecessary personal/health data.
- Aggregate ID/version supports ordering checks for a single aggregate; do not promise global ordering.
- Poison messages move to a controlled dead-letter state with reason, owner, retry policy, and replay procedure. Never delete them merely to clear an alert.
- Replay is an operational action with authorization, bounded scope, audit, and idempotency safeguards.
- Realtime subscriptions are authenticated, tenant/branch scoped, re-authorized on reconnect, and revocable.
- The transport is replaceable. WebSocket, server-sent events, managed realtime, or another push mechanism may be evaluated; select based on client support, reconnect semantics, scale, cost, and operations.
- Mobile background push is a notification hint, not a guaranteed delivery channel or a source of sensitive data.
- On reconnect or cursor gap, clients resume from a durable cursor or fetch an authoritative snapshot. Do not fall back to frequent short-interval polling.
- Scheduled jobs are appropriate for expiry, retention, reconciliation, reminders, and integrity checks; they are not substitutes for immediate event propagation.

## 7. Offline synchronization and local storage boundary

- Local persistence is limited to approved cached reads, drafts, and explicitly approved queued commands.
- Local data is encrypted using platform-appropriate secure storage, minimized, tenant-partitioned, and cleared on sign-out/device revocation according to the approved policy.
- Local command records include command ID, idempotency key, schema version, tenant/branch, actor/device, creation time, base version, and queue expiry.
- The server revalidates current identity, membership, permission, credential/action gate, resource state, and business rules at synchronization.
- A queued command can be rejected after permissions or business state change; the UI must preserve the user's draft and explain the result.
- A local optimistic update must be visibly provisional until server acknowledgement.
- No offline finalization of sensitive stock, financial, payment, refund, approval, or regulated actions unless a specific capability has a separately approved risk model and reconciliation policy.
- Conflict resolution must preserve both the user's submitted intent and authoritative server state. No silent last-write-wins for stock, money, permissions, or regulated records.

## 8. File and document storage

The object-storage provider remains open. The design must:
- keep file bytes outside relational rows except for small values where justified;
- store metadata in the database: owner tenant, uploader, purpose, classification, MIME type, size, checksum, object key, upload state, retention class, and malware-scan status where relevant;
- use opaque, non-guessable object keys and private-by-default access;
- issue short-lived, narrowly scoped upload/download grants after authorization;
- validate file size, content type, file signature, and allowed extension; do not trust browser MIME declarations;
- scan uploaded files where risk warrants and quarantine untrusted content before use;
- prevent public access to private documents through predictable URLs or misconfigured buckets;
- encrypt in transit and at rest, manage keys/secrets separately, and define deletion/retention behavior;
- make exports and backups access-controlled, integrity-checked, time-bounded, and audited;
- avoid placing prescriptions, patient records, or other high-sensitivity documents in the first release unless separately approved.

### 8.1 Attachment and export object lifecycle enforcement

Every stored object must have a durable database metadata record and a version-aware lifecycle. Minimum attachment states are **upload_pending**, **quarantined**, **validated**, **attached**, **restricted**, **deletion_pending**, **deleted**, and **failed/orphaned**. State transitions must be idempotent and must not expose bytes before validation and authorization. An attachment may be linked only to an owner record in the same authorized tenant/branch scope; a link does not grant access by itself.

Deletion/restriction must cover the object and all derived or alternate representations that the platform controls: object versions, replicas, thumbnails, previews, OCR/text extracts, temporary working copies, download grants, search/index references, and export bundles. Record each target and its lifecycle outcome. If a legal hold or retention rule applies, preserve only the required object/version and restrict access to the approved purpose. If provider versioning or immutability prevents immediate purge, retain an explicit deletion-pending state, verified expiry date/trigger, and restore tombstone; do not label the object deleted prematurely.

A privacy restriction or withdrawal must deny new grants before asynchronous byte cleanup. A previously issued signed URL is a bearer capability: use short expiries, avoid issuing one when the object is restricted/deletion-pending, and account for maximum remaining URL lifetime in the measured revocation objective. Restore must reconcile current tombstones and retention controls before restoring object versions or issuing grants.

Export artifacts follow Specification 26 §7.1 and are not ordinary attachments. Temporary generation files, partial uploads, and abandoned multipart uploads must have bounded cleanup, ownership, and audit evidence. Object cleanup must never delete an object still referenced by another authorized record; shared-object deduplication requires explicit reference tracking and a deletion protocol that checks all live references under concurrency control.

## 9. Search, reporting, and read models

- Transactional database records remain authoritative even when search or analytics uses a separate index/store.
- Search indexing is asynchronous and may lag; expose freshness or last-updated context where the lag matters.
- Search results must be tenant-scoped for private queries and privacy-filtered for public discovery.
- Public availability must derive from explicitly publishable source data and an expiry/freshness deadline; stale data transitions to unknown/stale rather than remaining falsely available.
- Search indexing must not leak private aliases, prices, quantities, supplier data, customer information, or internal identifiers.
- Reporting definitions specify source facts, inclusion/exclusion rules, timezone, currency, branch scope, rounding, and as-of semantics.
- Financial and inventory reports must reconcile to their source ledgers. Aggregate caches must be explainable and rebuildable.
- A report export is generated from an authorized, bounded snapshot and records the requester, scope, filters, schema version, and completion outcome.

## 10. Deployment topology and environment separation

The initial topology should be the smallest topology that satisfies reliability, security, recovery, and performance requirements. Candidate components:
- client delivery (web application and, if approved, mobile clients);
- application/API runtime;
- background worker runtime;
- transactional database;
- object storage;
- event/realtime transport;
- monitoring, logs, traces, and alerting;
- external provider connections.

These may be managed services or self-operated components. Provider selection must be documented through Specification 21 and operationally validated under Specification 28.

### 10.1 Environments

Maintain separate development, test/CI, staging, and production environments with:
- isolated databases, object stores, credentials, provider accounts, and callback URLs;
- no production personal or pharmacy data in development/test unless a lawful, minimized, access-controlled dataset is explicitly approved;
- synthetic fixtures clearly labeled and incapable of being mistaken for live data;
- staging configured close enough to production to validate migrations, deployment, auth, event delivery, and recovery;
- production secrets never copied into source control, build logs, client bundles, or test artifacts.

### 10.2 Deployment and release

- Build immutable, versioned artifacts from reviewed source commits.
- CI must run formatting/linting, static analysis, unit tests, integration tests, contract tests, migration checks, dependency/security scanning, and relevant end-to-end acceptance tests.
- Deployments must be traceable to commit, artifact digest, configuration version, migration version, and operator/automation identity.
- Use health/readiness checks that validate actual dependencies without creating real business transactions.
- Deployment should support controlled rollout and a verified rollback or forward-fix strategy.
- Database migrations must be coordinated with application rollout and must not assume application rollback reverses committed data.
- Feature flags may disable incomplete or risky capabilities, but must be server-enforced and audited for regulated/financial behavior. Flags are not a substitute for removing obsolete code.
- No deployment is considered successful until synthetic checks and critical workflow smoke tests pass and monitoring shows stable service behavior.
- A failed deployment must not silently leave a mixed version that corrupts transactions or event contracts.

### 10.3 Secrets and configuration

- Separate secrets from non-secret configuration.
- Use a managed secret store or equivalent controlled mechanism; restrict read access by service identity and environment.
- Rotate credentials and document revocation/rotation procedures.
- The operational identity register, planned/emergency rotation sequence, consumer verification, old-credential rejection, and rotation evidence are governed by Specification 28 §24. A credential rotation must not silently expand scope or reuse production identity in a lower environment.
- Validate required configuration at startup and fail closed for missing security-critical settings.
- Never log secret values. Redact authorization headers, tokens, provider signatures, and sensitive payload fields.
- Client-side configuration contains only values safe for public disclosure.

### 10.4 Capacity and scaling

- Measure real request latency, database utilization, connection pool saturation, queue age, event lag, object storage, and external-provider latency before scaling decisions.
- Bound database connection pools across all application and worker instances.
- Apply backpressure to expensive jobs and provider calls; do not let a queue grow without alerting and capacity policy.
- Scale stateless API and worker processes independently where useful; preserve single-writer/locking guarantees for critical operations.
- Define capacity tests from pilot-derived transaction volumes and realistic data sizes.
- Avoid introducing a cache, broker, search cluster, or microservice without an explicit requirement and operating owner.

## 11. Security, privacy, and operational controls

- Authenticate every non-public API and subscription; authorize each operation and resource at execution time.
- Use least privilege for database roles, workers, service identities, deployment automation, and support personnel.
- Separate migration/admin credentials from normal runtime credentials.
- Apply secure headers, TLS, CSRF protection where cookie-based authentication is used, secure session handling, and appropriate password/session controls.
- Protect against injection, broken object-level authorization, mass assignment, SSRF, unsafe file upload, replay, request forgery, and resource exhaustion.
- Encrypt sensitive data in transit and at rest; document key ownership and rotation.
- Keep personal-data processing purpose-limited and consistent with Specification 22.
- Audit privileged access, exports, permission changes, credential decisions, sensitive corrections, and operational replay.
- Logs, traces, and metrics must not contain passwords, access tokens, payment secrets, unnecessary personal data, or health data.
- Security controls and incidents are managed under Specifications 10 and 28.

## 12. Testing and architecture fitness

Required test layers:
1. **Domain unit tests:** state transitions, invariants, validation, rounding, unit conversion, and permission rules.
2. **Persistence tests:** constraints, transaction rollback, uniqueness, tenant scope, concurrency, and migration behavior using the actual database engine.
3. **API contract tests:** schema validation, stable errors, idempotency, authorization, pagination, and version compatibility.
4. **Module integration tests:** public interfaces, event publication, and cross-module orchestration.
5. **Event tests:** duplicate, delayed, reordered, missed, replayed, malformed, and poison messages.
6. **Security tests:** cross-tenant and cross-branch access, guessed IDs, revoked sessions, privilege escalation, upload access, support grants, and export scope.
7. **End-to-end tests:** every approved first-release journey from Specification 25.
8. **Resilience tests:** provider timeout, database connection loss, worker crash, event transport outage, deploy interruption, and restore.
9. **Performance tests:** representative data volumes, concurrent users, inventory queries, reporting, imports, and event fan-out.
10. **Operational drills:** incident response, secret rotation, dead-letter replay, backup restore, and tenant export.

Architecture fitness checks should run in CI where feasible:
- domain modules do not import another module's persistence internals;
- no direct cross-module table writes outside approved interfaces;
- all state-changing endpoints declare idempotency and authorization behavior;
- every committed domain event has a schema/version and outbox path;
- every tenant-owned query path has scope enforcement and negative tests;
- migrations are ordered and validated;
- no production build includes test fixtures, mock provider defaults, or development credentials.

## 13. Technology decision register

No technology below is approved solely by appearing in this document.

| Decision | Candidate options to evaluate | Required evidence before selection |
|---|---|---|
| Application architecture | Modular monolith; selectively separated services | Transaction boundaries, team capability, failure isolation, scale and operations |
| Backend runtime/framework | Supported mainstream runtime/framework options | Security support, maintainability, ecosystem, hiring, testability and deployment |
| API style | REST/JSON; typed RPC; hybrid | Client needs, contract tooling, streaming needs, versioning and interoperability |
| Database | PostgreSQL candidate; other relational systems | Transaction/concurrency behavior, constraints, hosting, backups, expertise and cost |
| Tenant isolation | Shared tables with tenant keys; schema per tenant; database per tenant | Threat model, operational complexity, restore/export, scale and legal requirements |
| Realtime transport | WebSocket; server-sent events; managed realtime | Web/mobile support, reconnect/replay, authorization, cost and provider exit |
| Job/event transport | Database-backed outbox worker; managed queue/broker | Throughput, delivery semantics, operational ownership and recovery |
| Object storage | S3-compatible or managed object storage | Region, access control, encryption, lifecycle, egress, backup and provider exit |
| Search | Database search initially; dedicated search later | Catalogue size, language support, relevance, privacy, freshness and operating cost |
| Hosting/region | Qualified providers and regions | Data protection, residency/transfer review, availability, latency, support, recovery and cost |
| Client architecture | Responsive web/PWA; native/cross-platform mobile | Device constraints, offline needs, notifications, accessibility and support burden |

A decision record must include context, options, evidence, trade-offs, decision owner, date, consequences, reversibility, and review trigger. Apply the decision lifecycle and approval-status rules in [Specification 03 §4.1](03-principles-and-decisions.md); technology selection is not approved until the accountable owner records the required evidence and bounded approval. Legal/data-location questions require qualified Ethiopian review; vendor marketing claims are not sufficient evidence.

## 14. Implementation sequence after specification approval

Implementation should proceed as a vertical slice with production foundations, not as disconnected UI pages:

1. Repository and CI baseline, dependency policy, secure configuration, environments, and reproducible builds.
2. Identity, tenant/organization/branch scope, membership, permission enforcement, and audit.
3. Database schema/migrations, transaction conventions, idempotency, and outbox.
4. Catalogue identity and tenant-local catalogue setup.
5. Supplier, purchase order, goods receipt, batch capture, and inventory ledger.
6. Inventory queries, counts, holds, corrections, and approved transfer scope.
7. Approved sales/POS and payment state workflow only after legal/accounting gates.
8. Finance/cash reconciliation and traceable operational reports.
9. Event subscriptions, reconnect/replay, notifications, and approved offline drafts.
10. Import/export, backup/restore, support operations, monitoring, and incident drills.
11. Representative user acceptance and controlled pilot deployment.

The sequence may change when dependencies or field evidence require it, but no stage may bypass its security, data, acceptance, and operational gates. Public discovery and commerce remain independently opt-in and are not prerequisites for management-only operation.

## 15. Open decisions and release blockers

The following remain unresolved and must not be silently selected by developers:
- final backend runtime/framework and client stack;
- hosting provider, deployment region, data residency/transfer posture, and service architecture;
- database provider and tenant-isolation strategy;
- API style and authentication/session mechanism;
- realtime transport, durable cursor strategy, and broker/queue need;
- object storage and file scanning provider;
- search/indexing strategy and Ethiopian language requirements;
- pilot workload, availability targets, latency targets, and capacity assumptions;
- monitoring/telemetry provider and data retention;
- actual hosting, messaging, storage, and provider costs;
- migration and deployment automation choices.

These are not all blockers to further product discovery. They are blockers to locking the corresponding architecture or enabling affected production capabilities. Resolve them using workflow evidence, security/privacy review, provider due diligence, operational exercises, and measurable pilot needs.

## 16. Architecture readiness gate

Architecture is ready for implementation only when:
- module ownership and dependency rules are accepted and testable;
- each included workflow maps to commands, queries, authoritative records, transactions, events, and permissions;
- tenant isolation is selected and adversarially tested;
- API contracts and idempotency/concurrency semantics are defined for included capabilities;
- database types, constraints, migration strategy, and projection ownership are defined;
- event delivery, replay, realtime authorization, and offline boundaries are defined;
- deployment environments, secrets, CI/CD, monitoring, backup/restore, and incident ownership are operationally testable;
- technology choices are justified against cost, expertise, data protection, provider exit, and failure modes;
- unresolved items are explicitly excluded, safely deferred, or assigned a decision owner and gate;
- the approved first-release journeys pass end-to-end acceptance in a production-like environment.

**No demo substitution:** a successful local screen render, mocked API, synthetic provider callback, or green unit-test suite alone does not satisfy this gate. Production readiness requires the complete enabled workflow and operational evidence described in Specifications 11, 12, 25, 26, and 28.
## 17. Audit persistence, integrity, and provenance implementation contract

Specification 10 §17 defines the security and privacy requirements for audit evidence; Specification 24 §15 applies them to cross-module transactions. This section defines the architecture decisions and persistence evidence required before schema lock.

### 17.1 Physical audit record and write path

The physical ownership registry in §5.6.2 must include every audit/security-event table, partition, archive, integrity checkpoint, and evidence-reference store. Each row must identify owner, tenant/platform scope, classification, actor and target references, write authority, immutability enforcement, retention/hold policy, indexes, encryption/access controls, backup/restore dependency, and deletion/anonymization behavior. Audit storage is an authoritative accountability record, not a substitute for domain-owned business facts.

For a local database transaction, audit success records must be inserted through a narrowly scoped audit-writer interface in the same transaction as the state transition, idempotency result, and outbox row. The audit writer must reject incomplete or malformed provenance envelopes for the relevant event type. Database privileges must prevent ordinary application modules, tenant roles, support roles, and generic workers from updating or deleting committed audit rows. Corrections are append-only linked records.

If audit evidence is stored outside the transactional database, specify and test the exact durable handoff protocol: the originating transaction writes a durable audit intent/outbox row atomically; delivery is at-least-once with stable event identity; the audit sink deduplicates; delivery gaps/backlog are monitored; reconciliation compares committed source transitions with accepted audit evidence; and high-risk operations are blocked or placed in a safe restricted mode when the required evidence cannot be confirmed. A fire-and-forget log transport is prohibited as the sole audit path.

Security denials that have no business transaction use a separate durable security-event ingress with bounded payloads, abuse controls, independent monitoring, and an explicit failure policy. Audit events must distinguish an attempted/rejected command from a committed transition.

### 17.2 Identity, lineage, time, and integrity controls

Use stable references rather than copying identity documents or complete business payloads. Preserve human actor, service actor, delegated/effective identity, tenant/branch scope, target aggregate/version, command/idempotency identity, authorization decision and policy version, reason/evidence references, correlation/causation chain, source provider/import/recovery identity, and resulting event/outbox references. System and provider actors must have explicit typed identities; null or generic system attribution is insufficient for scheduled jobs, webhook processing, migrations, or operator recovery.

Persist server-recorded and effective/source times separately. Define the authoritative clock source, timestamp precision, acceptable skew, monitoring, and behavior for provider events with missing, delayed, or implausible source timestamps. Wall-clock order alone must not be used to infer causal order; use aggregate versions and explicit causation/event sequence.

Define the integrity mechanism at the selected storage level: append-only database permissions, stable event IDs, per-stream sequence or digest, periodic independently protected checkpoints, protected archive/WORM or equivalent controls, and verification procedures. State the attacker capabilities each mechanism does and does not resist. A hash chain without independently protected checkpoints is not sufficient against privileged full-history rewrite.

Audit queries, exports, archive retrieval, integrity verification, retention overrides, and administrative access require explicit authorization and produce their own audit evidence. Apply tenant/branch filtering before joins and aggregation. Indexes and search services must not create a broader access path than the underlying audit records. Keep secrets and unnecessary sensitive payloads out of audit fields; use encrypted, classified evidence references with independent retention controls.

### 17.3 Architecture fitness and release tests

Add executable architecture tests for: same-transaction success audit/outbox/idempotency writes; rollback atomicity; duplicate command and event deduplication; missing audit-intent rejection; tenant/branch isolation; actor and causation preservation through worker retries and internal continuations; provider callback provenance; role/delegation snapshots; append-only enforcement under actual production-equivalent database roles; integrity-checkpoint verification; audit access logging; retention/legal hold; and backup/restore/replay without loss or duplication.

The release evidence must include a transaction trace for each high-risk workflow proving the source transition, audit record, idempotency result, and outbox record share the intended commit boundary. It must also include a negative test showing that a privileged but unauthorized application role cannot rewrite historical audit evidence, plus an independently stored integrity checkpoint verification. Mock-only tests are insufficient for database permissions, transaction atomicity, RLS, or append-only enforcement.
## 18. Event identity, ordering, delivery, and replay implementation contract

Sections 6 and 5.4 define the baseline outbox and projection behavior. This section makes the transport-independent invariants explicit so broker choice cannot weaken correctness.

Workflow-level event identity, causal ordering, snapshot handoff, and replay acceptance requirements are specified in Specification 30 §§5.3–5.4. This architecture section defines the persistence and transport enforcement; the workflow contract defines the corresponding transition-level evidence. Both must be linked in implementation traceability.

### 18.1 Canonical event identity and sequence allocation

Every committed domain event has one immutable event ID generated before commit and persisted with its source transition in the same transaction. The event envelope must contain event type and schema version, producer/owner, tenant and branch scope, aggregate type/ID, aggregate version, event ordinal within that aggregate version when one transition emits multiple events, source record/transition reference, occurred-at and recorded-at timestamps, correlation ID, causation/parent reference, payload classification, and recovery epoch where applicable.

Event identity is globally unique within the platform event namespace. A database uniqueness constraint also prevents the same producer from emitting the same logical event twice for one source transition. A payload hash detects mutation or identity collision; it is not the event identity. Reusing an event ID with a different canonical envelope/hash is an integrity incident and must be quarantined, not treated as a duplicate to acknowledge silently.

Allocate aggregate versions and any per-transition event ordinal within the authoritative transaction using the aggregate's concurrency mechanism. Do not allocate ordering from wall-clock timestamps, broker arrival order, worker-local counters, or a sequence that can advance independently of the source commit. Define whether a version identifies a committed aggregate state or an event position; if multiple events share one aggregate version, the ordinal and completeness rule must be explicit. Consumers must be able to distinguish a legitimate multi-event transition from a missing event.

### 18.2 Publisher leases, partitioning, and delivery state

Outbox publisher claims must use durable leases or an equivalent database-backed claim protocol with bounded lease duration, owner identity, attempt number, and active recovery-epoch fencing. A worker must verify its lease/epoch before publishing and before recording delivery. Expired or stale workers cannot mark another worker's claim complete or publish after recovery fencing. A crash after broker acknowledgement but before durable delivery marking is expected to cause redelivery; the stable event ID makes this safe.

Where transport partitioning is used, choose a partition key that preserves order for one aggregate (normally aggregate type and aggregate ID, with tenant scope as required by the broker's key rules). This does not establish global order across aggregates. If the broker cannot guarantee per-key ordering, the consumer must enforce aggregate version/ordinal sequencing itself. Publisher batches must not allow a later event for one aggregate to overtake an earlier undelivered event unless the consumer protocol explicitly buffers and resolves the gap.

Delivery state must distinguish pending, leased/in-flight, acknowledged, retry-scheduled, quarantined/dead-lettered, and administratively resolved. Broker acknowledgement is not consumer completion and is not proof that a business effect occurred. Record transport receipt/acknowledgement separately from each consumer's durable processing outcome.

### 18.3 Consumer inbox and side-effect atomicity

Each consumer has its own durable inbox/deduplication identity scoped by consumer name/version and event ID. The consumer validates schema, tenant/branch scope, producer, aggregate identity/version, recovery epoch and payload classification before applying effects. For a local database side effect, inbox completion/deduplication marker, projection or local authoritative effect, and consumer checkpoint commit in one transaction. If the side effect is external, persist a stable external-attempt identity and pending/unknown state before dispatch; reconcile the external result before retrying. Never assume that a missing consumer completion marker proves the effect did not happen.

A duplicate with the same event ID and same canonical hash returns the previously stored consumer outcome without repeating effects. Same ID with a different hash is quarantined and alerted. An event from a stale recovery epoch is rejected before any side effect. A consumer that cannot process an event because of a version gap must defer it without advancing its applied cursor past the gap.

### 18.4 Gap handling, replay and snapshot handoff

A replay cursor must identify a durable position in the authoritative event/change stream, not merely a broker offset that may be lost or reset. The replay API binds cursor to authenticated tenant/branch scope, subscription/filter definition, schema contract and expiry. Clients cannot widen scope by editing a cursor. A cursor from another tenant, environment, subscription or incompatible generation is rejected.

Define an atomic or gap-free handoff between snapshot and live subscription. The server establishes a durable high-watermark, obtains an authoritative snapshot consistent with that watermark (or a documented snapshot-plus-change protocol), returns the watermark with the snapshot, and streams all later changes after it. Changes committed during snapshot creation must appear either in the snapshot or in replay after the watermark, never in neither or twice without deduplication. Cursor expiry, retention gaps, schema incompatibility or detected sequence gaps require a fresh authoritative snapshot and explicit client reconciliation.

Replay is bounded by tenant, branch, aggregate/resource scope, time/sequence range, event type and rate. It is not a command retry mechanism and must not re-run external effects. Rebuilding projections uses the generation/watermark/cutover protocol in §5.4.1 and separate consumer identity/checkpoints; it must not mutate authoritative business records.

### 18.5 Authorization, payload and operational controls

Authorize subscriptions and replay at establishment and revalidate on reconnect, scope change, permission/membership revocation, and before returning each bounded replay page. Do not rely on a long-lived socket authorization decision after access has been revoked. Event payloads contain only data required by authorized consumers; sensitive records use opaque references and separately authorized fetches. Public and tenant-facing streams must not expose internal event payloads or hidden resource existence.

Monitor outbox age/count, publisher lease expiry, publish retries, broker acknowledgement latency, consumer lag, inbox duplicates/conflicts, aggregate-version gaps, dead-letter age, replay volume/failures, cursor expiry, snapshot handoff gaps, and authorization revocations. Alert thresholds and ownership must be defined before production. Dead-letter resolution records diagnosis, operator, approval where required, chosen disposition, and whether the original event was corrected, replayed, superseded or intentionally abandoned.

### 18.6 Required event architecture tests

- Two concurrent transitions on one aggregate cannot allocate conflicting versions or publish a later event ahead of an earlier transition.
- Multiple events from one transition have deterministic ordinals and completeness checks.
- Same event ID/same hash is deduplicated; same event ID/different hash is quarantined.
- Publisher crash before publish, after publish/before acknowledgement, and after acknowledgement/before delivery marking cannot lose the event or duplicate consumer effects.
- Expired publisher lease and stale recovery epoch cannot publish or mark delivery.
- Consumer crash before transaction commit and after commit/before broker acknowledgement recovers without repeating local effects.
- External consumer side effects with lost responses remain unknown until authoritative reconciliation.
- Missing aggregate versions/ordinals are deferred and alerted; later events do not silently advance the applied cursor.
- Snapshot/live handoff under concurrent writes has no missing committed changes; cursor tampering and cross-tenant reuse are rejected.
- Permission revocation closes or reauthorizes active subscriptions and replay.
- Cursor expiry, retention gaps, poison events, schema incompatibility and projection-generation cutover invoke the documented snapshot/reconciliation path.
- Restore with broker offsets ahead of or behind the database boundary rebuilds from authoritative outbox evidence without duplicate business effects.
## 19. Authorization freshness and revocation architecture

Specification 10 §18 defines the security behavior and Specification 18 §13 defines permission-policy application. This section requires the concrete architecture mechanism; it does not prescribe a vendor.

### 19.1 Authoritative versions and invalidation

Before schema lock, define the persisted source of truth and version/epoch mechanism for account/session revocation, membership, role/grant assignments, branch scope, action-policy registry, establishment/professional evidence, support-access grants, and service entitlements. Every relevant mutation increments or changes its authoritative version in the same transaction as the security-state change. The design must define version scope, monotonicity, uniqueness, propagation, retention and recovery behavior.

Authorization caches and materialized permission views are derived data. Their keys include actor, tenant, branch, resource/action scope and every dependency version used to decide. Invalidation events are delivered through a durable path, but high-risk mutation correctness cannot depend solely on eventual cache eviction: the execution transaction must compare the decision's versions with current authoritative versions or use an equivalent concurrency-safe guard. A cache outage or stale read must not widen access.

Session and refresh-token revocation must be enforceable without waiting for natural token expiry. Define token/session family identity, device/session revocation, rotation/reuse detection, active-session termination, and the maximum propagation bound. Do not store raw bearer tokens in audit or database records; use secure token identifiers/digests as appropriate.

### 19.2 Transaction and worker enforcement

For a high-risk command, authorization freshness must be checked at the same serialization boundary as the protected state transition. Define lock order or compare-and-swap/version predicates so a concurrent revocation and mutation have a deterministic winner. If revocation commits first, the stale-authorized mutation fails. If the business mutation commits first, it remains a valid historical fact and subsequent actions use current authority.

Workers receive a narrow service identity and explicit tenant/resource scope, not ambient authority copied from a user message. Durable job payloads carry stable initiating command, actor reference, approval reference, scope, policy/version evidence, and recovery epoch. Immediately before each protected mutation or external dispatch, the worker rechecks job state, current scope, recovery epoch, approval validity, current policy/evidence and the applicable service authorization. Retry and dead-letter paths use the same checks. A worker cannot use an old authorization snapshot to complete an operation after revocation.

For provider side effects, persist the attempt identity and authorized dispatch decision before calling the provider. If revocation races with dispatch, the defined dispatch serialization boundary determines whether the call may proceed. Once dispatched, reconcile its outcome; do not assume revocation cancelled the provider request or retry under a new identity.

For every external dispatch, persist the exact approved integration contract/configuration version and the applicable policy or preference version with the attempt before submission. A queued notification must re-read the authoritative, purpose/channel-scoped preference at the dispatch serialization boundary; if a newer withdrawal or suppression committed first, suppress the send and record the reason without creating a provider attempt. If dispatch committed first, a later preference change cannot be represented as having recalled the external message; preserve the attempt and reconcile its outcome. A retry reuses the original logical intent and idempotency identity, but must revalidate current preference, provider eligibility, authorization, and recovery epoch before a new provider attempt. Never silently switch an in-flight or ambiguous attempt to a different integration configuration version. A rollback changes the version used for new dispatches; it does not rewrite the version or outcome of an already submitted attempt.

### 19.3 Realtime, offline, and derived-data enforcement

Permission changes must invalidate or version-fence API response caches, search results, exports, file capabilities, realtime subscriptions, replay cursors and projection access paths. Reauthorize on subscription reconnect and bounded replay pages; close or restrict existing streams when their authorization epoch is stale. Signed URLs and temporary capabilities must be short-lived, scope-bound, and revocable or safely expire within the approved objective.

Offline clients may queue drafts/commands, but the server reauthorizes on receipt and before delayed execution. A command created while access was valid does not carry that authority forward indefinitely. Rejected commands retain a safe local copy where appropriate and are reported as denied/review-required; they are not silently retried as another user.

### 19.4 Observability and architecture tests

Measure revocation propagation separately for API, session/refresh, realtime, replay, offline submission, worker queues, scheduled jobs, approvals and support access. Alert on missed objectives, stale authorization epochs, invalidation backlog, failed reauthorization and attempted execution after revocation. Do not treat cache invalidation success as proof that authoritative checks are correct.

Production-equivalent tests must prove concurrent revocation-versus-commit serialization, database version guards, token/session invalidation, cache isolation, active subscription closure, cursor revocation, worker/retry/dead-letter reauthorization, approval revalidation, external-dispatch uncertainty, support expiry, pooled-connection hygiene and fail-closed behavior. Include real database transaction and permission tests, not only mocked authorization functions. They must also prove that a queued notification is suppressed when a newer purpose/channel preference withdrawal commits before dispatch; that a withdrawal after provider submission is not misrepresented as recall; that retries retain the original intent/idempotency identity while revalidating current preference; and that each provider attempt retains its exact approved integration configuration version across rollback and ambiguous outcomes.


### Cross-cutting — Retention-class to ownership-registry coverage crosswalk

Specification 22 §9.1 defines privacy/retention classes; this registry defines technical ownership. The Physical Record Reconciliation Register §5.2 provides the current family-by-family coverage crosswalk for its 33 infrastructure/control-plane families, including inherited/composite mappings and explicit class-definition gaps. Treat those mappings as provisional classification candidates, not approved schedules or retention durations; reconcile them to exact physical copies and approved schedule versions before schema lock. They are related but not interchangeable: a record's domain owner is not automatically its legal controller, processor, or retention approver. The accountable party for each processing purpose must be recorded separately in the approved schedule under Specification 22 §9.2 and the provider register in Specification 21.

The following crosswalk is a mandatory coverage check between the current minimum retention inventory and the logical record families in §5.6.1. It does not prescribe physical table names. Each row must be expanded into separate physical records and copies where their access, lifecycle, retention trigger, or controller/processor role differs.

| Specification 22 §9.1 retention class | Ownership-registry family / technical owner | Required decomposition and boundary check before schema lock |
|---|---|---|
| Account, authentication, recovery, session and device-security | Person account/authentication; membership/grant; device registration; Audit/Security — Identity/Access and Audit/Security | Separate account identity from tenant membership; separate credentials, recovery factors, sessions, device trust, security events and historical authorization evidence. Credential/session secrets must not be retained as audit evidence. |
| Organization membership, role, grant and authorization history | Membership/invitation/role grants — Identity/Access | Separate current grants from append-only grant/revocation history and decision evidence; preserve actor attribution without retaining revoked credentials or granting historical access. |
| Establishment licences, professional credentials and verification evidence | Establishment evidence/verification; professional credential claim/decision — Regulatory governance/Organization evidence owner | Separate establishment-level evidence from person-level credential claims and platform verification decisions; distinguish current eligibility from evidence retained for review. |
| Pharmacy operational catalogue, batches, receipts, stock movements, counts, transfers, expiry, recall and disposal | Canonical/tenant catalogue; goods receipt; batch/stock ledger/holds/counts/disposition — Catalogue, Purchasing/Receiving and Inventory | Preserve distinct catalogue identity, receipt evidence, batch identity, movement, count, hold/recall, disposal and projection records. Expiry or zero availability is not a deletion event. |
| Supplier, purchase order, receipt and supplier invoice evidence | Supplier relationship; PO/requisition/quotation/return; receipt; supplier invoice source — Purchasing | Keep supplier contact data separate from supplier legal identity and commercial source evidence. Keep invoice source values/matching separate from Finance payable, allocation and posting records. |
| Sales, receipts, returns, refunds, payment and cash-session records | Sale/issued document; customer return; payment/refund; cash session/financial posting — Sales, Returns, Payments and Finance | Maintain separate owners and retention triggers for sale facts, issued-document snapshots, return decision, inventory disposition, payment evidence, refund, cash session and accounting posting. No single “transaction” class may collapse them. |
| Customer, prescription and dispensing personal data, if enabled | No separate first-release owner unless explicitly approved; future pharmacy-controlled patient/dispensing records | Must remain out of scope by default. If enabled later, register each clinical/dispensing aggregate, identity link, access purpose, professional action, retention basis and controller allocation before schema lock or collection. |
| Public profile, listing and availability projection | Public profile settings and public projection — Public Discovery | Separate tenant source preferences from public projection, search index, cache/CDN copy and withdrawal tombstone; public copies are derived and must obey source publication/privacy versions. |
| Enquiries, support tickets, moderation and complaints | Public enquiry/moderation/appeal; platform support case/communication — Public Discovery and Platform Operations | Separate requester identity/contact, message content/attachments, moderation decision, appeal evidence, support-access grant and operational metadata; case association never grants access to tenant records. |
| Platform audit, security, privacy-request and incident evidence | Audit record; privacy request/work item/legal-hold record; support/incident records — Audit/Security, Privacy and Platform Operations | Separate immutable business audit intent from security telemetry, privacy-case workflow, per-system execution evidence, scoped hold decision, incident evidence and support case; each has its own purpose, access, retention and payload minimization. |
| Analytics, diagnostics and product telemetry | Search index/analytics aggregate/operational report — Read-model/Analytics owner | Separate raw diagnostic events, tenant-scoped operational telemetry, derived aggregates and product analytics; record provenance, joinability risk, source scope, expiry and rebuild rules. |
| Attachments, exports, temporary files and downloaded copies | Attachment metadata/object grants; import/export job/artifact — Owning business module, Storage boundary and Data Portability | Separate source attachment, object versions/replicas/previews, scoped grant, export manifest/artifact, temporary working copy and known recipient copy. Revocation of a grant is not deletion of a downloaded recipient copy. |
| Database, object-store and disaster-recovery backups | Backup catalogue/recovery point/restore job — Operations/Data Recovery | Track backup sets, object snapshots, keys, replicas, restore manifests and post-restore overlays; backup retention does not replace source-record retention or prove deletion from every copy. |
| Processor/subprocessor copies and provider logs | Provider callback/webhook/reconciliation evidence and processor-held copies — Integration boundary plus accountable source owner | Register each provider's payload class, data location, controller/processor role, subprocessor, provider log, retention/deletion API, acknowledgement evidence and restore/exit behavior. Provider copies are not assumed to be controlled by the source module. |

**Coverage completion rule:** no retention class is considered mapped merely because a broad family name appears in §5.6.1. The physical registry must identify all authoritative records and each materially different derived/replicated copy, including provider callback evidence, webhook delivery attempts, inbox/outbox payloads, search/cache/CDN generations, notification content, support attachments, export artifacts, and backup/object versions where present. Each must have an owner, scope key, classification, purpose, retention schedule ID/version, access policy, lifecycle/deletion behavior, and restore treatment. Where a provider or recipient controls a copy, record the responsible controller/processor and the evidence/exception path rather than falsely assigning local deletion authority.

**No implicit scope inheritance:** a record may reference a tenant, person, branch, or public object without being writable by that referenced party. Its scope and owner must be explicit. Composite records must enforce tenant consistency across every relationship; branch-owned records must enforce branch-to-tenant consistency. Platform support, security, privacy, and provider records remain platform-controlled even when they reference a tenant.

**Schema-lock gate:** reconcile every row in Specification 22 §9.1 against this crosswalk and then against exact physical registry rows. Unmapped records, ambiguous write owners, missing copies/replicas, unresolved scope keys, or missing retention/controller decisions block the affected schema and workflow. Do not invent legal retention durations to complete the mapping. The coverage review must record reviewer, date, registry version, exceptions, and evidence in the schema-lock package.


### Portability authorization and destination-import boundary (cross-cutting implementation contract)

The portability service must not treat workspace ownership, a tenant export permission, subscription payer status, or destination administrator status as sufficient authority for every record in a package. Before generation, resolve the responsible controller/record owner and authorized source representative for each dataset/purpose, then bind the authorization to the exact source tenant/branch set, dataset/field policy, legal/purpose basis, recipient, destination, snapshot watermark, exclusions, expiry and policy version. Where source-side controller authority differs from workspace control, require the independently verified instruction/approval applicable to that data class. Destination acceptance is a separate decision and cannot authorize source disclosure.

The import service is a quarantined staging workflow, not a generic tenant-ID rewrite. It must validate package identity/checksum, source and destination authority, schema/mapping version, tenant/branch mapping, foreign-key closure, source ownership, actor/event/correction provenance, field classifications, retention/legal-hold metadata, attachments, duplicate/collision rules and domain invariants. Each accepted/rejected/quarantined/skipped record has a durable disposition and reason. No package row becomes a live authoritative domain fact solely through import. Any conversion into a destination operational fact must use the owning domain's approved command and evidence policy, preserve the source record as provenance, and emit a new destination event under the destination tenant. Historical source tenant/branch ownership and actor attribution are immutable.

Import jobs require bounded idempotent batches, durable checkpoints, payload-bound idempotency, explicit cancellation/resume semantics, independent approval for high-impact datasets, source/destination reconciliation and a terminal closeout manifest. A partially committed import cannot be represented as rolled back; committed destination facts require linked compensating workflows. If authority, mapping, scope, or source/destination reconciliation is uncertain, quarantine the affected records and keep the destination capability disabled. This contract does not enable real-world legal-entity or establishment transfer in the first release; Specification 29 §4.9.2 remains the controlling feature gate.


### Personal-data residency and cross-border transfer enforcement

Specification 09 §6.2 and Specification 22 §17 record the applicable Article 9, 11, 18–22 and 32 controls of Personal Data Protection Proclamation No. 1321/2024. The architecture must enforce a versioned data-location and transfer policy for every personal-data class and processing purpose. A provider/region configuration is not approved merely because the primary database is in Ethiopia: the physical location of replicas, object storage, snapshots, backups, logs, search indexes, support/telemetry systems, export staging and subprocessors must be inventoried and verifiable.

For locally collected/obtained personal data, Article 22(1)'s Ethiopia server/data-centre storage requirement is a release constraint. Cross-border transfer/processing must be assessed under Articles 18–21; cross-border transfer of sensitive personal data requires prior Authority approval under Article 22(3). The policy engine and deployment configuration must deny unapproved destinations by default, including asynchronous workers, failover, retries, observability exporters, backup replication and support tooling. Region selection and subprocessor changes require a reviewed policy version and evidence before activation. Keep non-dependent capabilities available when one data flow is blocked.

Every data object/table/stream and derived copy must carry a data-class/purpose classification and an enforceable location/transfer policy reference. CI/deployment and runtime checks must compare actual configured regions and provider destinations against the approved location register. An unknown region, unapproved subprocessor, missing required approval, or mismatched policy version blocks the affected deployment/data path. Encryption is a safeguard, not a substitute for statutory storage or transfer authorization. Restore and migration must preserve the approved location constraints and cannot copy locally collected personal data into an unapproved foreign recovery environment.

### Regulatory policy registry and action-level enforcement

The platform must implement regulatory authorization as a versioned policy/evidence service, not as a boolean pharmacy-verified flag or generic role permission. Each decision is scoped to jurisdiction, establishment and branch relationship, product classification, exact action/channel, actor, professional scope/appointment/delegation, evidence issuer/status/effective interval, policy version and required approval. The service returns an explicit decision and reason; missing matrix coverage, unknown classification, stale verification, disputed evidence or policy-version mismatch denies the dependent regulated action.

The decision is evaluated server-side at the authoritative transaction boundary and revalidated before delayed worker execution, retry, approval continuation, provider dispatch or offline synchronization. Persist policy version and evidence references with the command/audit record. A decision for procurement does not authorize dispensing; a decision for one branch or product category does not authorize another. A professional credential does not imply establishment appointment, and establishment evidence does not imply an individual professional scope.

The registry must include explicit reviewed no-professional/establishment-evidence-required outcomes for ordinary account access and approved non-regulated private-management actions. It must not silently infer an unrestricted outcome from an absent rule. Unreviewed actions default to disabled. Evidence changes, regulator source updates, expiry, suspension and revocation invalidate dependent authorization caches and trigger capability-specific re-evaluation without broad tenant suspension.

Public medicine outputs use a distinct publication policy evaluated over assembled content and channel, not only the underlying catalogue field. The policy covers audience, sponsor, product class, jurisdiction, permit/approval evidence, effective/expiry dates and withdrawal state. CI and runtime checks must prove unapproved public medicine content cannot be published or reintroduced by projection rebuild, replay, cache, retry or restore. This does not replace the existing public-projection withdrawal/tombstone contract.

### Regulatory source provenance and jurisdiction confirmation

A regulatory policy version may be activated only when its supporting evidence has passed the source-review gate defined in Specification 09. Store the source instrument identity, issuing authority, original language, exact provisions, effective interval, territorial scope, review/translation provenance, amendment/supersession status, qualified reviewer and approval record. A URL, publication-index entry, uploaded scan or machine-translated summary is not a sufficient authorization record by itself.

Policy activation is jurisdiction-scoped. A policy approved for Addis Ababa cannot be reused for Amhara; a federal source does not eliminate the need to confirm regional administration and implementation where applicable. If the launch geography has no approved evidence set, the dependent regulated capabilities remain disabled. The system must not fall back to another region's configuration or a generic national default.

Source refresh is a review workflow, not an automatic policy deployment. A newly published instrument or index update creates a review item; it does not silently change permissions, product classifications or action outcomes. Historical decisions retain their original source and policy references. New and delayed actions must evaluate the currently approved policy version.
