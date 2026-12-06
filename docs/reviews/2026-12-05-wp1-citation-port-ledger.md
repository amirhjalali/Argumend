# WP1 ledger: port of verified citation corrections (d224ff7f) onto main

Branch `audit/port-verified-2026-12-05`, base `origin/main` `cf6cb8ad`. Inputs: `verification.csv`, `merge-advice.md` and `problems.md` from `runs/20261130-argumend-week/work/`.

## Method

Each card was located by ID in three versions: the audit's parent (`e10d7750`), the audit (`d224ff7f`) and main (`cf6cb8ad`). Field by field (title, description, source, sourceUrl, reasoning, side, weight): if main had not touched the field since `e10d7750`, the audit value was taken; if both had, a word-level three-way merge kept main's edit; where the two edits overlapped, the audit value was taken only after checking that main's change to that field was punctuation alone (true for all 65 such fields, which were main's em-dash purge). Em dashes the audit text carried were then replaced with main's punctuation for the same passage, or reworded by hand (listed below). A check confirms that every applied card has the audit card's exact words (apart from the 5 hand rewordings), every held card is byte-identical to main, and no text outside the cards changed except the 10 consistency passages listed below.

## Counts

- Supported (confirmed) cards applied: **186** of 186, across 31 maps.
- Held cards: **24** of 24. Applied with the problems.md fix: **0**. Kept held: **24** (main's pre-audit card left unchanged; the flawed audit text was not ported).
- AI maps updated: **8** of 8 (ai-2027, ai-content-labeling, autonomous-weapons-ban, consciousness-ai-systems, data-centers-electricity-bills, eacc-vs-tech-regulation, facial-recognition-policing, generative-ai-art-copyright).
- Renamed cards carried with their new IDs: 4. Added card: 1 (`global-internet-adoption-wellbeing`, carried with its pair `norway-school-phone-ban-results`, which replaces `france-school-phone-ban-results`).
- Map-level consistency passages ported: 10 (below). Other audit edits outside cards not ported: 105.

## Held cards (24)

All 24 are kept held. For each, the card on this branch is main's pre-audit card, byte-identical to `cf6cb8ad`; the audit's version was not ported. None was released with the problems.md replacement in this pass: several replacements are instructions rather than wording (cite a dated inventory, pin a PDF, link both editions), and merge-advice releases a card only once its replacement wording and citation agree on population, date, measure and comparison, which needs a source check this port does not do. Main's pre-audit text for these cards was not re-verified here.

| Map | Card | Verdict | Why held (problems.md) | Proposed fix available |
|---|---|---|---|---|
| ai-content-labeling | `informed-consent-precedent` | overstated | The card’s reasoning recognizes the Guides as administrative interpretations. The description still gives the Guides independent regulatory force. | The FTC’s Endorsement Guides explain when omitting a material connection, such as a paid sponsorship, can make an endorsement deceptive under Section 5 of the FTC Act. |
| consciousness-ai-systems | `butlin-long-indicator-properties` | overstated | The source qualifies its inference and speaks about systems assessed in 2023. The present-tense headline drops both limits. | The 2023 indicator review found no strong candidate for consciousness among the systems it assessed. |
| eacc-vs-tech-regulation | `china-tech-governance` | source does not say this | The AI Index and OHCHR support claims about publication output and arbitrary detention. Neither supplies the CCTV inventory. No direct camera-count source is named. | extensive use of surveillance technology. Cite a dated national inventory before restoring a camera count. |
| eacc-vs-tech-regulation | `congressional-tech-illiteracy` | overstated | Hatch asked how the business model works. His question alone cannot establish his prior knowledge. | Zuckerberg answered that Facebook runs ads. The exchange illustrates the kind of question asked at the hearing. |
| eacc-vs-tech-regulation | `drug-development-cost-delay` | wrong | The out-of-pocket estimate already allocates the costs of abandoned compounds. The step from $1.395 billion to $2.558 billion capitalizes that spending. The edited explanation adds failures twice. | Capitalizing the out-of-pocket estimate, which already includes abandoned compounds, at a 10.5% real discount rate |
| eacc-vs-tech-regulation | `eu-ai-act-effects` | wrong | The Council’s adopted omnibus distinguishes stand-alone high-risk systems from systems embedded in products. The correction reproduces the original implementation schedule as if it still applied. | Under the revised schedule, high-risk rules apply to stand-alone systems on 2027-12-02 and to systems embedded in products on 2028-08-02. |
| facial-recognition-policing | `aclu-wrongful-arrests` | overstated | The linked ACLU account describes reliance on a match followed in some cases by a lineup. The map’s universal assertion about the available follow-up goes beyond those documented examples. | The ACLU describes at least seven wrongful arrests in which a facial-recognition lead influenced a subsequent photo lineup. |
| facial-recognition-policing | `met-arrests-utility` | overstated | Alerts per passerby and false positives per comparison against a particular watchlist have different denominators. The London motion establishes the operational count. It cannot validate the lab rate. | The motion reports 12 false alerts. A direct comparison with NPL testing would require the same denominator, watchlist and threshold. |
| electoral-college-reform | `federalism-protection` | overstated | The Archives gives the apportionment formula. The categorical prediction about campaigns does not follow from the formula. | Supporters argue that the electoral-vote floor gives candidates an additional incentive to address small-state interests. |
| gig-economy-regulation | `mckinsey-independent-workers` | overstated | The data come from employed survey respondents. The title turns self-identification in a survey into an unqualified population count. | 36% of employed respondents in McKinsey’s 2022 American Opportunity Survey identified as independent workers. |
| global-housing-bubble | `oecd-price-income-divergence` | wrong | The Portuguese index fell in both 2023 and 2024 before rising in 2025. The newly added account of continuous growth contradicts the OECD annual series. | Portugal’s index slipped from 148.2 in 2022 to 147.4 in 2023 and 147.3 in 2024, then rose to 166.7 in 2025. |
| immigration-national-identity | `borjas-wage-impact` | overstated | The CIS study concerns native-born men. The new title and description extend its estimates to native workers generally. The CIS listing dates the web release in April. The PDF cover says May 2004. | the typical native-born male worker in this model. Limit the dropout and college-graduate estimates to the same population, including in the title. |
| minneapolis-shooting | `bca-blocked` | source unreachable | The Hill returned HTTP 429. The county’s 2026-03-24 timeline independently confirms the block. The congressional hearing also describes the warrant. The House letter reproduces the article headline. | https://content.govdelivery.com/accounts/MNHENNE/bulletins/40fd10a (Hennepin County, 2026-03-24, timeline entry for 2026-01-24). Use the county as the primary citation and link the congressional hearing for the warrant. |
| modern-monetary-theory | `japan-high-debt-no-default` | source does not say this | A Japan-only series cannot establish an international superlative or a default history. Its 2012 observation is 226.093% of GDP. | The IMF series runs from about 226% to 258% of GDP over 2012 through 2023. Cite a comparable cross-country dataset and a default history before making either additional claim. |
| obesity-personal-responsibility | `twin-study-heritability` | wrong | The body correctly reports a range of 0.47 to 0.90 for twin estimates and a median of 0.75. The title presents 40% to 70% as the twin-study range. | In the review, twin-study BMI heritability estimates ranged from 47% to 90%, with a median of 75%. |
| obesity-personal-responsibility | `weight-regain-discontinuation` | overstated | The trial followed people stopping semaglutide and the lifestyle intervention. The title generalizes to GLP-1 discontinuation and leaves the weight denominator implicit. | STEP 1 participants regained about two-thirds of their prior weight loss in the year after semaglutide and lifestyle support ended. |
| scott-cost-disease | `life-expectancy-stall` | wrong | NCHS gives injuries as a share of all negative contributions. Improvements in other causes offset part of that total. The share of negative contributions cannot be called the share of the net decline. | Unintentional injuries accounted for 50.6% of the negative contributions to life expectancy from 2014 through 2017. |
| scott-cost-disease | `naep-flat` | overstated | Two long-term-trend tests for 17-year-olds do not measure all schooling outputs. The title drops the age, subjects and dates. | US long-term-trend reading and math scores for 17-year-olds changed little through 2012. |
| sports-betting-legalization | `credit-scores-bankruptcy` | wrong | The original working paper reports the bankruptcy and collections estimates for the online-access subgroup. Across all legalizing states, the authors found a significant increase only for auto-loan delinquencies among their measures of problematic debt. | In states allowing online sports gambling, the researchers estimated a roughly 28% increase in bankruptcy likelihood and an 8% increase in amounts sent to collections. |
| sports-betting-legalization | `murphy-ncaa-148b-handle` | overstated | The AGA annual report revises the preliminary handle upward. The older tracker link is inaccessible here and the title still promotes the earlier estimate. | AGA’s revised estimate puts legal US sports wagers at $149.90 billion in 2024. Label $147.91 billion as the February estimate and link both editions. |
| sports-betting-legalization | `public-support-regulated-market` | overstated | The sample is registered voters aged 21 and older. The card generalizes to the public and adults. The card URL now displays the 2026 wave. Pin the 2025 survey PDF. | 74% of surveyed registered voters aged 21 or older supported legal sports betting in their state, and 21% of respondents reported placing a sports bet |
| sports-betting-legalization | `regulatory-protections-offshore-gap` | overstated | The guide describes 38 states plus DC, but summarizes self-exclusion as a requirement in 38 jurisdictions. Its coverage statement and count do not warrant the headline’s universal scope. | AGA reports self-exclusion requirements in 38 jurisdictions covered by its 2025 guide. Its state table lists which other safeguards apply in each. |
| tiktok-brain-rot | `goldfish-myth-debunked` | overstated | The BBC could not trace supporting research. That supports a statement about the investigation, not a universal claim that no study exists. | The BBC could not trace the study behind the eight-second attention-span claim. |
| us-iran-conflict | `oil-export-evasion` | overstated | The archived paper gives 1.5 million barrels per day as total exports in 2024 and about 1.6 million in 2025. It separately estimates China’s share at 90%. The title puts the total on the China route. | Iran’s crude exports averaged about 1.5 million barrels a day in 2024 and 1.6 million in 2025. The authors estimate that China received about 90%. |

## Applied cards (186)

Method codes: `take` = audit value (main had not touched the field); `merge` = word-level merge keeping main's edit; `audit-over-main` = audit value over a punctuation-only main edit; `+purge` = em dash replaced with main's punctuation for the same passage.

| Map | Card | Edited fields (ledger) | Port |
|---|---|---|---|
| ai-2027 | `compute-capex-race` | description, source | description:take, source:take; hand reword: em dash replaced: 'chips. That is behavior consistent with...' |
| ai-2027 | `davidson-takeoff` | title, description, source | description:take, source:take, title:take |
| ai-2027 | `epoch-compute-growth` | title, description, source, sourceUrl | description:audit-over-main+purge, source:take, sourceUrl:take, title:take |
| ai-2027 | `export-controls-brake` | title, description, source | description:merge, source:take, title:take |
| ai-2027 | `metr-time-horizon` | description, source | description:merge, source:take |
| ai-2027 | `narrow-self-improvement` | description, source | description:audit-over-main+purge, source:take |
| ai-content-labeling | `altay-gilardi-ai-label-skepticism` | reasoning | reasoning:take |
| ai-content-labeling | `creator-community-surveys` | title, description, source, sourceUrl, reasoning, weight | description:take, reasoning:take, source:audit-over-main, sourceUrl:take, title:take, weight:take |
| ai-content-labeling | `deepfake-detection-rates` | description | description:audit-over-main |
| ai-content-labeling | `first-amendment-analyses` | title, description, source, sourceUrl, reasoning, weight | description:audit-over-main, reasoning:take, source:take, sourceUrl:take, title:take, weight:take |
| ai-content-labeling | `platform-label-experiments` | description, source | description:take, source:take |
| ai-content-labeling | `synthid-text-nature-20m` | title, description, reasoning | description:take, reasoning:take, title:take |
| ai-content-labeling | `watermark-removal-ease` | description, source | description:take, source:take; hand reword: Wired headline contained an em dash; source now reads 'Wired report on researchers testing AI watermarks (Oct 3, 2023)' instead of quoting the headline |
| autonomous-weapons-ban | `ccw-consensus-stall` | description, source, reasoning | description:audit-over-main, reasoning:merge, source:take |
| autonomous-weapons-ban | `russia-precision-argument` | description | description:audit-over-main |
| autonomous-weapons-ban | `unga-vote-2024` | description, source | description:audit-over-main, source:take |
| autonomous-weapons-ban | `us-ihl-sufficient` | description, source | description:take, source:take |
| autonomous-weapons-ban | `verification-problem` | description, reasoning | description:take, reasoning:take; hand reword: quote trimmed so it no longer spans the source's em dashes: AI complicates verification because, as with other software, 'an AI system's cognitive attributes...' |
| consciousness-ai-systems | `aims-survey-beliefs` | description | description:take |
| consciousness-ai-systems | `anthropic-welfare-research` | source, sourceUrl | source:take, sourceUrl:take |
| consciousness-ai-systems | `cogitate-theory-test` | description | description:merge |
| data-centers-electricity-bills | `pledge-voluntary` | description, reasoning | description:take, reasoning:take |
| eacc-vs-tech-regulation | `auto-safety-market-improvements` | title, description, source, sourceUrl, reasoning | description:merge, reasoning:merge, source:take, sourceUrl:take, title:take |
| eacc-vs-tech-regulation | `crispr-governance-debates` | description, source, sourceUrl, reasoning | description:take, reasoning:take, source:merge, sourceUrl:take |
| eacc-vs-tech-regulation | `facebook-internal-research-harm` | title, description, source, sourceUrl, reasoning | description:take, reasoning:audit-over-main, source:take, sourceUrl:take, title:take |
| eacc-vs-tech-regulation | `gdpr-startup-impact` | title, description, reasoning | description:merge, reasoning:merge, title:take |
| eacc-vs-tech-regulation | `leaded-gasoline-decades-harm` | description, source | description:merge, source:take |
| eacc-vs-tech-regulation | `moores-law-unregulated-progress` | description, source, sourceUrl | description:audit-over-main, source:take, sourceUrl:take |
| eacc-vs-tech-regulation | `nuclear-regulatory-capture` | title, description, source, sourceUrl, reasoning | description:audit-over-main, reasoning:take, source:take, sourceUrl:take, title:take |
| eacc-vs-tech-regulation | `open-source-movement-outcomes` | title, description, source, sourceUrl | description:take, source:take, sourceUrl:take, title:take |
| eacc-vs-tech-regulation | `social-media-mental-health-data` | description, source, sourceUrl | description:merge, source:take, sourceUrl:take |
| facial-recognition-policing | `gao-training-gap` | title, description | description:take, title:take |
| facial-recognition-policing | `georgetown-forensic` | sourceUrl | sourceUrl:take |
| facial-recognition-policing | `nist-8280-bias` | description | description:merge |
| facial-recognition-policing | `nist-accuracy-gains` | description, source | description:merge, source:take |
| facial-recognition-policing | `state-sole-basis-laws` | description, source, reasoning | description:audit-over-main+purge, reasoning:merge, source:take |
| generative-ai-art-copyright | `anthropic-settlement` | description, source | description:audit-over-main, source:take |
| generative-ai-art-copyright | `bartz-kadrey-fair-use` | description, reasoning | description:take, reasoning:take |
| generative-ai-art-copyright | `copyright-office-market-harm` | sourceUrl | sourceUrl:take |
| generative-ai-art-copyright | `kadrey-no-market-harm-record` | reasoning | reasoning:take |
| generative-ai-art-copyright | `licensing-market` | description, source, reasoning | description:audit-over-main+purge, reasoning:take, source:take |
| generative-ai-art-copyright | `nyt-memorization` | description, source | description:take, source:take |
| generative-ai-art-copyright | `soa-illustrator-survey` | description | description:take |
| assisted-dying-euthanasia | `disability-devaluation-argument` | description, source | description:audit-over-main, source:take; hand reword: em dash replaced by a comma (wording otherwise identical) |
| assisted-dying-euthanasia | `gallup-public-support` | description, reasoning | description:take, reasoning:merge |
| assisted-dying-euthanasia | `un-crpd-track2` | description, source, sourceUrl, reasoning | description:take, reasoning:merge, source:take, sourceUrl:take |
| cancel-culture | `canceled-people-outcomes` | description, source, sourceUrl, reasoning | description:audit-over-main, reasoning:merge, source:audit-over-main, sourceUrl:take |
| cancel-culture | `ceo-ethical-lapse-dismissals` | description | description:take |
| cancel-culture | `historical-accountability-comparison` | description, source, sourceUrl, reasoning | description:audit-over-main, reasoning:take, source:audit-over-main, sourceUrl:take |
| cancel-culture | `ideological-conformity-survey` | reasoning | reasoning:take |
| cancel-culture | `metoo-predator-removal` | title, description, source, reasoning | description:audit-over-main, reasoning:take, source:take, title:take |
| cancel-culture | `ordinary-person-cancelation-cases` | description | description:merge |
| cancel-culture | `social-media-mob-dynamics` | description, source, reasoning | description:take, reasoning:take, source:take |
| children-smartphone-age | `australia-social-media-ban` | description, source, sourceUrl | description:audit-over-main, source:take, sourceUrl:take |
| children-smartphone-age | `cdc-youth-mental-health-data` | description, source, sourceUrl | description:audit-over-main, source:take, sourceUrl:take |
| children-smartphone-age | `cross-national-consistency` | title, description, source, reasoning | description:audit-over-main, reasoning:take, source:take, title:take |
| children-smartphone-age | `global-internet-adoption-wellbeing` | added | added after `norway-school-phone-ban-results` |
| children-smartphone-age | `norway-school-phone-ban-results` | id, title, description, source, reasoning, side | renamed from `france-school-phone-ban-results`; clean (main card unchanged since audit base) |
| children-smartphone-age | `przybylski-small-effects` | title, description, source, reasoning | description:audit-over-main, reasoning:merge, source:take, title:take |
| children-smartphone-age | `wait-until-8th-adoption-limits` | title, description, source, reasoning | description:take, reasoning:take, source:take, title:take |
| congestion-pricing | `nyc-first-year` | description | description:take |
| electoral-college-reform | `npvic-progress` | description | description:merge |
| electoral-college-reform | `partisan-adoption-concern` | title, description, source, reasoning | description:take, reasoning:audit-over-main, source:take, title:take; hand reword: em dash replaced by a colon |
| electoral-college-reform | `popular-vote-losses` | description, source, sourceUrl, reasoning | description:take, reasoning:audit-over-main+purge, source:take, sourceUrl:take |
| gig-economy-regulation | `gig-worker-net-earnings` | title, description, source, sourceUrl, reasoning | description:take, reasoning:audit-over-main+purge, source:take, sourceUrl:take, title:take |
| gig-economy-regulation | `prop-22-worker-preference` | description, source | description:audit-over-main, source:take; hand reword: em dash replaced by a sentence break: 'At the time that was the most...' |
| gig-economy-regulation | `uk-tribunal-rulings` | description | description:merge |
| global-housing-bubble | `airbnb-rental-reduction` | title, description, source, reasoning | description:take, reasoning:take, source:take, title:take |
| global-housing-bubble | `bis-debt-sensitivity` | title, description, source, reasoning | description:take, reasoning:take, source:take, title:take |
| global-housing-bubble | `canada-renewal-wave` | description, reasoning | description:take, reasoning:take |
| global-housing-bubble | `first-time-buyer-collapse` | title, description, source, sourceUrl, reasoning | description:take, reasoning:take, source:take, sourceUrl:take, title:take |
| global-housing-bubble | `foreign-investment-decline` | description, reasoning | description:take, reasoning:take |
| global-housing-bubble | `institutional-share-small` | description, reasoning | description:take, reasoning:take |
| global-housing-bubble | `institutional-starter-home-share` | description, source, sourceUrl, reasoning | description:audit-over-main, reasoning:take, source:take, sourceUrl:take |
| global-housing-bubble | `lock-in-effect-resilience` | description, source, reasoning | description:take, reasoning:take, source:take |
| global-housing-bubble | `mortgage-income-share` | title, description, source, reasoning | description:take, reasoning:take, source:take, title:take |
| global-housing-bubble | `supply-constraint-defense` | description, source | description:take, source:take |
| global-housing-bubble | `transaction-volume-collapse` | title, description, source, reasoning | description:take, reasoning:take, source:take, title:take |
| immigration-national-identity | `aging-workforce-dependency` | title, description, source, sourceUrl, reasoning | description:take, reasoning:merge, source:take, sourceUrl:take, title:take |
| immigration-national-identity | `canada-immigration-trust` | title, description, source, sourceUrl, reasoning | description:take, reasoning:take, source:take, sourceUrl:take, title:take |
| immigration-national-identity | `nas-immigration-report` | description, source, reasoning | description:take, reasoning:take, source:take |
| immigration-national-identity | `putnam-diversity-trust` | description, source, reasoning | description:audit-over-main, reasoning:take, source:take |
| media-bias-democracy | `algorithmic-amplification` | description | description:take |
| media-bias-democracy | `allsides-bias-ratings` | description, source | description:take, source:take |
| media-bias-democracy | `cjr-standards-analysis` | description, source | description:audit-over-main, source:take |
| media-bias-democracy | `gallup-media-trust` | description | description:merge |
| media-bias-democracy | `reuters-trust-survey` | description | description:merge |
| medicaid-work-requirements | `nebraska-renewals-kept` | title, description | description:take, title:take |
| minneapolis-shooting | `cbp-congress-notice` | source | source:take |
| minneapolis-shooting | `dhs-position` | description, source, sourceUrl, reasoning | description:take, reasoning:take, source:take, sourceUrl:take |
| minneapolis-shooting | `doj-probe-ongoing` | description, source | description:take, source:take |
| minneapolis-shooting | `evidence-withheld-2026` | reasoning | reasoning:take |
| minneapolis-shooting | `gao-dhs-force-policy-doj` | description, source | description:take, source:take |
| modern-monetary-theory | `covid-deficit-inflation` | description, source | description:audit-over-main+purge, source:take; hand reword: em dash replaced by a comma |
| modern-monetary-theory | `edwards-latin-america` | description, source, reasoning | description:take, reasoning:take, source:take |
| modern-monetary-theory | `igm-survey-rejection` | description | description:take |
| modern-monetary-theory | `job-guarantee-anchor` | description, source | description:take, source:take |
| modern-monetary-theory | `qe-no-runaway-inflation` | description, source, reasoning | description:audit-over-main+purge, reasoning:take, source:take |
| modern-monetary-theory | `taxation-inflation-control-critique` | description | description:take |
| obesity-personal-responsibility | `chile-junk-food-regulations` | description, reasoning | description:take, reasoning:take |
| obesity-personal-responsibility | `food-desert-disparities` | title, description, reasoning | description:audit-over-main, reasoning:take, title:take |
| obesity-personal-responsibility | `metabolic-adaptation-biggest-loser` | description, reasoning | description:take, reasoning:take |
| obesity-personal-responsibility | `microbiome-transplant-mouse` | description, reasoning | description:take, reasoning:take |
| obesity-personal-responsibility | `obesity-tripled-50-years` | description, source, sourceUrl, reasoning | description:take, reasoning:take, source:take, sourceUrl:take |
| obesity-personal-responsibility | `personal-agency-cross-cultural` | description, source, sourceUrl, reasoning | description:merge, reasoning:merge, source:take, sourceUrl:take |
| obesity-personal-responsibility | `step-1-wegovy-trial` | description, reasoning | description:take, reasoning:take |
| occupational-licensing-reform | `ij-raising-barriers` | description, source, sourceUrl | description:take, source:take, sourceUrl:take |
| occupational-licensing-reform | `johnson-kleiner-migration` | description, source, reasoning | description:take, reasoning:take, source:take |
| occupational-licensing-reform | `nc-dental-ftc` | description, source, sourceUrl | description:take, source:take, sourceUrl:take |
| proof-of-citizenship-voting | `arizona-under-one-percent` | description | description:take |
| proof-of-citizenship-voting | `citizens-without-documents` | description | description:take |
| proof-of-citizenship-voting | `id-laws-confidence` | reasoning | reasoning:take |
| proof-of-citizenship-voting | `photo-id-turnout` | title, reasoning | reasoning:take, title:take |
| reparations-slavery | `baby-bonds-pilot-data` | title, description, source, reasoning | description:merge, reasoning:take, source:take, title:take |
| reparations-slavery | `darity-mullen-proposal` | description, source, reasoning | description:merge, reasoning:take, source:take |
| reparations-slavery | `evanston-doj-equal-protection-suit` | title, description, source, reasoning | description:take, reasoning:take, source:take, title:take |
| reparations-slavery | `fed-racial-wealth-gap` | description, source | description:merge, source:take |
| reparations-slavery | `german-holocaust-reparations` | title, description, source, reasoning | description:take, reasoning:take, source:take, title:take |
| reparations-slavery | `implementation-cost-estimates` | description, source | description:take, source:take |
| reparations-slavery | `implementation-feasibility-concerns` | description, source | description:take, source:take |
| reparations-slavery | `rothstein-color-of-law` | description, source | description:take, source:take |
| scott-cost-disease | `baumol-book` | title, description, source, reasoning, side | description:take, reasoning:take, side:take, source:take, title:take |
| scott-cost-disease | `brooks-liscow` | title, description, source, reasoning | description:take, reasoning:take, source:take, title:take |
| scott-cost-disease | `flat-output` | description, source, sourceUrl, reasoning | description:audit-over-main, reasoning:merge, source:take, sourceUrl:take |
| scott-cost-disease | `ginsberg-admin` | title, description, source, sourceUrl, reasoning | description:take, reasoning:take, source:take, sourceUrl:take, title:take |
| scott-cost-disease | `haircut-counterexample` | description, source, sourceUrl, reasoning | description:audit-over-main, reasoning:take, source:audit-over-main, sourceUrl:take |
| scott-cost-disease | `helland-tabarrok` | title, description, source, reasoning | description:audit-over-main, reasoning:merge, source:take, title:take |
| scott-cost-disease | `himmelstein-2020` | title, description | description:audit-over-main, title:take |
| scott-cost-disease | `insurance-price-insensitivity` | title, description, source, reasoning, weight | description:take, reasoning:take, source:take, title:take, weight:take |
| scott-cost-disease | `k12-counterexample` | description, source, reasoning | description:audit-over-main, reasoning:take, source:take |
| scott-cost-disease | `lucca-nadauld-shen` | title, description | description:take, title:take |
| scott-cost-disease | `scope-geography` | title, description, reasoning | description:audit-over-main, reasoning:take, title:take |
| scott-cost-disease | `transit-costs-project` | title, description, source, sourceUrl, reasoning | description:audit-over-main, reasoning:take, source:take, sourceUrl:take, title:take |
| sex-work-decriminalization | `cho-dreher-trafficking` | description, reasoning | description:audit-over-main+purge, reasoning:audit-over-main |
| sex-work-decriminalization | `germany-legalization-critique` | title, description, source, sourceUrl, reasoning | description:take, reasoning:audit-over-main, source:audit-over-main, sourceUrl:take, title:take |
| sex-work-decriminalization | `nz-worker-survey-rights` | description, source | description:take, source:take |
| sex-work-decriminalization | `rhode-island-scope-limit` | source | source:take |
| social-media-elections | `cambridge-analytica-scandal` | title, description, source, reasoning | description:audit-over-main, reasoning:merge, source:take, title:take; hand reword: Facebook quote trimmed to avoid its em dashes: 'the Facebook information of up to 87 million people, most of them in the US, 'may have been improperly shared...'' |
| social-media-elections | `meta-2020-rct-no-effect` | description, source, reasoning | description:audit-over-main, reasoning:merge, source:take; hand reword: em dash replaced by a comma; comma splice before it made a semicolon |
| social-media-elections | `mit-vosoughi-study` | description, source, reasoning | description:audit-over-main, reasoning:take, source:take |
| social-media-elections | `mueller-ira-indictments` | description, reasoning | description:take, reasoning:merge |
| social-media-elections | `stanford-nyu-no-impact` | title, description, source, reasoning | description:take, reasoning:take, source:take, title:take |
| social-media-elections | `trump-2020-ad-volume` | source | source:take |
| social-media-elections | `us-intel-2024-assessment` | title, description, source, sourceUrl, reasoning | description:take, reasoning:take, source:take, sourceUrl:take, title:take |
| social-media-elections | `youtube-radicalization-pipeline` | title, description, source, reasoning | description:take, reasoning:take, source:take, title:take |
| sports-betting-legalization | `crs-consumer-finance` | description, source | description:merge, source:take |
| sports-betting-legalization | `helpline-surge-ma` | description, source, sourceUrl, reasoning | description:merge, reasoning:audit-over-main+purge, source:take, sourceUrl:take |
| sports-betting-legalization | `illegal-market-displacement` | title, description, source, reasoning | description:take, reasoning:audit-over-main, source:take, title:take |
| sports-betting-legalization | `integrity-monitoring-caught-fixing` | description, source, reasoning | description:audit-over-main, reasoning:take, source:take |
| sports-betting-legalization | `nber-gambling-away-stability` | description, reasoning | description:merge, reasoning:take |
| sports-betting-legalization | `regressive-extraction-ucsd` | description, reasoning | description:take, reasoning:take |
| sports-betting-legalization | `tax-revenue-3b` | description, source, sourceUrl, reasoning | description:audit-over-main, reasoning:merge, source:take, sourceUrl:take |
| sugar-tax-effectiveness | `dental-health-improvement` | description | description:take |
| sugar-tax-effectiveness | `liquid-calorie-mechanism` | title, description, reasoning | description:audit-over-main, reasoning:take, title:take |
| sugar-tax-effectiveness | `low-income-largest-reduction` | description, reasoning | description:merge, reasoning:take |
| sugar-tax-effectiveness | `mexico-purchase-decline` | description, reasoning | description:take, reasoning:take |
| sugar-tax-effectiveness | `philadelphia-cross-border` | description | description:take |
| sugar-tax-effectiveness | `regressive-tax-burden` | description, reasoning | description:take, reasoning:take |
| sugar-tax-effectiveness | `revenue-earmarking` | description, source, sourceUrl, reasoning | description:take, reasoning:take, source:take, sourceUrl:take |
| sugar-tax-effectiveness | `uk-reformulation-effect` | description, source, reasoning | description:take, reasoning:take, source:take |
| tiktok-brain-rot | `china-douyin-restrictions` | title, description, source, reasoning | description:take, reasoning:take, source:take, title:take |
| tiktok-brain-rot | `covid-confound` | title, description, source, sourceUrl, reasoning | description:take, reasoning:audit-over-main, source:take, sourceUrl:take, title:take |
| tiktok-brain-rot | `marker-meta-analysis` | id | renamed from `hancock-meta-analysis`; clean (main card unchanged since audit base) |
| tiktok-brain-rot | `most-users-self-regulate` | description | description:audit-over-main |
| tiktok-brain-rot | `personalized-video-reward-activation` | id | renamed from `striatal-activation-gambling`; clean (main card unchanged since audit base) |
| tiktok-brain-rot | `pisa-reading-decline` | description, reasoning | description:audit-over-main, reasoning:take |
| tiktok-brain-rot | `su-fmri-short-video-control` | id, reasoning | renamed from `xu-fmri-tiktok-users`; reasoning merged |
| tiktok-brain-rot | `tiktok-internal-documents` | title, description, source | description:audit-over-main, source:take, title:take |
| tiktok-brain-rot | `variable-ratio-reinforcement` | title, description, source, sourceUrl, reasoning | description:audit-over-main, reasoning:audit-over-main, source:audit-over-main, sourceUrl:take, title:take |
| us-iran-conflict | `gdp-currency-collapse` | title, description, source, reasoning | description:take, reasoning:take, source:take, title:take |
| us-iran-conflict | `hezbollah-arsenal-growth` | title, description, reasoning | description:audit-over-main, reasoning:merge, title:take |
| us-iran-conflict | `historical-diplomatic-success` | source | source:take |
| us-iran-conflict | `hormuz-oil-shock-2026` | sourceUrl | sourceUrl:take |
| us-iran-conflict | `houthi-red-sea` | description, source, sourceUrl, reasoning | description:take, reasoning:take, source:take, sourceUrl:take |
| us-iran-conflict | `iaea-stockpile-unknown-2026` | description | description:take |
| us-iran-conflict | `inspector-expulsion` | description | description:merge |
| us-iran-conflict | `iraq-wmd-precedent` | description, source, reasoning | description:take, reasoning:audit-over-main, source:take |
| us-iran-conflict | `june-2025-strikes-nuclear` | description, source, reasoning | description:take, reasoning:take, source:take |
| us-iran-conflict | `medicine-shortages` | title, description, source, reasoning | description:take, reasoning:take, source:take, title:take; hand reword: em dash inside the HRW quote: quote now closes at 'documented shortages', and the rest is paraphrase |
| us-iran-conflict | `nie-no-weapons-program` | reasoning | reasoning:merge |
| us-iran-conflict | `proxy-failure-2026` | description, source | description:take, source:take |
| us-iran-conflict | `sanctions-brought-negotiations` | description, source, reasoning | description:take, reasoning:merge, source:take |
| us-iran-conflict | `soleimani-assassination-proxy` | description, source, reasoning | description:audit-over-main, reasoning:take, source:take |
| us-iran-conflict | `sunset-clauses` | title, description, reasoning | description:take, reasoning:merge, title:take |
| us-iran-conflict | `tower-22-attack` | description, source | description:take, source:take |
| us-iran-conflict | `us-jcpoa-withdrawal` | description, source, sourceUrl, reasoning | description:audit-over-main, reasoning:take, source:take, sourceUrl:take |

## Map-level passages ported for consistency (10)

The audit also edited 115 passages outside evidence cards (keystone facts, premises, cruxes, reference lists). These are not in the verification ledger, so most were left out. Ten were ported because main's text would otherwise contradict a confirmed card that this branch now carries, every new figure in them appears in that card, and none touches a held card:

- eacc-vs-tech-regulation: traffic deaths 24.09 to 1.10 changed to 24.08 to 1.11 in three crux passages (card `auto-safety-market-improvements`).
- medicaid-work-requirements: Nebraska 91% changed to 93%, adding the 2% hardship exception, in two passages (card `nebraska-renewals-kept`).
- reparations-slavery: per-person sum now 'about $267,000 each in the book's $10.7 trillion calculation' (card `darity-mullen-proposal`).
- social-media-elections: skeptic premise now gives the IRA's ad spend as about $100,000 on Facebook and Instagram, June 2015 to August 2017, the campaigns' Facebook spend as about $28M (Clinton) and $44M (Trump), June to November 2016, and the study as an NYU-led study of Twitter users (cards `trump-2020-ad-volume`, `stanford-nyu-no-impact`, `mueller-ira-indictments`). The audit's 0.004% / 1 in 23,000 News Feed share (and the 33 trillion stories it was set against) is not in any card and was removed in the repair commit; the 126 million figure main already carried stays, with no ratio attached.
- social-media-elections: proponent premise now dates the 5.9 million ad variations to June to November 2016 against about 66,000 for Clinton, and says the data of up to 87 million users may have been improperly shared (cards `trump-2020-ad-volume`, `cambridge-analytica-scandal`).
- sugar-tax-effectiveness: the UK 46% figure attributed to a government progress report on levy-liable drinks, 2015 to 2020 (card `uk-reformulation-effect`).
- tiktok-brain-rot: internal documents now described as NPR reported them (260 videos; time-limit tools 'a good talking point') (card `tiktok-internal-documents`).

## Repair commit (validator findings on 83a0a357)

An independent validator found four blocking and three minor problems in the first commit. All seven are fixed in a second commit; no card text changed (all 186 applied cards and all 24 held cards are as in 83a0a357), and the edits are map-level passages brought into line with confirmed cards:

1. social-media-elections skeptic premise: the uncarded 0.004% / 1 in 23,000 share and the 33 trillion News Feed comparison removed, so the 126 million reach no longer reads as the numerator of a ratio; the NYU-led study named as a Twitter study (card `stanford-nyu-no-impact`).
2. social-media-elections: the crux common ground now dates the ~$100,000 IRA ad spend to Facebook and Instagram, June 2015 to August 2017, matching the premise; the algorithm crux methodology now says the Meta studies measured exposure to untrustworthy-source content and attitudes, not exposure to individually verified misinformation, and notes Meta's break-glass changes (card `meta-2020-rct-no-effect`).
3. sports-betting-legalization: the ~$64 billion illegal handle dated to 2022, four years after Murphy, in the keystone, proponent rebuttal, skeptic flip and question q1; no passage now presents it as a pre-2018 baseline or sets it against 2024 legal handle as a before-and-after (card `illegal-market-displacement`).
4. facial-recognition-policing: Virginia and California no longer cited as current match-only arrest restrictions. Maryland is the example of a sole-basis rule; Virginia's affidavit rule is described as in force through June 2026 and replaced on July 1, 2026 (card `state-sole-basis-laws`). California is not in that card and is no longer named.
5. scott-cost-disease keystone: Second Avenue Subway Phase 1 at about $2.7 billion a mile, matching its card (was about $2.5 billion).
6. `data/mapPairs.ts`: the children-smartphone-age / social-media-mental-health reason now says both cite Orben and Przybylski 2019 (Vuorre and Przybylski is cited only on children-smartphone-age).
7. This ledger moved from the repo root to `docs/reviews/`, and the social-media-elections note above corrected.

## Audit edits outside cards not ported (105)

Left for a separate pass because the ledger did not verify them. Several restate a held card's flaw and must not be ported as written: sports-betting premises repeating the all-states bankruptcy claim (held `credit-scores-bankruptcy`), the Japan debt passages in modern-monetary-theory (held `japan-high-debt-no-default`), the Portugal and lock-in passages near held `oecd-price-income-divergence`, the facial-recognition arrest counts near held `aclu-wrongful-arrests`, the consciousness keystone near held `butlin-long-indicator-properties`, and the eacc premises near held `drug-development-cost-delay`, `eu-ai-act-effects`, `china-tech-governance` and `congressional-tech-illiteracy`. Others are new figures with no card behind them (electoral-college-reform's 3.6x to 3.8x Wyoming ratio and 'seven elections'; us-iran-conflict's GDP, rial and inflation figures) or reference-list retitles and URL changes (ai-2027, eacc, children-smartphone-age, generative-ai-art-copyright, scott-cost-disease, sugar-tax, immigration). A per-passage list is reproducible with the script described in the receipt.

Some map-level text therefore still uses older figures beside a corrected card, though no case found reads as a direct contradiction: ai-2027 says 'four to five times' a year where its card says about 5x (90% CI 4x to 6x).

## Tests and derived data

- `data/topicSummaries.json` regenerated (`npx tsx scripts/regen-summaries.ts`); scott-cost-disease's balance moves 62 to 56, the same value the audit commit produced.
- `data/corpusStats.ts`: 2016 to 2017 evidence cards, 2002 to 2007 with a URL (one added card, four sourceUrls added).
- `lib/relatedMaps.test.ts` and `lib/topicPage/agreedFacts.distinct.ts`: the audit's own edits, applied after checking they follow from the ported content (eacc's nuclear card now cites EIA and World Nuclear Association build times; the corrected `nas-immigration-report` text no longer trips the agreed-fact detector, so its distinct entry was stale).
- `data/mapPairs.ts`: children-smartphone-age and social-media-mental-health now score 0.30 (the added cross-national wellbeing card); listed as distinct with a reason. Neither map asks the other's question.

## Not carried

- `docs/reviews/2026-11-10-deep-audit/batch-*.md` first-pass reports (historical records; can travel with the verification attached in a separate commit).
- Merge-advice steps 2 and 3 (`2ea72ed5` blog/study passages, `157980b3` study copy).
