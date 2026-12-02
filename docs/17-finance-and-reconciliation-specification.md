# 17 — Finance, financial records, and reconciliation specification

**Status:** Draft — Ethiopian accounting/tax review and pharmacy field validation required  
**Priority:** High — financial records must be accurate, traceable, and recoverable  
**Scope:** Operational financial records, cash movements, receivables/payables references, expenses, payment reconciliation, financial reporting, and controlled exports. This is not yet a complete statutory accounting or tax-compliance specification.

## 1. Purpose and boundary

Pharmalink must provide reliable financial visibility for the approved pharmacy workflows without pretending that an unreviewed reporting module is a compliant accounting system.

Separate:
- operational transaction facts (sales, returns, purchases, receipts, expenses);
- payment/settlement facts (cash received, provider confirmation, bank settlement);
- accounting entries and balances;
- management reports and derived metrics;
- statutory tax/invoice records and filings.

A sale total is not necessarily cash received. A purchase order is not a payable. A supplier invoice is not proof of payment. Revenue, gross profit, cash flow, receivables, payables, and net profit are different measures.

The first release must state which finance capabilities are operational reports and which, if any, are reviewed accounting functions. Do not market unreviewed reports as audited, statutory, or tax-compliant accounts.

## 2. Financial integrity invariants

1. Store every amount with explicit currency and exact decimal/minor-unit semantics. Never use binary floating-point for money calculations.
2. Preserve the original transaction amount, currency, calculation inputs, rounding rule, and applied configuration version.
3. Finalized financial entries are immutable. Corrections use linked reversals, adjustments, credit/debit notes, or other approved records.
4. Every financial record has tenant/branch scope, actor/system attribution, effective time, recorded time, source transaction, and audit trail.
5. Payment initiation, payment confirmation, settlement, allocation, and reconciliation are distinct states.
6. No financial report may imply cash received from an unpaid or unconfirmed sale.
7. No payable may be inferred solely from a purchase order or unaccepted goods receipt.
8. Duplicate commands, imports, provider callbacks, and reconciliation files must not duplicate financial effects.
9. Financial totals must reconcile to their underlying source records for the same scope, period, currency, and as-of time.
10. Tenant and branch financial data is isolated server-side and exports are permission-controlled.
11. Subscription state must not erase tenant financial history or prevent lawful export.
12. Accounting/tax treatment must be configuration- and jurisdiction-aware and approved before production claims are made.

## 3. Financial record taxonomy

Candidate record types:

- **Operational source transaction:** sale, return, purchase receipt, supplier invoice, expense, cash movement.
- **Payment record:** cash receipt, card/provider payment, bank transfer, supplier payment, refund, reversal.
- **Receivable/payable record:** obligation recognized under an approved accounting policy.
- **Journal/ledger entry:** debit/credit or equivalent accounting record with account mapping and source reference.
- **Reconciliation record:** match or discrepancy between two authoritative records or data sources.
- **Tax/invoice record:** legally relevant document and applied tax configuration, subject to local review.
- **Report snapshot/export:** derived view with filters, source versions, and generation time.

Do not use one generic “transaction” record to represent all of these different facts.

## 4. Accounting model and chart of accounts

Before implementing a general ledger, decide whether the first release requires:
- cashbook and operational financial summaries only;
- configurable account mapping and journal export;
- a full double-entry general ledger;
- integration with an existing external accounting system.

If a ledger is implemented, specify:
- account identifiers, types, and hierarchy;
- debit/credit convention;
- journal and period lifecycle;
- source transaction mapping;
- posting and reversal rules;
- opening balances;
- closing and locked periods;
- multi-branch consolidation;
- currency and foreign-exchange treatment if applicable;
- audit and export requirements.

Do not silently label a cashbook or summary report as a full accounting ledger. The chart of accounts and posting rules require qualified accounting review.

### Recommended first-release finance boundary (proposal, not approval)

For the first production release, the lower-risk candidate is operational finance rather than a full general ledger: authoritative sale/return/payment records, cash sessions and cashbook movements where validated, supplier invoice/payment references, reconciliation status, and traceable operational reports. Defer journal posting, period close, statutory tax filing, complex receivables/payables accounting, and a full chart of accounts until the pilot cohort and a qualified Ethiopian accountant establish the actual requirement.

This is a scope recommendation only. It does not waive required accounting records, tax obligations, fiscal-device requirements, or statutory invoice rules. The enabled transaction and receipt behavior must still be reviewed for the launch establishment category and jurisdiction. The first-release scope framework is in [Specification 25](25-first-release-scope-and-launch-decision-framework.md).


## 5. Revenue, sales, returns, and cost of goods sold

Sales and payments are specified in [Specification 14](14-sales-pos-and-payment-lifecycle-specification.md). Inventory cost and valuation depend on [Specification 13](13-inventory-and-batch-lifecycle-specification.md).

The finance model must distinguish:
- gross sales;
- discounts;
- returns and refunds;
- net sales;
- tax collected/owed where applicable;
- payment amounts initiated, confirmed, and settled;
- cash received;
- receivables;
- cost of goods sold;
- gross profit;
- operating expenses;
- net profit only where the accounting model supports it.

Cost of goods sold requires an approved stock valuation method and cost allocation rules. Do not calculate margin from current purchase price if historical cost differs. Store cost snapshots or ledger references so later supplier-price changes do not rewrite past results.


### 5.1 Return, refund, void, and reversal source lineage

Every financial effect arising from a sale correction must reference its authoritative source operation and preserve the distinction between commercial correction and movement of money. A sale void/correction references the original sale and approved correction; a refund references the exact original payment and refund attempt; a payment reversal/chargeback references the original payment/provider evidence; and an inventory return/disposition is evidence for stock treatment, not proof of a cash refund. Finance reports must not count one underlying compensation twice merely because it is represented by linked sale, return, payment, provider, and inventory records.

Where the finance scope includes journal postings, each posting must identify one authoritative source fact, posting rule/version, period, currency, and idempotency identity. A return or refund workflow may emit a finance-relevant event, but only the Finance-owned posting operation may create the financial entry. Event replay, reconciliation import, return disposition, refund confirmation, and projection rebuild must not independently create duplicate postings for the same source effect. Corrections to a posted entry use linked reversal/adjustment entries and retain the original posting; they do not rewrite the source sale, payment, or inventory ledger.

Refunds in pending, unknown, failed, or disputed states must be disclosed separately from confirmed refunds. A provider refund confirmation and a later bank settlement are distinct evidence stages; neither may be inferred from the other. A reversal, chargeback, or refund failure must create a linked exception/correction path and update derived balances only after the authoritative transition commits. Reconciliation must compare the exact payment/refund attempt and source identifiers, not merely equal amounts and dates.

The cumulative quantity/amount reservations and overlapping-compensation guards for sale lines, returns, voids, and refunds are defined in [Specification 14](14-sales-pos-and-payment-lifecycle-specification.md) §9.2 and enforced by the shared transaction/recovery contract in [Specification 30](30-workflow-state-transition-and-recovery-contract.md) §4.7.


## 6. Supplier liabilities and purchasing

Purchasing is specified in [Specification 15](15-supplier-and-purchasing-lifecycle-specification.md). Supplier payment allocation, credit application, unapplied balances, and allocation reversal invariants are defined in Specification 15 §10.1 and must not be reimplemented as a competing finance balance calculation.

The finance workflow must define when an accepted supplier invoice becomes an approved payable, how credit notes and supplier returns affect it, and how partial/combined payments are allocated.

A purchase order, quotation, or unaccepted receipt must not silently create a payable. Invoice matching exceptions must remain visible until resolved. Supplier payments require authoritative confirmation and reconciliation before they are shown as settled.

## 7. Cashbook and cash sessions

If included in the first release, cashbook records should distinguish:
- cash sale receipt;
- customer cash refund;
- opening float;
- paid-in and paid-out;
- supplier cash payment if allowed;
- owner/manager cash movement;
- bank deposit/withdrawal;
- cash count and discrepancy.

Each cash movement records actor, session, branch, amount, currency, direction, reason, source transaction, effective/recorded time, and approval where required.

A cash session may have opening, active, closing-count, review-required, and closed states. Closing compares expected cash with counted cash and records variance; it does not silently rewrite sale or payment records. Corrections are linked movements. The system must define whether one cashier may hold multiple sessions and how shared tills are attributed.

## 8. Payment reconciliation

Reconciliation compares Pharmalink's payment records with external provider/bank/cash evidence.

Each reconciliation batch should record:
- source/provider and account reference;
- imported file/API reference and hash where appropriate;
- covered period and currency;
- source row/transaction identifiers;
- import time and actor/system;
- matching rules/version;
- matched, unmatched, duplicate, reversed, and disputed totals;
- exception owner, status, and resolution;
- final reviewer and approval.

Matching must use stable references and amounts/currency/date within an explicitly defined tolerance. Fuzzy matches may suggest candidates but must not automatically settle material discrepancies.

Imports must be idempotent. Reprocessing the same file or provider event cannot duplicate payments, refunds, fees, or ledger postings. Preserve source provenance and report rejected rows.


### 8.1 Reconciliation evidence, import identity, and recovery

A reconciliation batch is an evidence-processing record, not a command to manufacture payment or accounting facts. Preserve the source artifact or a provider-retrievable immutable reference under the applicable access/retention policy, together with its cryptographic hash, provider/account scope, format/schema version, covered period, retrieval/import time, source timezone, currency, and importer identity. Record the parser and matching-rule versions so the result can be reproduced.

Define a stable import identity for each source: provider/bank/account scope plus provider batch/statement ID where available; otherwise use a documented combination of source period, artifact hash, and source identity. Enforce idempotency at both batch and source-row/transaction level. A repeated file or event must return the original import outcome. A corrected or replacement statement is a new linked evidence version that supersedes or amends the prior batch through an auditable decision; it must not erase the original source, silently overwrite prior matches, or post the same payment/fee/refund twice.

For every imported row, retain a stable source-row identity or deterministic fingerprint, original source reference, normalized values, parse outcome, match candidate(s), final match decision, reviewer/exception, and any resulting internal record references. Fingerprints are deduplication aids, not proof that two economically distinct rows are the same. Ambiguous duplicates, reused provider references, amount/currency conflicts, and out-of-period entries remain exceptions until reviewed. Fuzzy matching may prioritize investigation but cannot create a confirmed settlement or accounting posting.

A batch close/reopen/correction procedure must define how late settlement rows, reversals, chargebacks, refunds, provider fees, partial settlements, and bank adjustments are linked to their original payment/attempt and accounting period. A later statement must not rewrite the historical as-of result without a traceable correction and recalculation version. Distinguish provider transaction time, provider settlement time, bank posting/value date, and Pharmalink received/recorded time; preserve source timezone and conversion basis.

After disaster recovery, reconcile the restored batch registry and row-level evidence with the provider/bank source where available. Detect source artifacts received after the recovery point, batches whose processing outcome is uncertain, and matches whose internal records were rolled back. Re-import only through the original stable batch/row identities and idempotent workflow. If the evidence proves an external movement but the corresponding internal record is missing, create an owned reconciliation exception and use an approved correction/recovery command; do not fabricate or silently backdate the missing sale, payment, refund, fee, or journal entry. Keep provider/bank evidence and Pharmalink's internal financial fact separately attributable.

The reconciliation record must preserve both the evidence cutoff and the internal ledger/database recovery boundary. Reports must disclose when a provider/bank source was not available or its coverage is incomplete; absence of a statement is not evidence that no external movement occurred. Provider webhook inbox recovery follows [Specification 21](21-external-integrations-and-provider-lifecycle-specification.md) §6.1; cross-system recovery manifests, recovery epochs, and controlled resumption follow [Specification 26](26-data-migration-import-export-backup-and-restoration-specification.md) §§8.1 and 9.1.


## 9. Expenses and other operating costs

If expense tracking is included:
- define permitted expense categories and account mappings;
- record payee, date, amount, currency, tax/receipt evidence, branch, payment status, and creator;
- define approval thresholds and attachment access;
- distinguish expense recognition from payment;
- support correction/reversal without deleting history;
- avoid collecting unnecessary personal data from payees.

Whether expenses and budgets are in the first release remains an open scope decision.

## 10. Multi-branch and multi-currency behavior

Every financial fact must have explicit tenant and branch ownership or an explicitly defined organization-wide scope. Consolidated reports must:
- state included branches and exclusions;
- avoid double-counting transfers between branches;
- distinguish branch-local cash from centralized payments;
- preserve source currency;
- use an approved exchange-rate source and date if multi-currency is supported;
- never combine amounts in different currencies without explicit conversion metadata.

Whether the first release supports one currency only or multi-currency is an open decision.

## 11. Tax, invoices, and statutory reporting

Tax rates, invoice formats, fiscal devices, numbering, retention, and statutory exports require current Ethiopian federal/regional review and qualified accounting/legal advice.

The system must:
- version tax configuration and preserve the version applied to each finalized transaction;
- prevent unauthorized backdating or rewriting of issued documents;
- record correction documents and their references;
- distinguish estimates from approved statutory calculations;
- identify unsupported tax scenarios rather than silently applying a default;
- retain required records and export evidence.

Do not hard-code a tax rate, generate a statutory compliance claim, or mark a fiscal integration as complete until verified for the launch jurisdiction and establishment category.

### 11.1 Tax record retention and statutory-evidence boundary

For documents required to be maintained for tax purposes, Federal Tax Administration Proclamation No. 983/2016 Article 17(1)–(3), as published by the Ministry of Justice, provides the current identified baseline for this specification: required documents (including electronic documents) are to be maintained in Amharic or English, in Ethiopia, and in a manner that allows tax liability to be readily ascertained; the retention period is the longer of the Commercial Code record-keeping period or five years from the filing date of the tax declaration for the relevant tax period; and documents necessary for a proceeding commenced before the end of that period remain retained until the proceeding and related proceedings are complete.

The Tax Administration Proclamation Amendment No. 1434/2026 (Federal Negarit Gazette No. 48, 30 July 2026) has been added to the regulatory evidence register. The published amendment was reviewed for this update and does not show an amendment to Article 17; implementation must nevertheless use a current consolidated text and qualified Ethiopian accounting/legal confirmation before configuring a statutory schedule. See Specification 09 §6.1.1.

Implementation consequences:
- Do not calculate tax-record expiry as five years after transaction creation or invoice date. The statutory wording identified here uses the tax-declaration filing date and a comparison with the Commercial Code period.
- The schedule must identify which source documents are actually required for tax purposes and which tax period/declaration they support.
- Model proceedings and other lawful holds as scoped extensions, with release/review evidence.
- Preserve issued invoices, receipts, tax-configuration snapshots, source documents, correction lineage, and the ability to reproduce the relevant tax position throughout the applicable retention period.
- Do not infer that every inventory event, customer detail, support message, authentication log, or analytics record is automatically a tax record. Apply purpose limitation and separate retention classes.
- Do not hard-code the period until the launch taxpayer category, Commercial Code obligations, applicable tax-specific rules, regional/federal administration, and current amendment status are confirmed by qualified reviewers.

The finance module must expose the retention schedule version and source reference used for each retention decision.

Article 17(1)'s requirement that tax documents be maintained in Ethiopia is also a data-location and custody requirement for the tax records within its scope. Before selecting hosting, backup, support, export, or disaster-recovery locations for those records, obtain qualified advice on what this means for primary copies, replicas, backups, and processor custody. Do not infer from this provision alone that every Pharmalink data category or the entire application must be hosted in Ethiopia; equally, do not assume that off-shore storage of tax-required documents is compliant. An unresolved tax-retention rule blocks automated deletion of affected statutory evidence; it does not justify retaining unrelated personal data indefinitely.

## 12. Reporting and definitions

Every report must specify:
- metric definition and calculation version;
- tenant/branch scope;
- date/time range and timezone;
- currency and any conversion basis;
- source records and status inclusion rules;
- generated-at/as-of time;
- filters and excluded records;
- whether the result is provisional, operational, reconciled, or accounting-approved.

Required candidate reports:
- sales and returns by period, branch, and cashier;
- payment method and settlement status;
- cash session and variance;
- supplier payable and aging;
- supplier payment and reconciliation exceptions;
- expenses by category;
- inventory valuation (only after method approval);
- gross margin (only with valid cost basis);
- tax summaries (only after review);
- audit and correction history.

Users must be able to trace a reported total to its source records subject to permission.

## 13. Permissions and separation of duties

Candidate permissions:
- finance.read;
- finance.cashbook.read;
- finance.cash_movement.create;
- finance.cash_session.open;
- finance.cash_session.count;
- finance.cash_session.close;
- finance.reconcile;
- finance.reconciliation_exception.resolve;
- finance.expense.create;
- finance.expense.approve;
- finance.journal.read;
- finance.journal.post;
- finance.journal.reverse;
- finance.period.close;
- finance.export;
- finance.sensitive_payment_data.read.

Canonical identifiers and the unresolved role-grant register are maintained in [Specification 18](18-proposed-permission-matrix.md). The final grant mapping must define branch/tenant scope, approval thresholds, self-approval restrictions, re-authentication, audit events, and export controls. A cashier does not automatically gain access to profit, supplier bank, payroll, or owner financial data. A business owner does not bypass professional/legal controls on regulated workflows.

### 13.1 Financial read/export and sensitive-field boundaries

Financial read access is field-filtered by purpose and scope. `finance.read` and `finance.cashbook.read` do not reveal supplier bank details, raw provider payloads, payment instrument data, settlement credentials, or other separately classified fields. `finance.sensitive_payment_data.read` is a distinct purpose-bound read capability; it does not authorize export, bulk download, or inclusion in reports. `finance.export` covers only an explicitly approved financial dataset and field set. Sensitive payment fields remain excluded from exports unless a separately reviewed export policy and explicit authorization are defined. Export request, generation, and download each revalidate scope and authorization; audit records dataset/policy metadata, not the payload.

### 13.2 Cash-session close is not review or reconciliation

`finance.cash_session.close` commits an immutable session cutoff, count and variance. It does not certify the count, approve a variance, rewrite source transactions, or reconcile bank/provider settlement. Default policy separates the cashier/counting actor from independent review of material variance and reconciliation. A cashier may close their own session only under an explicitly approved low-risk policy with amount/variance thresholds, evidence, late-movement handling, exception escalation, audit and periodic independent review. Without an approved policy, own-session close is disabled; the session remains pending independent closure/review. A closed session with unresolved variance or settlement remains visibly unresolved and is not represented as reconciled.

## 14. Offline and event-driven behavior

- Finalizing financial transactions, confirming payments, posting journals, closing periods, and resolving reconciliation exceptions are online-only by default.
- Local report snapshots may be cached only with scope, permission, generation time, and stale/offline labels.
- Financial commands use idempotency keys and server-side authorization.
- Financial events are published through the transactional outbox only after commit.
- Candidate event names include CashMovementPosted, CashSessionOpened, CashSessionCounted, CashSessionClosed, PaymentReconciled, ReconciliationImported, ReconciliationMatched, and ReconciliationExceptionResolved. Each event represents a committed finance-owned fact; provider/bank evidence remains separately attributable.
- Consumers are idempotent and recover missed events through replay/reconciliation.
- Relevant dashboards subscribe to changes; do not poll continuously for unchanged financial totals.
- Push notifications must not expose sensitive amounts or account details unless a specific reviewed notification policy permits it.

## 15. Required test scenarios

Automated tests must prove:
- money arithmetic and rounding are exact and deterministic;
- currency mismatches cannot be silently combined;
- a sale is not counted as cash received before confirmed payment;
- purchase orders and unaccepted receipts do not create payables;
- finalized entries cannot be edited or deleted through ordinary APIs;
- reversals and refunds link to the original source and do not duplicate effects;
- provider callback and reconciliation-file replays are idempotent;
- the same reconciliation artifact/batch and source rows cannot be imported or matched twice;
- a corrected/replacement statement preserves the original evidence and creates a linked, auditable superseding version;
- ambiguous duplicate rows, reused references, and amount/currency conflicts remain unresolved exceptions until reviewed;
- late settlement, reversal, chargeback, fee, and refund evidence links to the original attempt without rewriting historical as-of results;
- after restore, post-recovery provider/bank evidence is reconciled through stable batch/row identities without duplicate payment or journal effects;
- an external movement with missing internal history creates an explicit exception and approved correction workflow rather than a fabricated transaction;
- reconciliation totals and exceptions are reproducible;
- multi-branch reports do not double-count internal transfers;
- reports identify their scope, period, currency, and calculation basis;
- unauthorized users cannot read/export restricted finance data;
- tenant/branch isolation holds for dashboards, exports, jobs, and events;
- closed periods and issued documents cannot be silently rewritten;
- subscription suspension does not erase history or block lawful export.

## 16. Inventory valuation dependency

Inventory cost and valuation behavior is specified in [Specification 27](27-inventory-valuation-stock-reconciliation-and-cost-integrity-specification.md). Finance reports must use its approved, versioned method and disclose provisional or unknown cost coverage. Do not independently implement a competing cost calculation in the finance module.

## 17. Open decisions before implementation

1. Is the first release a cashbook/operational reporting tool, a journal-export tool, or a full general ledger?
2. Which accounting standards and local statutory requirements apply to target customers?
3. Which chart of accounts and account mappings are appropriate?
4. Which inventory valuation and cost-of-goods-sold method will be supported?
5. Are expenses, budgets, receivables, and payables in the first release?
6. Which local payment/banking providers and statement formats must be supported?
7. What are the rules for partial payments, fees, withholding, refunds, and credit notes?
8. Which tax configurations, invoice formats, fiscal devices, and statutory exports apply to the launch region?
9. Is multi-currency required at launch?
10. What financial records must remain accessible during subscription suspension and after tenant exit?
11. Which actions require two-person approval or re-authentication?
12. What is the expected reporting scale and export format required by pilot pharmacies?

Until these decisions are validated, label reports accurately as operational/provisional and do not claim full accounting or tax compliance.


## 18. Cross-module transition alignment

The shared cash-session and reconciliation transition contract is defined in [Specification 30](30-workflow-state-transition-and-recovery-contract.md). Finance-specific posting, currency, tax, and accounting treatment remain governed by this specification and qualified accounting review.

### 18.1 Supplier invoice evidence and payable ownership

Purchasing owns the supplier invoice source document, supplier-stated values, duplicate detection, purchase-order/receipt matching, and commercial exception workflow under Specification 15. Finance owns the separate accounting decision to recognize a payable, the payable balance, payment and credit allocations, and financial postings under this specification. An end-to-end invoice approval may coordinate both modules but must not create shared write ownership: Purchasing commits the source/matching outcome, then Finance independently commits the accounting outcome under the approved policy. Original supplier-stated amounts and document evidence remain immutable; Finance calculations, approved values, payable recognition and later adjustments are separately attributable records. A source invoice may exist without a recognized payable, and an invoice match alone does not prove that a payable is legally/accountingly recognized.


### 11.2 Tax records and personal-data location are separate legal tests

Tax Administration Proclamation Article 17 and Personal Data Protection Proclamation Article 22 address different record/location questions and must be assessed cumulatively where a record is both tax-required and personal data. Article 17's tax-document maintenance requirement does not replace the Article 22 storage requirement for locally collected/obtained personal data. Equally, Article 22 does not determine the tax retention trigger or period. The legal/privacy and accounting owners must classify the record, identify both applicable duties, and approve a storage/backup/processor design that satisfies both. See Specification 09 §§6.1.1 and 6.2.1 and Specification 22 §11.

Do not treat a tax document's business content as automatically non-personal: supplier contacts, sole traders, staff identities, customer identifiers, signatories and payment references may identify natural persons. Field minimization and separation should be used where lawful, but may not be used to remove information required to make tax liability readily ascertainable. If a conflict or uncertainty exists, preserve the record in the approved controlled location and escalate for legal/accounting determination; do not silently move it offshore, delete it, or retain unrelated personal data indefinitely.
