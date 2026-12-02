# 14 — Sales, point-of-sale, and payment lifecycle specification

**Status:** Draft — operational validation, accounting review, provider evaluation, and regulatory review required  
**Priority:** Critical — sales affect money, stock, receipts, and legally relevant records  
**Scope:** Private in-pharmacy sales/POS operations, payment state, receipt records, voids, returns, refunds, cash sessions, and reconciliation.

## 1. Scope boundary: private POS is not public commerce

This specification concerns a pharmacy's own in-branch/private point-of-sale operations as part of its management system. It does not mean that the pharmacy is selling through Pharmalink's public discovery experience.

A pharmacy may use internal POS and management functions while:
- keeping its public profile unpublished;
- keeping products and stock private;
- not accepting public enquiries or orders;
- not using Pharmalink as an online marketplace, reservation, delivery, or payment intermediary.

Public ordering, payment collection, reservation, and delivery remain separate capabilities with separate opt-in, legal, provider, consumer-protection, and operational approval. Do not conflate a pharmacy's ordinary in-store sale with an online sale through Pharmalink.

## 2. Core transaction invariants

1. A sale is a durable business transaction, not a UI cart or receipt preview.
2. A sale may commit only after the server validates identity, tenant/branch permission, item eligibility, current stock, price rules, and required workflow approvals.
3. Sale header, lines, pricing/tax snapshots, stock issue movements, and audit references must commit atomically within the defined database transaction boundary.
4. Payment state is separate from sale state. A sale may be committed with payment pending only if the approved business policy permits it; it must never be marked paid without authoritative payment evidence.
5. A provider request being sent is not proof of payment. A client success screen is not proof of payment.
6. Every retryable sale/payment command has an idempotency strategy. Duplicate requests cannot create duplicate sales, stock deductions, receipts, or captures.
7. Concurrent checkout cannot oversell eligible stock.
8. Finalized sale and payment records are immutable; corrections create linked void, return, refund, reversal, or adjustment records.
9. A return does not automatically restore returned items to saleable stock.
10. Every sale is attributable to the actual staff account and branch; shared generic cashier identities are not an acceptable substitute for actor attribution.
11. Prescription-related or otherwise regulated workflows are not bypassed by an ordinary POS permission.
12. Internal POS availability is independent of public listing or public commerce participation.

The cross-module transaction, idempotency, event, and correction rules in [Specification 24](24-cross-module-transaction-and-implementation-contract.md) are mandatory. In particular, sale commitment and stock issue are atomic; external payment confirmation and settlement are separate, independently verified state transitions.

### 2.1 Financial sale record versus regulated medicine handover

A POS permission authorizes only the software transaction steps explicitly granted to that account. It does not confer professional authority, establishment authority, or permission to perform a regulated service.

For any medicine-related transaction, the product must distinguish the financial/stock record from the regulated professional act of dispensing or issuing the medicine. A committed sale, receipt, payment confirmation, or cashier identity must never be treated as proof that a legally required professional decision or handover occurred. If a future release supports such a regulated action, it requires its own action-policy entry and must evaluate the applicable establishment licence, individual professional competency licence, and establishment-linked certificate of competence/designation where required. The exact evidence combination and any lawful exception must be confirmed for the jurisdiction, establishment category, and product/action before enablement.

An exception concerning prescription requirements must not be assumed to waive professional-scope or establishment requirements. Where the applicable policy is unresolved, the affected medicine-related action remains unavailable; ordinary private management and unrelated POS capabilities are not globally blocked.


## 3. Sale lifecycle

Candidate sale states:

- **Draft:** editable cart; no stock or financial commitment.
- **Pending validation:** submitted for server-side validation.
- **Committed:** sale transaction and stock issue movements are durably recorded.
- **Voided:** sale has been voided through an authorized linked correction workflow.
- **Partially returned / returned:** one or more sale lines have an accepted return.
- **Correction pending:** a linked void, return, or other correction is awaiting required review.

Payment states belong to the payment record, not the sale state. A committed sale may have one or more payment records that are pending, partially settled, confirmed, failed, reversed, refunded, or disputed according to the supported policy. The UI may display a derived combined summary, but the database must not collapse sale lifecycle and payment lifecycle into one state machine.

The final sale state machine must define allowed transitions, who may initiate/approve them, whether they are reversible, and their effect on stock and financial records. A sale must not be silently deleted.

## 4. Sale draft and validation

A draft captures:
- tenant and branch;
- cashier identity and active session;
- product/presentation and quantity/unit;
- requested batch/allocation constraints where applicable;
- price source and proposed discount/override;
- tax configuration reference and provisional calculation;
- customer reference only if necessary and legally approved;
- prescription/authorization workflow reference only where the product category requires it;
- client-generated command ID and draft version.

On submission, the server revalidates:
- membership, branch assignment, permission, and session;
- product identity and sale eligibility;
- batch status, expiry, recall/hold status, and available quantity;
- price and discount authority;
- tax/pricing configuration version and effective date;
- any required professional or other regulated authorization for the exact item/action;
- duplicate command and concurrent version;
- branch business state and configured sales policy.

The server returns a structured validation result. The UI must show which line failed and why. It must not silently substitute a different product, strength, presentation, batch, price, or tax treatment.

## 5. Pricing, discounts, tax, and rounding

- Store the applied unit price and relevant price-source/version snapshot on each finalized sale line.
- Store the discount rule, amount, authorizer, reason, and policy version when a discount or override is used.
- Store the tax configuration/version and applied calculation snapshot with the finalized transaction.
- Use exact decimal or integer minor-unit arithmetic with explicit currency and rounding policy.
- Define line-level versus invoice-level rounding and prove totals reconcile.
- Later changes to a product price, discount policy, or tax configuration must not rewrite finalized sales.
- Do not hard-code a tax rate or claim tax compliance before qualified local accounting/legal review.
- A zero-price, free, promotional, or comped line must have an explicit reason and permission policy.

Open decisions include whether prices are tax-inclusive or tax-exclusive, how discounts are allocated across lines, how rounding is applied, and what invoice/receipt fields are legally required for each supported establishment type.

## 6. Stock allocation and sale commit

The sale service uses the inventory rules in [Specification 13](13-inventory-and-batch-lifecycle-specification.md).

- Allocate only eligible stock at the correct branch.
- Apply the approved batch-selection policy and preserve the exact allocation in sale lines and stock movements.
- Use a transaction or equivalent concurrency-control strategy to ensure the stock issue cannot race another sale or adjustment.
- A failed payment must not cause the application to invent a successful sale or silently restore stock without a linked policy-driven correction.
- If the business policy allows an unpaid committed sale, the receivable/payment obligation and stock issue must be explicit and auditable.
- If policy requires payment before commit, stock must not be issued until authoritative payment confirmation and the commit sequence is complete.
- The exact commit/payment ordering must be selected per supported payment method and tested under timeout, duplicate callback, and provider outage.

## 7. Payment lifecycle

Payment methods may include cash, bank transfer, card, or approved local provider methods, but each must have its own state and reconciliation policy. A method is not production-enabled merely because it appears in a dropdown.

Candidate payment states:
- initiated;
- awaiting customer/provider action;
- pending confirmation;
- confirmed;
- failed;
- cancelled;
- expired;
- reversed;
- partially refunded;
- refunded;
- disputed/reconciliation required.

Each payment record should include:
- payment ID and sale reference;
- method and provider, if applicable;
- amount and currency;
- provider transaction/reference ID;
- idempotency key;
- initiation and confirmation timestamps;
- authoritative confirmation source;
- status transitions and reason;
- fees/settlement details where available and relevant;
- reconciliation state and discrepancy reference.

For external providers:
- verify callbacks/webhooks cryptographically according to provider requirements;
- do not trust client-submitted payment status;
- make callbacks idempotent and tolerate duplicate/out-of-order delivery;
- reconcile provider transactions against Pharmalink records;
- handle delayed, missing, reversed, and disputed settlements;
- never store provider secrets in client code or logs.

For cash:
- record the cashier/session, amount tendered, change, time, and any permitted correction;
- define cash drawer opening/closing and discrepancy handling if cash sessions are in scope;
- do not equate a cash entry with a reconciled bank deposit.

For bank transfer/manual confirmation:
- define acceptable evidence and who may confirm receipt;
- prevent the person initiating a high-risk payment record from approving their own confirmation where separation of duties is required;
- record pending/unverified status until evidence is reviewed.

## 8. Receipt and invoice records

A receipt/document is a durable representation of a finalized transaction and must reference its source sale and numbering policy.

Define:
- document type and legal purpose;
- unique numbering scope and concurrency strategy;
- required seller/branch identity;
- transaction date/time and timezone;
- line descriptions, units, quantities, prices, discounts, taxes, and totals;
- payment status and method as known at issuance;
- correction/void reference where applicable;
- language and localization behavior;
- print/download/email delivery state.

A failed printer or email must not undo a committed sale. Reprinting must be marked or tracked according to the approved document policy and must not create a second sale. Receipt numbering gaps and cancelled documents need an explicit audit treatment.

## 9. Voids, corrections, and refunds

- A void request references the original sale and identifies the reason, actor, time, and affected lines.
- Approval requirements depend on amount, timing, role, and policy; the final matrix must define them.
- A void creates linked correction records. It does not erase the original sale.
- Stock restoration is handled through a validated inventory movement and only when the physical goods are confirmed eligible.
- A refund is a payment transaction with its own provider/cash reference and lifecycle. It is not merely a negative sale amount.
- Partial refunds must reference the relevant sale lines and quantities/amounts.
- A refund can be pending, failed, reversed, or disputed. The UI must not show it as completed before authoritative confirmation.
- Duplicate void/refund requests must be idempotent.
- Late corrections and closed accounting periods require an explicit approval and accounting treatment.

### 9.1 Return acceptance, physical disposition, restock eligibility, and refund are independent decisions

The return workflow must never collapse four different facts into one “return completed” status:

1. **Customer-return review:** determines whether the request is accepted under the retailer's documented return policy and records the original sale/line, claimant or permitted anonymous reference, reason, time, actor, evidence, and inspected facts.
2. **Physical custody and condition:** records whether goods were actually received, their quantity, packaging/seal/temperature or other condition facts where relevant, batch/expiry identity, and chain-of-custody evidence. A customer statement or accepted return request is not proof that goods physically returned.
3. **Inventory disposition:** separately determines quarantine/hold, supplier return, disposal, or (only where legally and operationally permitted) release to saleable stock. Returned medicine/product stock is non-saleable by default until the exact category-specific policy and required inspection/sign-off permit release. Do not assume an unopened package, short elapsed time, or a successful refund makes it eligible for resale.
4. **Financial refund:** separately requests, approves where required, executes, and confirms a refund against the original payment/cash transaction. A return acceptance does not prove a refund; a refund does not prove physical return or authorize stock restoration.

Required invariants:

- No return path may directly increment available stock or set a batch to saleable. Only the Inventory-owned disposition operation may create a stock-ledger effect after server-side validation.
- If a product category's return-to-sale eligibility rule is unresolved, the system may record the return and preserve evidence, but must keep the affected goods held/quarantined and unavailable for sale.
- A refund may be approved or completed while inventory disposition remains pending, or inventory disposition may be completed without a refund, only where the documented retailer/legal policy allows that combination. The system must preserve the independent states and their links.
- Partial returns and partial refunds must identify exact original sale lines, quantities, amounts, and currency. They must not reverse unrelated lines or stock movements.
- A return that cannot be linked to a source sale must enter an exception workflow; it must not be silently admitted as saleable inventory.
- Repeated review, disposition, or refund commands must be idempotent and must not create duplicate stock or financial effects.
- Any required professional inspection, witness, or establishment-linked approval is evaluated for the exact product category and action. Ordinary staff may record observations and custody facts where permitted without being represented as the professional approver.


### 9.2 Cumulative return, void, and refund limits

Return and refund eligibility must be calculated against the original committed sale and its exact line/payment history, not against a client-provided amount or a mutable “remaining” field. The server must derive and enforce cumulative limits at commit time.

For each sale line, retain the original committed quantity and unit snapshot, all accepted return quantities, any quantities already resolved through a linked void/correction, and any pending return reservation that policy treats as unavailable for another concurrent request. Accepted plus pending quantities must not exceed the eligible original quantity after accounting for prior linked corrections. Rejected or cancelled requests release their reservation through an auditable state transition. A return of a quantity already voided, returned, or otherwise compensated is prohibited unless an explicit policy-defined correction first resolves the prior outcome.

For each original payment, retain confirmed captured/received amount, currency, all confirmed refunds, pending refund reservations, refund failures/cancellations, and provider/bank reversals or disputes. A new refund must reserve an eligible amount against the original payment and must not exceed its remaining refundable balance. Pending refunds count against the available amount until an authoritative terminal outcome releases or consumes the reservation. Concurrent refund requests must serialize or use conditional balance/version enforcement so two requests cannot both consume the same remaining amount. A refund reversal or chargeback does not silently restore refundable capacity; the policy must define whether and when an independently confirmed recovery changes the available balance.

Where one sale is paid through multiple payment records or tenders, every refund allocation must identify the exact original payment(s), amount, currency, method, and provider/cash evidence. The sum of allocations must equal the refund amount and cannot exceed the eligible balance of any source payment. Cross-payment reallocation is a new auditable decision, not an implicit fallback when one payment fails. Fees, partial captures, provider limits, currency differences, and cash change must be handled under the method-specific policy.

A sale void/correction, accepted customer return, inventory disposition, refund, payment reversal, and accounting adjustment may share a business reason but remain distinct authoritative facts. Before committing any one of them, the server must check prior and pending compensations so the same sale line, quantity, or payment amount is not compensated twice. If a void policy requires refund and/or stock correction, the workflow must create linked child operations with independent outcomes; it must not mark the entire correction complete while a required child remains pending, failed, disputed, or unknown. Conversely, a completed refund does not prove the sale was voided or goods were returned.

Each reservation and finalization carries a stable command/idempotency identity, original aggregate and line/payment references, expected aggregate version, actor, policy version, amount/quantity and currency/unit snapshot, and audit link. Timeouts are resolved against the original command and reservation; retries return its durable outcome. An unknown provider outcome remains reserved pending reconciliation and must not be treated as failure to justify another refund request.


## 10. Cash sessions and reconciliation

If cash register/shift functionality is included in the first release, define:
- session opening float and authorized opener;
- cash sales, refunds, paid-in/paid-out movements;
- cash count and expected balance;
- variance and explanation;
- reviewer/closer and approval;
- lock/close state and correction process;
- reconciliation to deposits and accounting records.

Do not infer a cash drawer balance solely from sale totals if other cash movements are possible. A closed session must not be silently reopened or rewritten; corrections require linked records.

## 11. Offline and event-driven behavior

- Sale finalization and payment confirmation are online-only by default.
- A local cart/draft may be saved offline only if the local data policy permits it; it is not a committed sale and must be visibly labeled.
- Do not queue a sale for automatic finalization later unless a separate offline sales design proves stock allocation, price validity, authorization expiry, payment, receipt numbering, and duplicate handling safe.
- A client timeout after submit must query the command outcome before retrying.
- SaleCommitted, SaleDiscountApproved, SaleVoidRequested, SaleVoided, ReceiptReissued, PaymentInitiated, PaymentConfirmed, PaymentFailed, PaymentDisputed, RefundRequested, RefundApproved, RefundConfirmed, RefundFailed, CustomerReturnSubmitted, CustomerReturnAccepted, CustomerReturnRejected, and CustomerReturnDispositionRecorded are candidate domain events. Payment/refund events represent distinct committed transitions, not a generic UI status update.
- Publish events through the transactional outbox after the authoritative transaction commits.
- Clients subscribe to relevant branch/session changes; do not poll continuously for unchanged sales/payment state.
- Payment-provider callbacks are external events and must be verified, deduplicated, and reconciled.

## 12. Permissions and separation of duties

Candidate permissions:
- sale.create;
- sale.read;
- payment.read;
- customer_return.read;
- sale.discount.request;
- sale.discount.approve;
- sale.commit;
- sale.void.request;
- sale.void.approve;
- customer_return.create;
- customer_return.submit;
- customer_return.review;
- payment.initiate;
- payment.confirm_manual;
- payment.refund.request;
- payment.refund.approve;
- receipt.read;
- receipt.reissue;
- finance.cash_session.open;
- finance.cash_session.count;
- finance.cash_session.close;
- finance.read;
- finance.reconciliation_exception.resolve;
- sales.export.

Canonical identifiers and the unresolved role-grant register are maintained in [Specification 18](18-proposed-permission-matrix.md). Role grants, branch scope, amount thresholds, approval separation, re-authentication, audit events, and offline eligibility must be approved before enabling each action. Ordinary in-store POS permissions do not imply professional authority for regulated dispensing. Professional credential checks apply only to the regulated action that requires them.

## 13. Required test scenarios

Automated tests must prove:
- duplicate sale submission produces one committed sale and one set of stock movements;
- two concurrent sales cannot oversell the same eligible batch;
- stale price/tax configuration cannot silently rewrite or override server policy;
- unauthorized discount, override, void, refund, or manual payment confirmation is denied;
- payment initiation is not treated as payment confirmation;
- forged, invalid, duplicate, delayed, and out-of-order provider callbacks cannot corrupt payment state;
- a timeout after commit can be resolved without duplicate sale/payment;
- a failed print/email does not undo the sale;
- receipt reissue does not create a new sale;
- return stock is not automatically available for sale;
- customer-return acceptance requires the distinct customer_return.review permission and cannot be performed by an unauthorized requester;
- refund approval is separate from return acceptance, and neither action implies the other;
- return stock disposition requires inventory.return.disposition and cannot be performed by a customer-return reviewer solely by virtue of that review permission;
- partial return/refund totals reconcile to the original sale;
- multiple concurrent return requests cannot accept more than the eligible original sale-line quantity;
- pending return reservations prevent duplicate concurrent returns and are released only by an authoritative terminal transition;
- multiple concurrent refund requests cannot exceed the remaining confirmed amount of the original payment;
- pending/unknown refunds reserve refundable capacity until reconciled; retries cannot create a second provider refund;
- refunds across split tenders identify and respect each original payment's remaining refundable balance;
- refund reversal, chargeback, and provider dispute do not silently restore refundable capacity or mark a refund successful;
- a sale line or payment amount cannot be compensated twice through overlapping void, return, refund, or reversal workflows;
- a void with pending/failed/unknown required child operations cannot be represented as fully completed;
- a completed refund alone does not imply sale void, physical return, or inventory disposition;
- cash session variance is traceable;
- expired/revoked membership and professional credentials block only the actions that depend on them;
- private POS works when public listing is disabled;
- public APIs do not expose private sale, payment, customer, or cash-session data.

## 14. Open decisions before implementation

1. Which sale and payment methods are included in the first production release?
2. Is payment required before sale commit, or can an explicitly recorded receivable be created?
3. Which local payment providers are technically and contractually available, and what are their webhook/reconciliation guarantees?
4. What receipt/invoice numbering and content requirements apply to each launch establishment category?
5. What tax calculation and rounding policy is approved by Ethiopian accounting/tax reviewers?
6. Which discount, void, refund, and manual payment actions require second approval?
7. Are cash sessions/shift reconciliation part of the first release?
8. Which product categories require prescription/regulated authorization checks, and which workflows remain excluded pending legal review?
9. What is the return eligibility and stock disposition policy by product category?
10. What are the supported currency, language, calendar, and timezone behaviors for transaction documents?
11. What accounting exports and reconciliation formats do pilot pharmacies actually need?
12. What transaction volume, cashier concurrency, and receipt-printing hardware must be supported?

No payment provider, tax treatment, regulated dispensing workflow, or public commerce flow should be marked production-enabled until the relevant evidence and approval are recorded.


## 15. Cross-module transition alignment

The shared sale, payment, return, refund, cash-session, and recovery transition contract is defined in [Specification 30](30-workflow-state-transition-and-recovery-contract.md). The sale and payment state machines remain separate. Method-specific payment ordering is not approved until the open decisions in this document are resolved.

## 16. POS transaction versus regulated dispensing

The POS lifecycle is a commercial/financial record and must not be treated as a universal dispensing workflow. Article 36 of Proclamation 1112/2019 establishes a separate professional dispensing boundary, prescription/OTC conditions and patient-information duties.

- Cashier identity and POS permission do not prove professional dispensing authority.
- Sale commit, payment confirmation, stock allocation, dispensing, counselling and physical handover remain distinct facts.
- A sale may not emit a dispensing-completed event or professional attestation unless the separately approved dispensing workflow has been executed by an eligible actor under current policy.
- Prescription capture and patient-linked information remain disabled until legal and privacy approval, including applicable Article 36 and Personal Data Protection Proclamation requirements.
- Product category, establishment class, jurisdiction, professional scope and appointment/delegation must be evaluated for the exact regulated act.
- Unknown product classification or missing/expired/revoked evidence blocks the regulated act, not ordinary POS functions independently approved for release.

The first-release POS product-category allowlist and separate dispensing action policy are release gates. See Specification 09 §6.3 and Specification 25 §10.
