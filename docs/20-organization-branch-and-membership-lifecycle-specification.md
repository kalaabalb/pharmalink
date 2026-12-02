# 20 — Organization, branch, and membership lifecycle specification

**Status:** Draft — customer discovery, Ethiopian legal review, privacy review, and operational validation required  
**Priority:** Critical — tenant identity and membership boundaries underpin every private and public capability  
**Scope:** Customer organization records, tenant boundaries, branches, invitations, memberships, role assignment, access recovery, ownership changes, organization suspension, subscription/entitlement boundaries, export, and offboarding.

## 1. Purpose and terminology

This specification defines how a pharmacy business becomes a Pharmalink customer, how its branches and staff are represented, and how access changes over time.

Keep these concepts separate:

- **Person/account:** an individual identity used to authenticate.
- **Customer organization:** the customer workspace and tenant security boundary in Pharmalink.
- **Legal entity:** the real-world legal person or business that may own or operate one or more establishments. The relationship to a customer organization must be explicit and verified to the degree required.
- **Establishment/branch:** a real-world operating location with its own address, evidence, operational configuration, and branch-scoped data.
- **Membership:** a person's relationship to a customer organization.
- **Role assignment:** a set of permissions granted to a member at a defined scope.
- **Establishment evidence:** evidence about a particular establishment, category, issuer, jurisdiction, and validity period.
- **Professional credential:** evidence about a particular person and their professional scope.
- **Service entitlement:** a software capability available under the customer's service plan or agreement.
- **Public participation:** a separate, explicit opt-in to one or more public capabilities.

These concepts must not be collapsed into one “verified pharmacy” or “licensed user” flag.

A customer organization may be used for private management without public selling or public listing. Ordinary account registration, sign-in, invitation acceptance, and permitted management work do not require an individual's professional licence.

## 2. Tenant and legal-entity relationship

The tenant is the server-enforced customer data boundary. It is not automatically proof of a legal entity, pharmacy licence, or right to operate.

Before implementation, field research must determine whether the usual customer relationship is:
- one tenant per legal entity;
- one tenant per pharmacy business/brand, potentially representing multiple legal entities;
- one tenant per owner/operator with multiple independently licensed establishments;
- another locally appropriate structure.

Do not assume a one-to-one mapping between tenant, legal entity, owner, and establishment. The data model must support an explicit, reviewable relationship without allowing cross-tenant data access.

Candidate organization fields:
- stable organization ID;
- tenant ID (may be the same identifier only if the architecture explicitly chooses that);
- registered/legal name and trading name, with provenance;
- organization type and customer category;
- legal-entity identifiers where needed and lawful;
- authorized representatives and evidence of their authority where required;
- billing/service contact distinct from operational staff;
- lifecycle status and status reason;
- locale, timezone, and supported currency configuration;
- data export/offboarding configuration;
- created/updated timestamps and actor.

Avoid collecting owner identity documents or sensitive personal data merely because a person wants to use the software. Collect only what is needed for a defined legal, security, billing, or verification purpose.

## 3. Organization lifecycle

Candidate states:
- **Draft:** setup started; not yet operationally activated.
- **Pending review:** only a defined review is outstanding; identify its scope.
- **Active:** permitted software capabilities are available subject to role, evidence, and entitlement rules.
- **Restricted:** one or more specified capabilities are disabled with reason and review date; unrelated capabilities remain available.
- **Suspended:** access to specified service capabilities is suspended under an approved policy; data access, export, legal record retention, and support pathways remain defined.
- **Closing:** customer requested offboarding; new operational activity may be limited under policy while export and retention are handled.
- **Closed:** the customer service relationship has ended. This is not a statement that every retained record, backup, processor copy, or recipient-held export has been deleted; data disposition continues under its own record-class schedules and evidence.

Avoid using “pending verification” as a global state that blocks every capability. Store separate state machines for identity review, establishment evidence, professional credentials, subscription/entitlement, security restrictions, and public participation.

A state transition must record actor/system, time, reason, scope, prior state, new state, policy/version, notification, and appeal or review path where applicable.

### 3.1 Restriction scope and authority hierarchy

Every restriction is recorded against one explicit subject and scope: person account, one tenant membership, one branch assignment, one branch capability, one tenant capability, one service entitlement, one public projection, or a platform-wide service boundary. These scopes are not interchangeable and do not cascade by default.

- **Person/account security lock:** controls authentication to the person's identity across tenants. It is owned by identity/security operations and must not be used as a substitute for a tenant membership decision.
- **Tenant membership restriction/revocation:** controls one person's ability to act for one customer organization. It does not close the person's account or affect their unrelated memberships.
- **Branch assignment restriction:** removes access to one branch's resources while preserving other authorized branches and tenant-wide records explicitly granted.
- **Branch operational restriction/closure:** limits branch operations under the branch lifecycle; it does not automatically suspend the tenant or erase historical records.
- **Tenant capability restriction/suspension:** limits named tenant capabilities under a separately authorized platform/legal/security decision. It must not automatically disable unrelated tenants, delete data, or remove memberships.
- **Entitlement restriction:** applies the named software capability changes under the service agreement; it is not a security or legal finding.
- **Platform service restriction:** controls a platform-level service or security boundary and must not be represented as a customer-specific legal determination.

A restriction decision records the authority, evidence, subject ID, tenant/branch scope, capability set, start/effective time, expiry/review trigger, notification/appeal route, permitted continuity actions, and security/policy version. If a broader scope is necessary, it requires its own authority and explicit decision; the system must not infer it from a narrower restriction.


## 4. Organization onboarding workflow

1. A person creates an account or signs in using an approved authentication method.
2. The person creates a customer organization or accepts an invitation to an existing one.
3. The system checks for possible duplicate customer organizations without automatically merging them.
4. The creator states their relationship and authority to represent the organization; the exact evidence requirement is risk- and law-dependent.
5. The organization selects management-only as the default operating mode, unless it explicitly configures a public capability.
6. The system creates the initial organization workspace and records the initial owner/admin membership.
7. Branches may be created in draft/private setup state. This is not a representation that they are legally authorized to operate.
8. Establishment evidence is requested only when a specific capability or legal review requires it.
9. Professional credential evidence is requested only for a specific person/action/claim that requires it.
10. The organization configures its branches, catalogue, roles, suppliers, and operational settings.
11. The system records any service plan/entitlement separately from identity and legal evidence.
12. The organization can begin using each permitted management capability once its own prerequisites pass.

If an identity, authority, establishment, or credential check is pending, show the exact affected capability and next step. Do not silently disable unrelated private management functions.

## 5. Branch lifecycle and ownership

Candidate branch fields:
- stable branch ID and tenant ID;
- public/internal name;
- linked legal entity and operator, where known;
- address, locality, coordinates, and address confirmation provenance;
- branch category and service configuration;
- establishment evidence references;
- timezone and operating hours;
- branch-specific catalogue, stock, suppliers where applicable, POS, staff assignments, and financial scope;
- public publication configuration;
- operational status and closure reason.

Candidate states:
- draft;
- active for permitted internal operations;
- restricted;
- temporarily closed;
- permanently closed;
- archived.

Branch status must not be confused with public profile status. A branch may be active for private management while not publicly listed, subject to applicable law. Conversely, pausing a public profile does not automatically close the physical establishment or disable private records.

A branch transfer, rename, address correction, legal-entity change, or permanent closure must preserve history and transaction ownership. Do not rewrite old sales, stock movements, or evidence to make them appear to have occurred under a new branch.

### 5.1 Branch closure preflight and execution boundary

Temporary closure, permanent closure, archival, branch transfer, and tenant offboarding are separate transitions. Before a permanent-closure command can commit, the organization workflow must create a branch-specific closure manifest and resolve or explicitly disposition each applicable category:

- **Inventory and custody:** identify every on-hand batch and quantity bucket, held/quarantined/expired/recalled stock, in-transit transfer, count variance, and pending disposition. Transfer stock only through the Inventory-owned transfer workflow to an eligible destination; otherwise use the separately authorized return, quarantine, or disposal workflow. Never change a stock row's branch owner to simulate a transfer.
- **Cash and financial control:** close or explicitly hand over every cash session, preserve count/cutoff/variance snapshots, assign independent review of material variances, and reconcile or track unsettled payment/provider evidence. Branch closure is not proof of cash reconciliation.
- **Sales and customer obligations:** identify open sales/handovers, returns, refunds, voids, customer claims, and any legally required follow-up. Preserve the originating branch on all committed facts.
- **Purchasing and supplier obligations:** identify open purchase orders, partial deliveries, receipts, supplier returns, invoice matching/disputes, recognized payables, and initiated/unsettled supplier payments. Closure must not cancel or extinguish supplier obligations by changing branch status.
- **People and access:** identify active memberships, branch grants, assigned devices, pending approvals, and operational responsibilities. Revoke or narrow branch scope and reassign unfinished work through explicit commands while preserving original actor attribution and other-tenant memberships.
- **External and public surfaces:** pause or transfer branch-specific public projections only through their own lifecycle, revoke branch-bound integration credentials where applicable, and reconcile callbacks/jobs that can still target the branch.
- **Records and data copies:** account for branch-scoped exports, attachments, reports, caches, search projections, audit records, legal holds, retention schedules, backups, and customer export obligations. Closure does not itself authorize deletion or unrestricted historical access.

The closure manifest records the branch ID and tenant ID, effective time, initiating authority, category-by-category outcome, unresolved item IDs, accountable owner, due/review date, permitted post-closure actions, and evidence references. Ordinary new branch operations are blocked after the closure effective time. Only explicitly named closure, reconciliation, correction, legal-record retrieval, or recovery operations may continue, under current authorization and bounded scope.

Permanent closure is blocked while a required workflow remains pending or has an unknown external outcome, unless an approved exception policy allows closure with a durable obligation record, named owner, safe access mode, escalation and review date. An exception must never convert an unresolved item into a completed/reconciled state. Archival is a later transition and requires the approved no-open-operational-workflow condition; retained records remain subject to current access and retention rules.

A branch closure is not tenant closure, account deletion, legal-entity dissolution, or proof that the physical establishment has ceased lawful operation. Reopening requires a new authorized transition and fresh evaluation of current evidence and policy; it must not erase the closure interval or reactivate stale grants.

### 5.2 Establishment, legal-entity, and operator change

A branch's link to a legal entity, licence holder, or operating party is a separate, effective-dated relationship. It is not a simple editable branch profile field. The platform must preserve the identity of the real-world establishment and every prior relationship interval, evidence reference, review outcome, and source transaction.

A proposed change follows a controlled workflow:

1. Record the proposed relationship type (legal owner, licence holder, operator, tenant/customer association, authorized representative, or other specifically defined role), affected establishment, current and proposed parties, effective date or date range, reason, source and evidence references.
2. Authenticate the submitting person and verify their authority to submit for the relevant customer/party. A workspace-owner grant alone does not prove legal authority to transfer a pharmacy or licence.
3. Collect only evidence required by the approved jurisdiction/category policy. Verify issuer, subject identity, establishment, scope, validity, and effective dates. Unresolved legal interpretation, disputed parties, missing evidence, or conflicting dates place the relationship change on hold.
4. Obtain independent review by the designated verification authority. The submitter, proposed successor, and workspace owner cannot approve their own evidence where separation is required. A platform review records a software evidence decision only; it does not itself grant legal operating authority.
5. At activation, atomically close the prior relationship interval and create the new versioned relationship with source evidence, reviewer, policy version, effective time and audit/event identity. Reject overlapping active relationships where the approved relationship type requires exclusivity; do not invent exclusivity for relationship types that law or policy permits to coexist.
6. Re-evaluate only the capabilities that depend on the changed relationship. A new operator or licence holder does not inherit old staff permissions, professional credentials, workspace ownership, provider credentials, or public opt-ins. Old permissions and integration grants are revoked or reviewed at their owning lifecycle boundary.
7. Preserve the branch/establishment identity and historic operational records. New operator access to historical records requires a separate, purpose- and dataset-scoped authorization decision. The prior operator's lawful access, export, retention, and dispute obligations are separately assessed.
8. If the establishment is moving to a different tenant, do not move records by changing tenant or branch ownership in place. Require an approved source export and destination import/migration, explicit source/destination authority, exact dataset and date boundary, attachment and audit treatment, reconciliation, recipient verification, and lawful basis/retention review. The source tenant remains the owner of its records unless a separately reviewed legal and technical transfer decision says otherwise.
9. Record the effective transition and any future-dated interval without prematurely enabling the successor's restricted actions. On the effective date, re-evaluate current evidence and action-specific gates; stale credentials, grants, sessions, queued work and public projections must not carry forward automatically.

The product must not infer that a sale of shares, change of workspace owner, change of branch name/address, manager appointment, licence renewal, or new service payer has transferred every other relationship. The exact relationship types, evidence requirements, issuing authorities, review powers and legal effects remain jurisdiction/category decisions and must be approved before the dependent workflow is enabled.

A real-world establishment/operator change does not itself transfer Pharmalink workspace ownership. Conversely, §8.1 workspace ownership transfer changes customer control of the tenant but does not amend legal-entity, licence-holder, operator, professional, or establishment relationships.

## 6. Invitations and membership lifecycle

Candidate membership states:
- invited;
- accepted/pending activation;
- active;
- restricted;
- suspended;
- revoked;
- expired.

Invitation rules:
- invitation targets a verified account identifier or a controlled invitation flow;
- invitation includes tenant, intended branch scope, proposed role/permissions, inviter, expiry, and terms;
- invitation token is single-use, time-limited, and stored safely;
- accepting an invitation does not automatically prove a professional credential or legal authority;
- the invitee must authenticate as the intended person;
- role/branch scope is shown before acceptance;
- expired, revoked, or superseded invitations cannot be reused;
- an inviter cannot grant permissions they do not possess or delegate;
- invitation delivery failures and wrong-recipient reports have safe recovery paths.

A person may belong to multiple customer organizations. Each membership is independent, and switching organizations must change the server-side authorization context. Never trust a tenant ID supplied by the client as proof of membership.

## 7. Role and permission assignment

Use the explicit permission identifiers in [Specification 18](18-proposed-permission-matrix.md), reconciled with the module specifications.

The membership command contract distinguishes:
- `membership.invite`: create and deliver a scoped invitation;
- `membership.accept`: the authenticated intended invitee accepts their own invitation;
- `membership.restrict`: an authorized organization administrator applies a scoped restriction/suspension with reason and review path;
- `membership.revoke`: revoke membership and invalidate associated sessions/subscriptions/queued-command eligibility;
- `role.assign` and `role.revoke`: assign or revoke explicit grants within the actor's delegation authority.

Invitation acceptance is not role assignment, and revocation is not account deletion. A user accepting an invitation cannot self-select or expand the proposed role/branch scope.

Role assignments:
- are tenant-scoped and optionally branch-scoped;
- have actor, time, reason, and effective period;
- cannot grant a permission beyond the assigner's delegation authority;
- support temporary and revocable grants;
- must not infer a professional credential from role title;
- must not infer organization ownership from being a professional;
- require separation of duties for designated high-risk actions.

When a person's role changes, all existing sessions and active subscriptions must observe the change within a defined revocation objective. Queued offline commands are re-authorized on the server at synchronization; commands that no longer pass are rejected with a safe explanation and audit record.

## 8. Owner succession, recovery, and emergency access

The system must prevent an organization from becoming permanently inaccessible because one owner loses access, leaves the business, or becomes unavailable.

Define:
- more than one trusted organization administrator where appropriate;
- verified ownership/authority transfer process;
- identity recovery and account compromise response;
- disputed ownership escalation and evidence review;
- deceased/incapacitated owner process subject to applicable law;
- temporary emergency access with approval, time limit, narrow scope, alerting, and post-event review.

Support staff must not simply change ownership based on an email request. Ownership transfer must preserve historical actor attribution and avoid granting access to a disputed claimant before review.

Emergency access is not a broad permanent administrator role and must not bypass legal/professional restrictions.

### 8.1 Organization workspace ownership-transfer contract

The dedicated customer-side permission is organization.ownership.transfer, held only by the current verified workspace owner and never delegated. A Pharmalink workspace ownership transfer changes who controls the customer tenant inside the product. It does not by itself transfer legal ownership of the pharmacy, a legal entity, an establishment licence, a professional credential, or any real-world asset.

The transfer is an online-only, versioned workflow with these states: **Draft/requested → authority review → successor acceptance pending → approved/ready to commit → completed**, with explicit **rejected, withdrawn, expired, and disputed/on-hold** outcomes. A state may be skipped only where the recorded evidence and policy explicitly make that stage inapplicable; no direct owner-field edit is permitted.

Required controls:

1. The current verified workspace owner initiates the transfer after fresh authentication/re-authentication. If the current owner is unavailable, the request enters the separate recovery path in §8.2; support cannot impersonate the owner or treat an email request as proof.
2. The proposed successor authenticates their own account, receives the tenant and scope being transferred, and explicitly accepts. Acceptance is bound to the exact tenant, proposed successor, transfer request version, and expiry; it cannot be reused or silently redirected.
3. The system verifies the requester's current owner authority and the successor's identity and claimed authority to control the customer workspace to the evidence level required by the approved policy. Legal-entity/establishment evidence is not inferred from account ownership. Unresolved or disputed authority blocks completion.
4. The requester cannot approve their own exceptional recovery, and the successor cannot approve their own authority evidence. A reviewer must be independent of the requester and successor where the policy requires review. A normal delegated manager may not transfer ownership merely because they can invite members or assign ordinary roles.
5. The transfer request records the tenant, current owner, proposed successor, evidence references and verification method, reason, request/acceptance timestamps, expiry, reviewer/decision, policy version, and all prior outcomes. Sensitive evidence is stored and accessed under its own restricted policy.
6. At the authoritative commit boundary, revalidate both parties, transfer version, tenant state, unresolved dispute/restriction, successor acceptance, and reviewer decision. Atomically change the workspace owner/control reference, append the immutable transfer event/audit record, and advance the tenant authorization/security version.
7. Revoke the former owner's owner-level grants and invalidate their tenant sessions, refresh tokens, active subscriptions, device grants, export/download capabilities, pending approvals, and queued commands that relied on former-owner authority. The former owner may retain a separately granted ordinary membership only through an explicit post-transfer grant; no role is silently inherited. Preserve all historical actions under the original actor identity.
8. The successor receives only the approved workspace-owner control grants. They do not inherit professional credentials, establishment authority, unrestricted platform access, or permissions outside this tenant. Recompute branch and resource scope independently.
9. A transfer cannot be completed while a material ownership dispute, account-compromise incident, or unresolved identity mismatch is active. Freeze only the disputed ownership/control transition and the specific high-risk grants as necessary; preserve safe ordinary operations and records where possible.
10. A lost response is resolved through the original transfer request ID and idempotency identity. Retrying cannot create a second owner or duplicate transfer event. A completed transfer is corrected only through a new, independently authorized transfer/recovery workflow.

### 8.1.1 Workspace control is not legal or establishment ownership

The §8.1 command transfers only the Pharmalink customer workspace control reference. It cannot be used as evidence of a real-world sale, change in legal ownership, licence transfer, change of operator, transfer of premises, or succession to regulated responsibilities. Where a workspace transfer is requested alongside a real-world business transaction, the two workflows must be reviewed and completed independently, with separate evidence, effective dates, authorities, and audit outcomes. If one is blocked or disputed, do not silently complete the other in a way that grants the successor access to records or capabilities they are not authorized to receive.

### 8.2 Sole-owner loss and disputed-ownership recovery

Recovery is distinct from ordinary support access and ordinary ownership transfer. A recovery case must identify the tenant, claimant, requested control, reason, urgency, known current owner, relevant account-security state, evidence sources, reviewer, and appeal/dispute route. Verify identity and authority using an approved evidence procedure; a support ticket, mailbox access, phone possession, payment receipt, or knowledge of tenant data is not sufficient by itself.

Where the current owner cannot act, a designated independent reviewer applies the approved recovery policy and records the evidence and rationale. High-impact recovery requires dual review where the approved policy specifies it. If evidence is insufficient or claimants conflict, do not grant ownership; keep the ownership change on hold and escalate. A narrowly scoped temporary continuity grant may be used only if a separately approved policy defines its eligible actions, duration, approvers, alerts, review, and automatic revocation. It must not permit ownership transfer, role escalation, sensitive export, or regulated actions by default.

Support operators may collect evidence and coordinate the case but cannot approve and execute the same recovery, edit the owner field, or bypass the Identity/Organization owner command. The final recovery command must run through the authoritative ownership workflow, revalidate the decision at commit, advance security versions, revoke stale owner authority, and preserve the complete decision trail. If the platform cannot enforce these boundaries, do not perform a manual database ownership change; escalate through a controlled engineering/security recovery procedure with independent approval and evidence.

### 8.3 Emergency platform access versus customer ownership recovery

Platform break-glass access is an incident-containment/restoration mechanism, not a customer ownership-transfer mechanism. It cannot establish who owns a pharmacy, approve a disputed successor, change legal-entity relationships, or grant a permanent customer administrator. Emergency access must use the separate platform permission and incident controls in Specifications 18, 28, and 29. A break-glass operator may preserve service or evidence, but customer ownership changes still require the §8.1/§8.2 workflow.

## 9. Evidence and verification lifecycle

Establishment evidence and professional credentials are separate records with separate subjects and scopes.

The evidence model must also support a third, distinct type: an **establishment-linked certificate of competence / technical-manager designation** where the applicable standard or authority requires it. The surfaced ES 7084:2024 and ES 7085:2024 texts define a certificate of competence connected to a person carrying out pharmacy services and tie the technical-manager designation to that certificate. The exact legal subject, issuing authority, scope, and relationship to the establishment licence and individual professional competency licence remain subject to qualified Ethiopian legal/regulatory confirmation. Until confirmed, do not merge this record into either of the other two types or assume that one automatically satisfies another.

Minimum evidence subjects:
- establishment licence: the legal establishment/entity and its licensed premises/category;
- professional competency licence: the individual person and their professional category/scope;
- establishment-linked certificate of competence/designation: the specific person-to-establishment relationship, designated responsibility, applicable service scope, and effective period.

Each evidence record should preserve:
- subject person or organization/branch;
- evidence type and claimed issuer;
- jurisdiction and establishment/professional category;
- reference/identifier and validity period;
- secure document reference where necessary;
- source and verification method;
- submitted, reviewed, approved, rejected, expired, revoked, or superseded state;
- reviewer, decision rationale, timestamps, and appeal/re-review history.
- exact claim/action scope for which the evidence may be relied upon; evidence must not become a general organization/person verification flag;
- for establishment-linked competence/designation evidence, the exact person, establishment/branch, designated function, and relationship to the underlying professional credential and establishment licence;
- identity-match result for person credentials, or legal-entity/establishment/branch binding for establishment evidence;
- authoritative source reference or documented manual-review method, source-check timestamp, source result, and reviewer identity;
- licence/credential scope and restrictions as stated by the issuer, without expanding the issuer's wording;
- document integrity metadata and restricted storage reference; raw evidence is never copied into ordinary logs, events, analytics, or client notifications;
- policy ID/version and jurisdiction/category/action context under which the evidence was evaluated;
- next re-verification date or event trigger, plus any expiry, suspension, revocation, appeal, or supersession reason.

Uploaded evidence is not verified merely because it is present. Reviewers must be assigned, conflicts of interest prevented, evidence access logged, and retention/deletion rules applied.

Evidence submission and evidence approval are separate transitions. A submission creates an unverified claim; it must not set an establishment or professional status to verified. The reviewer must use the configured source/method and evaluate issuer, subject identity, scope, jurisdiction, validity, and any restrictions. A manual review is recorded as manual and must not be represented as direct authoritative-register verification. Reviewer self-approval is prohibited. Every decision is bound to the action-policy version that requested the check.

Evidence status is not itself an authorization grant. At command time, the authorization service must match the evidence to the exact action, person or establishment, branch, product/category where relevant, jurisdiction, and effective date. A mismatch, unresolved policy, stale source check, expired validity, suspension, or revocation denies only the dependent action. The system preserves the evidence and decision history for audit/retention purposes and does not rewrite prior transactions.

An expired professional credential affects only the actions that depend on it. An expired establishment record affects only operations or public claims that depend on it. Do not automatically revoke every ordinary membership.

## 10. Subscription, entitlement, and service restrictions

Subscription and payment are service-contract concerns, not legal credentials or ownership.

The service model must define:
- plans and included capabilities;
- trial, billing cycle, tax, currency, grace period, failed-payment behavior, cancellation, refunds, and disputes;
- seat/branch/usage limits, if any;
- entitlement activation and expiration;
- notice periods and administrator contact;
- data access/export during suspension and after termination.

A failed subscription payment must not erase or corrupt operational data. Suspension must be capability-specific where practical, with a safe read/export mode for lawful records and customer continuity. Do not block access to required records or prevent lawful export as a debt-collection shortcut.

The first release's pricing, free tier, trial duration, and enforcement policy remain commercial decisions requiring customer research and legal/accounting review.

### 10.1 Entitlement lifecycle and enforcement boundary

A subscription is a commercial agreement; an entitlement is the versioned software capability derived from that agreement and applicable service policy. Payment-provider state is evidence for billing reconciliation, not by itself the authoritative customer entitlement decision. Keep these records and authorities separate.

The service-contract model must define a versioned lifecycle for each subscription/agreement (for example, pending activation, trial, active, grace, suspended, cancellation pending, cancelled, expired, disputed) and a separate effective entitlement snapshot with its own version and effective interval. The exact states, grace periods, fees, notice periods, currencies, tax treatment, and customer remedies remain unresolved commercial/legal decisions and must not be hard-coded from these examples.

Every entitlement change records the agreement/plan version, affected capability IDs, tenant scope, effective time, reason, source evidence, actor/service, notification, appeal or dispute route, and prior/new entitlement versions. A plan change cannot silently broaden a permission grant, legal authority, establishment eligibility, or professional credential.

A failed or disputed payment must enter the approved billing/grace/dispute path; it must not be interpreted as a fraudulent tenant or automatically trigger security suspension. An entitlement restriction applies only to the named software capabilities. It must not erase records, rewrite transactions, silently suspend all memberships, or block a lawful data export or access to retained records required by law or contract. A plan downgrade must not delete data above a new usage limit; define a safe read/export/cleanup path and customer notice before enforcement.

Entitlement updates are online-only, idempotent, versioned transitions. Reconcile provider callbacks against the billing agreement and provider reference; duplicate, forged, delayed, out-of-order, or disputed callbacks cannot directly set entitlement state. At command execution and worker retry, re-evaluate the current entitlement version. A cached entitlement or previously issued session is not a durable grant.

Platform entitlement administrators manage software agreements and entitlement decisions only. They cannot use platform.entitlement.manage to approve establishment licences, professional credentials, customer ownership, tenant-data access, or legal restrictions. Platform organization restriction is a separate action with its own evidence, reason, scope, review, and appeal controls.

## 11. Restriction, suspension, and offboarding

Restriction/suspension reasons may include security incident, suspected account compromise, legal direction, serious abuse, service non-payment under agreed terms, or evidence expiry. Each reason has its own authority, evidence, scope, duration, and appeal path.

Do not combine:
- a public-content moderation action;
- an establishment evidence expiry;
- a professional credential expiry;
- a billing dispute;
- an account security lock;
- a tenant-wide legal suspension.

They have different consequences and review owners.

Offboarding workflow:
1. authenticate the requester and verify their authority to terminate the service relationship;
2. record the request, reason, requested/effective date, tenant, and idempotency identity;
3. explain the effect on users, branches, public publication, integrations, devices, billing, exports, and retained records;
4. create the dependency, export, retention, legal-hold, processor, and backup manifest before irreversible actions;
5. stop or transfer public publication according to the customer's choice and legal requirements;
6. prepare the agreed export, verify its integrity and authorized recipient, and record successful delivery or an explicit informed waiver;
7. at the approved effective time, revoke ordinary sessions, API credentials, devices, integrations, and operational write access while retaining only specifically authorized closure/export/legal-record access;
8. preserve records subject to statutory, contractual, dispute, and security retention duties, and track each remaining data-disposition work item to a verified outcome;
9. delete or de-identify eligible data only under the approved record-class schedule after holds and dependencies are checked;
10. issue service-closure confirmation separately from any later data-disposition/purge confirmation, and retain the minimum required closure audit evidence.

A public profile removal is not tenant offboarding. Membership revocation is not account deletion. Tenant closure is not permission to erase records that must lawfully be retained.

### 11.1 Restriction and suspension decision matrix

Every restriction is a versioned decision against a named capability or security boundary, not a free-form organization status toggle. The decision record identifies the source authority, evidence, tenant/branch/resource scope, affected capabilities, effective time, expiry or review trigger, customer notice, appeal route, and the exact actions that remain available.

| Trigger | Decision owner | Default effect | Must not happen automatically |
|---|---|---|---|
| Subscription payment failure or billing dispute | Billing/service operations under approved agreement | Apply only the agreed grace, billing, or named entitlement restriction | No fraud label, legal suspension, data deletion, blanket membership revocation, or export blockade |
| Service plan change/expiry | Entitlement authority | Versioned capability set change after required notice/effective date | No change to professional/establishment evidence or historic transaction facts |
| Professional credential expiry/revocation | Evidence/action-policy owner | Block only actions whose current policy depends on that credential | No account lock or unrelated management restriction |
| Establishment evidence expiry/restriction | Establishment/action-policy owner | Block only affected establishment/category/branch capabilities | No unrelated tenant or branch suspension |
| Security compromise | Security incident authority | Lock compromised identities/sessions and narrowly isolate affected credentials/resources | No assumption that every tenant member or lawful record must be inaccessible |
| Legal/regulatory direction | Designated legal/compliance authority | Apply the direction's exact subject, jurisdiction, capability and duration | No broader restriction than the documented direction supports |
| Abuse or platform-policy breach | Designated policy reviewer | Restrict the proven affected capability/content and preserve review/appeal | No automatic deletion of source business records or unrelated tenant access |

A platform-wide or tenant-wide suspension is an exceptional, separately justified decision. It must be distinguished from branch-only operational closure and person-only account security lock; neither narrower decision authorizes a tenant-wide suspension, and a tenant-wide suspension does not automatically close every person account or other tenant membership. It requires an identified authority and evidence basis, explicit scope, effective time, review/expiry condition, customer notice where lawful and safe, and an appeal or reconsideration route. Where immediate containment is necessary, record why prior notice/approval was not feasible and require independent retrospective review. Do not use a broad tenant suspension to enforce a subscription debt.

A security restriction may temporarily limit access to protect data, but the decision must separately define who can retrieve/export lawful records, how customer identity is verified, whether access is read-only, and how a safe recovery route works. Do not promise unrestricted export during an active compromise or legal prohibition; equally, do not use the exception to deny access indefinitely without review and recorded authority.


### 11.2 Person account closure and global identity deletion boundary

Account closure is a person-level identity operation, not a tenant-owned data deletion command. A request must establish the requester's identity and authority, distinguish voluntary account closure from security lock, and determine whether active memberships, delegated grants, pending invitations, recovery methods, devices, personal profile data, and platform-held verification/support data exist across all tenants.

Execution must disable authentication and revoke sessions, refresh tokens, device credentials, recovery tokens, personal API credentials, and pending login challenges. Every active tenant membership and delegated grant must be explicitly revoked or placed into a narrowly justified, time-bounded lawful/security exception; the account cannot remain usable through a surviving tenant session. Notify affected tenant owners only to the extent necessary and lawful, without disclosing unrelated tenant membership details to another tenant.

Account closure does not cascade-delete sales, stock movements, financial records, audit evidence, or another person's data. Preserve the minimum stable actor reference and legally required provenance; remove or pseudonymize personal fields only under the approved Specification 22 record-class decision. Do not transfer the departing person's identity, credentials, or approvals to another staff member. Open tasks and approvals are explicitly reassigned or cancelled under their owning workflows, preserving the original requester/actor.

A tenant owner or manager can revoke that person's membership in their own tenant but cannot close the global account, inspect unrelated memberships, or force deletion of platform identity data. Conversely, a global account closure does not authorize a tenant owner to delete records owned by the pharmacy or other staff. Re-registration creates or recovers an identity only through the approved identity proofing and duplicate-account policy; it does not silently restore former memberships, grants, devices, or public participation.

### 11.3 Platform administrator authority boundary

Platform administrators may manage platform configuration, approved entitlement decisions, organization capability restrictions, verification workflow assignment, and service health within their designated permissions. Those capabilities do not grant general access to customer business records.

Platform-level restriction commands must be metadata/control-plane operations by default: identify the organization and named capability, record the authority/evidence/reason/review route, and apply the scoped restriction. They must not return underlying pharmacy records, customer financial details, prescription/dispensing information, attachments, or export artifacts.

Any exceptional tenant-data access remains governed by the independent support or break-glass grant: exact tenant, resources, actions, purpose, operator, approver, expiry, read-only default, audit, and revocation. A platform administrator cannot self-issue or self-approve that grant, impersonate a customer as a way around it, or use organization restriction to conceal, modify, or destroy customer records. Customer data portability and lawful record retrieval remain available through separately authorized export/continuity workflows unless a specific, documented legal/security restriction prevents the exact action.

### 11.4 Tenant offboarding and data-disposition lifecycle

Treat the customer service relationship and the data-disposition process as separate coordinated lifecycles:

1. **Requested:** record the authenticated requester, asserted authority, tenant, reason, requested effective date, and request identity. Do not execute destructive changes from an unverified email or support message.
2. **Authority verified:** verify that the requester can terminate the service agreement/workspace under the applicable customer arrangement. A workspace owner is not automatically the legal owner of every linked entity.
3. **Impact and dependency review:** inventory branches, memberships, public surfaces, integrations, devices, open operational workflows, financial/provider uncertainty, exports, recipient copies known to the controller, legal holds, and record-class retention.
4. **Export offered/prepared:** agree the authorized dataset, format, recipient, scope, delivery channel, and expiry. Reauthorize at generation and download; verify checksums/counts and provide a data dictionary. A recipient's acceptance or export download does not prove that Pharmalink has purged its own copies.
5. **Export delivered or explicitly waived:** record delivery evidence or the customer's informed waiver. Do not make an export a condition for retaining lawful records, and do not treat an incomplete/failed export as delivered.
6. **Operational access transition:** at the agreed effective time, block new business operations and revoke ordinary membership/device/integration access as specified. Retain a separately authorized, read-only continuity path for export, lawful record retrieval, disputes, and closure evidence where permitted.
7. **Service relationship closed:** close the commercial/service relationship once the approved operational shutdown and export/retention plan conditions are met. The closure record lists any outstanding data-disposition work items, legal holds, processor copies, backup expiry, and responsible owners.
8. **Data disposition in progress/completed:** independently archive, delete, or de-identify each record class only when its approved retention and legal-hold conditions permit; record processor/backup outcomes. A tenant must not be marked fully purged while any required target remains pending or unverifiable.

The tenant offboarding manifest must contain per-system/per-record-class work items with source owner, purpose, retention schedule version, legal-hold state, action, accountable executor, status, evidence, retry identity, next review/expiry, and any recipient/processor dependency. Closure confirmation must distinguish service termination from data-disposition completion and list any retained categories and review triggers without disclosing unnecessary sensitive details.

Cancellation may be withdrawn or rescheduled only before the effective irreversible transition and under the agreed service policy. Reopening after service closure requires a new service activation and current authorization; it must not reactivate old sessions, grants, public publication, devices, or integrations.

## 12. Tenant isolation and data ownership

Every tenant-owned record must have explicit tenant ownership, and branch-owned records must have explicit branch scope or a documented organization-wide scope.

Server-side isolation must apply to:
- API reads and writes;
- background jobs and scheduled tasks;
- event topics and consumer subscriptions;
- search indexes and caches;
- file/object storage;
- exports and reports;
- support tooling;
- analytics and logs where tenant data appears;
- backups and restore procedures.

Never rely only on client-supplied tenant/branch IDs. Derive authorized scope from authenticated membership and server-side resource relationships.

Cross-tenant platform data (billing, verification, moderation, security) must have explicit ownership and access policy. Support access is purpose-bound, case-scoped, time-limited, and audited. Organization-level capability restrictions require the designated platform policy permission `platform.organization.restrict`; software plan/entitlement changes require `platform.entitlement.manage`. Neither permission belongs to customer pharmacy roles, and neither represents legal authorization to operate.

## 13. Offline and event-driven behavior

- Organization/branch setup and invitations may be drafted offline only where local data protection and replay rules are approved.
- Membership activation, role changes, ownership transfer, evidence decisions, suspension, entitlement changes, and offboarding are online-only authoritative transitions.
- A local pending invitation or role change must not be represented as active server authorization.
- Membership, permission, branch, and entitlement changes emit committed versioned events.
- Candidate event names include OrganizationCreated, OrganizationCapabilityRestricted, ServiceEntitlementChanged, BranchCreated, BranchRestricted, MembershipInvitationCreated, MembershipActivated, MembershipRestricted, MembershipRevoked, RoleGrantChanged, DeviceRegistered, and DeviceRevoked. Evidence decisions and support-access grants require separately classified event payloads and consumers.
- Existing sessions and clients subscribe to relevant changes and refresh authorization; do not continuously poll for unchanged membership state.
- Revocation events invalidate or re-evaluate sessions, caches, queued commands, and active device grants within the approved objective.
- Missed events are recovered through durable replay/cursor or authoritative snapshot reconciliation.

## 14. Required test scenarios

Automated and operational tests must prove:
- a person can create an account and join as an ordinary member without a professional credential;
- a non-professional owner can use permitted management functions;
- one person can hold independent memberships in multiple tenants without cross-tenant leakage;
- client-supplied tenant/branch IDs cannot bypass membership scope;
- invitation tokens expire, are single-use, and cannot be accepted by the wrong identity;
- an inviter cannot grant permissions they do not hold or delegate;
- a professional role title does not grant regulated authority without the required verified credential;
- a professional credential does not grant organization ownership or unrelated finance access;
- branch closure does not rewrite historical transactions;
- public profile pause does not disable private operations;
- credential expiry blocks only dependent actions;
- entitlement suspension does not erase data or block lawful export;
- account recovery and owner succession require approved evidence and preserve audit history;
- revoked membership/permissions invalidate existing sessions and queued offline commands within the defined objective;
- tenant isolation holds in API, jobs, events, caches, files, reports, exports, and backups;
- offboarding export can be restored/read and matches source counts/hashes;
- deletion jobs preserve records under legal hold and produce a verifiable deletion report for eligible data.
- duplicate billing notifications with the same provider event identity produce one reconciliation outcome and do not create repeated entitlement transitions;
- a delayed or out-of-order billing notification cannot overwrite a newer, already reconciled agreement or entitlement version;
- a valid payment notification is reconciled against the expected customer agreement, provider account/reference, amount, currency, and applicable billing period before it can contribute to an entitlement decision;
- a forged, unsigned, replayed, or incorrectly correlated provider notification cannot activate, extend, or restrict a tenant entitlement;
- a billing dispute enters the documented review/grace path and cannot be converted automatically into a security incident, fraud finding, or legal restriction;
- an entitlement version change invalidates stale API, session, worker, integration, and cache decisions at the defined enforcement boundary;
- a queued operation created under an earlier entitlement version is re-evaluated before execution and cannot rely on its original cached decision;
- a plan downgrade that exceeds a new usage limit preserves existing records and provides the approved customer notice and safe read/export or cleanup path;
- a tenant with a restricted capability can still access unrelated capabilities and authorized retained-record/export functions unless a separate, evidenced restriction applies;
- a capability restriction in one tenant or branch cannot affect another tenant or unrelated branch;
- a platform billing administrator cannot read tenant operational records merely because they can manage service agreements or entitlements;
- entitlement changes preserve prior versions, effective intervals, decision evidence, customer notice, and review/dispute references so historical access decisions can be reconstructed.

## 15. Open decisions before implementation

1. What is the real-world relationship between one Pharmalink tenant, legal entity, owner/operator, and licensed establishment?
2. Can one tenant represent multiple legal entities, or must each legal entity have its own tenant?
3. What evidence is proportionate to verify the creator's authority to represent a business?
4. What customer categories and establishment types are in the initial target cohort?
5. What is the minimum branch model and which operational records are branch-scoped versus organization-wide?
6. Which role templates are useful defaults, and which must be customized by each customer?
7. What is the invitation identity mechanism and recovery process in low-connectivity settings?
8. What is the revocation objective for active sessions, mobile devices, and queued offline actions?
9. What owner succession and disputed ownership process is legally and operationally supportable?
10. Which subscription plans, grace periods, restrictions, and safe export modes are commercially viable?
11. What exact retention/deletion schedules apply to tenant, billing, verification, security, and support records?
12. Which exports are required, in what formats, and how are their integrity and completeness proven?
13. What support access can be provided without exposing unrelated tenant data?
14. Which regional and federal establishment rules alter onboarding or branch capability eligibility?

Resolve tenant/legal-entity modeling and branch ownership before database schema lock. Do not build authorization around an assumed one-tenant/one-licence/one-professional relationship.


## 16. Cross-module transition alignment

The shared organization, branch, membership, role-grant, and credential-evidence transition contract is defined in [Specification 30](30-workflow-state-transition-and-recovery-contract.md). Account access, ordinary management, establishment evidence, professional credentials, and public participation remain separate lifecycle concerns.
## 17. Staff departure, membership revocation, branch closure, and record continuity

### 17.1 Person identity versus organizational access
A person's account identity is independent of any tenant membership, branch assignment, role grant, or device registration. Departing one organization must not disable their account or memberships in other organizations. Reuse of a departed person's account by another staff member is prohibited; a new person receives a distinct identity. Where an account is compromised, account-level security actions are distinct from organization-level membership revocation.

### 17.2 Departure and revocation execution
An authorized administrator or approved incident process records the departure/revocation reason and effective time, revokes membership and grants, invalidates tenant sessions and realtime subscriptions, removes branch/device authorization, and rejects queued commands at execution time. Transfer operational responsibilities—open cash sessions, pending receipts, approvals, reconciliation tasks, supplier contacts, device ownership, and delegated authority—to named eligible members through explicit workflow. Do not silently reassign attribution or impersonate the departed person. Unfinished work is reassigned with its original creator and history preserved.

### 17.3 Branch and organization closure
Closure/reassignment must identify affected memberships, devices, public projections, integrations, open workflows, inventory and financial records, export obligations, retention/holds, and linked legal entities. Closure stops new actions only according to an approved closure policy; it does not erase historic branch identity, transaction attribution, audit evidence, or liabilities. A branch address/operator change must be a recorded transition, not a rewrite of prior transactions. Tenant closure and subscription termination remain separate from statutory record retention and deletion.

### 17.4 Retained records and restricted access
Historical source records retain actor IDs and event provenance. If a person later exercises a legally valid deletion or anonymization right, apply approved identifier redaction/pseudonymization only to fields and records eligible for that action; preserve non-identifying stable attribution and mandatory records where law requires. Retention is not a reason to keep unrelated personal data indefinitely. Restricted retained records must not remain accessible for routine operational use.

### 17.5 Acceptance tests
- Membership revocation immediately denies newly attempted access and revalidates active sessions, subscriptions, devices, and queued commands within the approved objective.
- A departing member's unrelated tenant memberships and personal account are unaffected.
- Open work is explicitly reassigned without altering source attribution.
- Closed branches cannot accept new transactions except approved closure/reconciliation operations; historical queries remain governed by retention and permission policy.
- Legal holds and retention obligations survive closure, but expired retention triggers eligible deletion/anonymization.
- Branch/entity changes do not rewrite old transaction scope or provenance.
- A change to legal entity, licence holder, operator, representative, or tenant association is a separate verified relationship transition; it does not transfer workspace control, professional credentials, staff grants, historical records, or public opt-ins by implication.
- A workspace ownership transfer changes only Pharmalink tenant control and cannot satisfy or substitute for real-world legal-entity, establishment, licence-holder, or operator transfer evidence.
- An establishment/operator change that moves activity to another tenant cannot reparent source records; the separately authorized export/import preserves source provenance, scope, retention, and reconciliation evidence.
- A disputed, future-dated, expired, or unverified establishment relationship cannot enable dependent regulated actions before its approved effective date and evidence gates pass.
- A departed identity cannot be reused or acquire permissions through stale invitation, cache, offline queue, or device state.
- A person-level account closure resolves all tenant memberships and credentials without deleting tenant-owned business facts; a tenant administrator cannot close the global account or inspect unrelated memberships.
- Branch-only restriction and closure cannot widen into tenant suspension without a separate authorized decision; tenant suspension cannot be inferred from a branch status or subscription event.
## 18. Membership and grant revocation execution contract

Membership suspension/revocation, role/grant reduction, branch-scope removal, device/session revocation, and organization suspension are authoritative security-state changes. Each change must atomically advance the relevant membership/grant/security version and create durable invalidation/audit intent. The change must identify its initiator, target, effective time, reason, scope, approvals, and resulting version.

Revocation applies to future authorization and every not-yet-committed consequential operation. It covers new API requests, refresh tokens and active sessions, realtime subscriptions/replay, queued offline commands, jobs/retries/scheduled work, pending approvals, support grants and temporary file capabilities. The propagation objective for each channel must be explicitly approved and measured. A role or membership change in one tenant must not revoke unrelated memberships or personal account access in other tenants.

An accepted but uncommitted operation revalidates at its commit boundary. An approval that has not yet executed is revalidated against current requester/approver authority, separation-of-duties, policy and required evidence. A committed business fact remains historically attributed to the original actor; revocation does not rewrite or delete it. Follow-up actions require current authority. An already-dispatched provider operation is reconciled rather than presumed cancelled.

Workers and support processes must use their own scoped identities and revalidate current tenant/branch scope, grant, approval, policy and recovery epoch before acting. They cannot inherit a departed member's authority. Ownership transfer and organization closure must use the same durable revocation/fencing rules and must not leave old owner sessions, devices, exports or queued commands authorized.

Acceptance tests must include concurrent membership revocation versus commit, one-tenant revocation with another tenant membership preserved, active session and subscription invalidation, pending approval revalidation, worker retry and offline command after revocation, support-grant expiry, and restore where revocation occurred after the selected backup.


## 19. Workspace control, legal authority, and data-transfer authority

The customer workspace owner is the accountable controller of Pharmalink workspace settings and membership decisions only to the extent granted by the customer agreement and applicable law. That role is not a universal legal-representative, establishment-licence, data-controller, employee-data, supplier-data, patient-data, or third-party disclosure authority. The person who pays the subscription is not automatically authorized to disclose all records stored in the workspace.

Before a tenant, branch, or dataset is transferred or disclosed to a new operator, the responsible owner/controller for each record class and purpose must be identified. The workspace owner may coordinate the request, but where the legal entity, establishment operator, data controller, or other responsible party is different, the applicable authorization or lawful instruction must be verified separately. The destination's workspace owner must separately accept receipt and is not thereby authorized to change source history or gain access to records outside the approved package. Where multiple legal entities or independently controlled establishments share one tenant, the transfer must be partitioned by the exact authorized dataset and establishment scope; unresolved records remain with their existing access boundary.

A workspace ownership transfer changes only Pharmalink workspace control. A legal-entity, establishment, licence-holder, operator, representative, or controller change is a distinct effective-dated relationship event and remains disabled for first-release self-service mutation under Specification 29 §4.9.2. A pharmacy-business sale or branch handover must not automatically transfer the old tenant, all memberships, all branch records, public profiles, integrations, customer information, or professional evidence to the buyer. Apply a separately approved portability process under Specification 26 §7.2–7.3, preserve historical attribution, and create new operational relationships only after the relevant authority and effective date are established.

If source or destination authority is disputed, evidence is incomplete, or a third-party restriction is unresolved, do not widen access or disclose the affected records. Keep the existing workspace and branch boundaries in place, allow only separately authorized continuity actions, and route the disputed scope to the accountable legal/privacy reviewer. No platform support or administrator may resolve the dispute by editing tenant ownership, changing a legal-entity link, or manually exporting the records.
