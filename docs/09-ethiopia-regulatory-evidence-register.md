# 09 — Ethiopia regulatory evidence register

**Status:** Draft — initial source review, not legal advice  
**Last reviewed:** 2026-12-02  
**Purpose:** Record what primary sources currently support, what they do not establish, and what must be reviewed before regulated functionality is implemented.

## 1. Evidence standard

This register separates:
- what a cited legal source expressly states;
- the product control proposed in response;
- interpretation that requires qualified Ethiopian legal/regulatory review.

A source being official does not make this document a legal opinion. The current consolidated status, amendments, implementing regulations/directives, and regional application must be checked before release.

## 2. Food and Medicine Administration Proclamation No. 1112/2019

**Primary source:** Ethiopian Food and Drug Authority-hosted Federal Negarit Gazette PDF  
https://www.efda.gov.et/wp-content/uploads/2020/06/Food-and-Medcine-Proclamation-1112.pdf

Relevant provisions identified in the published English text:

- The proclamation defines medicine and pharmacy professional, among other regulated terms.
- Article 26 addresses storage, transport, and sale of medicine and medical devices.
- Articles 31–33 address special controls and records for narcotic and psychotropic medicines and precursor chemicals.
- Article 35 addresses medicine prescribing and prescription paper.
- Article 36 addresses dispensing, over-the-counter medicines, professional scope, prescription-related records, and prohibitions concerning expired, damaged, substandard, diverted, or illegal medicine.
- Article 60 includes restrictions concerning medicine and medical-device advertising.

**Product implications proposed for review:**
- Do not represent the platform as a prescribing, diagnosing, or independent dispensing authority.
- Regulated professional actions must be attributable to an appropriately verified professional and constrained by applicable scope.
- The product must not silently enable sale/dispensing of expired, damaged, substandard, diverted, or illegal stock.
- Prescription-related record handling, regulated categories, advertising, and any public-facing ordering flow require a separate reviewed specification.
- Any controlled-category workflow must remain out of scope until the exact current requirements and permissions are reviewed by qualified local experts.

**Not established by this initial review:** the full set of current implementing directives, exact establishment-specific permissions, every record-retention period, and the legal status of all proposed online marketplace, reservation, or delivery models.

## 3. Personal Data Protection Proclamation No. 1321/2024

**Primary source:** Ethiopian Ministry of Justice law record  
https://justice.gov.et/en/law/personal-data-protection-proclamation/

The Ministry of Justice record identifies Proclamation No. 1321/2024, dated 24 July 2024, and marks it **In Force**. The official law portal also provides a download link.

**Product implications proposed for review:**
- Map each processing purpose and identify the responsible data-protection roles before collecting personal data.
- Minimize collection and separate sensitive records from general business operations.
- Define notices, lawful basis, consent where applicable, access controls, retention, data-subject request handling, incident response, processor arrangements, and cross-border transfer review.
- Do not add patient/customer health records to the first release without a dedicated legal, privacy, security, and clinical governance review.
- Treat hosting location and third-party processing as a legal assessment, not as a guessed localization rule.

**Next research required:** review the complete proclamation and implementing instruments clause by clause, including lawful bases, sensitive data, minors, transparency, purpose limitation, rights, security, breach obligations, processor/controller duties, and international transfers.

## 4. Regional establishment and professional licensing authorities

**Addis Ababa establishment licensing source:** Addis Ababa Food and Drug Authority (AAFDA) licensing portal  
https://license.aafda.gov.et/

The current portal describes pharmacy and drug-establishment services including new establishment licensing, renewal, address change, technical-manager change, and regional registration. It states that AAFDA licenses establishments and that individual health-professional competency licences are issued by the Addis Ababa Health Bureau.

**Addis Ababa professional licensing source:** Addis Ababa Health Bureau (AAHB) licensing portal  
https://license.aahb.gov.et/

The AAHB portal describes professional competency licensing, renewal, upgrade, regional licence transfer/registration, and related professional-record services. These portals are jurisdiction-specific operational sources; they do not establish the complete process for every Ethiopian region.

**Product implications proposed for review:**
- Model establishment licences/certificates and individual professional competency credentials as different evidence types, with different issuing authorities and verification paths.
- Do not infer that an AAFDA establishment licence verifies every employee, or that an individual's professional licence proves that an establishment is licensed.
- Record the authority, jurisdiction, establishment/person subject, category, scope, validity, source, and verification method. Submission confirmation is not licence approval.
- Support region-specific authorities and processes. Do not hard-code Addis Ababa authorities as if they issue or verify every regional credential.
- Preserve private management access independently from a claim that the establishment is legally authorized to operate. Do not display a legal operating claim until the relevant establishment evidence is verified.

## 5. Ethiopian Standards Institute standards: pharmacy and drug-shop requirements

The Institute of Ethiopian Standards (IES) publishes separate 2024 standards for community pharmacies and drug shops. They must not be treated as interchangeable establishment categories.

### 5.1 ES 7084:2024 — Pharmacy requirements

**IES source:**  
https://www.ethiostandards.org/sites/default/files/2023-11/ES%207084_2024.pdf

The standard's stated scope covers pharmacy practices, premises, professionals, and products for new and existing pharmacies throughout Ethiopia, excluding pharmacy services provided as part of health-facility services. Its text defines the pharmacy/technical-manager/professional concepts and includes establishment competence and professional-practice requirements.

Relevant clauses surfaced for legal review include:
- Section 3 defines a pharmacy professional by reference to a pharmacist, druggist, or pharmacy technician licensed by the appropriate health-professional regulatory organ; it defines the technical manager as a licensed pharmacist designated for responsibility over the pharmacy and named in the certificate of competence.
- Sections 4.1 and 4.4 address a certificate of competence and the requirement that a pharmacy not operate without a registered and licensed pharmacist.
- Section 5.1.2 assigns dispensing responsibilities to pharmacy professionals and includes the dispensing workflow; the OTC exception in the prescription rule must not be assumed to remove professional-scope requirements.
- Sections 5.1.7–5.1.8 address procurement, stock management, receiving, traceability, and records; the standard assigns specific responsibilities to the technical manager or pharmacy professional.
- Section 5.1.13 addresses medicines-waste management and assigns responsibility to pharmacy professionals.

The standard uses the term **certificate of competence** for a permit connected to a person carrying out pharmacy services, and ties the technical-manager designation to that certificate. This is not safely interchangeable with either the establishment licence or the individual's professional competency licence. The exact legal subject, issuer, scope, and relationship of this certificate must be confirmed with the relevant authority and qualified local counsel before the data model treats it as equivalent to either.



**Relevant provisions surfaced for qualified review:** Sections 3–4 address pharmacy, technical-manager, pharmacy-professional and certificate-of-competence concepts and general operating requirements; Section 5 addresses practice, professional dispensing, procurement/stock management, records, and other pharmacy operations. The full standard and applicable regional laws/directives must be reviewed before translating any clause into a product rule.

### 5.2 ES 7085:2024 — Drug-shop requirements

**IES source:**  
https://gov.ethiostandards.org/sites/default/files/2023-12/ES%207085%20Drug%20shop%20requirement_2024.pdf

The standard has a separate scope and definitions for drug shops, including its own technical-manager and professional categories. It addresses establishment competence, professional practice, procurement/stock management, records, and other drug-shop requirements. It is not a substitute for the pharmacy standard.

Relevant clauses surfaced for legal review include:
- Section 3 defines the drug-shop technical manager and pharmacy-professional categories, and defines a certificate of competence for carrying out pharmacy services at community-pharmacy level.
- Sections 4.1 and 4.4 address the certificate of competence and the requirement that a drug shop not operate without a registered and licensed pharmacist, druggist, or level IV pharmacy technician.
- Section 5.1.2 addresses dispensing responsibilities; Sections 5.1.5–5.1.6 address procurement, stock management, records, and supporting documentation.
- Section 5.1.10 addresses medicines-waste management and assigns responsibility to pharmacy professionals, while also requiring staff training and appropriate handling controls.

As with ES 7084, the certificate of competence must be modeled as a distinct, establishment-linked person-authority record until its exact legal nature and issuer are confirmed. Do not collapse it into the establishment licence or professional competency licence.


**Product implications proposed for review:**
- Establishment category must be a first-class, jurisdiction-specific compliance attribute. Do not apply a pharmacy rule set to a drug shop or vice versa.
- Preserve the distinction between a legal establishment/operating requirement, a person's professional competency credential, a software account, and a tenant's management entitlement.
- Software account registration, invitation acceptance, sign-in, and ordinary private management are not themselves proof of authority to operate an establishment or perform a regulated professional act.
- Separate administrative data entry from any professional approval, accountable sign-off, or regulated service that applicable law/standard reserves to a qualified person. Do not let an ordinary POS or inventory permission imply professional authority.
- Keep regulated workflows disabled where the applicable establishment category, professional scope, product classification, or current legal rule is unresolved.
- Verify the current edition/status, applicability, implementing directives, and regional interpretation with qualified Ethiopian reviewers before turning either standard into automated eligibility rules.

## 6. Electronic Transactions Proclamation No. 1205/2020

**Primary-source Gazette copy:** Federal Negarit Gazette, 26th Year No. 57, Addis Ababa, 30 June 2020; Proclamation No. 1205/2020 begins at Gazette page 12,581. The Ministry of Trade and Regional Integration hosts a copy of the Gazette:

**Official Ministry of Justice law-register copy:**  
https://laws.moj.gov.et/registries/view/1414/am

The Gazette text identifies Proclamation No. 1205/2020 as the Electronic Transaction Proclamation and includes definitions for electronic commerce, electronic commerce operators, electronic commerce platform operators, electronic documents, electronic records, and electronic signatures. The Ministry of Justice registry hosts the Gazette record. This replaces the earlier secondary-repository-only citation.

**Product implications proposed for legal review:**
- Preserve electronic records and transaction evidence with integrity, access control, provenance, and reproducible export.
- Do not treat a typed name, checkbox, OTP, or click as legally sufficient for every kind of signature or regulated approval without reviewing the applicable legal requirements and evidence standard.
- Evaluate Pharmalink's legal role against the actual feature set. Private pharmacy-management software, public discovery, public enquiries, and any later marketplace/trading workflow may raise different questions; do not assume that the product's label determines its legal classification.
- Before enabling public orders, matching that facilitates trading, payment collection, or other commerce, obtain a written assessment of the obligations applicable to the actual platform/operator model.
- Review current implementing instruments and any subsequent amendments before relying on this proclamation for a production flow.

**Not established by this initial review:** whether any proposed Pharmalink feature falls within a particular operator category, whether a particular electronic consent/signature mechanism is sufficient for a specific record, or the complete current set of implementing rules and sector-specific obligations. These require clause-level review by qualified Ethiopian counsel.

## 6.1 Record-retention and reporting evidence update — reviewed 2026-12-02

This section records specific primary-source evidence found during the retention audit. It does not replace a consolidated-law review or qualified Ethiopian legal/accounting opinion.

### 6.1.1 Federal Tax Administration Proclamation No. 983/2016, Article 17, as amended

**Primary sources:**
- Original Proclamation No. 983/2016, Article 17: https://justice.gov.et/en/law/federal-tax-administration-proclamation/
- Tax Administration Proclamation (Amendment) No. 1434/2026, Federal Negarit Gazette No. 48, 30 July 2026: https://justice.gov.et/en/law/tax-administration-proclamation-amendment-proclamation-no-1434-2026/
- Ministry of Justice law record for the amendment: https://justice.gov.et/en/law/tax-administration-proclamation-amendment-proclamation-no-1434-2026/

Article 17(1) of the published 983/2016 text requires taxpayers to maintain documents required under tax law, including electronic documents, in Amharic or English, in Ethiopia, and in a manner that allows tax liability to be readily ascertained. Article 17(2) states a retention period equal to the longer of the Commercial Code record-keeping period or five years from the date the tax declaration for the relevant tax period was filed. Article 17(3) extends retention where a document is necessary for a proceeding commenced before the ordinary period ends, until that proceeding and related proceedings are completed.

The 2026 amendment is now part of the source set and must be read together with the original proclamation. The amendment's published text was reviewed for this update; it does not present an amendment to Article 17 in the text reviewed. This is not a substitute for a current consolidated text or advice on the Commercial Code period, tax-specific rules, or the effect of any later instrument.

**Product consequence:** tax-relevant documents cannot receive a simple five-years-from-transaction expiry. The schedule must model the relevant tax declaration filing date, the applicable Commercial Code period, any tax-law-specific rule, and proceedings/holds. Tax relevance must be established per record and taxpayer role; do not label every pharmacy operational record a tax record by default.

### 6.1.2 Retention conclusions that remain open

The sources above do not establish a universal retention duration for ordinary pharmacy batch records, all dispensing/prescription records, professional/establishment verification evidence, customer enquiries, platform audit/security logs, backups, or support records. The pharmacy and drug-shop standards, applicable regional rules, other EFDA directives, Commercial Code, tax instruments, and the Personal Data Protection Proclamation must be assessed together for each record purpose.

A retention matrix must identify the source provision and record scope, not merely cite a law at a high level. Where the legal period or trigger is unresolved, the capability remains a documented blocker or uses a counsel-approved interim hold policy; the product must not invent a number or delete records that may be subject to a legal duty.

## 7. Initial regulatory product boundaries

Until review is complete:
- no diagnosis, prescribing, treatment recommendation, or automated clinical decision-making;
- no independent authorization of regulated dispensing;
- no unreviewed medicine advertising or promotion;
- no public promise of guaranteed availability;
- no online ordering, reservation, or delivery flow presented as legally approved;
- no patient-health-record feature without a dedicated approval gate;
- no claim that Pharmalink verifies a licence unless the verification source and method are explicit.

## 8. Required legal review deliverables

Before implementing regulated workflows, obtain:
1. A current federal law and implementing-directive matrix.
2. A region-by-region, establishment-category-by-establishment-category, product-category-by-product-category, and action-by-action establishment/professional evidence matrix for the launch geography. It must distinguish ordinary administrative preparation and data capture from accountable inspection/acceptance, professional procurement or stock sign-off, medicine dispensing/counselling/handover, return-to-stock decisions, disposal/recall execution, and other legally reserved acts. For each exact action, identify the legal source, permitted actor and any lawful delegation, establishment/person/relationship evidence types, authoritative verification method, validity/scope, and explicit cases where no professional or establishment evidence is required. It must not infer that a broad workflow label (such as POS, goods receipt, inventory, purchasing, or returns) has one uniform credential rule.
3. A product-category and public-display boundary assessment.
4. A written assessment of online ordering, reservation, delivery, and payment model legality.
5. A data protection impact and cross-border processing assessment.
6. A records, retention, inspection, and reporting matrix.
7. Written review of public claims, advertising, and verification language.

## 9. Source quality and caveats

The Food and Medicine Administration Proclamation PDF and Ministry of Justice law record are primary official sources. The Addis Ababa licensing portal is an official regional operational source. The drug-shop standard is surfaced through the Ethiopian Standards Institute portal and must be checked for current edition/status. The Electronic Transactions Proclamation is linked to the Ministry of Justice official law registry in Section 6; the Gazette-hosted copy and current amendments/implementing instruments must still be checked during clause-level legal review.

This register is an initial evidence map, not a complete regulatory survey. No legal conclusion should be inferred from an omitted topic.

## 10. Platform access versus regulated activity — product interpretation

The platform owner's requirement is that Pharmalink must not require an individual's professional licence merely to register, sign in, join a pharmacy organization, or use ordinary management functions. A pharmacy may use Pharmalink privately without publishing or selling through the public-facing experience.

This product requirement is distinct from legal requirements governing the pharmacy establishment or a regulated professional act. The application must not represent platform access as proof of legal establishment status, and it must not authorize an action that applicable law reserves to a qualified professional. Where a specific feature requires establishment evidence or a professional credential, gate only that feature or action and explain why the evidence is requested. Do not make the credential a blanket platform-entry requirement.

The exact activities requiring a credential, the relevant establishment categories, and the acceptable evidence sources remain subject to current federal/regional legal review. This register does not infer that all retailers are exempt from professional or establishment obligations; it defines the product's access boundary.


## 11. Privacy implementation specification

The Personal Data Protection Proclamation evidence recorded above is mapped to product and operational controls in [Specification 22](22-privacy-and-personal-data-lifecycle-specification.md). That specification remains Draft until qualified Ethiopian counsel validates legal roles, lawful bases, data-subject rights, retention, breach duties, and cross-border processing for the actual Pharmalink service model.


## 6.2 Personal Data Protection Proclamation No. 1321/2024 — clause-level evidence update

**Primary sources:**
- Ministry of Justice law register, Proclamation No. 1321/2024, dated 24 July 2024, marked In Force: https://justice.gov.et/en/law/personal-data-protection-proclamation/
- Federal Negarit Gazette No. 35, 24 July 2024, official Personal Data Protection Proclamation PDF published by the Ethiopian Communications Authority: https://pdp.eca.et/files/pdfs/pdp-proclamation/pdp_personal_data_protection_proclamation_No_1321_2024.pdf

The Gazette text reviewed for this update expressly identifies the following provisions. This is a source-to-control map, not a legal opinion on every application to Pharmalink:

- **Article 9 — sensitive personal data:** processing is generally prohibited except within the stated statutory conditions/exceptions. The text includes written, purpose-specific consent among the exceptions, subject to the full provision and other applicable law, and requires appropriate technical/security safeguards. Health/mental-health data is within the statutory sensitive-data definition in Article 2. Prescription, diagnosis, dispensing, or patient-linked health data must therefore not be treated as ordinary profile data or enabled by a generic account/marketing consent. Qualified counsel must map each proposed data element and processing purpose to an applicable Article 9 basis before implementation.
- **Article 11 — minors' personal data:** processing must protect and advance the minor's rights and best interests; the controller bears the burden of proof. The provision identifies parent/guardian/tutor authorization or the minor's vital interests as relevant grounds and requires reasonable efforts to verify age and authorization. Pharmalink must not enable a child-facing or patient/minor-data workflow without a separate reviewed design and evidence policy.
- **Articles 18–21 — transfers to third-party jurisdictions:** the Proclamation sets conditions and safeguards for cross-border transfers, including an appropriate level of protection and the listed statutory routes/conditions. Consent, where relied upon, must be explicit and informed about possible transfer risks. Necessity grounds are limited to the circumstances stated in Article 20; they are not a general vendor-convenience exception. The Authority may require safeguards and may prohibit, suspend, or condition a transfer. The exact applicability and any current Authority determinations or implementing rules require legal review.
- **Article 22 — data sovereignty:** Article 22(1) states that every controller or processor must ensure storage, on a server or data centre located in Ethiopia, of personal data collected or obtained locally. Article 22(2) allows the Authority to prescribe categories of critical personal data that must only be processed on an Ethiopian server/data centre. Article 22(3) requires prior Authority approval for cross-border transfer of sensitive personal data. These are express statutory requirements and must not be reduced to a generic hosting preference or treated as optional pending a product decision.
- **Article 32 — data portability:** a data subject has a right to receive personal data concerning them that they provided to a controller or processor in a structured, commonly used, machine-readable format, and to transmit it without hindrance; direct transmission is contemplated where technically possible. The Article states exceptions where processing may be necessary for a public-interest/official-authority task or transmission may adversely affect others' rights and freedoms. This individual right is not identical to a tenant-wide business export, branch handover, or whole-workspace migration package. The product must support the statutory personal-data portability workflow separately, subject to the exact statutory scope and qualified review.

### 6.2.1 Mandatory data-location design gate

For locally collected/obtained personal data, Article 22(1) creates an Ethiopia-location storage requirement on the face of the text. Before selecting any production architecture, the legal/privacy owner must obtain a written, clause-specific assessment covering primary databases, object storage, replicas, database snapshots, backups, disaster-recovery copies, logs/telemetry, search indexes, support tooling, provider/subprocessor custody, remote administration, and temporary export/staging artifacts. The assessment must distinguish **storage in Ethiopia** under Article 22(1), **processing in a third-party jurisdiction** under Articles 18–21, and **cross-border transfer of sensitive personal data** requiring prior Authority approval under Article 22(3). Do not assume that encryption, a local primary database, or an overseas processor's contract alone resolves these requirements.

Until the assessment and required approvals are complete, no production deployment may store locally collected personal data in an unverified foreign location or enable a provider path that would create such storage/processing. Keep affected data categories and integrations disabled; do not claim that the whole service is compliant merely because the primary database is locally hosted. Conversely, do not infer that all non-personal application data is covered by Article 22 solely because it belongs to a pharmacy tenant. Record each data class, location, controller/processor, purpose, transfer route, safeguards, approval and evidence.

### 6.2.2 Source and interpretation limitations

The Gazette PDF and Ministry of Justice law register establish the primary-source text and law-register status found during this review. They do not by themselves resolve all definitions, commencement/transitional questions, Authority procedures, adequacy determinations, critical-data classifications, sector-specific requirements, or the application of Articles 18–22 to every cloud support/backup/remote-access scenario. Those matters require current regulator/Authority confirmation and qualified Ethiopian counsel. No consent checkbox or generic vendor clause may substitute for a required prior approval or statutory storage condition.


## 6.3 Pharmacy establishment, professional responsibility, dispensing and medicine promotion — evidence update

**Official evidence reviewed**
- Ministry of Justice, Food and Medicine Administration Proclamation No. 1112/2019, marked In Force: https://justice.gov.et/en/law/food-and-medicine-administration-proclamation/
- EFDA, Guideline for regulation of advertisement and promotion of medicines, January 2023: https://www.efda.gov.et/wp-content/uploads/2023/04/Guideline-for-control-of-medicine-advertising-and-promotion.pdf
- Institute of Ethiopian Standards, Compulsory Ethiopian Standards 2026 Catalogue: https://gov.ethiostandards.org/sites/default/files/2026-06/2026%20Compulsory%20Ethiopian%20standards%20Catalogue.pdf
- EFDA, Medicine Information Bulletin, Volume 2, Issue 1, June 2025: https://www.efda.gov.et/wp-content/uploads/2025/07/Medicine-Information-Bulletin-Volume-2-Issue-1-June-2025.pdf
- Ministry of Justice, Model Community Pharmacy Operating Instructions, Directive No. 362/2013 (Amharic record): https://justice.gov.et/en/directives/model-community-pharmacy-operating-instructions-directive-no-362-2013/
- Ministry of Justice, Pharmaceutical Retail Trade Organizations Certification and Supervision Model Directive No. 349/2013 (Amharic record): https://justice.gov.et/en/directives/pharmaceutical-retail-trade-organizations-certification-and-supervision-model-directive-no-349-2013/
- Addis Ababa Food and Drug Authority licensing portal: https://license.aafda.gov.et/

### 6.3.1 Dispensing is a separately controlled professional act

Article 36 of Proclamation 1112/2019 states that medicine is dispensed by a pharmacy professional acting within their scope of practice (36(1)); the executive organ may determine compelling circumstances for other health-professional categories by directive (36(2)); dispensing is according to paper or electronic prescription (36(3)), subject to an OTC list determined by the executive organ for sale in medicine retail shops (36(4)); and the dispensing professional has patient-information responsibilities (36(6)). A POS sale, stock movement or cashier action is not interchangeable with a dispensing authorization.

**Product consequence:** distinguish cashier/financial sale recording, stock allocation, accountable medicine dispensing, counselling/information delivery, and physical handover. A committed POS transaction must not imply that dispensing was lawful or completed. Prescription capture, dispensing completion, professional sign-off, counselling attestations and patient-linked records remain disabled until the exact product category, legal basis, establishment type, jurisdiction, actor scope and privacy design are approved. Pharmalink must not generate clinical decisions or replace professional judgment.

### 6.3.2 Establishment and professional evidence are separate and scoped

The 2026 IES Compulsory Ethiopian Standards catalogue lists CES 363:2024, Pharmacy — Requirements, and CES 362:2024, Drug Shop — Requirements. EFDA's June 2025 bulletin describes both as legally binding community-pharmacy standards throughout Ethiopia and states that the described scope includes independent private pharmacies, drug shops, Kenema pharmacies, Red Cross pharmacies and Public Model pharmacies, but excludes hospital-based pharmacies within healthcare facilities.

The AAFDA portal demonstrates one regional/city operational pathway: it separates establishment licensing from individual health-professional competency licensing, offers establishment licence services and regional registration, and describes a technical-manager relationship. This is not proof that every region uses identical forms, evidence, decision authority or workflows.

The publicly available ES 7085:2024 document titled Drug Shop — Requirements must not be silently substituted for CES 362:2024 or CES 363:2024. The 2026 catalogue and EFDA bulletin identify the CES standards by different identifiers. Obtain and review authoritative full CES texts, current amendments, compulsory-standard notices and applicable regional instruments before encoding detailed requirements. Do not rely on a search-result copy, secondary transcription or apparently similar standard number.

**Product consequence:** maintain distinct, effective-dated evidence records for establishment identity/licence, premises/branch, licence holder/operator, named technical manager, individual professional credential, professional scope, appointment and lawful delegation. A credential is not a blanket account or staff-access prerequisite. A valid credential alone does not prove appointment to the establishment or authority for every action. A tenant owner or platform administrator cannot grant legal professional authority.

### 6.3.3 Procurement and stock control are not one uniform permission

The complete authoritative CES 362:2024 and CES 363:2024 texts were not obtained during this pass; detailed clauses must therefore not be treated as implementation-ready. The separate ES 7085:2024 Drug Shop Requirements text contains discovery leads on technical-manager definition, procurement, licensed supply sources, product registration/authorization, stock records, receipt inspection and quarantine, and cold-chain controls. These must not be copied into CES 362/363 rule sets by assumption.

The exact division between administrative preparation, supplier selection, order approval, professional procurement, goods receipt, technical inspection, stock release and regulated supply/dispensing must be mapped against the correct establishment standard and regional rules. A generic inventory or purchasing permission must not imply professional authorization.

### 6.3.4 Public medicine advertising and product publication

The EFDA January 2023 advertising/promotion guideline expressly covers internet/electronic transmissions and social media (scope section 3, including 3(b), 3(e) and 3(f)); section 8.3 addresses web-based advertising. The guideline states web-based medicine advertising is prohibited subject to listed Authority-permitted circumstances; prescription-medicine advertisements are acceptable only on websites directed at healthcare professionals, with access restriction described as preferable and audience separation required where consumer and professional sections coexist (section 5.6 and section 8.3). It lists prohibited claims and categories, including public advertising of medicines containing psychotropic or narcotic substances, and restrictions on public advertising likely to lead to use of prescription-only medicines (section 5.6). Section 5.4 distinguishes an application acknowledgement from an issued permit.

**Product consequence:** a catalogue, public search result, product card, price/availability display, sponsored placement, search ranking, notification, enquiry response and social-sharing preview can each become a regulated communication depending on content, audience, sponsor, purpose and context. Do not classify every catalogue display as advertising, or assume that calling content availability avoids advertising controls. Public medicine/product publication, promotion, paid placement and product-specific claims remain disabled until an approved content/audience/category policy and qualified review define what may be displayed, by whom, in which channel and under what permit/approval.

### 6.3.5 Action-by-action regulatory release-control matrix

This is a design baseline, not a final legal authorization matrix.

| Capability/action | Baseline treatment | Evidence required before enablement |
|---|---|---|
| Account registration, sign-in, ordinary staff membership | No professional credential gate by default | Ordinary identity, tenant and membership controls |
| Private non-clinical business records and reports | Candidate management capability | Confirm launch establishment scope; exclude regulated attestations and patient data |
| Draft catalogue entry and private product identity | Private administrative record only | Source/provenance and classification confidence; no implied registration or sale eligibility |
| Supplier setup and purchase preparation | Separate administrative and accountable actions | Establishment/product category rules; supplier authorization evidence where applicable |
| Purchase approval and medicine procurement | Action-specific gate | Applicable standard, professional role/scope, technical-manager/delegation rules and supplier evidence |
| Goods receipt data capture | Separate from professional inspection/acceptance and stock release | Exact permitted actor and evidence by category/region |
| Batch quarantine, recall and disposal preparation | Separate recordkeeping from accountable execution | Product-specific handling/disposal rules, role and regulator-notification requirements |
| POS cashier transaction | Not dispensing authority | Approved POS/product-category scope, tax/receipt policy and explicit distinction from dispensing |
| Dispensing, prescription validation, counselling and handover | Disabled pending approval | Article 36, current OTC list, product schedule, professional scope, establishment standard, prescription rules, privacy and audit review |
| Public pharmacy profile | Independent opt-in; factual fields only after review | Establishment identity, evidence source, region-specific status and approved verification wording |
| Public medicine catalogue, price, availability or promotion | Disabled by default pending content classification | EFDA guideline, product category, channel/audience, sponsor, permit/approval and regional interpretation |
| Online order, reservation, delivery or payment | Deferred | Written legal and operational assessment of the complete model |

For every enabled action, record jurisdiction/regulator; establishment class; product class; exact action and channel; legal source/clause; allowed actor and lawful delegation; establishment/person/appointment evidence; authoritative verification method; effective dates and expiry/revocation; approval owner; policy version; denied states; audit evidence; and re-review trigger. Unknown is a deny for the dependent regulated action, not a blanket block on unrelated platform access.

### 6.3.6 Unresolved legal and evidence questions

1. Obtain full authoritative copies and current status/amendment history for CES 362:2024 and CES 363:2024, and determine which launch establishment cohort falls within each scope.
2. Obtain the current OTC list made under Article 36(4), identify its issuing instrument/current version/scope, and reconcile it with current product classifications.
3. Verify current federal/regional establishment licensing instruments and regional allocation of licensing, inspection, professional registration and enforcement powers for the launch geography.
4. Confirm the current individual professional licensing/competency framework, scope-of-practice rules, technical-manager requirements, lawful delegation, absence/cover rules and evidence verification endpoints.
5. Confirm supplier eligibility and product authorization/registration checks for each procurement and receiving category.
6. Obtain current medicine/product classification schedules and restrictions, including controlled/restricted products, prescription-only/non-prescription status, veterinary products, devices, cosmetics and adjacent classes.
7. Obtain current regional rules for public pharmacy listings, medicine prices/availability, online ordering, reservations, delivery and payments.
8. Obtain written review of the advertising guideline's application to neutral catalogue data, pharmacy-originated content, marketplace/search presentation, paid placements, availability signals and consumer-facing channels.
9. Confirm whether subsequent directives, compulsory-standard amendments, regulator circulars or court/administrative decisions have modified the reviewed requirements.

Until answered for the actual first-release geography and cohort, affected regulated capabilities remain disabled. This evidence register is not legal advice and does not claim a complete federal/regional survey.

### 6.3.7 OTC classification source currency and Article 37

The EFDA has published an OTC medicines list and its introductory material refers to Proclamation 1112/2019 Articles 36(4) and 37. Article 37 is relevant because classification is determined by the Authority with reference to product nature and the standard of the health institution; the classification framework is therefore not reducible to a generic “non-prescription” checkbox entered by a tenant.

A publicly hosted third-edition OTC list dated 2022 was located during this research. Its existence confirms that a formal list has been published, but this review has not established that the 2022 edition remains the latest operative edition in December 2026, nor confirmed all subsequent amendments, replacement instruments, establishment-specific limitations or regional implementation. Do not import its entries into a production allowlist or infer current product eligibility from its age or availability. Obtain written confirmation of the current authoritative classification source and effective version from EFDA/competent regulator and qualified Ethiopian counsel. No medicine names or list entries are reproduced in this specification.

The acceptance condition in Specification 30 test 82 remains: unknown, stale or unverified classification is not treated as unrestricted.

### 6.3.8 Professional licensing instruments and regional licensing evidence limits

The Ministry of Justice register identifies the following additional instruments relevant to the evidence review:

- Health Professionals’ Registration and Licensing Directive No. 770/2013, dated 10 March 2021 in the register: https://justice.gov.et/am/directives/health-professionals-registration-and-licensing-directive-no-770-2021/
- Health Profession Licensing Exam Implementation Directive No. 1124/2026, dated 5 March 2026, published in Amharic: https://justice.gov.et/en/directives/health-profession-licensing-exam-implementation-directive/
- Pharmaceutical Retail Trade Organizations Certification and Supervision Model Directive No. 349/2013, Ministry of Justice register record dated 23 December 2020 and published in Amharic: https://justice.gov.et/en/directives/pharmaceutical-retail-trade-organizations-certification-and-supervision-model-directive-no-349-2013/
- The Ministry of Justice page for Directive 770/2013 lists Directive 386/2013 among related instruments; the register metadata alone does not establish which provisions remain operative or how they interact with later instruments.

The 2026 licensing-exam directive is a material new source requiring legal review. The available Ministry of Justice record identifies its title, date and language, but the full Amharic instrument has not been translated and clause-reviewed for this specification. Do not infer that it replaces Directive 770/2013, applies identically to every health-professional category, or changes the legal scope of pharmacy professionals without reviewing the instrument and obtaining qualified confirmation.

Likewise, the official register record for Model Directive 349/2013 establishes that an instrument with that title is registered; the Amharic text, current amendment/supersession status, territorial application and relationship to later compulsory standards still require qualified review. A model directive must not automatically be treated as a uniform currently implemented regional procedure.

**Amhara/Bahir Dar launch-geography evidence gap:** this pass did not verify an authoritative, current Amhara regional instrument or official service description sufficient to establish the competent licensing authority, exact establishment licence workflow, professional registration authority, technical-manager appointment/absence rules, or regional verification process for a Bahir Dar establishment. The Addis Ababa Food and Drug Authority portal is evidence of an Addis Ababa pathway only; it is not evidence of the Amhara pathway. Do not reuse Addis Ababa forms, approval steps, service levels or authority allocations as Amhara requirements.

Before a launch decision for Amhara, obtain the current regional legal instruments and written confirmation from the competent regional authority covering establishment licensing, branch/premises changes, professional credential/competency verification, technical-manager appointment and delegation, inspection, renewal, suspension/revocation, and appeals. Record the issuing body, exact instrument and clause, effective date, source language, authoritative copy and confirmation date.

### 6.3.9 Official publication indexes are not a current operational classification feed

EFDA's official publications index records an Ethiopian Essential Medicines List edition dated October 2024 (posted February 2025), community-pharmacy and drug-shop list publications posted in June 2023, and an OTC-list publication posted in September 2022. These index dates establish that the publications exist; they do not prove that any item-level classification is current, that no later circular or replacement exists, or that an old PDF is a live authorization source.

No item-level medicine schedules are copied into this product specification. Pharmalink must not ingest, infer, reproduce, recommend or operationalize medicine eligibility from an archive index, a static historical document, a user-entered label, or an unverified third-party data feed. This project documentation does not provide medicine-selection, procurement or dispensing guidance. Any future legally approved integration would require an independently approved source, scope, licensing basis, update cadence, revocation process and qualified review before it could affect a regulated action.

### 6.3.10 Required regulatory evidence review record

Every legal source used to enable a regulated capability must have a review record containing:
- issuing authority and authoritative source location;
- instrument number/title, language and exact provisions relied upon;
- publication, commencement and effective dates where established;
- amendment, repeal, replacement and transitional-status review;
- territorial and establishment/product/activity scope;
- reviewer identity/qualification and review date;
- translation provenance where the controlling text is not in the implementation language;
- unresolved interpretations and written regulator/counsel confirmation;
- the exact policy version and capability decisions supported by the source.

A Ministry of Justice catalogue entry, EFDA publication index, regional portal, uploaded certificate image or software verification response is evidence of a source or artifact—not by itself proof of current legal authority, current licence status or permission to perform an activity.
