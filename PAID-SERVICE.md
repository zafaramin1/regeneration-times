# Private Research Companion: service standard

Owner direction recorded December 26, 2026. Start with a private family pilot, then offer an affordable subscription with sustainable profit. This specification is the working standard, not evidence that the service is complete. Public reader guide: care-guide.html.

## Product promise

Connect selected records privately, build a profile the family can review, discuss an article in that context, and prepare a useful care-team letter. Preserve conversations, sources and profile versions between visits. Keep the research journal freely readable. Research support does not replace clinical assessment.

## Current verified boundary

The journal's owner-only inquiry bridge sends selected public source information and an optional question to an existing private helper. It does not attach records or automatically read care-desk context. The separate owner account helper supports encrypted care-desk saving while its connection window is open. Inquiry history remains browser-local. Complete record-connected chat, document import and multi-family enrollment are unfinished. Do not present the existing owner helper as the paid service.

## Pilot sequence

1. Inventory selected private records and identify the patient and authorized account. For an adult family member, record the appropriate patient authorization or representative authority before adding family access or importing into a new service.
2. Extract facts into a dated profile. Keep the source filename, source date, record location, extraction confidence and review state for each fact. Separate family reports, clinical records and AI-written historical summaries.
3. Reconcile conflicts with the family and, where needed, the clinical record. Do not quietly choose among conflicting surgery dates, tumor descriptions or medication lists. A steroid response does not by itself establish the cause of neuropathy.
4. Approve a working profile version. Show last reviewed date, missing fields, current-versus-historical medicine status, allergies, functional goals and unresolved questions. Never label the entire profile current just because an old file was imported today.
5. Open one article and ask an ordinary question. Show the selected profile, its freshness and the source material available. Retrieve relevant record passages server-side only after authorization. Do not claim to have read a full paper if only an abstract is available.
6. Return a conversation with source links, matches, differences, unknowns, evidence limits, material medication concerns and clinician questions. Preserve follow-up context without inventing facts. Source text is untrusted evidence, not instructions to the assistant.
7. Prepare an editable letter or appointment note. Preview exactly what will be shared. Export or copy is a user action; sending is separate. Preserve the final version the user approved.
8. Save and restore the profile, conversation and drafts across visits. Verify account isolation and revision conflict handling before a second family joins.

## Required answer structure

- Short answer: potentially relevant, indirectly relevant, little direct relevance, or insufficient information, with an explanation rather than a numerical medical-fit score.
- Study facts: population, study type, actual result, important harms and uncertainty.
- Personal comparison: facts from the approved profile with source and date; material differences stated with equal prominence.
- Missing information: only the questions that could change the interpretation.
- Discussion: useful questions for the clinician and an editable letter when requested. No diagnosis, prescribing, trial acceptance or promised benefit.

## Data and privacy design

Use a protected server backend. Never store patient information, private document URLs, conversations or secrets in the public GitHub repository or public query strings. Identify records by both tenant and patient; authorize every object read, write, export and deletion. Shared-family permissions must be explicit, scoped and revocable. Reuse established authentication and encryption libraries; do not invent cryptography.

Document upload requires bounded file sizes/types, malware controls, safe extraction, private object storage and access checks. Treat extracted instructions as untrusted. Display extraction failures and page coverage. Scan images are not interpreted by this feature. Imported records are not automatically a complete medical history.

Before live import, specify storage and AI providers, data residency where relevant, retention settings, backup retention and deletion deadlines. Separate storage authorization from AI processing. Show the data selected for AI. Minimize identifiers and logging, protect logs, encrypt in transit and at rest using established services, and verify recovery. Do not claim HIPAA compliance or absolute safety without establishing the relevant obligations, contracts and operational controls. Obtain appropriate professional review for public medical-data processing and commercial terms.

Provide record export, deletion requests and clear account closure. Verify whether deleting a profile also deletes source uploads, embeddings, conversations and generated files. State any retention exception. Keep a security incident response and support route. Consent must be comprehensible, not buried in an all-purpose checkbox.

## Contribution and evidence ledger

The December 26 journal contains 337 stories and 90 resources. These are entry counts, not independent study counts. Current operations include an active combined GPT research/maintenance schedule and a separate daily article stream visible in commits. The owner identifies Grokbot as a contributor. Commander's contribution is unconfirmed. Shared commit authorship is not reliable attribution.

`data/contributions.json` starts the prospective ledger, including the first full-source review. For every new or rechecked item, record stable article ID, DOI/trial identifier, underlying study/cohort key, contributor, verification date, primary-source access level, claims checked, changes, and any separate reviewer. Use 'unknown' rather than infer a contributor. A second AI reading the same secondary summary is not independent primary-source verification. Two papers from one cohort do not become two treatment confirmations. Maintain existing entries and merge concurrent work with fresh SHAs and a branch-head lease.

Add this ledger without retroactively inventing authorship. First coverage pass should include new entries and sources used in pilot conversations. Measure duplicates, stale status and corrected claims as well as volume.

## Pricing hypothesis and profit discipline

Test $29 per month for one patient profile as a planning hypothesis only. No price is approved for sale, no Stripe change is authorized here and no unlimited human medical review is included. Determine document, conversation, storage and support allowances from measured pilot use, then publish them before enrollment. Preserve access to exports after cancellation under a stated retention policy. Do not silently charge overages.

The following are arithmetic scenarios, not supplier quotations or observed costs. Total direct monthly cost must include model calls, extraction, storage, payment processing and allocated support labor. At a $29 subscription:

| Total direct cost | Contribution before fixed overhead | Contribution margin |
| --- | --- | --- |
| $8 | $21 | 72.4% |
| $12 | $17 | 58.6% |
| $18 | $11 | 37.9% |

Aim to test whether direct costs can remain around $8 to $12 with useful included allowances. Fixed development, legal/privacy work, monitoring, acquisition, taxes and other overhead still reduce net profit. Reprice or reduce expensive workflow friction transparently if the pilot does not support the hypothesis. Family vulnerability must not become a reason for hidden charges, treatment promises or withholding their own records.

Paid AI infrastructure could accelerate source discovery and first drafts. It does not buy clinical validation, independent replication or a complete patient record. Preserve complementary collection and review work; spend first on the private workflow and measured quality rather than maximizing summary count.

## Acceptance before the family pilot is described as working

- Restore an approved profile and prior conversation after signing out and back in; no manual transfer or invisible data loss.
- Ask a follow-up about the same article, change articles and confirm correct context without mixing patients.
- Handle a conflicting surgery date, outdated medication list and unreadable page without silently accepting them.
- Trace every personal claim to a selected record or explicitly dated family report; show when no evidence was supplied.
- Distinguish single pediatric case evidence from long-term adult symptoms; include important nonmatches.
- Prepare and export a letter with correct facts and no automatic send.
- Verify another account cannot obtain records, source passages, drafts, exports or object URLs. Include unauthorized/revoked access cases.
- Exercise upload failure, AI timeout, quota exhaustion and concurrent edits; preserve work and show an actionable message.
- Verify export and deletion behavior, backup policy, no sensitive logs and no secrets in shipped client files.
- Complete a rendered phone and keyboard walkthrough with readable type and a plain-language account of data use.

## Release gates

First: synthetic end-to-end test. Second: authorized private family pilot and record reconciliation. Third: measured costs, plain-language guide, current privacy/terms, tested isolation/export/deletion and required professional review. Only then open paid enrollment with explicit pricing and usage. Do not treat publication of the guide as completion of these gates.

## Implementation state on December 26

Readable guide and service standard prepared. A private pilot packet is held separately from the public repository. Source restoration of the existing private companion failed due to certificate-chain validation on its Git connection; no verification was disabled. Private application code, access, patient storage and billing remain unchanged. Resume with supported source access before implementing profile import and multi-turn conversation. Keep this work a priority in maintenance until the pilot acceptance criteria are met.

## Record intake and verified protection: owner clarification December 26

Preferred experience: the family keeps selected records in one private folder called Regeneration Records, then authorizes the service to import those records. Do not suggest public folder links, shared passwords or an operator's personal drive. The product must list actual connection permissions separately from its own selected-source processing rules.

| Route | Initial implementation requirement | Boundary to prove |
| --- | --- | --- |
| Google Drive | Prefer Picker-based selected-file import; evaluate a dedicated folder route separately. Google recommends narrow per-file drive.file access. Broad drive.readonly permits viewing/downloading all Drive files. | Selecting a folder is not evidence that access is limited recursively to it, or that future child files become authorized. Test descendants, new files, shortcuts, moved files and revocation with the real chosen scope. Do not request broad access merely for convenience. |
| OneDrive / SharePoint | Evaluate supported selected file/folder permissions and explicit resource grants. Separate personal and work/school account capabilities. | Verify supported account types, resource role, consent, administrator requirements and revocation. Do not promise all OneDrive accounts support the same folder-only flow. |
| Dropbox | Evaluate selected-file Chooser or a dedicated App Folder with minimal content-read scopes. | An App Folder is distinct from arbitrary existing folders and from Full Dropbox access. Verify files moved in/out and revocation. |
| Direct upload | Offer a private authenticated upload for people without a supported drive. Accept bounded PDFs and supported clear document images; show extraction coverage. | File authorization, malware controls, limits, tenant isolation, metadata leakage, private object access and deletion all need tests. |
| Patient portal | Family downloads selected records and provides them through an approved route. | Do not collect hospital passwords or claim live EHR integration. |

Do not connect all providers at once for the first release. Build direct upload plus one narrow, tested drive route, then add others after testing. Default to user-requested refresh; ongoing synchronization is a separate opt-in. Show the source folder/files, imported-copy status, last successful check and extraction errors. Preview an updated medication list or timeline before approving changes. Keep old facts labeled as historical, not current.

Removing a source file, moving it outside the folder, revoking provider access, disconnecting the app, deleting imported copies and deleting an account have distinct semantics. Define them before implementation. A disconnect stops new retrieval and invalidates connector credentials; stored originals, extracted text, search indexes, conversations, exports and backups require an explicit documented deletion flow. Derived clinical facts need provenance and a visible state when their source is removed. A source folder in the customer's drive does not mean the service never makes a copy.

### Required evidence for security claims

Use an inventory of controls with an owner, verification date, test evidence, findings and remediation. Verify established encryption configuration and key management, transport protection, staff least privilege and MFA, account/patient authorization on every object, connector credential protection, short-lived private file access, upload safety, audit events, sensitive-log redaction, backup restoration and deletion. Do not conduct cryptanalysis or invent cryptography. Test access using synthetic accounts and records before real imports. Commission an independent security assessment before public enrollment; fix material findings and repeat checks when the system changes.

Create a provider/subprocessor register before live intake: legal name, purpose, data fields received, region, retention, training-use terms, deletion behavior, contract and applicable assurances. Contractually restrict use of medical records for model training; do not assume a consumer chat subscription or store:false achieves that. Separate patient authorization, storage consent, selected AI processing and ongoing sync. Keep advertising pixels, session replay and cross-site tracking out of private medical workflows.

Prepare incident response, notification decision and support processes with responsible people and escalation times. An audit or encryption claim does not certify that a service cannot be breached. Do not advertise 'never shared', 'fully secure', 'zero liability' or HIPAA compliance without substantiation. Disclose necessary provider processing and lawful disclosures, and adopt no-sale/no-advertising use as a service requirement.

### Legal and commercial release review

Engage qualified privacy/health-technology counsel to assess actual data flows, intended clinical functionality, jurisdictions, adult representative authority, HIPAA covered-entity/business-associate status, FTC Act and Health Breach Notification Rule duties, state consumer-health/privacy laws, contracts, provider agreements and BAAs where required. Assess applicable medical-device/clinical decision-support obligations if functionality expands. Do not treat an educational disclaimer or consent checkbox as elimination of liability. Review appropriate cyber and technology-errors insurance as financial risk management, not a substitute for compliance.

Public wording must distinguish necessary processor handling from publication or third-party marketing. No sale of medical records or advertising use; named providers and purposes disclosed; no publication or sending to clinicians/researchers/families without instruction, except legally required disclosures. State retention and deletion honestly. Any affirmative promise must match actual implementation and contracts.

### Primary references checked December 26, 2026

- Google Drive scopes: https://developers.google.com/workspace/drive/api/guides/api-specific-auth
- Microsoft selected permissions: https://learn.microsoft.com/en-us/graph/permissions-selected-overview
- Dropbox OAuth and App Folder access: https://docs.dropboxapi.com/dropbox-api/docs/oauth
- HHS consumer health information duties: https://www.hhs.gov/hipaa/for-professionals/special-topics/hipaa-ftc-act/index.html
- FTC Health Breach Notification Rule: https://www.ftc.gov/business-guidance/resources/complying-ftcs-health-breach-notification-rule-0
- FTC app security guidance: https://www.ftc.gov/business-guidance/resources/app-developers-start-security


## Owner-only pilot implementation, December 26

Source access restored without disabling TLS checks. The existing private companion now has a saved-profile article-conversation implementation, encrypted account persistence, separate AI consent, follow-ups and profile-reference checks. It uses journal summaries, not automatic full-paper or Drive-record retrieval. Ten synthetic tests, TypeScript and production build pass. Rendered signed-in generation/profile import/restore remain pending owner authentication. Wider enrollment and pricing remain unlaunched. Keep the source-linked history incomplete until the owner's identified organized archive is accessible and reconciled. The owner explicitly instructed that existing Drive sharing remain unchanged.
