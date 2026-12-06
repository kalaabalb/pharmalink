# 22 — Privacy and personal-data lifecycle specification

**Status:** Draft — Ethiopian privacy counsel review, controller/processor role assessment, and customer research required  
**Priority:** Critical — pharmacy operations can process information that reveals highly sensitive personal circumstances  
**Scope:** Personal-data inventory, purpose limitation, lawful basis, transparency, minimization, access, correction, retention, deletion, data-subject requests, processor controls, cross-border transfers, privacy incidents, and privacy-by-design acceptance.

## 1. Purpose and legal interpretation boundary

This specification turns privacy principles into product and operational requirements. It is not a legal opinion and does not itself determine the lawful basis, statutory role, retention period, or cross-border transfer permission for any processing activity.

The Ethiopia regulatory evidence register identifies the Personal Data Protection Proclamation No. 1321/2024 as a key legal source. Qualified Ethiopian counsel must map the current law, implementing rules, regional requirements where relevant, and the actual Pharmalink service model to each processing activity before production.

Do not assume that every Pharmalink customer is a controller, that Pharmalink is always a processor, or that a label in a contract determines the legal role. Roles must be assessed by the actual purposes and means of each processing activity.

## 2. Privacy design principles

1. Collect the minimum personal data needed for a defined, documented purpose.
2. Do not collect data merely because a future feature might use it.
3. Do not infer health status, diagnosis, treatment, religion, income, or other sensitive attributes from searches or pharmacy transactions for advertising or unrelated profiling.
4. Keep public discovery usable without a public-user account wherever possible.
5. Keep private pharmacy operations separate from public discovery and platform analytics.
6. Do not expose patient/customer identities, prescription details, or transaction histories in public profiles, search results, URLs, analytics, or push notifications.
7. Provide clear notices before data collection and before material changes of purpose.
8. Define retention at the record-class and purpose level; do not retain everything forever by default.
9. Restrict internal access by purpose, role, scope, and time; log sensitive access.
10. Make privacy rights and deletion workflows operational, not merely policy-page promises.
11. Preserve records that must lawfully be retained, while restricting their use and access.
12. Treat backups, logs, exports, support tickets, analytics, and third-party processors as part of the data lifecycle.

## 3. Data inventory and classification

Maintain a data inventory with:
- data element/category;
- data subject;
- source and collection method;
- purpose and system/process;
- legal basis/consent assessment;
- controller/processor/other role assessment;
- recipients and subprocessors;
- storage/processing location;
- sensitivity and risk classification;
- access roles;
- retention trigger and period;
- deletion/anonymization method;
- rights/notice requirements;
- security controls;
- owner and review date.

Candidate classifications:

| Class | Examples | Minimum handling |
|---|---|---|
| Public | Opted-in pharmacy profile fields | Publication allowlist, correction and takedown controls |
| Internal business | Tenant settings, supplier catalogue, staff role names | Tenant/branch access controls, audit |
| Confidential | Financial records, supplier terms, customer contact records | Least privilege, encryption, export controls |
| Sensitive personal | Identity evidence, credentials, account recovery data | Purpose-bound access, strong audit, minimized retention |
| Potentially health-revealing | Prescription/dispensing records, medicine purchase history, health-related enquiries/searches | Highest practical minimization, strict purpose/access, no advertising use, legal review |
| Security secret | Password hashes, API keys, session tokens, signing keys | Secret management, no ordinary logging, rotation/revocation |

The classification of a field depends on context and applicable law. A medicine name may be public catalogue information in one context and health-revealing personal data when linked to an identifiable customer.

## 4. Processing purposes and data minimization

Every processing purpose must be documented before implementation. Candidate purposes include:
- account authentication and recovery;
- organization membership and role enforcement;
- pharmacy operations and required transaction records;
- security, fraud prevention, and abuse response;
- customer support;
- billing and service administration;
- public profile and availability publication;
- optional user enquiry delivery;
- service reliability and aggregated product analytics;
- legally required recordkeeping and regulatory response.

For each purpose define required fields, optional fields, prohibited fields, retention, recipients, and access.

Do not use operational pharmacy data for:
- targeted advertising based on medicines or inferred health interests;
- unrelated user profiling;
- sale or sharing of identifiable transaction histories;
- training general-purpose models without a separately reviewed legal basis, contractual controls, and appropriate notice;
- ranking or employment decisions unrelated to the original purpose.

AI features, if later approved, require their own purpose, data-flow, retention, access, and human-review assessment.

## 5. Public discovery privacy

Public discovery should not require an account for ordinary search unless a separately justified capability needs one.

For public search:
- do not collect a person's name, phone, or account identity by default;
- do not expose medicine search terms to pharmacies;
- do not attach precise location to search logs unless necessary and lawfully justified;
- provide manual locality search if location permission is denied;
- use coarse/ephemeral location where possible;
- avoid persistent search histories by default;
- do not use medicine searches for ad targeting or health-interest inference;
- keep security logs separate from product analytics and apply different retention;
- do not include sensitive terms or coordinates in URLs, referrers, notification payloads, or analytics event names.

If public enquiry is enabled, show a just-in-time notice describing the recipient, data fields, purpose, and expected handling. Avoid prompting users to provide diagnoses or unnecessary medical details.

## 6. Pharmacy customer, prescription, and transaction data

The first release must determine whether it needs to store identifiable end-customer records, prescription details, or dispensing records at all. Do not collect them simply because a pharmacy POS exists.

If a feature requires personal or health-related data:
- document the exact business/legal purpose;
- identify the responsible legal entity and roles;
- identify the data subject and expected recipients;
- determine whether the data is necessary or whether a non-identifying transaction record is sufficient;
- define notice, lawful basis, access, correction, retention, and deletion rules;
- restrict staff access to the minimum required for their task;
- avoid copying data into logs, analytics, notifications, or support tools;
- encrypt and audit access;
- test tenant/branch isolation and export behavior.

A sale record may be operationally necessary without attaching a named customer. The product must not make customer identity mandatory unless a validated legal/business requirement exists.

## 7. Notices, consent, and preference management

Notices must be clear, accessible, localized, and shown at the relevant point of collection or use.

Separate:
- account/service terms;
- privacy notice;
- optional public publication consent/configuration;
- optional enquiry/contact disclosure;
- optional marketing consent;
- optional analytics or research consent where required;
- provider-specific notices where data is transferred to an external service.

Do not bundle optional marketing or public publication consent into general account registration. Consent must be recorded with subject, purpose, scope, notice version, timestamp, method, and withdrawal event where applicable.

A withdrawal must stop future optional processing/publication where feasible. It does not automatically erase records that must lawfully be retained; those records must be restricted to the remaining lawful purpose.

## 8. Data-subject rights workflow

The exact rights, exemptions, identity verification, deadlines, and appeal procedures must be mapped from applicable Ethiopian law by qualified counsel.

The product must be capable of supporting the approved rights workflow, potentially including:
- request access or confirmation of processing;
- obtain a usable copy;
- correct inaccurate personal data;
- request deletion or restriction where applicable;
- object or withdraw consent where applicable;
- request information about recipients and processing;
- complain or appeal through the appropriate route.

Workflow:
1. Receive the request through a documented channel.
2. Verify the requester proportionately without collecting excessive new identity data.
3. Determine whether Pharmalink, the customer organization, or another party is responsible for the record.
4. Identify all relevant systems, processors, backups, exports, and legal holds.
5. Assess applicable rights, exceptions, retention duties, and third-party impacts.
6. Record approval, partial fulfillment, refusal, or need for clarification with reasons.
7. Execute access/correction/deletion/restriction through controlled jobs.
8. Verify completion across active systems and applicable processors.
9. communicate the outcome within the legally approved timeline.
10. Preserve a minimal request audit record without retaining unnecessary copies of the requested data.

A deletion request must not silently remove required financial, pharmacy, safety, security, or legal records. Where retention is required, restrict access and use to that purpose and explain the limitation as permitted by law.

## 9. Retention, deletion, and anonymization

Create a retention schedule by data class and legal/business purpose. Do not use one global retention period.

For every class define:
- retention trigger (creation, closure, last activity, contract end, legal event);
- minimum and maximum retention period after legal review;
- legal-hold conditions;
- deletion/anonymization method;
- backup expiry behavior;
- processor deletion confirmation;
- audit evidence of completion.

Candidate classes requiring separate schedules:
- account and authentication records;
- membership and access history;
- establishment/professional verification evidence;
- pharmacy operational and financial records;
- prescription/dispensing/customer records if enabled;
- public profile and availability projections;
- public search/security logs;
- enquiries and support tickets;
- billing and payment records;
- analytics/telemetry;
- uploaded files and exports;
- backups and disaster-recovery snapshots.

### 9.1 Record-class retention decision matrix

The matrix below is the minimum policy inventory. It deliberately separates a legal minimum from a product proposal and from unresolved legal review. A blank or unresolved duration is not permission to retain indefinitely or to delete immediately.

| Record class | Purpose and accountable source owner | Retention trigger / current evidence | Access and hold treatment | End-of-life treatment and unresolved gate |
|---|---|---|---|---|
| Account, authentication, recovery, session and device-security records | Account security; identity/security owner | Account closure, credential rotation, session expiry, or security event. No universal statutory period established here. | Highly restricted; preserve only incident, fraud, or legal evidence with a documented purpose and hold. | Revoke active credentials promptly; delete transient secrets/tokens on expiry; retain minimum event evidence only for an approved period. Set separate periods for credentials, access logs, and security incidents. |
| Organization membership, role, grant and authorization history | Tenant access governance; organization/tenant owner | Membership/grant end or tenant closure; retain attribution needed to explain prior authorized actions. Exact period requires legal and business review. | Restricted to authorized tenant administrators and security/privacy reviewers; holds are record- and purpose-specific. | Remove current access immediately; preserve minimal historical attribution where justified; do not retain old credentials or active access merely to preserve audit history. |
| Establishment licences, professional credentials and verification evidence | Eligibility/verification; platform or tenant controller according to actual purpose | Evidence expiry, replacement, verification decision, relationship end, or legal challenge. No single period established. | Sensitive identity/credential data; narrow reviewer access; no general staff browsing; hold only for a defined dispute or legal duty. | Expire/revoke current authorization separately from evidence retention; minimize copies, retain verification result/provenance where sufficient, and securely delete unnecessary source images after approved trigger. |
| Pharmacy operational records: catalogue, batches, receipts, stock movements, counts, transfers, expiry, recall and disposal | Pharmacy operations and traceability; tenant pharmacy controller | Business event/record finalization, batch exhaustion/disposition, recall/investigation, or branch closure. Exact ordinary-category period requires EFDA/standard/regional review. | Tenant/branch-scoped; professional or regulator access only where the applicable action/rule requires it; holds for quality, recall, inspection or dispute must be scoped. | Preserve immutable transaction lineage; correct through linked records; archive/delete only after legal, safety, tax and dispute dependencies expire. Do not apply the controlled-medicine period to all ordinary stock by analogy. |
| Supplier, purchase order, receipt and supplier invoice evidence | Purchasing owns source commercial evidence; Finance owns payable/posting evidence | Invoice/transaction and applicable tax declaration filing; tax record period may be the longer of Commercial Code period or five years from filing under Federal Tax Administration Proclamation 983/2016 Article 17, subject to current consolidated-law review and proceedings. | Finance/purchasing scope; protect supplier personal data and confidential prices; legal/tax hold blocks relevant deletion. | Preserve original documents and correction lineage; delete redundant working copies after approved expiry; do not delete source invoice merely because payable was settled. |
| Sales, receipts, returns, refunds, payment and cash-session records | Sales/returns/payments/finance according to module ownership | Final transaction and relevant tax declaration filing; Article 17 tax rule applies only to records required for tax purposes, with Commercial Code and proceeding extensions to be assessed. | Branch and finance roles; customer identifiers minimized; tax/audit inspection access logged. | Preserve issued document snapshots and financial lineage; separate personal-data minimization from required transaction evidence; do not assume every sale contains a customer identity. |
| Customer, prescription and dispensing personal data, if ever enabled | Pharmacy controller; exact controller/processor allocation depends on service model | Collection/use end, prescription/dispensing event, applicable sector rule, dispute or legal proceeding. No general duration established by this specification. | Highest practical minimization; no public/search/advertising use; tightly limited professional and case-based access. | Prefer not to collect in first release; if approved, separate personal identity from transaction evidence where lawful and feasible; erase or restrict when purpose/legal period ends. |
| Public profile, listing and availability projection | Public-discovery controller/processor per documented role | Opt-out, pause, source change, profile closure, or projection expiry. Public-serving cache/search freshness objective is operational, not a retention statute. | Public data only; private source fields never copied into public projections. | Withdraw promptly using tombstones and generation fencing; expire caches/indexes; retain only minimal publication/withdrawal audit evidence for an approved period. |
| Enquiries, support tickets, moderation and complaints | Service/support or tenant controller depending on channel | Case closure, appeal/dispute end, contract end, or security incident. Period unresolved by record purpose. | Case-scoped; redact health/identity details; exceptional support access requires separate grant and audit. | Delete unnecessary message attachments and copied data; preserve only necessary decision/evidence metadata under an approved schedule. |
| Platform audit, security, privacy-request and incident evidence | Platform security/privacy owner; tenant audit owner for tenant business events | Event/incident/case closure and any applicable statutory or contractual period. No single universal period. | Tamper-evident, least privilege, separate from analytics; legal hold scoped by event and data class. | Keep minimal actor/action/time/result/provenance; avoid payloads and secrets; apply separate retention for routine telemetry versus investigations. |
| Analytics, diagnostics and product telemetry | Product/operations owner | Collection date or aggregation; purpose-specific operational window. No statutory period established here. | Aggregated or pseudonymized; prohibit re-identification and secondary use without review. | Shortest useful period; aggregate or delete; test re-identification risk before calling data anonymous. |
| Attachments, exports, temporary files and downloaded copies | Source record owner plus storage/export service owner | Attachment detachment/source expiry; export grant expiry; recipient copy leaves platform custody. | Inherit source classification, tenant scope and holds; export access reauthorized at download. | Version-aware purge of originals/previews/replicas/temp copies after retention decision. Revocation cannot remotely erase a recipient's downloaded copy. |
| Database, object-store and disaster-recovery backups | Platform data/operations owner; source controller obligations remain applicable | Backup creation, expiry tier, restore test, legal hold and recovery-point retirement. No independent blanket legal period established. | Encrypted, separately administered, access-restricted; restore only into controlled environment; privacy/lifecycle overlays applied before service. | Expire by approved backup policy; on restore reconcile current deletion, restriction, holds and revocations before access. Backup expiry is distinct from active-system deletion. |
| Processor/subprocessor copies and provider logs | Relevant controller plus processor owner under contract | Processing purpose end, contract/retention clause, rights request, incident or legal hold. Provider-specific evidence required. | Contractual purpose limitation, least privilege, transfer review and auditable processor access. | Obtain scoped completion evidence; record delayed/failed deletion; do not mark a rights case complete solely because a request was sent. |

### 9.2 Retention schedule decision and enforcement contract

For each deployed record class and processing purpose, the approved schedule must additionally record: The physical schema/object registry in [Specification 29 §§5.6.2 and 5.8.1](29-application-architecture-api-database-and-deployment-contract.md) must carry the schedule ID/version and reconcile it across every materially different physical copy; this privacy schedule remains authoritative for legal/accountability decisions. unique schedule ID/version; record schema/table/object classes and derived copies; controller/processor and accountable owner; jurisdiction and establishment/product/action scope; exact source provision and effective version; legal basis and purpose; start event and computable trigger; minimum/maximum period or explicit unresolved status; event that suspends or extends deletion; hold authority/reviewer/review date; access restriction while retained; archive and export behavior; active deletion/anonymization method; processor confirmation; backup expiry tier; restore tombstone/reconciliation rule; and evidence required to verify completion.

The retention engine must not calculate expiry from a single generic created-at timestamp where the governing rule starts at tax-declaration filing, case closure, contract end, batch disposition, or another event. It must support a later-of calculation where multiple applicable periods govern, and a hold must suspend only the covered record/action. A new law, amendment, directive, jurisdiction, or product-category decision creates a reviewed schedule version; it must not silently rewrite already executed deletion decisions.

No numeric period may be promoted to production configuration solely because it appears in this candidate matrix. Legal/privacy/accounting owners must approve the exact record scope, trigger, source text, applicability, and any longer period. Until then, mark the affected workflow or deletion path unresolved and apply a documented, narrowly scoped preservation control rather than indefinite blanket retention.

Anonymization must be tested for re-identification risk. Removing a name while retaining unique combinations of branch, date, product, and transaction may not produce anonymous data.

## 10. Processor and third-party data sharing

Every external provider must be governed by [Specification 21](21-external-integrations-and-provider-lifecycle-specification.md).

Before sending personal data to a provider, document:
- purpose and minimum fields;
- recipient and subprocessor;
- contractual role and instructions;
- processing/storage locations;
- security measures;
- retention/deletion;
- breach notification and cooperation;
- data-subject request support;
- transfer mechanism/legal basis where cross-border;
- audit/assurance rights;
- provider exit and data return/deletion.

Do not send sensitive pharmacy/customer data to analytics, crash reporting, AI, messaging, or support vendors unless specifically approved and minimized.

## 11. Cross-border transfers and hosting location

Hosting region, backups, support access, analytics, messaging, payment, and monitoring can all create cross-border data flows.

Before production:
- map each data flow and physical/administrative access location;
- identify legal restrictions and permitted transfer mechanisms;
- assess provider/subprocessor locations and remote support access;
- document safeguards, approvals, and notices;
- determine whether local hosting or localization is required for any data category;
- ensure contracts and technical configuration match the approved architecture.

Do not assume that selecting an Ethiopian cloud region means all data remains in Ethiopia. Do not assume cross-border processing is prohibited or permitted without legal analysis.

## 12. Privacy incident and breach response

Privacy incidents include unauthorized access, disclosure, loss, alteration, deletion, misdelivery, credential compromise, excessive internal access, provider breach, and unintended public exposure.

Response workflow:
1. detect and report through a documented channel;
2. preserve evidence and relevant logs;
3. contain access/exposure without destroying forensic evidence;
4. identify affected data, subjects, systems, providers, regions, and time window;
5. assess likely impact and ongoing risk;
6. involve privacy/security/legal owners;
7. determine notification duties and deadlines under applicable law;
8. notify affected parties/authorities where legally required and approved;
9. remediate root cause and rotate/revoke credentials as needed;
10. record decisions, communications, and lessons learned;
11. verify controls and monitor for recurrence.

Do not make public assurances or delay legally required notifications while waiting for a complete root-cause analysis. Maintain a decision log and escalation contacts.

## 13. Privacy engineering and access controls

Required controls:
- field-level minimization and allowlisted API response schemas;
- server-side tenant/branch authorization;
- purpose-bound support and verification access;
- encryption in transit and at rest;
- secure secret and key management;
- sensitive document access logging;
- redaction of logs and error responses;
- no sensitive data in URLs or push payloads;
- safe export and temporary file lifecycle;
- deletion/restriction propagation to indexes, caches, processors, and public projections;
- privacy tests in CI and release acceptance;
- privacy review for new fields, integrations, AI features, analytics, and public capabilities.

Sensitive data should not be copied into multiple services merely for convenience. Keep a clear source of truth and a documented lifecycle.

## 14. Required test scenarios

Automated and operational tests must prove:
- ordinary public search works without account registration;
- search terms and precise location are not exposed to pharmacies;
- public discovery does not create persistent health-interest profiles;
- customer identity is not mandatory for a sale unless the approved workflow requires it;
- sensitive records are not included in logs, analytics, URLs, or push previews;
- a user cannot access another tenant's personal or pharmacy customer data;
- support access is purpose-bound, time-limited, and audited;
- optional publication and marketing consent are separate from account registration;
- withdrawal of public publication removes public projections but preserves required private records;
- data-subject request workflow identifies records across active systems and processors;
- deletion jobs honor legal holds and approved retention schedules;
- case-level and per-system work-item states remain distinct; a case cannot be completed while required work is queued, awaiting processor confirmation, failed, or unverifiable;
- legal holds preserve only the approved record classes and restrict access to the hold purpose; hold release triggers retention re-evaluation;
- attachment deletion covers object versions, replicas, previews, extracts, temporary copies, grants, and restore tombstones;
- export revocation blocks new downloads, expires active grants, and records that downloaded recipient copies may be outside platform control;
- processor deletion instructions are not treated as completed until scoped confirmation or an approved exception is recorded;
- delayed backup expiry is reported separately from active-system deletion and cannot be described as immediate erasure;
- privacy-case evidence does not recreate or retain the deleted payload;
- backups expire according to the approved schedule and cannot be accessed by ordinary users;
- cross-border providers cannot be enabled without an approved data-flow record;
- provider deletion requests and confirmations are traceable;
- incident workflow captures scope, decisions, and legally required notifications;
- anonymized analytics cannot reasonably be joined back to an identifiable person under the approved threat model.
- every production record class maps to an approved purpose, owner, legal/source basis, retention trigger, schedule version, access rule, hold rule, and end-of-life action;
- a tax record's expiry is calculated from the applicable declaration filing date and the longer applicable statutory period, not from transaction creation; verify the implementation against Specification 17 §11.1;
- a proceeding or legal hold extends only the identified records and actions, and release triggers a fresh retention evaluation;
- an account closure, staff departure, branch closure, or tenant exit does not cascade-delete records with a separate lawful retention purpose;
- an unresolved schedule cannot silently cause automatic purge or indefinite retention of unrelated data;
- a retention schedule amendment is versioned and does not rewrite prior execution evidence or reset an existing trigger;
- backup restoration does not restart retention clocks and applies current deletion, restriction, and hold overlays before service;
- personal identifiers not required for a retained business/tax record are minimized or separated where lawful and technically feasible;
- tax-record hosting, backup, processor, and support locations pass the specific location review recorded in Specification 17 §11.1 before production use.

## 15. Open decisions before implementation

1. Which customer, patient, staff, owner, supplier-contact, and public-user data is actually necessary for the first release?
2. Does the first release store identifiable customer, prescription, or dispensing records at all?
3. For each processing purpose, who is controller, processor, joint controller, or another legally defined party?
4. What lawful basis and notice are required for each data category and purpose?
5. Which records are health data or otherwise specially protected under applicable law?
6. What are the statutory retention periods for operational, financial, prescription, dispensing, security, and verification records?
7. What data-subject rights, exemptions, response deadlines, and appeal routes apply?
8. Which hosting, backup, support, analytics, messaging, and payment regions are legally acceptable?
9. Which cross-border transfers require approval or safeguards?
10. What privacy incident notification duties and timelines apply?
11. Which analytics are necessary, and can they be aggregated or processed without personal data?
12. What contract terms and processor controls are required for each external provider?
13. What evidence is needed to prove deletion/restriction has propagated to backups, caches, indexes, and processors?
14. Which privacy officer/legal owner will approve new processing purposes and material product changes?

Do not enable sensitive customer/prescription records, health-related profiling, or cross-border provider processing until these questions are resolved and documented by qualified reviewers.
## 16. Rights requests, identity lifecycle, and cross-system reconciliation

### 16.1 Separate account closure from data rights
Account deactivation, tenant membership revocation, organization offboarding, subscription termination, withdrawal of consent, correction, restriction, deletion, and anonymization are separate operations with distinct scope, authority, legal basis, and effects. A request to close an account does not automatically revoke unrelated memberships, delete legally retained pharmacy records, or close a tenant. Conversely, retained business records do not justify retaining an account's active authentication or routine access.

Account closure must be resolved across the person's identity domain, not by deleting a single tenant-local user row. The identity service must identify all active sessions, refresh/recovery tokens, devices, personal API credentials, tenant memberships, delegated grants, pending invitations, and identity-linked platform records. Closure disables authentication globally and explicitly revokes or lawfully exceptions each active membership/grant; it does not disclose the person's other tenant relationships to any one tenant.

The request must distinguish: temporary account lock for suspected compromise; voluntary account deactivation; permanent identity closure; tenant membership revocation; and a privacy deletion/anonymization request. Each has its own authority, trigger, reversibility, and record-class effects. Permanent identity closure is not proof that all personal data has been erased: statutory/contractual records, scoped holds, fraud/security evidence, and processor copies are assessed under their own schedules and legal bases. Retain only the minimum stable attribution needed for lawful business records, with pseudonymization where approved. A tenant administrator can remove access in that tenant but cannot close the global identity or decide deletion of Pharmalink-held identity data.

### 16.2 Discovery and scope of a rights request
A rights-request case must use a controlled search inventory covering identity/account systems, tenant memberships, tenant-held operational records, platform verification/support records, integrations/processors, attachments, exports, caches, indexes, analytics, device-local data where administratively controllable, and backup/restore pathways. Scope is resolved using identity linkage and provenance, not an unbounded search by name or unsafe cross-tenant query. The case records systems searched, search identifiers, exclusions, owners, findings, and completion evidence. A person's data in a tenant's lawful business records must be assessed separately from the platform's account/profile data.

### 16.3 Legal holds and retention exceptions
Each hold must have a lawful basis confirmed by qualified review, authorized owner, affected record classes, narrow scope, start date, review/expiry date, and release procedure. A hold prevents only the deletion or alteration that it legitimately requires; it must not automatically preserve all data belonging to the person. Restrict held records to the hold purpose and designated reviewers, and record access. When a hold ends, re-evaluate the applicable retention schedule and execute eligible actions.

### 16.4 Correction and identity unlinking
Corrections must preserve prior values where legally required for audit, with a versioned correction or source-linked amendment rather than silently changing historical facts. Account identity unlinking, identifier rotation, and pseudonymization must be evaluated for security, fraud prevention, referential integrity, and lawful attribution. Avoid irreversible anonymization claims unless re-identification risk is assessed and tested.

### 16.5 Completion, partial completion, and verification
A request may be completed, partially completed, restricted, deferred under a lawful exception, or refused after qualified review. Explain the result, affected data classes, reasons for retained data, applicable review/appeal route, and verified completion date. Completion checks must reconcile active stores, processors, public/search projections, caches, attachments, temporary exports, and applicable deletion queues. Backups may follow an approved expiry cycle when immediate deletion is not technically practicable; restore procedures must prevent deleted/restricted data from being reintroduced into active systems, through post-restore privacy reconciliation or equivalent controls. Do not promise immediate deletion from immutable backups absent demonstrated capability and approved policy.

### 16.6 Controller/processor accountability
For each request, incident, export, and deletion action, determine the party responsible for the processing under the applicable law and contract. Do not assume Pharmalink or the pharmacy is controller/processor for every dataset or purpose. The platform must support routing and coordination where another party is responsible, without exposing unrelated tenant records.

### 16.7 Acceptance tests
- Account deactivation removes authentication globally, revokes all sessions/devices/recovery credentials, and explicitly resolves active memberships/grants across tenants; it does not delete tenant-owned business records or disclose one tenant's membership data to another.
- A tenant administrator can revoke only that tenant's membership and cannot close the global identity, inspect other memberships, or erase platform-held identity data.
- Permanent identity closure, temporary security lock, membership revocation, and privacy deletion/anonymization follow distinct authorized workflows and produce distinct evidence.
- Membership revocation and tenant closure do not masquerade as deletion.
- Request identity verification is proportionate and never creates excessive new identity data.
- Search inventory finds relevant active records and documents legitimate exclusions and tenant boundaries.
- Held records are scoped, inaccessible to ordinary use, reviewed for expiry, and not over-retained.
- Corrections preserve legally required provenance and cannot alter ledger/audit history silently.
- Deletion/anonymization is verified across active stores, processors, indexes, public projections, caches, temporary exports, and restore reconciliation.
- A backup restore followed by privacy reconciliation does not resurrect records whose deletion/restriction has since become effective.
- Tenant exit cannot trigger destructive cascades across shared identities or other tenants.

### 16.8 Case and per-system execution lifecycle

A rights-request case and the work performed in each system are separate state machines. Use stable machine-readable states; labels shown to users may be localized. At minimum, the case lifecycle must support:

| Case state | Meaning and exit condition |
|---|---|
| Received | Request durably registered with receipt time, channel, and case ID |
| Verification pending | Proportionate identity/authority verification is incomplete; execution is restricted to safe intake and clarification |
| Scope discovery | Identity links, responsible parties, data classes, systems, recipients, and exclusions are being established |
| Legal/policy review | Rights, lawful basis, retention, holds, controller/processor responsibility, and third-party effects are assessed |
| Approved for execution | Authorized actions and prohibited actions are itemized, scoped, and approved |
| Execution in progress | Approved work items are being executed through controlled, idempotent jobs |
| Awaiting external party | A processor/controller/recipient response or deletion confirmation is outstanding |
| Verification pending | All required execution attempts have outcomes; independent completion checks remain |
| Completed | Every in-scope work item has a verified terminal outcome and no outstanding obligation is being represented as complete |
| Partially completed / restricted | Some items are completed; remaining items are retained, restricted, deferred, or excluded under recorded lawful reasons |
| Refused | Request or specific items are refused after authorized review with reasons and review/appeal route |
| Cancelled / withdrawn | The requester withdrew the request or it was closed before execution where lawful; already completed or legally required actions are not reversed automatically |

A case may move from discovery or review back to an earlier non-terminal state when new evidence changes scope. A completed case is not reopened by silently changing its outcome; a new linked case or formal correction records newly discovered scope or an error. A failed job is not a terminal legal outcome: it remains retryable, escalated, or explicitly excepted.

Each in-scope data location is a durable work item with: case ID; responsible controller/processor and system owner; tenant/person scope; record-class and purpose; source identifiers or privacy-safe locator; action (access, correction, restriction, deletion, anonymization, unlinking, publication withdrawal); applicable hold/retention decision; execution command/idempotency key; status; attempt history; result/evidence reference; reviewer; and next action/deadline. The case audit must not duplicate the underlying sensitive payload or retain a new identity dataset merely to prove completion.

Work-item outcomes must distinguish at least: not applicable with reason, blocked pending verification/review, held, retention required/restricted, queued, in progress, completed and verified, processor acknowledgement pending, retryable failure, permanent failure/escalation, and unable to verify. A case cannot be marked Completed while a required item is merely queued, awaiting processor confirmation, failed, or unverifiable. A Partially completed/restricted outcome must identify each remaining item, its reason, accountable owner, next review/expiry trigger, and what the requester may be told.

### 16.9 Evidence, exports, attachments, processors, and backup expiry

Completion evidence is proportionate and verifiable. Record the target system and scope, command/job identity, timestamps, outcome, verification method, relevant object/version or projection generation, processor response reference, reviewer, and exception. Do not copy deleted content into the case record, logs, notifications, or evidence attachment. Hashes and opaque references may support integrity checks but do not by themselves prove deletion.

Apply these specific rules:
- **Public discovery:** withdrawal first blocks serving the affected projection, then removes or invalidates search/cache/CDN/subscription copies. Verify every serving path against the current publication/privacy control version. See Specification 19 §13.1.
- **Attachments and object storage:** detach or restrict access immediately where authorized; preserve objects only while a valid retention/hold rule requires it; otherwise schedule version-aware object deletion and verify provider lifecycle completion. Database metadata, object versions, thumbnails/previews, replicas, and backup copies are separate work items.
- **Exports and temporary artifacts:** revoke unexpired download grants, stop queued generation where safe, remove active stored artifacts and temporary working copies, and record expiry/purge evidence. An export already downloaded or copied outside systems under Pharmalink's control cannot be remotely recalled; explain that limitation and assess any known recipients under the applicable controller/processor duties.
- **Processors and recipients:** issue a scoped, authenticated instruction through the approved provider process; track acknowledgement, completion evidence, exceptions, and any downstream subprocessor obligation. A sent request is not proof of deletion. Escalate overdue or unverifiable responses to the accountable controller/privacy owner.
- **Backups and immutable recovery copies:** record the affected backup sets, approved expiry schedule, access restrictions, and restore tombstone/control needed to prevent resurrection. Do not claim deletion from a retained immutable backup before its verified expiry or other approved destruction. Restore reconciliation must apply the latest control state before data becomes available.
- **Legal holds:** hold only the record classes and actions within the approved scope. The hold itself does not authorize new processing, broader access, or indefinite retention. Release triggers a fresh retention decision and eligible work items.
- **Logs and audit:** retain only the minimum request/decision/execution metadata under its own approved retention class. Redact or avoid payloads and avoid recording the deleted personal data in error messages.

Where technical constraints require delayed physical deletion, distinguish immediate access restriction, removal from active serving systems, processor completion, backup expiry, and final verified purge as separate milestones. User-facing status must not collapse them into a false statement that all copies have been erased.






### 16.10 Concurrent writes, control ordering, and anti-resurrection enforcement

A rights-request decision must remain effective across concurrent writes, imports, synchronization, projection rebuilds, retries, and recovery. Completing a deletion or restriction job against the records visible at one point in time is not sufficient if another execution path can recreate, republish, or expose the same in-scope personal data afterward.

Maintain an authoritative, versioned privacy-control state for each applicable subject/resource and record-class scope. The control state must identify the case or approved decision, action and purpose, effective time, scope, retention/hold disposition, current control version or monotonic sequence, and any release/expiry condition. It must be independently addressable from derived projections and must not depend solely on a cache, search index, export manifest, or restorable application snapshot. The record locator and control metadata must be minimized; do not create a duplicate sensitive-content store merely to enforce the control.

Every write or reintroduction path that could create, import, synchronize, restore, publish, or serve in-scope personal data must consult the current authoritative control state before commit or disclosure. This includes ordinary API writes, bulk imports, provider callbacks, offline synchronization, event consumers, retries, scheduled jobs, support tools, export generation, search/index rebuilds, caches, public projections, and restore/replay. If the control state cannot be established, block the affected processing or serving path and retain a safe, non-disclosing pending state; do not assume that absence of a local tombstone means no restriction exists.

Define a deterministic serialization rule for races:
- If a restriction, deletion decision, or hold commits before a conflicting write or disclosure reaches its authoritative commit/serve boundary, the later operation must enforce the newer control state and must not recreate or disclose the prohibited data.
- If a legitimate write commits first, it must be discoverable through the same approved subject/scope linkage and added to the rights case's outstanding work, without broadening the request beyond its authorized purpose.
- A projection, export, cache fill, or replay that began before a control change cannot publish after that change using a stale control version. It must revalidate at its final publication boundary or be discarded and rebuilt.
- A later hold, correction, restriction release, or amended decision must create a new authorized control version. It cannot be implemented by deleting or rewriting prior decision evidence, and it cannot silently reactivate data already lawfully removed.
- A queued deletion must pause if a new authoritative hold or conflicting legal/policy decision commits before the destructive action. A hold created after a completed deletion does not recreate deleted content; the case records the irreversible outcome and the new decision's remaining lawful scope.

Each asynchronous work item must bind its case ID, target scope, action, idempotency identity, and privacy-control version. Before each irreversible action and before marking an item verified, the worker must re-check that the bound version remains current and that no newer hold, correction, scope change, or revocation supersedes it. A stale worker must stop and return the item for reconciliation; it must not overwrite the newer decision. Retries resume the same work item and reconcile prior outcomes rather than repeat an irreversible effect.

For external processors or recipients, record the exact instruction version and dispatch attempt. If the response is lost or ambiguous, reconcile the original request with the processor before retrying; do not send a second destructive instruction merely because the first acknowledgement is missing. Processor acknowledgement remains distinct from verified completion. A changed instruction requires a new authorized version and an auditable link to the superseded instruction.

**Additional acceptance tests:**

1. A deletion/restriction control committed before a concurrent import, callback, offline sync, or API write prevents the prohibited record from becoming active or publicly available.
2. A legitimate write that commits immediately before a rights control is discoverable and becomes an outstanding work item within the approved request scope.
3. A projection or export generated under an old control version cannot publish or be downloaded after a newer restriction commits.
4. A cache fill, search rebuild, event replay, or restore cannot resurrect a deleted or restricted record from stale source data.
5. A queued deletion pauses when a new applicable legal hold commits before the destructive boundary; the hold is scoped and does not authorize unrelated processing.
6. A stale worker cannot mark completion or overwrite a newer correction, hold, release, or scope decision.
7. A lost processor response is reconciled against the original instruction identity before any retry; no duplicate destructive instruction is issued.
8. Control-state unavailability fails closed for affected disclosure and mutation paths while preserving safe case intake and unrelated processing.
9. Control-version gaps, regressions, conflicting updates, or unverifiable provenance block completion and raise an owned reconciliation task.
10. A completed deletion followed by a later hold does not recreate content; the evidence records the prior irreversible outcome and the new hold's remaining scope.

Specification 26 governs the recovery-point and post-restore reconciliation mechanics. This section governs the rights-decision ordering and anti-resurrection invariant across ordinary and asynchronous processing; the two contracts must be tested together.

## 17. Article-specific Ethiopia data-location and portability controls

Specification 09 §6.2 records the primary-source clauses from Personal Data Protection Proclamation No. 1321/2024. This section converts those clauses into mandatory architecture and release gates; it does not replace qualified legal interpretation.

### 17.1 Ethiopia storage-location inventory

Article 22(1) states that every data controller or processor must ensure storage, on a server or data centre located in Ethiopia, of personal data collected or obtained locally. Treat this as a mandatory location requirement for in-scope personal data, not as an optional regional preference. Before production, maintain a versioned location register for each personal-data class and each copy/processing path: primary database, object store, replicas, snapshots, backups, disaster-recovery site, logs, traces, metrics, search/index systems, support and debugging tools, provider/subprocessor systems, export staging, email/messaging attachments, and temporary processing. Record physical hosting country, provider legal entity, controller/processor role, data class, purpose, access location, transfer route, encryption/key custody, retention, and supporting evidence.

A locally hosted primary database does not establish compliance if a replica, backup, log, support export, or processor copy containing locally collected personal data is stored elsewhere. Remote access from another jurisdiction, transient processing, support access and provider telemetry must be assessed separately under the applicable transfer/processing provisions; do not assume every remote access is legally identical to storage or transfer, and do not assume it is outside the law. Obtain qualified advice for each pattern.

### 17.2 Cross-border transfer and sensitive-data approval

Articles 18–21 establish cross-border transfer conditions and safeguards. Article 22(3) expressly requires prior Authority approval for cross-border transfer of sensitive personal data. The platform must therefore maintain a deny-by-default provider/region allowlist for personal-data flows. A provider cannot be enabled solely because it offers encryption, has a data-processing agreement, or is commercially convenient. Before activation, record data categories, source and destination countries, recipient/controller/processor, purpose, legal route, adequacy/safeguards, required Authority approval and evidence, onward-transfer controls, retention/deletion, incident contact, and reviewer decision. Where sensitive personal data is involved, require verified prior Authority approval before the transfer path can execute. If the legal basis or location is unresolved, block that data flow while preserving unrelated non-personal or approved local functionality.

### 17.3 Sensitive health data and minors

Article 9 treats sensitive personal data processing as prohibited except within its specified conditions and safeguards; health data is within the statutory sensitive-data definition. No prescription, diagnosis, dispensing, patient history or patient-linked health data feature may be enabled until each purpose, legal basis/exception, data minimization rule, authorized professional access, notice, retention schedule, security safeguards, location, and transfer route has been approved. Generic service consent is not sufficient evidence for a sensitive-data exception.

Article 11 requires processing of a minor's personal data to protect the minor's rights and best interests and places the burden of proof on the controller. Any proposed workflow that may collect a minor's data requires a separate assessment of age assurance, parent/guardian/tutor authorization where relied upon, purpose, minimum data, retention, communications and access. Do not introduce a date-of-birth field or collect identity documents merely as a workaround; first determine whether the workflow should collect the data at all.

### 17.4 Individual data portability is not tenant export

Article 32's data-subject portability right concerns personal data about the requester that the requester provided to a controller or processor, in a structured, commonly used and machine-readable format, with direct transmission where technically possible and subject to the Article's stated exceptions. This is separate from a tenant continuity export, accounting package, branch export, migration package, or business-transfer package in Specification 26. The request workflow must identify the data subject, relevant controller/processor, data actually provided by that subject, recipient/destination where direct transmission is requested, format, security, and any rights-of-others/public-interest exception. It must not expose other employees', suppliers', customers' or pharmacy records simply because they share a tenant export. Record any limitation and the qualified review basis; do not use a blanket tenant-owner approval as a substitute for the data subject's right.

### 17.5 Release gate and verification evidence

Before production, privacy/legal owners must approve the location register, transfer inventory, provider allowlist, sensitive-data decision matrix, minor-data decision, and Article 32 portability workflow. Architecture evidence must show the physical location and region configuration for each deployed store and provider path, including backup/restore and operational tooling. A location unknown, unverified provider subprocessor, absent required approval, or cross-border sensitive-data path without prior Authority approval blocks that path. Test both allowed and denied flows and verify that retries, failover, backups, support tooling, exports and disaster recovery cannot bypass the location/transfer policy.
