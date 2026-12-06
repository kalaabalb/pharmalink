# 03 — Principles and decision log

**Status:** Draft — principles proposed; technology choices intentionally deferred

## 1. Project principles

**P-01 — One source of truth.** Every business fact has a defined owner. Inventory, sales, payment, catalogue and verification facts must not have competing authoritative copies.

**P-02 — Medicine identity is not stock.** A catalogue product describes what a product is. A batch/lot represents a physical supply with its own batch number, expiry, supplier, cost and quality state.

**P-03 — Stock is traceable.** Every stock change has a reason, actor, timestamp and source document where applicable. No unexplained quantity edits.

**P-04 — Financial history is immutable.** Correct completed sales, refunds and payments through traceable reversals or adjustments, not silent edits or deletion.

**P-05 — Tenant and branch boundaries are server-enforced.** Client-side filtering is not a security boundary.

**P-06 — Least privilege.** Role templates are presets; explicit permissions and scope govern authorization.

**P-07 — Event-driven live updates.** Clients subscribe to relevant changes. Avoid routine polling for unchanged state. Scheduled work remains appropriate for reminders, reconciliation, cleanup and periodic checks.

**P-08 — Reliable event publication.** Business changes and event-outbox records should commit consistently. Consumers must tolerate duplicate delivery and retries.

**P-09 — Explicit offline behavior.** Define allowed actions, local durability, idempotency, conflict rules, sync status and recovery. Offline clients cannot claim globally current stock.

**P-10 — No unnecessary legacy compatibility.** Replace obsolete contracts and implementations after required data migration and verification. Do not retain broken behavior through permanent fallbacks, duplicate APIs or parallel V1/V2 systems. This does not authorize data loss or removal of legally required records.

**P-11 — Permission-aware AI.** AI uses authorized data, identifies sources and reporting periods, distinguishes fact from inference, and does not invent figures or make clinical decisions. Actions require permission, confirmation and audit.

**P-12 — Availability is time-bounded.** Public availability must include freshness and degrade to stale/unknown when confirmation is no longer reliable.

**P-13 — Regulatory and clinical boundaries.** The platform is not a pharmacy, prescriber or regulator. Regulated capabilities require jurisdiction-specific review.

**P-14 — Localization is foundational.** Language, script, calendar, currency, low bandwidth and device constraints belong in domain and UX design.

**P-15 — Modular monolith is the initial architecture hypothesis.** Keep clear domain boundaries in a coherent initial backend. Extract services only for demonstrated reasons.

## 2. Initial decisions

### D-001 — Pharmalink working name
- Status: Provisional
- Decision: Use Pharmalink in project documents.
- Consequence: Not trademark, domain or legal-name clearance.
- Revisit after brand and name checks.

### D-002 — Three connected product surfaces
- Status: Proposed
- Decision: Specify Pharmacy Operations, Public Discovery and Platform Operations separately over shared domain services and security controls.
- Rationale: Different actors and permissions; shared pharmacy, branch, medicine and availability facts.

### D-003 — Modular monolith first
- Status: Proposed
- Decision: Begin with modular domain boundaries rather than premature microservices.
- Revisit if workload, team topology or isolation requirements justify extraction.

### D-004 — Event subscriptions over routine polling
- Status: Proposed
- Decision: Use server-pushed events where useful; choose WebSockets, SSE, push or another mechanism per interaction.
- Qualification: Events do not replace initial loads, reconnect reconciliation, scheduled jobs or integrity checks.

### D-005 — Clean replacement
- Status: Proposed
- Decision: Replace obsolete features and contracts after migration and verification.
- Qualification: Preserve required records; retain safe recovery and audit history.

### D-006 — Discovery is not a reservation
- Status: Proposed
- Decision: Initial public discovery communicates freshness-qualified availability, not guaranteed reservation or sale.
- Revisit only after regulatory and operational assessment.

## 3. Technology decisions intentionally deferred

Backend/framework, frontend and app packaging, database, event broker, WebSocket/SSE topology, offline database/encryption, search engine, object storage, hosting/data residency, SMS/email/push, payment providers, maps/geocoding, AI provider/data boundaries, monitoring and tracing.

Select these from requirements and evidence, not habit or preference.

## 4. Decision quality

A decision must record context, options, rationale, consequences, evidence and revisit conditions. If evidence is missing, label the item a hypothesis or open question.

## 4.1 Decision status, approval, and change control

Every decision that can change product scope, user rights, data handling, architecture, operational commitments, or release eligibility must have an explicit lifecycle. A statement in this document is not an approved implementation instruction merely because it is written here. The cross-cutting open-decision inventory and closure conditions are tracked in [Specification 04 §9](04-risks-and-open-questions.md); that register supplements, but does not replace, the individual decision records required here.

Use these statuses consistently:

- **Proposed:** an option or recommendation for review; it creates no implementation authority.
- **Evidence pending:** the decision owner has identified the evidence or consultation required, but the evidence is incomplete.
- **Approved:** the accountable decision owner has accepted the decision and its recorded consequences for the stated scope and effective version.
- **Rejected:** the proposal was considered and is not to be implemented; retain the rationale to prevent it being reintroduced as an unresolved assumption.
- **Superseded:** a later approved decision replaces it; preserve the prior decision and its effective interval for historical traceability.
- **Deferred:** no decision is made yet; record the dependency, safe interim rule, owner, and condition for reconsideration.

Each material decision record must identify:

1. A stable decision ID and concise title.
2. The problem, context, scope, and affected user or operational outcomes.
3. The decision owner and the role authorized to approve it; these must not be inferred from the document author.
4. Options considered, including the safe no-change/defer option where relevant.
5. The selected outcome or explicit statement that no outcome has been selected.
6. Evidence considered, its source and date, limitations, and any required specialist review.
7. Consequences, trade-offs, risks, exclusions, and the safe interim behavior.
8. Affected specifications, requirements, workflows, data classes, permissions, APIs, and release gates.
9. Effective date/version, review trigger or date, and conditions that would invalidate or reopen the decision.
10. Approval/rejection rationale and a link to the durable review record where one exists.

An approval is bounded by the exact scope and evidence recorded. It does not automatically approve adjacent jurisdictions, user categories, data purposes, integrations, capabilities, or later policy versions. Legal, regulatory, privacy, accounting, security, and commercial decisions require the appropriately qualified or accountable reviewer; a developer's implementation choice cannot substitute for that approval.

When an approved decision changes, create a new version or superseding decision rather than silently rewriting history. Update every affected specification and its acceptance criteria in the same review cycle. If the documents disagree, the affected capability remains blocked or follows its explicitly documented safe interim rule until the conflict is resolved.

Before implementation readiness is declared, every decision that materially affects the selected release must be either approved with traceable evidence or explicitly deferred with an enforceable exclusion and accountable owner. A large list of proposed decisions is not equivalent to an approved product baseline.

## 5. Clarifying product decisions

**P-16 — Platform access is not professional authorization.** Account registration and ordinary platform-management use do not require an individual professional licence. Professional verification is applied only to workflows, approvals, or claims that require it under the applicable rules.

**P-17 — Management use does not require public selling.** A pharmacy may use Pharmalink privately. Public profile, product publication, availability sharing, enquiries, and future commerce features are independently opt-in and can be disabled without disabling management.

**P-18 — Separate legal establishment status from platform eligibility.** Pharmalink account eligibility, a pharmacy's legal right to operate an establishment, and an individual's professional authorization are three different concepts. The platform must not conflate them.
