# 30 — Workflow state-transition and recovery contract

**Status:** Draft — cross-module implementation contract  
**Purpose:** Define how authoritative workflow states change, what guards each transition, which records/events are produced, and how failures are recovered. This document makes candidate lifecycle descriptions implementable without silently deciding unresolved commercial, legal, or accounting policy.

## 1. Authority and scope

This specification operationalizes:
- Specification 06 — end-to-end workflows;
- Specifications 13–17 — inventory, sales/payments, purchasing, catalogue, and finance;
- Specification 18 — canonical permission identifiers and role-grant register;
- Specification 20 — organization, branch, and membership lifecycle;
- Specification 21 — external provider lifecycle;
- Specification 24 — cross-module transaction and implementation contract;
- Specification 25 — first-release scope and launch gates;
- Specification 27 — inventory valuation and cost integrity;
- Specification 28 — production operations and recovery;
- Specification 29 — API, database, event, and deployment contract.

Where this document conflicts with a module's business rule, the owning module's business rule is authoritative. This document defines the shared transition shape and minimum controls. It does not approve a capability for first release, define a legal permission, approve a payment provider, or replace product-owner/accounting/regulatory decisions.

**State vocabulary rule:** names such as Draft, Pending approval, Active, and Closed are domain states, not UI labels. Persist stable machine identifiers; localize labels separately. Do not reuse the same state identifier for different aggregates.

## 2. Universal transition contract — WFC-001

Every authoritative state transition must be a server-side command with the following attributes:

1. **Aggregate:** aggregate type and stable ID.
2. **Expected version:** current version or equivalent concurrency precondition.
3. **Actor:** authenticated user or identified system service; client-supplied actor identity is never authoritative.
4. **Scope:** tenant, branch, and resource scope revalidated at execution.
5. **Permission:** one or more canonical permission identifiers from Specification 18, including scope and any required approval separation.
6. **Guard:** all business, lifecycle, legal/credential, entitlement, and evidence conditions required before transition.
7. **Atomic effects:** authoritative records and required outbox events committed together in one database transaction where they share the same transactional boundary.
8. **Audit:** prior state, new state, actor, time, reason, policy/configuration version, correlation ID, and source command.
9. **Result:** durable aggregate version and command outcome, safe to retrieve after a timeout.
10. **Failure behavior:** no partial authoritative transition; return a stable error or a durable pending/reconciliation state where an external side effect makes the outcome uncertain.

### 2.1 Transition classes

- **Ordinary transition:** allowed under current state, permission, and business guards.
- **Approval transition:** requires an independently authorized approver; requester/approver separation is enforced server-side where policy requires it.
- **External-evidence transition:** depends on verified provider/authority evidence. Client assertion alone cannot satisfy the guard.
- **Compensating transition:** creates a linked correction/reversal; it does not erase or rewrite the original fact.
- **Administrative restriction:** limits a defined capability with reason, scope, effective time, owner, and review/appeal path. It must not silently alter unrelated aggregates.
- **Projection transition:** updates a derived view only. It cannot change the authoritative aggregate state.

### 2.2 Forbidden transition patterns

- Direct client update of a status field.
- Skipping approval or validation states through a generic update endpoint.
- Reopening a finalized/closed aggregate by overwriting its status.
- Deleting a committed transaction to simulate a correction.
- Treating a notification, event delivery, or projection update as proof that the source transition committed.
- Treating a timeout as proof of failure or success.
- Replaying an event as a new business command.
- Granting a permission or professional credential because a user has a particular job title.
- Treating establishment evidence, individual professional credentials, account identity, and platform entitlement as interchangeable.

### 2.3 Command idempotency identity, payload binding, and result recovery — WFC-002

Idempotency is an enforced database/API contract, not merely a client convention or a test label.

- **Scope:** each key is unique within a documented command namespace and authenticated tenant (or explicit platform/system scope), with the aggregate/resource scope included where appropriate. The operation namespace must prevent a key used for one command type from accidentally suppressing a different command. Anonymous/global keys are not permitted for tenant business commands.
- **Identity:** clients generate a stable key for one intended command and reuse it unchanged for retries of that command. The server binds the key to the authenticated principal/scope, operation identifier, target aggregate, and canonical request-payload fingerprint. The server must not trust a client-supplied tenant, actor, or fingerprint as authoritative.
- **Payload conflict:** reuse of the same scoped key with a different operation, aggregate, or payload is a conflict, not a retry. Return a stable conflict response; do not execute either a second effect or silently return the earlier result as though it matched.
- **Atomic registration:** key/fingerprint registration, authoritative transition, stored command outcome, and outbox writes must share the transaction when all are internal database effects. Enforce uniqueness with database constraints so concurrent duplicate requests cannot both execute. If a provider side effect is outside the transaction, persist the durable attempt identity before dispatch and reconcile uncertain provider outcomes using that identity.
- **Concurrent retries:** a retry racing the original command must either wait for/resolve the original durable result or receive a defined in-progress/unknown response with a retrieval path. It must not start another execution.
- **Outcome retrieval:** a client can query a scoped command-result endpoint using the original key/command reference. Retrieval rechecks caller access to the result; the response is bounded and does not expose sensitive payloads or records outside the current authorization scope.
- **Retention:** idempotency records and provider attempt references must survive for at least the maximum retry, reconciliation, dispute, and recovery horizon defined for the command class. Expiry must not allow a still-reconcilable external effect to be repeated. The horizon is a policy/configuration decision recorded per command class, not a universal short TTL.
- **Key reuse after retention:** if records are eligible for archival/expiry, an operation-specific policy must ensure that old references cannot cause a duplicate effect after the active idempotency record is removed. Financial/provider-facing commands require a durable reference or other uniqueness guard beyond a transient cache.
- **Response consistency:** return the original durable outcome (or its current safely disclosed status) for a matching retry. Do not generate a new receipt number, stock movement, payment attempt, refund, approval, or external request merely because the response is being replayed.
- **Security:** keys are not credentials and must not grant access to command results. Result lookup requires fresh authorization, scope checks, and appropriate audit.

Required tests include concurrent same-key/same-payload requests, same key with different payload, key collision across command namespaces, tenant/principal scope isolation, retry while original is processing, outcome retrieval after response loss, retention/archival boundaries, and provider ambiguity after dispatch.

### 2.4 Durable-record lifecycle, dependencies, and deletion — WFC-003

The transition register below is not a complete lifecycle inventory by itself. Each authoritative aggregate and independently retained child record must be represented in the lifecycle registry required by Specification 29 §5.6.3. The owning module defines the domain-specific state machine; the registry must connect that state machine to physical records, dependencies, retention, deletion, archive, tenant closure, migration, and restore behavior.

At minimum, every lifecycle entry identifies:
- creation and activation command, initial state, stable state IDs, allowed transitions, forbidden transitions, and terminal states;
- commit boundary and fields that become immutable;
- correction, cancellation, reversal, replacement, or supersession path after commitment;
- required child and peer records, cardinality, and closure preconditions;
- behavior when a parent, master, membership, branch, or tenant is restricted, deactivated, closed, archived, or deleted;
- retention class, legal-hold owner, archive/purge eligibility, export treatment, and privacy-request behavior;
- projection/cache/index withdrawal and rebuild rules;
- post-migration and post-restore state reconciliation, including tombstones and post-backup changes;
- acceptance tests for allowed/forbidden transitions, dependencies, non-cascade behavior, retention, and restore.

Cross-module invariants:
1. A committed child fact is not cascade-deleted because its parent/master is deactivated or closed. Preserve stable references and historical scope; restrict future operations separately.
2. A terminal closure must resolve required child workflows or explicitly record outstanding obligations, their status, owner, and safe access policy. “Closed” must not hide pending/unknown external or financial outcomes.
3. Corrections after commitment are new linked facts. Never rewrite the original actor, source time, branch, product/unit identity, or applied price/tax snapshot to match current master data.
4. Account closure, membership revocation, tenant offboarding, branch closure, public withdrawal, archive, privacy restriction, deletion, and anonymization are distinct commands with distinct scopes and authorities.
5. Legal retention of a business record does not justify retaining unnecessary personal data or active account access. Conversely, a personal-data deletion request does not automatically authorize deletion of lawful inventory, financial, audit, or transaction evidence.
6. Projection rebuild and event replay cannot restore withdrawn public content, bypass current access restrictions, resurrect deleted/restricted personal data, or create a new business effect.
7. Restore must apply authoritative post-recovery revocations, closures, privacy actions, holds, and export-grant expiries before workers, APIs, subscriptions, or projections resume.

If a dependency, terminal condition, retention rule, or deletion effect is unresolved, the affected closure/deletion transition remains disabled or in an explicit review/exception state. It must not be implemented as a database cascade or generic status update.

## 3. First-release workflow transition register

The tables below define the minimum candidate transitions for the first-release journeys. “Candidate” means the transition remains subject to the scope and policy gates in the referenced module. An omitted transition is not implicitly allowed.

### 3.1 Organization and branch

| Aggregate | From | Command / to | Required guards and effects |
|---|---|---|---|
| Organization | absent | Create → Draft | organization.manage; authenticated account; duplicate check; record creator and claimed authority; create private workspace only |
| Organization | Draft | Activate permitted management → Active | organization.manage; required workspace configuration and membership/owner invariants pass; does not assert legal establishment authorization |
| Organization | Active | Restrict capability → Restricted | platform.organization.restrict; defined capability, evidence/policy basis, reason, scope, review date; unrelated management capabilities remain available |
| Organization | Restricted | Restore capability → Active or Restricted | platform.organization.restrict; restriction-specific review passes; only reviewed capability restored |
| Organization | Active/Restricted | Suspend service scope → Suspended | platform.organization.restrict and, where applicable, platform.entitlement.manage; approved policy, scope, reason, notification and appeal path; retain records/export/legal access |
| Organization | Active/Restricted/Suspended | Begin offboarding → Closing | organization.manage; authorized request and identity/authority check; export/retention plan created |
| Organization | Closing | Close service relationship → Closed | organization.manage; authorized offboarding request and authority; operational shutdown and export/retention plan conditions met; outstanding data-disposition work items remain separately tracked; closure is not proof of purge |
| Branch | absent | Create → Draft | Organization membership and branch.manage; private setup does not imply legal operating authorization |
| Branch | Draft | Activate internal operations → Active | branch.manage; branch configuration and required internal controls pass; legal/evidence gates apply only to dependent capabilities |
| Branch | Active | Restrict / temporarily close → Restricted / Temporarily closed | branch.manage; reason, scope, effective period, open-workflow handling, notifications |
| Branch | Active/Restricted/Temporarily closed | Permanently close → Permanently closed | branch.manage; authorized decision; unresolved stock, cash, orders, records, and retention handled |
| Branch | Permanently closed | Archive → Archived | branch.manage; no open operational workflow; history remains immutable and queryable under retention rules |

Branch status and public profile publication are separate aggregates. Pausing a public profile never closes a branch; a private branch remaining active does not authorize an unlawful physical operation.

### 3.2 Membership, role, and professional evidence

| Aggregate | From | Command / to | Required guards and effects |
|---|---|---|---|
| Invitation | absent | Invite → Invited | membership.invite; inviter may delegate proposed scope; single-use token, expiry, intended identity |
| Invitation | Invited | Accept → Accepted/pending activation | membership.accept; authenticated intended invitee; show tenant/branch/role scope; acceptance is not credential verification |
| Invitation | Invited | Revoke / expire → Revoked / Expired | membership.revoke or expiry process; token unusable |
| Person account | Active / Locked | Request closure → Closure pending | account.close.request; authenticated self-request; identity verification and global dependency inventory; no tenant data deletion occurs at request time |
| Person account | Closure pending | Complete identity closure → Closed | Identity service after verified request and approved privacy/retention review; revoke all sessions/devices/recovery/API credentials and resolve all tenant memberships/grants; preserve lawful tenant facts and minimal actor attribution |
| Membership | Accepted/pending activation | Activate → Active | membership.accept; membership and minimum required scope checks; no blanket professional credential requirement |
| Membership | Active | Restrict / suspend → Restricted / Suspended | membership.restrict; defined permission/scope, reason, effective time, review path; revoke affected sessions/subscriptions promptly |
| Membership | Active/Restricted/Suspended | Revoke → Revoked | membership.revoke; authorized actor; revoke sessions, subscriptions, queued command eligibility; preserve historical attribution |
| Role grant | absent | Assign → Active grant | role.assign; assigner delegation authority; tenant/branch/resource scope; approved grant mapping |
| Role grant | Active grant | Revoke / expire → Revoked / Expired | Authorized revocation or expiry; authorization re-evaluated on every command and reconnect |
| Credential evidence | absent | Submit → Submitted | verification.evidence.submit; person, credential type, issuer, scope, dates, source/evidence reference |
| Credential evidence | Submitted | Review → Under review | Reviewer independence and verification.evidence.review |
| Credential evidence | Under review | Verify / reject / request more evidence → Verified / Rejected / More information required | Source and scope validated; rationale, reviewer, time, validity and appeal path recorded |
| Credential evidence | Verified | Expire / suspend / revoke → Expired / Suspended / Revoked | Expiry or verified source/decision; invalidate only dependent actions, not ordinary account access |

A credential transition changes eligibility only for actions whose approved policy explicitly depends on that credential. It does not automatically suspend account sign-in or unrelated management permissions.

### 3.3 Supplier and purchase order

| Aggregate | From | Command / to | Required guards and effects |
|---|---|---|---|
| Supplier | absent | Create → Draft | supplier.create; tenant scope; duplicate candidate check |
| Supplier | Draft | Activate → Active | supplier.update; required operational fields and review pass |
| Supplier | Active | Deactivate / block / review → Inactive / Blocked / Under review | supplier.update for deactivation/review or supplier.block for block; reason; prohibit configured new operations while preserving history |
| Supplier | Inactive/Under review | Reactivate → Active | supplier.update; review and authorization pass; blocked supplier requires explicit unblock decision |
| Requisition (if included) | absent | Create → Draft | requisition.create; valid organization/branch scope and product references |
| Requisition (if included) | Draft | Submit → Pending approval | requisition.submit; valid items, units, branch, quantities |
| Requisition | Pending approval | Approve / reject → Approved / Rejected | requisition.approve; threshold and separation rules; reason |
| Quotation | absent | Record → Recorded | quotation.record; supplier, source, currency, validity, terms, and quoted unit snapshot |
| Purchase order | Draft | Create → Draft | purchase_order.create; valid supplier, branch, lines, units and expected cost snapshot |
| Purchase order | Draft | Submit → Pending approval | purchase_order.submit; supplier and line validation; expected cost/unit snapshot |
| Purchase order | Pending approval | Approve / reject → Approved / Rejected | purchase_order.approve; approval threshold and requester/approver separation |
| Purchase order | Approved | Issue → Issued | purchase_order.issue; supplier channel/address and immutable issued version captured |
| Purchase order | Issued | Record acknowledgement → Acknowledged | Evidence of supplier response; does not create stock |
| Purchase order | Issued/Acknowledged/Partially received | Accept receipt effect → Partially received / Fully received | Goods receipt accepted by inventory workflow; accepted/rejected/outstanding line quantities reconciled |
| Purchase order | Draft/Pending approval/Approved/Issued/Acknowledged/Partially received | Cancel → Cancelled | purchase_order.cancel; resolve outstanding quantities and supplier communication; preserve receipts/invoices already committed |
| Purchase order | Fully received/Cancelled | Close → Closed | purchase_order.close; all line quantities resolved and required invoice/financial workflow handled under explicit closure policy |

**Important separation:** “Fully received” means physical line quantities are resolved under the receipt policy. “Closed” means the order's remaining operational and financial follow-up has been resolved under the closure policy. Receipt, invoice acceptance, payable recognition, supplier payment, and settlement are distinct aggregates/transitions.

The precise conditions for rejection, over-delivery, substitutions, backorders, invoice completion, and closure remain product/accounting decisions. Until resolved, the affected path must be disabled or routed to a controlled exception state.

### 3.4 Goods receipt and inventory

| Aggregate | From | Command / to | Required guards and effects |
|---|---|---|---|
| Goods receipt | Draft | Submit for acceptance → Pending inspection/acceptance | goods_receipt.create; source order/reference if required; item/unit and branch validation |
| Goods receipt line | Pending inspection/acceptance | Accept / reject / quarantine → Accepted / Rejected / Quarantined | goods_receipt.accept; quantity, presentation, batch/expiry, condition, evidence and category policy checked |
| Goods receipt | All lines resolved | Internal commit → Accepted/Partially accepted | The human acceptance action requires `goods_receipt.accept` and `inventory.receive`; after all lines are resolved and authorization/policy checks pass, Purchasing/Inventory invokes internal `goods_receipt.commit` with accepted-line references, expected version, and stable idempotency identity. No client endpoint or separate role grant exists for the continuation; accepted quantities and stock movements commit atomically with outbox exactly once; rejected/quarantined lines remain unavailable |

**Professional inspection boundary:** the line-level accept/reject/quarantine command is an operational receipt decision based on observed delivery facts. It is not a professional inspection or suitability attestation. If the approved action policy requires a technical-manager or pharmacy-professional inspection, the system must record that as a separate decision by the specifically authorized person, with its own evidence and current authorization check, before the affected quantity is eligible for sale. The exact operation and permission remain blocked pending qualified local review; do not infer them from `goods_receipt.accept` or `inventory.receive`. If the requirement is unresolved, retain the quantity in a non-saleable state while allowing permitted receipt capture and quarantine.
| Stock batch | Eligible | Place hold → Held | inventory.hold; reason, scope, source, actor; available quantity reduced immediately |
| Stock batch | Held | Release hold → Eligible or another restricted status | inventory.release; release authority and evidence; recalculate eligibility, do not assume saleable |
| Stock count | Draft | Record count → Count recorded | inventory.count; count scope/time/device and counted quantities; count is evidence, not stock overwrite |
| Stock count | Count recorded | Review variance → Adjustment requested | inventory.adjust.request; compare count to ledger at defined cutoff; preserve intervening movements |
| Stock adjustment | Requested | Approve/reject → Approved/Rejected | inventory.adjust.approve; reason/evidence; separation/threshold policy |
| Stock adjustment | Approved | Internal commit → Posted | Inventory invokes the internal `inventory.adjustment.commit` continuation only after a committed approval; it carries the approval reference, aggregate version, and stable idempotency identity; no client endpoint or additional role grant can bypass the approval; append one compensating movement and never overwrite the ledger |
| Branch transfer | Draft | Create → Requested | inventory.transfer.create; source/destination tenant consistency; item/unit and available quantity |
| Branch transfer | Requested | Dispatch → In transit | inventory.transfer.dispatch; atomic source availability reduction and in-transit movement |
| Branch transfer | In transit | Receive → Received / Partially received | inventory.transfer.receive; destination accepted quantity; discrepancy recorded; never duplicate availability |
| Branch transfer | Requested | Cancel → Cancelled | inventory.transfer.cancel; no dispatch committed; audit cancellation |
| Branch transfer | In transit | Resolve discrepancy → Received with exception / Disputed | Reconcile dispatched vs received; do not silently recreate missing quantity |

Batch expiry, recall, damage, disposal, returns, and valuation follow Specifications 13 and 27. No state label alone makes a batch saleable: sale eligibility is a server-side predicate over product category, batch status, dates, holds, recall, quantity, and any required authorization.

### 3.5 Sale, payment, return, and refund

| Aggregate | From | Command / to | Required guards and effects |
|---|---|---|---|
| Sale | absent | Create draft → Draft | sale.create; branch/session context; no stock/financial commitment |
| Sale | Draft | Submit validation → Pending validation | Server revalidates identity, price/tax snapshot, eligible stock, permissions, and action-specific regulated gates |
| Sale | Pending validation | Validation failure → Draft or Rejected | Return line-specific safe errors; no stock/financial commitment |
| Sale | Pending validation | Commit → Committed | sale.commit; atomic sale, line snapshots, stock issue, audit, and outbox; this does not imply payment confirmation or an unapproved accounting posting |
| Sale | Committed | Request void → Correction pending | sale.void.request; original reference, reason, affected lines; no immediate erase/reversal |
| Sale correction | Correction pending | Approve/reject → Approved/Rejected | sale.void.approve; only enabled when Specification 25's void policy gate is approved; separation, thresholds, reason, accounting treatment, and policy-version checks |
| Sale | Committed | Reflect accepted return → Partially returned / Returned | Derived from an accepted customer-return aggregate; no direct sale status mutation; stock disposition remains separate |
| Sale | Committed | Internal completion of approved void → Voided | Sales invokes the internal `sale.void.complete` continuation only against a committed approval and linked correction; it rechecks policy/version and coordinates any separately validated Inventory movement; clients cannot set the sale state directly |
| Payment | absent | Initiate → Initiated | payment.initiate; sale reference, amount/currency, method, idempotency key |
| Payment | Initiated | Await provider/customer → Awaiting action / Pending confirmation | Provider request/reference captured; no paid status |
| Payment | Pending confirmation | Confirm → Confirmed | Verified authoritative evidence; provider callback or approved manual confirmation; deduplicate and reconcile |
| Payment | Pending confirmation | Fail/cancel/expire → Failed / Cancelled / Expired | Authoritative failure/cancel/expiry evidence or reviewed manual outcome |
| Payment | Confirmed | Reverse/dispute → Reversed / Disputed | Provider/bank evidence; linked financial correction and reconciliation case |
| Return | absent | Create → Draft | customer_return.create; references original sale and line/quantity; no stock or payment effect |
| Return | Draft | Submit → Pending inspection | customer_return.submit; return reason, actor, time, source sale and eligibility window recorded |
| Return | Pending inspection | Accept / reject → Accepted / Rejected | customer_return.review; authorized review; accepted quantity and condition recorded; no automatic restock/refund |
| Return | Accepted | Complete disposition → Disposition complete | inventory.return.disposition; separate inventory decision records restock, quarantine, disposal, or other approved outcome |
| Supplier invoice | absent | Record → Recorded | supplier_invoice.record; supplier, document identity, amount/currency, lines and source evidence |
| Supplier invoice | Recorded | Match → Matching / Exception | supplier_invoice.match; compare to purchase order and accepted receipts; preserve line-level differences |
| Supplier invoice | Matching | Resolve exception → Matching or Exception resolved | supplier_invoice.exception.resolve; evidence and rationale recorded; unresolved material discrepancy blocks approval |
| Supplier invoice | Matching / Exception resolved | Approve → Approved | supplier_invoice.approve; accounting policy, authority, duplicate check, approval separation |
| Supplier invoice | Matching / Exception resolved | Dispute → Disputed | supplier_invoice.dispute; preserve dispute reason/evidence; block payable settlement pending resolution |
| Supplier invoice | Approved | Record settlement allocation → Partially paid / Paid | Only after independently confirmed supplier payment and reconciliation; never from invoice approval alone |
| Refund | absent | Request → Pending approval or Pending provider | payment.refund.request; original payment/sale, eligible amount, reason |
| Refund | Pending approval | Approve/reject → Approved/Rejected | payment.refund.approve; authority, amount and separation checks |
| Refund | Approved | Internal execution → Pending provider/cash execution | Payments invokes internal `payment.refund.execute` only after committed approval and policy revalidation; no client endpoint or separate role grant; stable idempotency identity and provider/cash reference |
| Refund | Pending execution | Confirm/fail/dispute → Refunded / Failed / Disputed | Authoritative confirmation/reconciliation; no completed label on initiation alone |

**Sale/payment separation:** the sale may be committed while its payment is pending only if the approved sales policy permits it. If policy requires payment first, the method-specific orchestration must reserve/confirm payment safely before the sale commit and handle uncertain provider outcomes without duplicate collection. The product owner and accounting/legal reviewers must approve the ordering for each enabled payment method.

A refund does not automatically reverse inventory. A returned item does not automatically produce a refund. Each transition is linked but independently authorized and reconciled.

### 3.6 Cash session and financial reconciliation

| Aggregate | From | Command / to | Required guards and effects |
|---|---|---|---|
| Cash session | absent | Open → Active | finance.cash_session.open; branch/cashier/till scope and no conflicting open session under chosen policy |
| Cash session | Active | Begin close/count → Closing count | finance.cash_session.count; stop or explicitly control new cash transactions under the selected policy |
| Cash session | Closing count | Variance found → Review required | Expected vs counted cash, movements and discrepancy recorded; no source sale rewritten |
| Cash session | Closing count | Close → Closed | finance.cash_session.close; count/review policy passes; immutable close snapshot |
| Cash session | Review required | Resolve variance → Closed or Review required | finance.reconciliation_exception.resolve; reason/evidence/approval; linked correction movement if needed |
| Reconciliation batch | absent | Create/import → Imported | finance.reconcile; source, hash, covered period, currency, actor/system and file validation |
| Reconciliation batch | Imported | Match → Matched with exceptions | Deterministic matching; duplicates/unmatched/disputed remain explicit |
| Reconciliation exception | Open | Resolve → Resolved | finance.reconciliation_exception.resolve; evidence, rationale, reviewer and linked correction where required |
| Reconciliation batch | All required exceptions resolved | Finalize → Finalized | Totals reconcile; approval and immutable source snapshot; replay is idempotent |

Whether cash sessions, expenses, supplier payments, and reconciliation are first-release capabilities remains subject to Specification 25 and accounting review. Do not expose a “close” action before its concurrency, late-arriving cash, shared till, and variance policy is defined.

## 4. Cross-module transaction ordering

The following ordering is mandatory unless a separately approved method-specific design proves a safer alternative:

### 4.1 Purchase to stock

1. Purchase order authorization does not create stock.
2. Physical goods are inspected and accepted through a goods receipt.
3. Receipt commit creates inventory movement(s) and receipt source facts atomically.
4. Invoice recording/matching and payable treatment are separate.
5. Supplier payment initiation and settlement are separate from invoice approval.
6. Discrepancies remain explicit; no silent quantity/cost adjustment.

### 4.2 Sale to payment

1. Sale draft and validation do not commit stock.
2. Sale commit and stock issue are atomic.
3. Payment state is independently authoritative.
4. A payment callback is verified, deduplicated, correlated, and reconciled before confirmation.
5. A timeout triggers lookup by original command/idempotency reference; it never justifies a second collection.
6. Refund, sale correction, and stock disposition are separate linked workflows.

### 4.3 Count to adjustment

1. Count records measured facts at a declared cutoff.
2. The system compares the count with ledger movements through that cutoff.
3. Variance becomes an adjustment request, not an overwrite.
4. Approval and posting create a linked compensating movement.
5. Concurrent movement after the count is preserved and included in reconciliation.

### 4.4 Stock-count cutoff, movement capture, and variance resolution

The implementation must select and document a cutoff mechanism per count mode before the count workflow is enabled. A cutoff is a durable boundary, not a UI timestamp chosen after counting.

- **Snapshot identity:** record the count session ID, branch/location scope, product/batch/unit scope, ledger cursor or equivalent durable movement boundary, snapshot/version, cutoff instant, and counting method. Define clock authority and precision; a wall-clock timestamp alone is insufficient if ledger ordering cannot be established.
- **Movement treatment:** every stock movement affecting the counted scope must be unambiguously classified as included in the snapshot, after-cutoff, or explicitly unresolved. A movement cannot be applied both to the baseline and as a post-cutoff delta.
- **Counting mode:** where a physical count is conducted while operations continue, the system must use a proven movement-aware method (such as a versioned ledger cutoff with explicit post-cutoff delta reconciliation) or a controlled movement freeze. A freeze must identify affected operations and enforce the freeze server-side, not merely display a warning.
- **Multiple count submissions:** record independent observations and corrections as new evidence; do not overwrite prior counted values. The count review must resolve duplicate, conflicting, unit-mismatched, or incomplete observations.
- **Stale or incomplete count:** if the cutoff cannot be reconstructed, movement ordering is ambiguous, scope changed, or required evidence is missing, mark the count unresolved and require a new count or controlled review. Do not post an inferred adjustment.
- **Variance posting:** approved adjustments must reference the count snapshot and resolved calculation, retain the baseline and post-cutoff movements, and append a compensating movement only for the reconciled variance. The posting transaction must revalidate aggregate versions and relevant movement boundaries; stale approvals fail closed and return for review.
- **Tests:** concurrent sale/receipt/transfer/hold/return during count; cutoff-boundary movement; duplicate movement; movement replay; conflicting count observations; unit conversion change; stale approval; partial scope; and inability to reconstruct the cursor.

### 4.5 Cash-session close cutoff and late movement handling

Cash-session close must define a durable cutoff for cash-affecting movements and control the till/session during counting. The exact shared-till and cashier attribution policy remains an operational decision; the invariants below are mandatory for any selected policy.

- **Close initiation:** transition to Closing count establishes a server-enforced cutoff/close epoch or equivalent. Every cash-affecting transaction must resolve to the active session and be classified before or after that boundary.
- **In-flight transactions:** the system must prevent a transaction from being accepted into a session after its close boundary without explicit policy. In-flight operations must be resolved, safely rejected, or attributed to a new/exception session; they cannot silently appear in a finalized snapshot.
- **Snapshot:** persist expected cash calculation, included movement IDs/cursor, counted cash evidence, currency, actor, session version, cutoff boundary, and variance. Reconstructability must not depend on a mutable report or cache.
- **Concurrent close:** only one close attempt against a given session version may succeed. A stale attempt must reload and re-review; it cannot overwrite a newer close/review state.
- **Late movement:** if a cash movement is discovered or recorded after the cutoff, it must not mutate the closed snapshot. Record a linked late-movement exception and use an approved correction/reconciliation path; never reopen or rewrite the closed session implicitly.
- **Shared till:** where shared tills are permitted, the implementation must define session ownership, concurrent cashier attribution, and which cash movements can be included. If those semantics are unresolved, shared-till close is disabled.
- **Tests:** simultaneous sale/cash movement and close, movement after cutoff, late provider/manual cash evidence, duplicate close, stale close version, shared-till contention, variance correction, and recovery/replay.

### 4.6 Purchase-order quantity resolution and closure evidence

Before implementing PO receipt, cancellation, fully-received, or closure logic, line quantities must be represented using an approved unit-conversion snapshot and a quantity-resolution ledger or equivalent immutable record. Each line must reconcile ordered quantity to accepted, rejected, cancelled, and remaining/unresolved quantities under the approved policy; over-delivery and substitutions cannot be absorbed by editing the original ordered quantity. Receipt corrections and supplier agreements must be linked evidence.

- Partial receipt is a durable line-level fact and may coexist with later receipts.
- Rejected quantity is not accepted stock and does not silently satisfy an order; its resolution (replacement, cancellation, supplier return, or dispute) is explicit.
- Over-delivery is quarantined or routed to exception review until the policy and approval permit acceptance; it cannot automatically increase ordered quantity.
- Cancellation preserves all committed receipt, invoice, and payment facts and resolves only the remaining quantity/workflow under the approved policy.
- “Fully received” and “closed” remain separate: closure requires quantity resolution plus defined outstanding commercial/financial follow-up, or explicit documented exceptions allowed by policy.
- Concurrent receipts for the same PO line must be serialized or protected by conditional quantity/version enforcement so the aggregate accepted quantity cannot exceed the policy-authorized amount. The server revalidates outstanding quantity at commit, not only at draft or inspection time.
- Tests cover simultaneous receipt commits, split receipt, rejected/replaced goods, over-delivery, unit conversion snapshot, cancellation after partial receipt, unresolved invoice/payment, duplicate receipt, and stale PO version.


### 4.7 Cumulative return/refund reservation and compensation boundary

Specification 14 §9.2 defines the sale-domain policy. This shared contract makes its concurrency and recovery requirements mandatory for every implementation:

- The sale-line aggregate is the authority for original committed quantity and linked void/correction quantities. The return aggregate owns return review, physical custody evidence, and accepted return quantities. Inventory owns the resulting disposition and stock movement. Payment owns refund requests, reservations, provider attempts, confirmation, reversal, and dispute. Finance owns any approved accounting adjustment/posting. No aggregate may infer another aggregate's completion.
- Before accepting a return quantity or refund amount, create or atomically establish a durable reservation against the exact original sale line or payment, with a stable command identity and expected aggregate version. The reservation and its uniqueness/remaining-capacity enforcement must be protected by database constraints, row/key locks, or conditional updates proven under concurrent execution.
- Pending or unknown return/refund operations consume eligible capacity until an authoritative terminal transition. Failure/cancellation releases capacity only through a committed transition. Provider timeout is unknown, not a release condition.
- A refund against split tender must allocate to the exact original payment records. The total cannot exceed confirmed eligible funds for each payment after prior confirmed refunds and active reservations. Reallocation is explicit and audited.
- Void, return, refund, payment reversal, stock disposition, and financial correction are linked compensations, not interchangeable effects. A parent correction can be displayed as complete only when all child operations required by its approved policy have reached their defined terminal success state; otherwise expose partial/pending/failed/disputed/unknown status and the outstanding child references.
- A reversal is a new fact linked to the exact original operation. It does not delete the original, automatically restore stock, or automatically reopen refund capacity. Any capacity restored after a refund reversal, chargeback, or recovered payment requires authoritative evidence and an explicit policy transition.
- Projection rebuild, event replay, and disaster recovery must reconcile reservation records with original sale/payment facts and provider evidence before allowing new capacity to be consumed. Do not reconstruct missing reservations by guessing or blindly retrying external refunds.

Required concurrency/recovery evidence includes two requests racing for the final eligible return quantity; two refunds racing for the remaining captured amount; split-tender allocation contention; timeout after reservation commit; timeout after provider execution; provider refund success with internal response loss; refund reversal/chargeback after recovery; partial void with one child operation unknown; and replay of all resulting outbox/inbox events. Every case must prove no duplicate stock or monetary compensation and a recoverable durable outcome.


## 5. API, permission, event, and audit traceability — WFC-004

Specification 29 defines the API operation inventory. Before an operation is implemented, its contract must additionally identify:

| Traceability element | Required record |
|---|---|
| UI/workflow action | Workflow and step identifier |
| API command/query | Stable operation ID and request/response schema |
| Aggregate transition | Aggregate type, from-state, to-state, expected version |
| Permission | Canonical identifier(s), role grant, tenant/branch/resource scope |
| Guard | Business and evidence checks; credential dependency only for the specific regulated action |
| Transaction | Authoritative writes, atomic boundary, unique constraints and idempotency key |
| Event | Versioned event type, producer, aggregate version, payload classification and consumers |
| Audit | Actor, time, reason, policy version, before/after, correlation and source command |
| Failure/recovery | Stable error, pending/unknown outcome, retry, reconciliation, compensation and operator action |
| Tests | Allowed, denied, stale version, duplicate, concurrency, timeout, replay, cross-tenant and recovery |

A row in this matrix is the minimum operation-level traceability record, not a substitute for requirement-level traceability. Each implemented operation must also be linked to its source requirement IDs and versions, accountable requirement owner, acceptance-test IDs, verification method, evidence artifact/run IDs, result, and current status. A test name without a stable test ID and recorded execution result is not verification evidence.

### 5.0.1 Requirement-to-verification traceability

Before implementation begins for a requirement, maintain a traceability entry with these fields:

| Field | Required content |
|---|---|
| Requirement identity | Stable requirement ID, version, source specification/section, and exact requirement statement or controlled reference |
| Accountability | Named requirement owner and implementing module/service owner; approval authority where the requirement requires a decision |
| Applicability | In-scope, conditional, deferred, or not applicable; rationale and the exact capability/environment/scope affected |
| Design linkage | Workflow/action, API operation ID, permission/guard, authoritative data owner, state transition, event and deployment/release gate references as applicable |
| Acceptance criteria | Observable pass/fail outcomes, including negative and boundary conditions; no criterion may depend only on subjective wording such as “works correctly” |
| Verification method | Unit, property, integration, contract, security, accessibility, performance, recovery, operational, or user-acceptance method, as applicable |
| Verification evidence | Stable test-case ID, suite/version, execution ID, environment/build digest, timestamp, result, artifact/log reference and verifier |
| Disposition | Pass, fail, blocked, not run, or accepted exception; unresolved failures remain visible and cannot be counted as passed |
| Change linkage | Requirement version and affected test/design versions; a changed requirement invalidates stale verification until impact review and re-execution are recorded |

Every in-scope normative requirement must have at least one acceptance criterion and a verification method before its dependent capability can pass a release gate. High-impact requirements must include negative, boundary, failure, and recovery cases where relevant. Conditional requirements must identify the condition that activates them. Deferred requirements remain visible in the traceability register and must map to an explicit disabled/excluded capability or a safe interim restriction. A not-applicable classification requires a rationale and reviewer; it must not be used to hide an unresolved requirement.

Coverage is measured by requirement IDs and versions, not by the number of tests or the percentage of lines covered. Report separately: total requirements; applicable/in-scope; deferred; conditional; not applicable; verified passed; failed; blocked; and not run. A requirement with no test, no recorded run, stale evidence, or an unresolved failed result is not verified. Test execution does not itself approve a product, legal interpretation, risk exception, or release gate.

When a requirement changes, the traceability review must identify affected workflows, permissions, data ownership, APIs, events, physical records, migration/recovery behavior, documentation and tests. Preserve prior versions and results; do not rewrite historical test outcomes as if they verified the new requirement.

### 5.0.2 Cross-cutting workflow requirement register

The identifiers in this subsection apply only to the shared workflow, command, audit, event, authorization, and recovery controls in this specification. They are distinct from the operation IDs defined in Specification 29 and do not create, approve, or activate any domain-specific capability.

| Requirement ID | Normative scope | Specification 29 linkage | Accountable owner | Implementing owner | Verification and evidence status |
|---|---|---|---|---|---|
| WFC-001 | §2: every authoritative transition is a guarded server-side command with scope, permission, concurrency, atomicity, audit, durable result, and defined failure behavior | §4.9 API conventions; §5.7 database constraints and concurrency | Architecture/product owner — appointment pending | Owning service/module engineering owner — assignment pending | Negative and concurrency tests required; stable test IDs and execution evidence not assigned; not verified |
| WFC-002 | §2.3: idempotency identity, payload binding, concurrent retry handling, durable outcome retrieval, and retention | §5.7 idempotency constraints; §6 transactional outbox | Architecture/data owner — appointment pending | API and persistence owners — assignment pending | Same-key, conflicting-payload, concurrent-retry, timeout-after-commit, and retention tests required; stable test IDs and execution evidence not assigned; not verified |
| WFC-003 | §2.4: durable-record lifecycle, dependency, correction, retention, deletion, and restore invariants | §5.6.2–§5.6.5 physical/lifecycle registries; §5.8 schema-lock gate | Data/privacy owner — appointment pending | Data-owning module owners — assignment pending | Lifecycle registry and dependency/recovery negative tests required; stable test IDs and execution evidence not assigned; not verified |
| WFC-004 | §5 and §5.0.1: operation-level contracts must link to source requirements, ownership, acceptance criteria, tests, and current evidence | §4.9 API inventory; §5.0.1 of this specification | Product/architecture governance owner — appointment pending | Each operation's owning module — assignment pending | Bidirectional requirement-to-operation coverage review required; stable reconciliation/test IDs and execution evidence not assigned; not verified |
| WFC-005 | §5.2: audit provenance, actor/scope attribution, atomic success evidence, and recovery integrity | §17 audit persistence, integrity, and provenance | Security/audit owner — appointment pending | Platform persistence and owning service owners — assignment pending | Atomicity, provenance, integrity-gap, and recovery tests required; stable test IDs and execution evidence not assigned; not verified |
| WFC-006 | §5.3: stable event identity, aggregate version, causal ordering, replay, and consumer deduplication | §18 event identity, ordering, delivery, and replay | Event-platform owner — appointment pending | Producer and consumer service owners — assignment pending | Duplicate, gap, replay, ordering, and side-effect atomicity tests required; stable test IDs and execution evidence not assigned; not verified |
| WFC-007 | §6: failure, timeout, unknown outcome, retry, reconciliation, and restore behavior | §5.4 projection/rebuild; §6 outbox/realtime; §10 deployment; §12 testing | Reliability/operations owner — appointment pending | Platform operations and owning service owners — assignment pending | Failure-injection and recovery exercises required; stable test IDs, environment/build digest, and execution evidence not assigned; not verified |

**Identifier boundary:** WFC-001 through WFC-007 identify shared requirements only. Specification 29 operation identifiers remain authoritative for individual API operations. Specification 11 NFR identifiers and Specification 12 PDC identifiers remain authoritative for their respective cross-cutting requirements. No identifier in this table substitutes for a domain requirement, an approved decision, a named owner appointment, or a recorded verification result.

**Closure rule:** these rows remain unverified until owners are appointed, exact applicability and acceptance criteria are recorded, stable test-case IDs are assigned, and results are tied to a specific build and environment with evidence artifacts and a verifier. A linked section, proposed test, or documentation commit alone is not a passing result.

### 5.1 Event names are not state transitions

Events describe committed facts, not requested intentions. For example:
- `PurchaseOrderApproved` is emitted only after approval commits.
- `GoodsReceiptAccepted` is emitted only after accepted receipt quantities and stock movements commit.
- `SaleCommitted` is emitted only after the sale/stock transaction commits.
- `PaymentConfirmed` is emitted only after authoritative payment evidence passes validation.
- `CashSessionClosed` is emitted only after close and required variance handling commit.

Commands such as “approve”, “receive”, and “confirm” are not events. Rejected commands may produce security/audit records, but must not publish a success domain event.

### 5.2 Audit provenance through transition and recovery — WFC-005

The audit row in the traceability matrix is governed by Specification 10 §17 and implemented under Specification 29 §17; Specification 24 §15 makes it mandatory across module boundaries. For every transition, the implementation must preserve typed actor identity, tenant/branch and target scope, authorization decision/policy version, command and idempotency identity, aggregate version before/after, reason/evidence references, recorded and effective/source times, correlation/causation chain, and resulting audit/domain-event/outbox references. Where a field is not applicable, the event contract states why.

A transition's success audit record, idempotency outcome, authoritative state writes, and outbox intent commit atomically. A rollback cannot leave a success audit fact. A rejected or denied command may create a separately classified security event but cannot create a success transition event. Human approval and the internal continuation must remain linked without replacing the approver with a worker identity or attributing the worker execution to a fictitious human.

Unknown outcomes are resolved through the original command identity and stored result; retries do not create duplicate success audit facts. A correction, reversal, replay, migration, or recovery creates a new linked record and preserves the original transition, actor, scope, effective time, and evidence. Provider source time is never substituted for server receipt/commit time. Aggregate version and explicit causation establish causal order; wall-clock timestamps alone do not.

Recovery readiness must verify audit sequence/integrity evidence, required source-to-audit and source-to-outbox links, actor/scope attribution, legal holds and privacy restrictions, and absence of duplicate outcomes before events or workers resume. Any unexplained gap, broken causal link, or integrity-checkpoint failure is a recovery exception; do not fabricate missing history or silently waive the affected workflow's evidence requirement.

### 5.3 Event identity and causal ordering at workflow boundaries — WFC-006

Every event emitted by a transition must reference the exact committed source transition and carry a stable event ID, producer, tenant/branch scope, aggregate identity/version, event ordinal where needed, schema version, correlation/causation chain and recovery epoch. Event IDs and aggregate sequence positions are committed atomically with the authoritative transition and outbox intent. A payload hash is an integrity check, not a substitute for stable identity.

For a transition that emits multiple events, the contract declares the complete event set and deterministic ordinal or equivalent sequence. Consumers must not mistake a second event at the same aggregate version for a duplicate of the first, nor apply a later version while an earlier required event is unresolved. Broker acknowledgement, delivery status, consumer completion and business completion are distinct states.

A consumer's deduplication record and local side effect commit atomically. For external side effects, a stable attempt and pending/unknown outcome are persisted before dispatch and reconciled before retry. Replaying a domain event updates a derived consumer/projection only; it is never a new business command and cannot repeat the source operation.

Snapshot/reconnect behavior must establish a gap-free watermark: concurrent committed changes appear in the authoritative snapshot or in replay strictly after its watermark. A cursor is scope-bound and cannot be reused across tenants, branches, subscriptions, environments or incompatible projection generations. On a missing sequence, expired cursor, incompatible schema or unprovable handoff, defer and reconcile or fetch a fresh authoritative snapshot; do not advance as if no change occurred.

Recovery must fence stale publishers and consumers by epoch/lease before publication or mutation, reconcile outbox events with transport evidence and consumer inbox outcomes, and rebuild from the authoritative outbox when broker offsets are not trustworthy. Conflicting event identity, unexplained sequence gaps, or uncertain side effects remain quarantined until resolved through authoritative evidence.

### 5.4 Event acceptance tests

- Concurrent writes during snapshot creation produce a complete snapshot-plus-replay result with no missing committed transition.
- A transition emitting multiple events preserves all event ordinals and consumers apply each required event once.
- A missing aggregate version or ordinal prevents cursor advancement until resolved.
- A duplicate event around consumer commit cannot repeat the consumer's local side effect.
- A consumer with an external effect and lost response reconciles the original attempt rather than issuing a second effect.
- Stale publisher/consumer leases and recovery epochs are rejected before publish or apply.
- A cross-tenant or revoked-scope cursor cannot retrieve event data.
- Event ID/payload conflicts, poison messages and schema incompatibility are quarantined with durable operator evidence.
- Restore from broker positions ahead of or behind the authoritative outbox rebuilds consumer state without duplicating stock, financial, payment or notification effects.
### 5.5 Authorization freshness at delayed transition boundaries

A workflow's initial authorization decision is evidence for accepting that command; it is not an indefinite authority to execute future transitions. Before every delayed approval continuation, queued worker mutation, scheduled action, retry, dead-letter redrive, offline command execution, or provider dispatch, revalidate the current actor/service authority, tenant/branch/resource scope, approval validity, policy version, relevant establishment/professional evidence, aggregate version and active recovery epoch.

The workflow contract must declare the authorization serialization boundary for each consequential transition. If membership/grant revocation commits before the protected transition's authoritative boundary, the stale-authorized transition is denied. If the business transition commits first, it remains a valid historical fact; later access or compensation is separately authorized. A previously approved request does not survive revocation or a material policy/evidence change unless its specific approval policy explicitly defines a still-valid, independently authorized continuation.

Workers use their own narrow service identity and preserve the initiating human, command and approval references for attribution. They do not inherit human permissions. If the initiating actor's authority is revoked before execution, the workflow follows its declared reject, cancel, or fresh-review path; it cannot silently substitute a different actor. Already-dispatched provider effects are reconciled and any compensation is a new authorized command.

Recovery must restore authoritative membership/grant/policy versions and apply post-recovery revocations before workers, publishers, subscriptions, or protected commands resume. Stale authorization caches, sessions, signed capabilities and queue messages must be invalidated or fenced by the current security/recovery epoch. If the current authority cannot be established, the affected mutation remains blocked while safe drafts and unrelated private management remain available where possible.

Every high-impact transition test suite must include revocation racing with commit, stale approval continuation, worker retry after role change, offline command after membership revocation, provider dispatch uncertainty, cache/session invalidation, and restore with post-backup revocation changes.



### 5.6 Privacy-control version and recovery ordering

Specification 22 §16.10 defines the authoritative privacy-control state and the serialization rules for concurrent rights decisions and writes. Specification 29 §5.4.1 defines enforcement in projections and derived systems; Specification 26 defines post-restore reconciliation. This workflow contract makes those rules testable at delayed transition boundaries. A workflow must carry the applicable privacy-control version alongside its command identity, tenant/branch/resource scope, authorization evidence and recovery epoch. The workflow's initial acceptance does not grandfather an older privacy decision.

Before a delayed transition commits, an irreversible deletion/restriction action executes, or a derived artifact becomes visible, the executor must compare its bound privacy-control version with the current authoritative version for the affected scope. If the version is stale, unavailable, conflicting, or cannot be proven current, the transition pauses in a safe review/reconciliation state. It must not continue using cached state, an old job payload, a pre-restore snapshot, or a stale event cursor. This check is independent of ordinary user authorization: both must pass.

The state machine must distinguish:
- **Blocked pending current control:** authoritative control state cannot be read or verified; no affected mutation or disclosure proceeds.
- **Superseded:** a newer restriction, deletion, hold, correction, or release decision exists; the old work item cannot overwrite it and must return for authorized reconciliation.
- **Ready under current control:** the executor has verified the current version and the exact scope/action remains authorized.
- **Executed, verification pending:** the action crossed its irreversible boundary, but independent outcome verification is incomplete.
- **Verified terminal outcome:** the action and all required downstream targets have verified outcomes; an acknowledgement or queued job alone is insufficient.

A restore or replay must first recover the independent privacy-control checkpoint and reconcile all post-recovery changes. Only then may it rebuild affected workflow queues, re-evaluate pending transitions, and release APIs, workers, subscriptions, projections, or exports. If the control checkpoint is stale, incomplete, or conflicts with restored records, the affected workflow remains fenced; unrelated capabilities may continue only where isolation is demonstrably preserved. Reconciliation must be idempotent and must not reset retention clocks, erase prior outcomes, or recreate content already lawfully removed.

**Additional acceptance tests:**

86. A delayed job created under privacy-control version N cannot execute after version N+1 supersedes its scope or action; it enters the documented reconciliation state.
87. A job cannot mark a deletion, restriction, or export-withdrawal item complete using a stale control version, even if its ordinary user authorization remains valid.
88. A restore with a privacy-control checkpoint older than the latest independently recorded decision keeps affected APIs, workers, subscriptions, projections and exports fenced until reconciliation succeeds.
89. A privacy-control checkpoint with a sequence gap, regression, conflicting decision, or unverifiable provenance blocks affected transitions and creates an owned recovery task.
90. A replayed workflow event cannot re-open a completed rights-request item, reactivate a removed record, or publish an artifact under a superseded control version.
91. A hold or correction committed while a destructive job is queued is observed before the irreversible boundary; the worker pauses rather than applying the obsolete instruction.
92. A control-state outage blocks only the affected privacy-sensitive transition or disclosure path; it does not authorize broad fail-open behavior or unnecessarily disable unrelated, demonstrably isolated operations.

The implementation traceability matrix must link these tests to Specification 22 §16.10, Specification 26's post-restore control-evidence tests, and Specification 29 §5.4.1. Each enabled delayed workflow must identify its control lookup, serialization boundary, stale-version outcome, recovery fence, and evidence record; a generic background-job test is not sufficient.

## 6. Failure, timeout, and recovery contract — WFC-007

| Failure point | Required behavior |
|---|---|
| Validation fails before transaction | No authoritative state change; return field/resource-specific safe errors |
| Permission/credential revoked before execution | Deny at execution; preserve draft; record denied attempt where policy requires |
| Concurrent update wins | Reject stale expected version; caller refreshes and explicitly resolves |
| Database transaction rolls back | No partial authoritative records or outbox event; retry only with same idempotency identity |
| Commit succeeds but response is lost | Resolve original command outcome; do not submit a new command |
| Outbox publish fails | Source transaction remains committed; retry publication and alert on lag |
| Consumer receives duplicate | Deduplicate by stable event ID and aggregate version |
| Consumer receives out of order | Detect version gap; defer/reconcile; do not apply stale projection |
| Provider request times out | Mark outcome unknown/pending; query provider/reconciliation path before retrying side effect |
| Provider callback is invalid | Reject/quarantine; no payment state change; security/operations alert as appropriate |
| Provider confirms but internal processing fails | Preserve provider evidence; retry idempotent internal processing; reconcile before customer-facing completion |
| Projection/search update fails | Source fact remains authoritative; mark projection lag and rebuild/reconcile |
| Worker crashes during processing | Resume from durable checkpoint/inbox/outbox; no repeated business effect |
| Restore/replay follows disaster | Reconcile external side effects and revalidate authorization/idempotency; never blindly replay all commands |

Unknown outcomes must be represented explicitly. Do not map unknown to failed, paid, received, refunded, or completed merely to simplify the UI.

## 7. Approval and separation-of-duties policy

The canonical permission identifiers in Specification 18 are necessary but not sufficient. For every enabled approval transition, record:
- requester permission and approver permission;
- whether the same person may request and approve;
- thresholds by amount, quantity, category, or risk;
- single-person branch exception, if any, and compensating review;
- re-authentication requirements;
- required reason and evidence;
- delegation authority and expiry;
- action-specific professional credential or establishment evidence, if legally required;
- audit and appeal path.

No generic “manager can approve everything” policy. No role may self-grant higher authority. An owner may manage ordinary platform configuration without automatically receiving regulated professional authority.

## 8. Decisions still open — do not invent

| Decision | Owner/evidence | Safe interim behavior |
|---|---|---|
| First-release sale/payment ordering per method | Product owner, payment provider, accountant, legal review | Do not enable the method until specified |
| Whether unpaid/part-paid sales are allowed | Product owner and accountant | No assumed receivable or silent paid status |
| PO rejection, revision, substitution, and closure rules | Pharmacy field research and product owner | Keep unsupported transition disabled |
| Partial receipt and over-delivery acceptance policy | Pharmacy operators and accounting | Quarantine/exception; no silent acceptance |
| Cash session concurrency/shared till/late cash policy | Pilot workflow research and accountant | Do not claim reliable cash close until resolved |
| Adjustment thresholds and single-person approval exception | Pharmacy research and product owner | Require conservative approval; no self-approval |
| Return/refund eligibility and timing | Product owner, accounting and regulatory review | Do not auto-refund or restock |
| Credential and establishment gates by product/action | Qualified Ethiopian legal/regulatory review | Gate only the exact unreviewed regulated action |
| Reconciliation matching tolerances and final approval | Accountant and provider/bank evidence | Leave unmatched/disputed |
| Organization suspension and service restriction policy | Product owner, contract and legal review | Preserve required access, export and records |

An unresolved decision may remain open during discovery. It must not be implemented as an undocumented default. The corresponding capability is excluded, disabled, or restricted to a safe exception path until the decision is approved.

## 9. Acceptance-test matrix

For every transition in Section 3, automated tests must include the applicable cases:

1. Valid transition from each permitted source state.
2. Invalid transition from every other state.
3. Missing, expired, revoked, or out-of-scope permission.
4. Cross-tenant and cross-branch resource reference.
5. Required professional credential absent, expired, suspended, or out of scope—only for the dependent action.
6. Required establishment evidence absent/expired—only for the dependent capability.
7. Missing required reason, evidence, or approval.
8. Requester attempts prohibited self-approval.
9. Duplicate command with same key and same payload.
10. Same key reused with a different payload.
11. Concurrent commands using the same aggregate version.
12. Timeout before commit and timeout after commit.
13. Outbox publish failure, duplicate delivery, ordering gap, replay.
14. Provider timeout, duplicate callback, forged callback, late reversal, and disputed settlement where applicable.
15. Correction/reversal preserves original records and links all compensating effects.
16. Audit and notifications reflect the committed result, not the requested action.
17. Projection failure does not corrupt source facts.
18. Offline queued command is rejected safely after permission, membership, credential, or state changes.
19. Export and retention preserve required history and respect privacy scope.
20. Restore/recovery does not duplicate external or internal side effects.
21. Parent/master deactivation or closure does not cascade-delete committed child facts or their audit/provenance references.
22. Terminal closure is blocked while required child workflows remain pending/unknown, unless an approved exception explicitly records the outstanding obligation, owner, and safe access policy.
23. Archive, privacy deletion/anonymization, projection withdrawal, and source-record correction execute as distinct operations with distinct audit and retention effects.
24. Restore applies post-recovery closure, deactivation, legal-hold, privacy, and dependency changes before reopening affected workflows.
25. A retained historical record remains queryable only under its current scope and retention policy, without reopening operational write access.

26. A retention schedule change creates a new version, preserves the previous decision/evidence, and does not reset the trigger for an existing record.
27. A tax-record expiry calculation uses the applicable declaration filing date and the longer governing statutory period, with proceedings/holds extending only the covered records.
28. A scoped hold prevents deletion of its covered records but does not prevent eligible deletion of unrelated personal data or unrelated tenant records.
29. Batch exhaustion, supplier archival, branch closure, and tenant offboarding do not delete linked evidence while an approved retention dependency remains.
30. A restored record whose retention period expired after the recovery point is not returned to ordinary access pending the approved retention decision and purge/review outcome.
31. A deletion/anonymization job cannot claim completion while required replicas, derived copies, processor targets, or object versions remain unverified.
32. Operational receipt acceptance and stock posting cannot satisfy a separately required professional inspection or technical-manager attestation; when that requirement is unresolved or evidence is absent, expired, revoked, or out of scope, affected quantities remain non-saleable and ordinary delivery capture remains available.
33. Where separation is required, a supplier-payment initiator cannot confirm/reconcile the same payment, a manual payment initiator cannot confirm their own receipt, a refund requester cannot approve that refund, and a supplier-invoice requester cannot approve that invoice; owner status does not bypass the rule.
34. `finance.read`, `payment.read`, and `finance.sensitive_payment_data.read` return only their approved field sets; none grants export, and `finance.export` excludes sensitive payment/bank/provider fields unless a separately approved export policy explicitly authorizes them.
35. A cashier cannot close their own session by default; any enabled exception enforces its versioned thresholds and evidence policy, preserves opener/counter/closer/reviewer attribution, and leaves variance review and settlement reconciliation as distinct outcomes.
36. A closed cash session with unresolved variance or unsettled provider/bank evidence is not reported as independently reviewed or reconciled; late movements and post-cutoff corrections are linked without rewriting the immutable close snapshot.
37. A support operator cannot approve their own tenant-data access; the grant is denied without an independent approver, exact case/tenant/resource/action scope, purpose, expiry and audit identity, and case closure or revocation invalidates active sessions and queued work.
38. A branch-A-only export request cannot include branch B through filters, joins, attachments, aggregate totals, cached artifacts or download-grant reuse; the manifest records the exact authorized branch set and download rechecks current scope.
39. A workspace ownership transfer cannot commit without current-owner re-authentication, verified successor identity/authority, explicit successor acceptance bound to the request version, and any required independent review; a delegated manager, support operator, requester, or successor cannot bypass the required approval separation.
40. A completed ownership transfer atomically advances the tenant security version, revokes former-owner authority and stale sessions/devices/subscriptions/export grants/queued commands, preserves prior actor attribution, and grants the successor only the approved tenant-owner control set; no professional or establishment authority is inherited.
41. A sole-owner recovery request supported only by an email, mailbox/phone possession, payment evidence, or knowledge of tenant data cannot change ownership; disputed or insufficient evidence leaves the transfer on hold, and support cannot approve and execute the same recovery or edit the owner field.
42. Permanent branch closure is blocked until the closure manifest accounts for inventory/custody, cash sessions and variances, provider/payment uncertainty, sales/returns/refunds, purchase orders/receipts/invoices/payables, staff/devices, integrations/public projections, exports/attachments, retention and legal holds; any approved exception remains an explicit owned obligation, not a completed outcome.
43. A permanently closed branch cannot accept ordinary new operational transactions; only explicitly authorized closure/reconciliation/legal-record operations remain available. Historical branch identity and transaction attribution remain immutable, and stock movement to another branch requires the Inventory transfer workflow rather than changing branch ownership in place.
44. Platform break-glass cannot be activated through an ordinary support grant or merely by holding platform.security.admin; it requires the dedicated platform.break_glass.activate permission, an active incident, named commander, necessity record, exact scope, short expiry, immediate alert, immutable operator attribution, and independent post-use review.
45. If break-glass cannot enforce exact resource scope, preserve operator identity, alert the accountable security/operations owner, or persist audit evidence, activation is denied and a safer recovery method is required; break-glass never authorizes customer ownership transfer or bypass of tenant isolation.

46. A subscription payment failure or dispute changes only the versioned billing/entitlement state permitted by the approved agreement; it cannot directly mark the tenant fraudulent, suspend legal/credential eligibility, erase records, or revoke unrelated memberships.
47. An entitlement downgrade/expiry cannot silently delete tenant data or change historical transactions; the system applies only named capability restrictions and preserves the approved lawful read/export/retention path, with customer notice and effective-time evidence.
48. A platform entitlement administrator cannot approve professional credentials, establishment evidence, customer ownership, or tenant-data access merely by holding platform.entitlement.manage; each decision uses its separate authority and workflow.
49. A security, legal, credential, establishment, abuse, or billing restriction is applied only to its approved scope and capability set; the decision records evidence, authority, effective time, review/expiry, notice and appeal path, and does not silently broaden to unrelated branches or management functions.
50. Tenant offboarding cannot begin destructive execution until requester authority and tenant identity are verified; it creates a per-system/per-record-class manifest for operational dependencies, exports, retention, holds, processors, backups and recipient copies.
51. Closing the service relationship does not claim that all data has been deleted. Outstanding retention, legal-hold, processor, backup-expiry and deletion work items remain visible with owners and review triggers; the tenant cannot be reported fully purged until required targets are verified or a documented lawful exception applies.
52. A tenant export is bound to an explicitly verified recipient, scope, purpose, format and expiry; checksums/counts and delivery evidence are recorded, and a failed/incomplete export cannot be represented as delivered or used to skip lawful retention duties.

53. A person-level account closure disables authentication globally and resolves all active sessions, devices, recovery/API credentials, memberships and delegated grants across tenants; it does not cascade-delete tenant-owned business facts or alter historical actor attribution.
54. A tenant administrator's membership revoke cannot disable the person's global account, inspect unrelated tenant memberships, or delete platform-held identity data; revocation affects only the named tenant/branch scope.
55. A branch-only restriction or closure cannot silently suspend the entire tenant, while a tenant-wide suspension cannot be inferred from a branch status or billing/entitlement event; scope widening requires a separate authorized, evidenced decision.
56. Platform organization restriction and entitlement administration operate only on control-plane metadata and named capabilities; they cannot read/export/impersonate/mutate tenant business data without an independently approved exact-scope support or break-glass grant, and the grant requester cannot approve it.
57. Account security lock, voluntary account closure, permanent identity closure, membership revocation, and privacy deletion/anonymization are distinct transitions with separate authorities, reversibility, record-class outcomes and evidence; restore/replay cannot reactivate revoked credentials or memberships.

**Tests 58–60 are future-capability acceptance conditions only. They do not authorize real-world legal-entity or establishment relationship mutation in the private first release; Specification 29 §4.9.2 keeps that workflow disabled until its regulatory and authorization gates are approved.**

58. A legal-entity, establishment, licence-holder, operator, representative, or tenant-association change is recorded as a versioned effective-dated relationship with evidence, authority, independent review where required, and an explicit capability impact; it does not change Pharmalink workspace ownership by implication.
59. A Pharmalink workspace ownership transfer cannot satisfy or substitute for a real-world pharmacy sale, legal-entity change, establishment licence transfer, or operator change; the separate relationship workflow remains unchanged unless independently verified and approved.
60. A disputed, future-dated, expired, or unverified establishment relationship cannot enable dependent actions before the approved effective time; changing the relationship does not reassign historic stock, sales, financial records, actor attribution, or branch identity.
61. A branch-scoped export cannot disclose other branches or infer a broader tenant export; a personal data access response cannot disclose unrelated tenant business records or third-party personal data; accounting export remains limited to its approved dataset and purpose.
62. A migration/transfer package requires verified source authority and destination recipient, legal/purpose review, exact dataset and snapshot boundary, schema/mapping version, provenance, checksums and reconciliation; importing it creates distinguishable destination records and never rewrites historical source ownership.
63. A tenant continuity export, branch export, personal data response, accounting package, and migration/transfer package cannot be represented as interchangeable deliverables; each enforces its profile-specific scope, field policy, recipient, authorization, manifest and completion evidence.

64. A workspace owner, subscription payer, tenant export permission, or destination administrator cannot by itself authorize disclosure of every record in a portability package; the source controller/record owner and applicable representative authority are verified per dataset and purpose, and destination acceptance is recorded separately.
65. A business sale, branch handover, workspace ownership transfer, or licence/establishment relationship change cannot silently reparent tenant/branch records, memberships, stock, sales, payments, audit history, professional evidence, or public publication; only the separately authorized and scoped portability workflow may disclose an approved package, and historical source ownership remains immutable.
66. A destination import remains quarantined until source package identity/checksum, recipient/destination authority, schema/mapping version, tenant/branch mapping, field policy, provenance, retention/hold metadata and duplicate/collision analysis are approved; partial import counts reconcile to accepted, rejected, quarantined and skipped records.
67. Importing historical stock, sales, payment, supplier, licence, professional or audit records cannot silently create destination-native operational facts or permissions; any operational adoption uses the owning domain's separately authorized command, preserves source provenance and emits a new destination-scoped fact.
68. Source-side retention/deletion and destination-side acceptance are independent outcomes; destination receipt does not authorize source purge, and source deletion does not erase recipient copies. Neither side may be reported complete while required work items remain pending, failed or unverifiable.


69. For locally collected/obtained personal data, the system must demonstrate storage on a server/data centre located in Ethiopia as required by Article 22(1). Any additional foreign storage, processing or transfer is assessed separately under Articles 18–22 and cannot replace the required Ethiopian storage; the policy covers primary stores, replicas, object versions, backups, logs, indexes, exports, support tools and subprocessors.
70. A cross-border data flow is denied unless the applicable Articles 18–21 transfer conditions and safeguards are evidenced; a cross-border transfer of sensitive personal data is denied unless prior Authority approval required by Article 22(3) is verified and current. Consent or a provider contract cannot substitute for that approval.
71. Failover, backup replication, restore, telemetry, support access, export staging, provider retries and subprocessor changes cannot bypass the approved data-location/transfer policy; unknown destination or policy version fails closed for the affected data flow.
72. Sensitive health data and minor personal data remain disabled until the Article 9/11 purpose, lawful basis, safeguards, authority, location, retention and rights workflows have been separately approved; generic registration consent cannot authorize them.
73. An Article 32 personal-data portability request returns only the requesting data subject's eligible provided data in the required structured, commonly used, machine-readable format, subject to the Article's stated exceptions and third-party rights; it cannot silently become a tenant-wide or branch-wide export.
74. Tax-required documents that also contain personal data satisfy both the applicable tax retention/location requirements and the Personal Data Protection Proclamation storage/transfer controls; one legal regime is not treated as a substitute for the other.

75. Account registration, sign-in, ordinary staff membership and unrelated private management remain available without a professional credential by default; no establishment or professional evidence state is inferred from platform account, subscription, workspace ownership or generic manager role.
76. A cashier/POS sale, payment confirmation or stock allocation cannot create or imply a professional dispensing, counselling or handover attestation; those facts require the separately approved Article 36 action workflow and eligible actor.
77. A regulated action is denied when jurisdiction, establishment class, product classification, actor scope, appointment/delegation, evidence status or current policy version is unknown, expired, revoked, disputed or out of scope; unrelated private management remains available where safe.
78. A professional credential without the required establishment appointment/relationship cannot authorize a branch-scoped regulated act; establishment licence evidence without an eligible individual actor cannot authorize a professional act.
79. Draft purchase/receipt preparation cannot silently attest professional procurement, inspection, acceptance or stock release; each consequential action evaluates its own approved actor/evidence policy and preserves decision provenance.
80. Public medicine publication, price/availability display, sponsored placement, promotional claims, notification and social preview are denied unless assembled content, product category, audience, sponsor, channel, jurisdiction and required approval/permit evidence satisfy the current versioned policy; projection rebuild or replay cannot bypass the decision.
81. A regulator-source or standard revision, evidence expiry/revocation or policy-version change invalidates dependent decisions and suppresses affected public outputs; it does not rewrite historical transactions or automatically suspend unrelated tenant capabilities.
82. An unknown OTC/product classification or missing current authoritative list cannot be treated as unrestricted; the dependent sale/dispensing/publication action remains blocked pending reviewed classification evidence.

83. A newly discovered law-register entry, publication-index item, regulator portal page or uploaded document creates a source-review task only; it cannot automatically activate or broaden a regulatory policy, classification or permission.
84. A policy approved for one jurisdiction cannot authorize a regulated action in another jurisdiction; missing Amhara launch-geography evidence cannot fall back to Addis Ababa or a generic national configuration.
85. A non-English controlling instrument cannot enable an action solely through an unreviewed machine translation or secondary summary; original-source provenance, clause-level review and qualified approval are required.

Property-based/stateful tests should generate valid and invalid command sequences and assert invariants after every step. At minimum, invariants include: no negative/duplicated stock effect; no unconfirmed payment shown as paid; no stock from an unaccepted receipt; no double transfer availability; no finalized fact silently rewritten; no cross-tenant reference; no unauthorized transition; and no event replay repeating a business effect.

## 10. Implementation readiness rule

A workflow is implementation-ready only when:
- its aggregate and state identifiers are stable;
- every allowed transition and forbidden transition is defined;
- all guards and permission identifiers are mapped to approved role/scope grants;
- transaction ordering and atomic writes are explicit;
- API command/query contracts exist;
- event and audit behavior is specified;
- failure, unknown outcome, retry, compensation, and operator recovery are defined;
- all material policy decisions are resolved or the affected transition is safely excluded;
- automated transition and cross-module tests are specified and pass in the implemented system.

This contract does not mark any module Approved. Specifications remain Draft until evidence, owner review, and acceptance are complete. A UI that displays a state or button without a valid server-side transition is not a functioning feature.
