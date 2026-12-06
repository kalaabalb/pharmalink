# 24 — Cross-module transaction and implementation contract

**Status:** Draft — mandatory consistency contract; must be reviewed with Specifications 07–18 before implementation  
**Purpose:** Resolve shared transaction, state, identity, authorization, and event rules that otherwise risk being implemented differently across modules.

## 1. Authority and relationship to other specifications

This document does not replace module specifications. It defines cross-module invariants that every module must obey. If a module appears to conflict with this contract, the conflict must be resolved explicitly and the affected documents updated before implementation. Do not silently choose whichever interpretation is easiest to code.

Primary dependencies:
- Specification 07 — domain model and data ownership.
- Specification 08 — event-driven and offline requirements.
- Specification 12 — functional product and production deployability contract.
- Specification 13 — inventory, batch, and stock movements.
- Specification 14 — sales, POS, and payment lifecycle.
- Specification 15 — supplier and purchasing lifecycle.
- Specification 16 — medicine catalogue and product identity.
- Specification 17 — finance and reconciliation.
- Specification 18 — role and permission matrix.
- Specifications 20–23 — organization lifecycle, integrations, privacy, and UX.
- Specification 29 — application architecture, API, database, and deployment contract.

## 2. Canonical business facts and ownership

Each business fact has one authoritative owner. Other modules may consume it through a documented command, query, or event, but must not independently create or mutate a competing version of the same fact.

| Business fact | Authoritative owner | Other modules must not |
|---|---|---|
| Canonical medicine/product identity | Catalogue domain | Infer or silently merge canonical identities |
| Tenant-local item enablement and local alias | Tenant catalogue | Mutate platform canonical identity |
| Branch price and price policy | Commercial configuration owned by tenant/branch | Rewrite finalized sale prices |
| Batch identity and physical stock movement | Inventory domain | Change stock by editing a balance |
| Current stock position | Inventory projection from accepted movements | Treat a cached/client balance as authoritative |
| Sale and sale-line commitment, including immutable price/tax snapshot | Sales domain | Recreate a sale from a receipt or payment callback or rewrite its finalized commercial snapshot |
| Issued sale receipt/invoice document snapshot | Sales domain; statutory accounting records remain Finance-owned where applicable | Regenerate a historical document from mutable current product, price, tax, or customer settings |
| Customer return decision | Returns/Sales workflow | Treat physical restock disposition or refund as implicit in return acceptance |
| Payment attempt, confirmation, refund, settlement evidence | Payments domain/provider adapter with tenant transaction references | Treat initiation or UI success as confirmation |
| Cash session, cash count and variance | Finance/Cash domain | Rewrite sale or payment facts to force the counted cash total to match |
| Supplier invoice source document, supplier-stated values, and matching/exception decision | Purchasing | Rewrite original supplier evidence or infer a payable from an uploaded invoice |
| Payable recognition, supplier payment allocation, and financial posting | Finance under approved accounting policy | Create or alter accounting obligations directly from Purchasing |
| Financial posting and reconciliation outcome | Finance domain | Recompute or overwrite finalized entries silently |
| Membership and permission grant | Organization/access domain | Trust client-supplied role or branch identifiers |
| Public listing and availability projection | Public discovery domain | Read or expose private operational tables directly |

Derived projections must be rebuildable or reconcilable from their authoritative source. A projection failure must not mutate the underlying business fact.



## 2.1 Ownership scope consistency and cross-branch fact allocation

The conceptual entity scope baseline in Specification 07 §10.1 and physical ownership registry in Specification 29 §§5.6–5.8 are binding inputs to module transaction design. This contract's authoritative owner table identifies who owns the business fact; it does not by itself decide whether a record is branch-owned or tenant-wide. Every command, aggregate, projection, report, and export must explicitly declare its scope.

Before a workflow is implemented, resolve the following scope questions rather than treating a tenant ID as sufficient:
- **Purchasing:** decide whether a purchase order, supplier invoice, goods receipt, and payment are branch-owned, tenant-wide, or split into explicit aggregates. Where one order serves multiple branches, define line allocation, receipt ownership, invoice allocation, stock destination, correction, and reconciliation rules. No branch may silently consume another branch's receipt or financial allocation.
- **Catalogue and configuration:** canonical identity is shared reference; tenant enablement is tenant-owned; branch price, stock, availability, and branch-specific settings are branch-owned unless a documented organization-wide policy explicitly applies. Shared settings must have an owner, effective version, scope and authorization contract.
- **Reports and valuation:** organization-wide queries aggregate only the explicitly authorized branch set and disclose included scope/as-of/freshness. Aggregation cannot conceal scope or permit inference through counts or filters.
- **Cash, sale, return, payment, and stock correction:** each finalized fact retains its original tenant/branch and actor attribution; corrections reference the original aggregate and cannot change ownership to make reconciliation easier.
- **Shared devices and offline commands:** device assignment scope and local cached data must be explicit. A device does not gain organization-wide access by being registered; branch reassignment and logout/revocation must invalidate or securely erase scoped cache according to policy.

Where a branch is closed, merged, renamed, or legally reorganized, historical records preserve their original scope and attribution. Any future transfer, allocation, or reclassification is a new auditable business operation under an approved workflow, not a bulk rewrite of ownership columns. Unresolved scope is an implementation blocker for the affected workflow, not a reason to grant broad access by default.

## 3. Transaction boundaries: internal sale versus external payment

### 3.1 Internal sale commitment

The sales command must validate current server-side authorization, branch scope, item eligibility, pricing snapshot, required regulated-action authorization, and stock allocation. The sale commit and its stock issue movement(s) must succeed or fail together within the agreed database transaction boundary.

The commit must also persist:
- sale and line identifiers;
- applied price, discount, tax/configuration snapshots where applicable;
- exact stock allocation and movement references;
- actor, branch, command/idempotency key, and audit references;
- a durable outbox record for committed domain events.

A client timeout after commit is an unknown client outcome, not proof of failure. The client must query by command/idempotency reference before attempting another commit.

### 3.2 Payment initiation and confirmation

Payment is a separate state machine. Initiating a provider request does not make a sale paid. A provider callback or reconciliation result is an external input that must be authenticated, validated, deduplicated, correlated to the intended payment attempt, and processed idempotently.

The payment state transition and its own outbox event commit atomically in Pharmalink's database. Provider-side effects cannot be included in a local database transaction; use explicit pending/unknown states and reconciliation for ambiguous outcomes.

A sale may be:
- committed and unpaid;
- committed and partially paid, if the approved policy permits split/partial payment;
- committed and paid after authoritative evidence;
- committed with a payment dispute, reversal, or refund represented separately.

The exact permitted combinations and whether unpaid sales are allowed are first-release policy decisions. Never infer “paid” from a successful API request, redirect, client notification, or unverified webhook.

### 3.3 Refunds and returns

A refund is a financial/payment fact. A product return is an inventory disposition workflow. They may be related but are not interchangeable and need not occur at the same instant.

A refund must reference the original payment/sale and provider or cash evidence. Returned goods must enter the inventory return/inspection process and must not automatically become available stock. A refund does not itself create a stock movement; a return does not itself prove a refund.

## 4. Purchasing and finance transaction boundaries

- Purchase order approval/issue is not receipt, invoice acceptance, payable recognition, or payment.
- Accepted goods receipt creates inventory movements. Receipt acceptance and stock creation must be atomic for the accepted quantities.
- Supplier invoice recording is not invoice approval. Invoice approval and payable recognition follow the approved accounting policy.
- Supplier payment initiation, confirmation, bank settlement, and reconciliation are distinct states.
- A provider/bank import must be idempotent and preserve source-file identity, row identity, import version, and rejected/ambiguous matches.
- A purchase receipt, supplier invoice, and payment must retain explicit references without forcing one-to-one relationships; partial receipts, multiple invoices, credit notes, and partial payments may exist where the approved workflow supports them.

The initial release must decide whether it provides operational cashbook/summary reporting, journal export, or a full general ledger. These are different product commitments. Do not label one as another.

## 5. Identity, unit, and quantity consistency

The following hierarchy is mandatory:
1. Canonical catalogue identity.
2. Exact product presentation.
3. Pack configuration and unit conversion.
4. Tenant-local catalogue entry.
5. Batch/lot identity.
6. Branch/location stock position derived from movements.

Every quantity-bearing transaction must record the unit used and the exact conversion/version applied. Conversion changes must not rewrite historical transactions. Ambiguous product identity or unit conversion blocks finalization; it must not be guessed from a display name or barcode alone.

A branch transfer is a custody workflow with dispatch and receipt legs. It is not a direct edit to two branch balances. In-transit quantity must not be counted as available at either branch.

## 6. State-machine and correction rules

Every durable lifecycle must define:
- named states and their meaning, including stable machine identifiers and terminal states;
- creation/activation conditions, allowed transitions, and forbidden transitions;
- initiating and approving permissions, tenant/branch scope, and current evidence requirements;
- immutable fields and the exact commit boundary after which corrections must be additive;
- required child/peer dependencies, cardinality, and behavior when a related record is restricted, closed, cancelled, reversed, or retained;
- whether a transition is reversible and, if not, the linked compensating/replacement workflow;
- retention class, legal-hold behavior, archive eligibility, deletion/anonymization rules, and export/restore treatment;
- event emitted after commit, projection invalidation/rebuild behavior, timeout, retry, and recovery behavior.

The physical lifecycle registry and its required fields are defined in Specification 29 §5.6.3. A domain specification remains authoritative for its own states and policy; the registry makes cross-domain dependencies and physical enforcement traceable. An omitted lifecycle or dependency rule is not permission to infer a cascade, state transition, or deletion behavior.

Finalized stock, sale, payment, supplier, catalogue-reference snapshots, issued documents, and financial facts are not silently edited or deleted. Corrections append linked reversals, adjustments, returns, credit/debit records, replacement evidence, or other approved compensating facts. A correction must preserve the original record and identify who authorized it, why, the effective and recorded times, and the policy/evidence version used. A source record may be deactivated or restricted without rewriting its historical references.

Parent/master closure does not cascade into committed dependent facts. Supplier deactivation does not cancel prior orders, receipts, invoice evidence, payables, or payments; product retirement does not rewrite historical sale/batch snapshots; branch closure does not erase branch transactions or stock history; membership revocation does not delete the person account or historical actor attribution. Required open dependencies must be resolved before terminal closure or explicitly carried as named outstanding obligations with an accountable owner and safe read-only handling.

Archive, deletion, anonymization, and projection rebuild are distinct operations. Archive does not satisfy a privacy request; privacy deletion does not authorize erasing lawful transaction evidence; rebuilding a projection does not correct source data; withdrawing a public projection does not delete private source records. Apply Specification 22's record-specific privacy and retention analysis and Specification 26's post-restore reconciliation before data is exposed again.

A UI may present a combined status for convenience, but the underlying independent state machines remain distinct. For example, “sale complete” must not collapse sale commitment, payment confirmation, refund, stock disposition, and settlement into one unqualified boolean.

## 7. Authorization is evaluated at execution time

- The server derives the actor from the authenticated session, not a client-supplied actor ID.
- Tenant and branch scope are checked for every command, query, export, subscription, background job, and event delivery.
- Permission is re-evaluated when a queued command is synchronized; a formerly valid grant does not guarantee current authorization.
- Role templates are convenience groupings. Effective access is explicit, scoped, time-bounded where appropriate, and constrained by separation of duties.
- Professional credential checks apply only to the exact action that requires a verified credential under reviewed rules. They do not become a blanket account, membership, or ordinary management gate.
- Establishment evidence, individual professional credentials, platform entitlements, and public verification claims remain distinct.
- Support access is denied by default and requires a purpose-bound, approved, time-limited grant with audit.

## 8. Event and projection contract

For each committed authoritative state change:
1. Persist the domain fact and outbox event in the same local database transaction.
2. Publish asynchronously with bounded retry and observable delivery state.
3. Deduplicate consumers by stable event ID and enforce aggregate version/order rules.
4. Treat replay as re-delivery of an existing fact, never as permission to repeat its business side effect.
5. Keep payloads minimal; do not publish personal/health data, secrets, credentials, or private quantities to consumers that do not need them.
6. Make public projections consume only explicitly publishable, privacy-reviewed fields.
7. Provide cursor-based recovery or authoritative snapshot reconciliation after missed events.

A notification, UI refresh, search index update, or analytics update is a downstream projection. It is not the authoritative transaction. Normal live updates use subscriptions/push rather than frequent polling.

## 9. Offline command contract

Offline drafts are not committed business facts. Before an offline command capability is approved, its module must define:
- allowed operation and risk rationale;
- encrypted local data and device trust requirements;
- actor/tenant/branch scope and authorization expiry;
- unique command/idempotency identity;
- maximum queue age;
- server revalidation and conflict handling;
- duplicate/replay behavior;
- user-visible pending, accepted, rejected, and needs-review states;
- device loss, revocation, and local data deletion behavior.

Until a specific operation has an approved offline policy, it is online-only. This is particularly important for sale finalization, stock movement, payment, refund, regulated actions, and approval decisions.

## 10. Required cross-module negative tests

The implementation must prove at least:
- a payment initiation or unverified callback cannot mark a sale paid;
- duplicate sale commit requests cannot create duplicate sales or stock issues;
- a sale cannot commit against expired, recalled, held, damaged, or insufficient stock;
- a refund cannot silently restore stock;
- a returned item cannot become available without an authorized inventory disposition;
- a purchase order or invoice upload alone cannot create physical stock;
- a goods receipt cannot silently create a payable unless the approved accounting policy explicitly defines that posting;
- a payment cannot be allocated to another tenant's sale by guessing an identifier;
- unit conversion changes do not alter historical sale/receipt quantities;
- a branch transfer cannot make the same quantity available at both ends;
- a role or credential revoked before synchronization blocks the queued command where required;
- a replayed event cannot repeat stock, payment, refund, or financial effects;
- a public projection cannot reveal private stock, customer, supplier, staff, or financial data;
- a support operator cannot access tenant records without a valid purpose-bound grant;
- subscription suspension cannot erase tenant data or block lawful export/required access.

## 11. Decisions required before affected capabilities are implemented

| Decision | Required owner/evidence | Safe interim rule |
|---|---|---|
| First-release establishment and product categories | Product owner + pharmacy field research + regulatory review | Do not enable unreviewed categories |
| Whether unpaid/partially paid sales are permitted | Product owner + accounting review | Do not assume; define explicit policy |
| Supported payment methods and provider | Product owner + provider due diligence + payment/legal review | No live payment claim until production provider is verified |
| Refund and return policy | Pharmacy research + accounting/legal review | Keep refund and inventory disposition separate |
| Unit hierarchy and conversion governance | Pharmacy operators + catalogue governance | Block ambiguous conversions |
| Stock allocation policy and negative-stock rule | Pharmacy research + regulatory review | Do not oversell; do not silently create negative stock |
| Initial finance scope (cashbook, export, or ledger) | Product owner + qualified accountant | Do not claim full accounting compliance |
| Receipt/invoice numbering and statutory fields | Qualified Ethiopian accountant/counsel and applicable authority | Do not claim statutory compliance before validation |
| Professional credential gates by action | Qualified Ethiopian legal/regulatory review | No blanket platform gate; block only unreviewed regulated action |
| Offline-enabled operations | Product owner + threat/risk analysis + field research | Online-only for finalization and sensitive writes |
| Public availability freshness thresholds | Pharmacy research + product owner | Unknown/stale when freshness cannot be established |

## 12. Architecture implementation alignment

The module and transaction rules in this contract must be realized through the enforceable boundaries, API semantics, database constraints, transactional outbox, and deployment controls in [Specification 29](29-application-architecture-api-database-and-deployment-contract.md). The architecture may choose different technologies, but it may not weaken these business invariants or introduce undocumented cross-module writes. Specification 29 §§5.6–5.8 additionally require a physical ownership registry, a workflow-by-workflow local atomic-boundary map, a database constraint/concurrency catalogue, and evidence before schema lock. The transaction map is an implementation constraint, not permission to enable a workflow that Specification 25 excludes or marks conditional.

## 13. State-transition and recovery alignment

[Specification 30](30-workflow-state-transition-and-recovery-contract.md) defines the cross-module transition register and minimum failure/recovery contract. Every module must use its aggregate-specific state identifiers and enforce the shared transition guards. If a module's candidate states do not yet define a transition, that transition remains unavailable until specified and approved.

## 14. Readiness rule

A module is not implementation-ready merely because its own document has a workflow diagram or a list of states. Its state transitions, transaction boundaries, permissions, events, data ownership, privacy rules, failure recovery, and acceptance tests must agree with this cross-module contract and with every upstream/downstream module it touches.

Any unresolved decision must be either:
- resolved with evidence and recorded in the relevant specification;
- explicitly excluded from the approved first-release scope; or
- assigned a safe, visible interim rule that prevents unsafe or misleading behavior.

Do not turn unresolved decisions into undocumented developer assumptions.
## 15. Audit provenance is part of the transaction contract

Specification 10 §17 defines the canonical audit envelope, integrity, access, retention, and reconstruction requirements. This section makes those requirements binding on every cross-module workflow; it does not create another business ledger.

Specification 30 §5.2 defines the workflow transition's audit, command, and recovery traceability fields. Implementations must satisfy both contracts: this specification governs cross-module transaction ownership and atomicity, while Specification 30 binds that evidence to each workflow transition.

For every state-changing command, the owning module must provide structured audit intent to the audit writer containing the stable command and aggregate identity, tenant/branch/resource scope, actor kind and identity, action/outcome/reason, authorization decision and applicable policy/version references, before/after aggregate versions, effective and recorded times, correlation/causation references, and supporting evidence references. The audit writer must preserve links to the authoritative source fact and resulting domain event/outbox identity. Required fields and not-applicable handling are governed by Specification 10 §17.1.

For internal database effects, the authoritative transition, idempotency result, audit success record, and outbox intent share the local transaction. A module may not commit a business transition and rely on a later best-effort audit call. A separate audit store is acceptable only with a proven durable transactional handoff, gap detection, and a fail-safe rule for high-risk workflows. Denials and rejected attempts use the durable security-event path defined in Specification 10; they must not be represented as successful business transitions.

Cross-module orchestration must not overwrite actor attribution when invoking an owning module. Preserve the initiating human or service identity, the effective module/service identity, delegation/approval references, and the original command/correlation chain. Provider event identity and verification evidence remain external-source provenance, not an invented user identity. Worker retries and internal continuations retain the original initiating command and have their own execution-attempt identity.

A correction, reversal, replay, migration, or recovery operation creates new linked provenance. It never edits the original audit event or changes the original actor, branch, effective time, or source fact. A replay that re-delivers an existing committed event must not create a second success audit outcome for the same source transition; any replay attempt or operator intervention is separately attributable.


### 15.1 Cross-module audit and ownership acceptance tests

The following tests apply to every enabled cross-module command, regardless of domain:

1. **Single write authority:** an orchestrator cannot mutate another module's authoritative persistence directly; the owning module accepts or rejects the command through its declared interface, and the decision is attributable to the initiating request.
2. **Atomic local evidence:** when authoritative state, idempotency result, audit success record, and outbox intent share one database boundary, forced rollback leaves none committed; a successful commit leaves all required records linked.
3. **No best-effort audit:** if required audit persistence or its proven durable handoff is unavailable, a high-impact transition does not report success or commit without its required evidence.
4. **Unknown client outcome:** a timeout after commit is resolved by the original command identity and returns the original result and provenance without creating a second business fact, success audit outcome, or event.
5. **Actor lineage preservation:** internal orchestration and worker execution retain the initiating actor, effective service identity, approval/delegation references, tenant/branch scope, and correlation/causation chain; no worker inherits human grants.
6. **Append-only correction:** correction, reversal, migration, replay, and recovery append linked evidence; none edits the original audit fact or changes its original actor, scope, or recorded time.
7. **Replay idempotency:** re-delivery of a committed event does not create another success audit outcome or repeat a consumer side effect; replay-attempt evidence remains separately attributable.
8. **Audit access accountability:** attempts to read, search, or export audit evidence are independently authorized, scoped, minimized, and recorded; ordinary application and tenant roles cannot alter audit evidence.
9. **Recovery integrity:** restore preserves audit identity and source links, detects missing sequence ranges or integrity failures, and does not resume affected high-impact workflows while evidence completeness is uncertain.
10. **Cross-tenant negative case:** a valid command, audit reference, event ID, or correlation ID from one tenant cannot be used to discover or retrieve another tenant's business or audit records.

Each operation's traceability row must point to the applicable test IDs and identify any test that is not applicable with a reason. A generic shared test suite does not replace operation-specific proof of ownership, scope, atomicity, and actor lineage.

Before a workflow is enabled, its transaction map and operation contract must identify the audit event type, mandatory provenance fields, success/denial behavior, local atomicity mechanism, retention classification, authorized readers, and tests for rollback, timeout, retry, correction, and restore. If the implementation cannot guarantee complete provenance for a high-impact transition, that transition is not release-ready. The physical audit, outbox, delivery, inbox and artifact record families must also satisfy [Specification 29 §5.6.4](29-application-architecture-api-database-and-deployment-contract.md); transaction-level atomicity evidence does not replace physical registry coverage.
