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
