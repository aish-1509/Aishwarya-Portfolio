# Content Inventory

Internal audit of every content item in the portfolio, where it is defined, where it appears in
the redesigned site, and whether it is safe to publish. Read-only audit: no source file was
changed.

- **Date:** 6 Nov 2026 (opening rows updated 7 Nov, after the opening and the career river were rebuilt)
- **Scope:** every file in `src/content/` (`profile.ts`, `experience.ts`, `career.ts`,
  `projects.ts`, `architectures.ts`, `principles.ts`, `skills.ts`, `logos.ts`, `media.ts`), the
  site constants in `src/lib/site.ts`, substantive copy written directly into `src/app` and
  `src/components`, the assets in `src/assets/images/` and the drop folder `/images/`.
- **Method:** read each content file and every route and component; traced each field to its
  consumers with `grep` (including indirect use through `career.ts`, which derives the 14 career
  chapters from `experience.ts`, `profile.ts`, `projects.ts` and `skills.ts`); checked
  verification status against `docs/CONTENT_VERIFICATION.md` and `docs/IMAGE_MANIFEST.md`;
  compared with the 1 Nov 2026 source snapshot (`images/aishwarya-portfolio.zip`, read from a
  temp copy) to find content that lost its destination in the redesign. Rendering was traced in
  code; the site was not run for this audit.

**Legend**

- Routes: `/` home · `/about` · `/work` · `/work/<slug>` (7 case studies) · `/experience` ·
  `/contact` · **Finale×5** = the shared contact finale on `/`, `/about`, `/work`,
  `/work/<slug>`, `/experience` · **⌘K** = command palette (every route).
- **CH** (chapter surfaces) = `/` CareerRiver (list row or timeline card + chapter canvas; the list only in Focus) +
  `/experience` career universe (Lens, Stage, ChapterView, CompareView) or its list view
  (CareerIndex) + ⌘K + `/` IntelligenceUniverse "In the career" panel.
- **SUM** (role summary surfaces) = `/` CareerRiver card and chapter canvas + `/experience` Lens [W] and
  CareerIndex card; ChapterView shows the summary only for roles without a case study (others
  show the case study's contribution list).
- **FIG** = chapter figure: `/experience` Lens after a chapter is opened [W], phone TouchLens [E].
- Conditions: **[E]** Explore mode only (hydrated, no reduced motion, Explore toggle on) ·
  **[W]** `/experience` universe view only (Explore + viewport at least 1024×640) · **[A]** only
  while `site.features.appleArtwork` is `true` (it is, `src/lib/site.ts:18`) · **[I]** revealed
  by interaction.
- **Privacy:** *Public* = verified and cleared in `CONTENT_VERIFICATION.md`, or a public fact ·
  *Uncertain* = listed there as awaiting confirmation (accuracy or publication) or pending a
  trademark check · *Private* = must not be published. "(not itemised)" = public by the source
  file's header, but not listed in the verification table.
- **Status:** *Preserved* = shown with wording and meaning intact · *Reorganized* = shown, but
  moved, split, merged, reworded or derived · *Expanded* = shown and elaborated with new
  interactive or visual depth · *Not rendered* = no visible destination (needs one) ·
  *Excluded* = intentionally withheld, with the reason the code or docs give.


> **Update — 6 Nov, after this audit.** Destinations given to the items below; verified on the
> production build (`scripts/qa/tests/content.cjs`, 9/9):
> - `profile.introHeadline`, `profile.introBody[0–2]` → `/about` "The short version" (pull quote + three lines).
> - `profile.manifesto` → `/about` bio, second paragraph, now read from the source (no hardcoded copy).
> - `profile.human` → `/about` "Beyond the work" — all four cards, including "Research across disciplines"
>   and "Multilingual", restored verbatim from the 1 Nov copy (Multilingual's sentence sits on the languages card).
> - Role `tags` (12) → `/experience` chapter view, under the organisation (`career.ts` now carries them).
> - Intentionally excluded (tied to the removed logo marquee, by the 5 Nov redesign brief): `marqueeRows`,
>   `brandArt.augmentusWordmark`, `brandArt.npsWordmark`, `brandArt.ntuPadded`; `LogoSpec.name` is metadata
>   (organisation names render from their own fields). `site.roleline` / `profile.availability`: the same text
>   renders from `profile.roles` and the finale's "Based in Singapore".
> - Docs redacted: internal file/page names and the tailored-résumé filename (site itself had none).

## Summary

| Count | Items |
|---|---|
| Content items inventoried (rows with an ID in sections 1-11) | **332** |
| Rendered (Preserved 145 · Reorganized 27 · Expanded 130) | **302** |
| Not rendered: no visible destination | **25** |
| Intentionally excluded (reason stated in code or docs) | **5** |
| Privacy: Public | **308** |
| Privacy: Uncertain | **19** |
| Privacy: Private | **5** |

**Coverage is not 100%.** 25 items have no destination (section 12): 7 profile fields, 1 site
constant, the tags on all 12 roles, 3 imported logo files, the logo-wall list and the logo
`name` field. Of the 25, 5 are fully duplicated elsewhere. 16 are partly covered: the facts
show, but not the wording or labels. 4 have no stand-in: PRO-introHeadline and three alternate
logo files (those organisations still show their other logo). Another 10 groups render only
under a condition (section 13). Not counted: unused metadata and config (end of section 12).

---

## 1. Profile (`src/content/profile.ts`, `src/lib/site.ts`)

| ID | Item | Source | Destination | Privacy | Status |
|---|---|---|---|---|---|
| PRO-name | "Aishwarya Anand" | profile.ts:13 | Footer (all); `/` opening: the caption ("Fig. 01 — …"), the role readout and the live announcement; Finale×5 (avatar line, particles [E]); `/contact` chip; JSON-LD (layout.tsx:69). The visible opening name (the h1, two lines — also what the points are sampled from) and the nav wordmark are hardcoded copies (Opening.tsx:527-532, Nav.tsx:179, 241) | Public | Preserved |
| PRO-roles | AI/ML Evaluation Engineer · Data Scientist · AI/LLM Researcher (the third renamed from "AI Researcher" at her request, 7 Nov) | profile.ts:14 | Footer (joined); `/` opening kicker (tablet/phone without WebGL), the index "Roles" (roles.ts) and the first three roles the name retrains as (identities.ts) [E]; JSON-LD jobTitle = first role | Public | Reorganized |
| PRO-tagline | "Engineering intelligence. Designing trust." | profile.ts:15 | `/` opening statement (hardcoded copy, Opening.tsx:557-559; "intelligence." and "trust." set in serif italic); OG card (hardcoded copy) | Public | Reorganized |
| PRO-location | "Singapore" | profile.ts:16 | Footer; Finale×5 and `/contact` ("Based in …"); education chapter location (ChapterView [W]) | Public | Preserved |
| PRO-availability | "Based in Singapore" | profile.ts:17 | none | Public | Not rendered |
| PRO-heroSub | "I build and evaluate AI systems with one question in front…" | profile.ts:19-20 | none since 7 Nov (the opening writes its own sentence, CPY-hero-sentence) | Public | Unrendered |
| PRO-heroNote-1 | "Measured honestly": P50/P95/P99, LLaMA 3.1 vs Qwen2 | profile.ts:24-27 | none since 7 Nov (EvidenceIntro removed with the old hero) | Public | Unrendered |
| PRO-heroNote-2 | "tested for failure": RAG split; per-class OCR analysis | profile.ts:28-31 | none since 7 Nov (EvidenceIntro removed) | Public | Unrendered |
| PRO-heroNote-3 | "reproducible enough to decide on": AAPred GroupKFold | profile.ts:32-35 | none since 7 Nov (EvidenceIntro removed) | Public | Unrendered |
| PRO-introHeadline | "The best AI isn't just intelligent. It's dependable." | profile.ts:39 | none (was the home `Intro` section on 1 Nov) | Public | Not rendered |
| PRO-manifesto | "It's easy to make a model look good…" | profile.ts:41-42 | none from the field; a near-identical sentence is hardcoded in `/about` bio (about/page.tsx:25) | Public | Not rendered |
| PRO-introBody-1 | "My work sits where machine learning meets measurement…" | profile.ts:44 | none (was home `Intro` on 1 Nov) | Public | Not rendered |
| PRO-introBody-2 | "For my NTU final-year project…an honest data split…" | profile.ts:45 | none (was home `Intro` on 1 Nov) | Public | Not rendered |
| PRO-introBody-3 | "The through-line across both: define success before the metric…" | profile.ts:46 | `/` ProofLab ThroughLine synthesis quote, after all five principles are found (via principles.ts:57) [I] | Public | Reorganized |
| PRO-lang-english | English · Native / Bilingual | profile.ts:80 | `/about` "Beyond the work" languages card | Public | Preserved |
| PRO-lang-tamil | Tamil · Native / Bilingual | profile.ts:81 | `/about` languages card | Public | Preserved |
| PRO-lang-hindi | Hindi · Native / Bilingual | profile.ts:82 | `/about` languages card | Public | Preserved |
| PRO-lang-french | French · Professional working | profile.ts:83 | `/about` languages card | Public | Preserved |
| PRO-lang-spanish | Spanish · Limited working | profile.ts:84 | `/about` languages card | Public | Preserved |
| PRO-narr-foundations | 01 Foundations: title, body, logos NPS/NTU/CCDS | profile.ts:132-138 | `/` Narrative #path (pinned scene [E], static list otherwise); reworded copy in `/experience` Story arrangement (store.tsx:105-110) [W] | Public | Expanded |
| PRO-narr-research | 02 Research (incl. GEPBind in progress), logos CCDS/EOS/SFA | profile.ts:139-145 | `/` Narrative; reworded in store.tsx:111-116 [W] | Public (mentions PUB-gepbind) | Expanded |
| PRO-narr-engineering | 03 Engineering, logos Inspiraz/DXC/Misumi/Augmentus | profile.ts:146-152 | `/` Narrative; reworded in store.tsx:117-122 [W] | Public | Expanded |
| PRO-narr-evaluation | 04 Evaluation (Panasonic only) | profile.ts:153-159 | `/` Narrative; reworded in store.tsx:123-128 [W] | Public | Expanded |
| PRO-narr-human | 05 Human-centred, logos SCDS/NTU/SFA | profile.ts:160-166 | `/` Narrative; reworded in store.tsx:129-134 [W] | Public | Expanded |
| PRO-human-1 | "Communication coaching" card (peer coach at LCC, "longtime tutor") | profile.ts:224-227 | none (was home `HumanSide` on 1 Nov); substance partly via LEAD-lcc and LEAD-erudite | Public | Not rendered |
| PRO-human-2 | "Leading teams" card (Chief Group Leader; Head Student Ambassador) | profile.ts:228-231 | none from the field; substance via LEAD-orientation and hardcoded LEAD-ambassador | Public | Not rendered |
| PRO-contact-headline | "Let's build something meaningful." | profile.ts:241 | Finale×5 heading; `/contact` h1 | Public | Preserved |
| PRO-contact-body | "Interested in rigorous AI evaluation…" | profile.ts:242 | Finale×5; `/contact` lead | Public | Preserved |
| SITE-name | "Aishwarya Anand" | site.ts:3 | `<head>` applicationName, authors, creator, og:site_name (all routes) | Public | Preserved |
| SITE-title | "Aishwarya Anand — AI/ML Evaluation Engineer & Data Scientist" | site.ts:4 | `<title>` default, OG and Twitter titles | Public | Preserved |
| SITE-roleline | "AI/ML Evaluation Engineer · Data Scientist · AI/LLM Researcher" | site.ts:5 | none (the same text is hardcoded in opengraph-image.tsx:55) | Public | Not rendered |
| SITE-description | One-sentence site description | site.ts:6-7 | meta, OG, Twitter description; JSON-LD | Public | Preserved |

`profile.tutoring` is LEAD-erudite, `profile.education` and `profile.school` are in section 3,
`profile.skills` is SKL-grp-*, `profile.impact` is MET-impact-*, `profile.links` is LNK-*.

## 2. Experience (`src/content/experience.ts`, derived in `src/content/career.ts`)

Work roles (lanes industry and research). Each role has four items: header fields, summary,
tags, and its chapter identity (figure + caption in `career.ts`). Chapter facts are in
section 6. Skills per role are in section 7.

| ID | Item | Source | Destination | Privacy | Status |
|---|---|---|---|---|---|
| EXP-apple | Apple · AI/ML Evaluation Engineer & Data Scientist · Singapore · Sep 2026 – Present · Contract role | experience.ts:42-53 | CH; `/experience` AppleNow (all five fields); `/` opening index "Now" (title, Apple, engagement, location — opens the Apple chapter), #now EclipseScene [A]; `/about` bio paragraph 1 and portrait badge [A] (hardcoded wording) | Public (confirmed 6 Nov) | Reorganized |
| EXP-apple-summary | "Working in AI/ML evaluation and data science, with a focus on assessing the quality, reliability, and performance of AI-driven systems." | experience.ts:55-56 | SUM; `/experience` AppleNow | Public (her approved wording, CONTENT_VERIFICATION.md:57-58; beyond the minimal statement) | Preserved |
| EXP-apple-tags | AI/ML evaluation · Data science | experience.ts:57 | none | Public | Not rendered |
| CAR-apple | Figure "Now": "The current chapter — a contract role" | career.ts:71-76 | FIG | Public | Expanded |
| EXP-apple-internal | Apple assignments, teams, products, systems, datasets, methods, results | not in content | none | Private | Excluded (experience.ts:5-10; CONTENT_VERIFICATION.md:60-67) |
| EXP-augmentus | Augmentus Robotics · Software Developer · Singapore · Jul 2026 | experience.ts:61-71 | CH | Public (not itemised) | Reorganized |
| EXP-augmentus-summary | Robotics software, 3D vision, CI/CD and developer tooling… | experience.ts:72-73 | SUM; ChapterView | Public (not itemised) | Preserved |
| EXP-augmentus-tags | Robotics · 3D vision · CI/CD | experience.ts:74 | none | Public | Not rendered |
| CAR-augmentus | Figure "3D": vision, robotics software and CI/CD tooling | career.ts:77-82 | FIG | Public | Expanded |
| EXP-panasonic | Panasonic R&D Center Singapore · Generative AI Engineer Intern · Dec 2025 – Jun 2026 | experience.ts:77-88 | CH; `/work/llm-evaluation-panasonic` "See it in the career" link; chapter highlights = PRJ-llm-evaluation-panasonic-contribution | Public | Reorganized |
| EXP-panasonic-summary | LLM evaluation framework, RAG by failure mode, efficient inference, YOLOv8 API, −35% peak GPU memory | experience.ts:89-90 | SUM | Public | Preserved |
| EXP-panasonic-tags | LLM evaluation · RAG · FastAPI · GPU profiling | experience.ts:91 | none | Public | Not rendered |
| CAR-panasonic | Figure "35%": lower peak GPU memory | career.ts:83-88 | FIG | Public | Expanded |
| EXP-ccds-research | NTU College of Computing & Data Science · Undergraduate Research Assistant · Apr 2025 – Jun 2026 | experience.ts:94-105 | CH; `/work/aapred` career link; highlights = PRJ-aapred-contribution | Public | Reorganized |
| EXP-ccds-research-summary | AAPred (graded A); GEPBind manuscript submitted to ECCB 2026 | experience.ts:106-107 | SUM | Public (mentions PUB-gepbind) | Preserved |
| EXP-ccds-research-tags | Deep learning · Protein ML · Evaluation | experience.ts:108 | none | Public | Not rendered |
| CAR-ccds-research | Figure "577": complexes, 10-fold GroupKFold by PDB identity | career.ts:89-95 | FIG | Public | Expanded |
| EXP-misumi | Misumi Kaizen OÜ Group (NTU Venture) · Co-Lead, Student Project Team — LISA 1.0 · Aug – Dec 2025 | experience.ts:111-122 | CH; `/work/lisa-sales-ai` career link; `/experience` Leadership "LISA 1.0" tab (org, period) | Public | Reorganized |
| EXP-misumi-summary | Co-led a student venture team building LISA 1.0… | experience.ts:123-124 | SUM | Public | Preserved |
| EXP-misumi-tags | Product · MVP · Team lead | experience.ts:125 | none | Public | Not rendered |
| CAR-misumi | Figure "MVP": LISA 1.0 sales-AI MVP | career.ts:96-101 | FIG | Public | Expanded |
| EXP-dxc | DXC Technology · Software Developer Intern · May – Sep 2025 | experience.ts:128-139 | CH; `/work/dxc-qa-automation` career link | Public | Reorganized |
| EXP-dxc-summary | Tools for a government system; −60% QA prep, −30% tickets; 3 teams | experience.ts:140-141 | SUM | Public | Preserved |
| EXP-dxc-tags | Java · QA automation · Tooling | experience.ts:142 | none | Public | Not rendered |
| CAR-dxc | Figure "−60%": QA preparation time | career.ts:102-107 | FIG | Public | Expanded |
| EXP-eos | Earth Observatory of Singapore · NTU · Research Assistant — Full-Stack Development & Deployment · Jul – Aug 2025 | experience.ts:145-156 | CH; `/work/climate-risk-dashboard` career link | Public | Reorganized |
| EXP-eos-summary | Climate-risk dashboard, REST contracts with a Rails team, containerised | experience.ts:157-158 | SUM | Public | Preserved |
| EXP-eos-tags | React · Ruby on Rails · Azure · Docker | experience.ts:159 | none | Public | Not rendered |
| CAR-eos | Figure "Climate": risk analytics | career.ts:108-113 | FIG | Public | Expanded |
| EXP-wkw | Wee Kim Wee School of Communication & Information · NTU · Research Assistant — Quantitative & Human-Centred Research · May – Aug 2025 | experience.ts:162-173 | CH; `/work/human-centred-food-research` career link | Public | Reorganized |
| EXP-wkw-summary | Singapore Food Study (N = 3,148) with the SFA; "30 by 30" | experience.ts:174-175 | SUM | Public | Preserved |
| EXP-wkw-tags | Research · Statistics · Behavioural | experience.ts:176 | none | Public | Not rendered |
| CAR-wkw | Figure "3,148": survey respondents | career.ts:114-119 | FIG | Public | Expanded |
| EXP-inspiraz | Inspiraz Technology (VizCam) · Deep Learning Engineer Intern · Dec 2024 – Feb 2025 | experience.ts:179-190 | CH; `/work/production-ocr` career link; highlights = PRJ-production-ocr-contribution | Public | Reorganized |
| EXP-inspiraz-summary | YOLOv8 OCR on a live line at 99.8%; −50% inspection time | experience.ts:191-192 | SUM | Public | Preserved |
| EXP-inspiraz-tags | Computer vision · OCR · PyTorch | experience.ts:193 | none | Public | Not rendered |
| CAR-inspiraz | Figure "99.8%": character accuracy, live line | career.ts:120-125 | FIG | Public | Expanded |

Per-role `location` is visible only in ChapterView [W] (and for Apple in AppleNow and
EclipseScene). All roles are in Singapore, which the footer states on every route.

## 3. Education (`profile.ts` education and school, `career.ts`)

| ID | Item | Source | Destination | Privacy | Status |
|---|---|---|---|---|---|
| EDU-ntu | Nanyang Technological University, Singapore · Bachelor of Computing (Honours), Computer Science | profile.ts:57-58 | `/about` LearningPath (reworded) and bio paragraph 1 (hardcoded); `/experience` Education "degree" layer, NTU chapter (CH); JSON-LD alumniOf (hardcoded name) | Public | Reorganized |
| EDU-ntu-spec | Specialisation in Artificial Intelligence | profile.ts:59 | `/about` LearningPath; `/experience` Education degree points, NTU chapter summary and highlights | Public | Reorganized |
| EDU-ntu-period | 2022 – 2026 (2022-07 to 2026-08) | profile.ts:60, 63-64 | `/about` LearningPath; `/experience` Education, NTU chapter; timeline positions | Public | Preserved |
| EDU-ntu-note | "Class of 2026" | profile.ts:61 | `/experience` Education degree points, NTU chapter summary, CAR-ntu caption (was on `/about` on 1 Nov) | Public | Reorganized |
| EDU-nps | NPS International School, Singapore · International Baccalaureate Diploma Programme & IGCSE | profile.ts:69-70 | `/about` LearningPath; `/experience` Education IB and IGCSE layers, NPS chapter, Leadership "club" tab | Public | Reorganized |
| EDU-nps-period | 2015 – 2022 (2015-03 to 2022-07) | profile.ts:71, 75-76 | `/about` LearningPath; `/experience` Education, NPS chapter | Public | Preserved |
| EDU-nps-results | IGCSE: 8 A* and 3 A (7 A* until 8 Nov 2026 — changed on her confirmation) | profile.ts `school.results`; schools.ts `nps.programmes` | `/about` LearningPath fact; `/experience` Education IGCSE layer (11 grade tiles); NPS chapter (figure, facts, highlights, the IGCSE card's 11 tiles, the motif's 11 tiles); My story Foundations | Public | Expanded |
| EDU-nps-subjects | IB: HL Mathematics: Analysis & Approaches, Physics, Economics · SL English A: Literature, Chemistry, French | schools.ts `nps.programmes[0].levels`; profile.ts `school.subjects` | `/experience` Education IB layer (HL/SL badges, "three at Higher Level"); NPS chapter "Programmes & results" and highlights | Public (Economics at HL per her 8 Nov LinkedIn text; résumés say SL — CONTENT_VERIFICATION.md) | Expanded |
| EDU-nps-record | NPS in full: 13 roles with their own numbers (founded / led / tutored / took part), 13 more activities in two groups, skills as listed (Communication, Python), both NPS logos | schools.ts `nps` | NPS chapter page: "What I founded, led and taught" (filterable), "Also on the record", Skills ("As my record lists them"), "The logos" | Public | New (8 Nov 2026) |
| EDU-giis | Global Indian International School, Singapore · Kindergarten 1 & 2, then Primary School, Grades 1–6 · 2007 – 2015 · A+ in all academic subjects | profile.ts `primarySchool` | `/about` LearningPath stop 1; Experience list + river (two chapters); `/experience` Education Primary and Kindergarten layers; My story Foundations | Public | New (8 Nov 2026) |
| EDU-giis-record | GIIS in full: 61 activities in nine groups (each with its count), skills as listed (Communication), five logos (GIIS lockup, stacked, swirl, Global Schools Group, Global Schools Foundation) | schools.ts `giis-primary`, `giis-kindergarten` | GIIS Primary chapter: "Everything I took part in" (count bars); both GIIS chapters: "The logos"; the swirl motif draws one point of light per activity | Public | New (8 Nov 2026) |
| EDU-fyp | Final-year project: AAPred, 2025 – 2026 | about/page.tsx:73; career.ts:220-221; Education.tsx:28 | `/about` LearningPath stop 3; `/experience` Education "fyp" layer (AAPred summary, metrics, link), NTU chapter project link | Public | Expanded |
| CAR-ntu | NTU chapter: composed summary, highlights, figure "2026" (Class of 2026, MOE Tuition Grant) | career.ts:152-162, 207-224 | CH (summary, highlights); FIG | Public | Reorganized |
| CAR-nps | NPS chapter: summary (IGCSE, IB at HL, founding, leading — "The years that got me into NTU"), highlights, figure "8 A*" ("and 3 A at IGCSE — then the IB Diploma…"), the full record | career.ts IDENTITY.nps, fromEducation | CH; FIG | Public | Expanded |
| CAR-giis-primary | GIIS Primary chapter: Grades 1–6, figure "A+", facts (A+, 61 on the record, 6 language clubs), swirl motif | career.ts IDENTITY["giis-primary"], fromEducation | CH; FIG | Public | New (8 Nov 2026) |
| CAR-giis-kindergarten | GIIS Kindergarten chapter (the pre-school): K1 & K2 from April 2007, figure "K1 · K2", blocks motif; the oldest chapter (1 of 16) | career.ts IDENTITY["giis-kindergarten"], fromEducation | CH; FIG | Public | New (8 Nov 2026) |

MOE Tuition Grant and the A grade are in section 8. The Economics and Business Club is
LEAD-econ-club.

## 4. Leadership

| ID | Item | Source | Destination | Privacy | Status |
|---|---|---|---|---|---|
| LEAD-lcc | NTU Language & Communication Centre · Peer Tutoring — Communication Coach · May – Aug 2025 | experience.ts:196-206 | CH; `/experience` Leadership "Coach" tab | Public (not itemised) | Reorganized |
| LEAD-lcc-summary | Coached fellow students on communicating technical ideas… | experience.ts:207-208 | SUM; ChapterView; Leadership tab body | Public (not itemised) | Preserved |
| LEAD-lcc-tags | Communication · Mentorship | experience.ts:209 | none | Public | Not rendered |
| CAR-lcc | Figure "Coach" | career.ts:126-131 | FIG | Public | Expanded |
| LEAD-scds | NTU Students' Computing & Data Science Club · Publicity & Publications Committee · Aug 2022 – Jul 2025 | experience.ts:212-222 | CH; `/experience` Leadership "3 years" tab; `/about` Communities card (hardcoded) | Public | Reorganized |
| LEAD-scds-summary | Three years of content, video and event design; Head of Safety, SCDS TOP 2025 | experience.ts:223-224 | SUM; ChapterView; Leadership tab body; `/about` Communities (hardcoded) | Public | Preserved |
| LEAD-scds-tags | Content · Events · Safety lead | experience.ts:225 | none | Public | Not rendered |
| CAR-scds | Figure "3 yrs" | career.ts:132-141 | FIG | Public | Expanded |
| LEAD-orientation | NTU CCDS · Chief Group Leader — Orientation Programme · 2022 – 2023 | experience.ts:228-238 | CH; `/experience` Leadership "30 × 5" tab; `/about` Communities ("Chief Group Leader for Camp Interstellar") | Public | Reorganized |
| LEAD-orientation-summary | Camp Interstellar: 30+ group leaders, 150+ participants | experience.ts:239-240 | SUM; ChapterView; Leadership tab body | Public | Preserved |
| LEAD-orientation-tags | Leadership · Operations | experience.ts:241 | none | Public | Not rendered |
| CAR-ccds-orientation | Figure "150+" | career.ts:142-151 | FIG | Public | Expanded |
| LEAD-erudite | Founder, Erudite Assist: 300+ hours, 50+ IGCSE students, six subjects | profile.ts:235-238 | `/about` "Beyond the work" card; `/experience` Leadership "300+ h" tab (300 points, 50 students) | Public | Expanded |
| LEAD-econ-club | Founder & President, Economics and Business Club (200+ members) | profile.ts:74 | `/experience` Leadership "200+" tab (hardcoded role and body, Leadership.tsx:191-199), NPS chapter summary and highlights, CAR-nps-fact-3 | Public | Expanded |
| LEAD-ambassador | Head Student Ambassador for campus tours and delegations | profile.ts:230 (inside PRO-human-2) | `/experience` Leadership "Tours" tab, hardcoded (Leadership.tsx:200-208) | Public | Reorganized |
| LEAD-lisa | Co-Lead, Student Project Team (LISA 1.0) story | Leadership.tsx:172-181 (from experience.ts:111-122, projects.ts:349, 351) | `/experience` Leadership "LISA 1.0" tab | Public | Reorganized |

## 5. Projects & case studies (`projects.ts`, `architectures.ts`)

Every case study renders on `/work` (card with tagline) and on its own page `/work/<slug>`,
whose sections are Problem, Contribution, Approach, Take it apart (architecture), Explore (3
only), Evaluation, Results, Limits, Stack. Featured projects (AAPred, LLM Evaluation, Production
OCR) also get a deck card on `/` with summary and metrics; the other four appear on `/` as index
rows (tagline). Every project is a node in `/` IntelligenceUniverse, whose panel shows its
summary [I]. There is no "lessons" field in the case-study model (projects.ts:11-35); the
closest is "Limitations & honesty".

| ID | Item | Source | Destination | Privacy | Status |
|---|---|---|---|---|---|
| PRJ-aapred | AAPred: short and full title, tagline, NTU, context, 2025 – 2026, Research, summary (graded A) | projects.ts:38-52 | `/` deck card, universe node/panel; `/work` card; `/work/aapred` header, meta, JSON-LD (full title only there); `/experience` ChapterView link (full title [W]), CareerIndex and CompareView links, Education fyp layer (summary); ⌘K | Public | Preserved |
| PRJ-aapred-problem | 2 paragraphs: leakage question; wet-lab cost | projects.ts:67-70 | `/work/aapred` | Public | Preserved |
| PRJ-aapred-contribution | 3 bullets incl. GEPBind contribution | projects.ts:71-75 | `/work/aapred`; `/experience` CCDS research and NTU chapter highlights | Public (mentions PUB-gepbind) | Preserved |
| PRJ-aapred-approach | "Three representations of one molecule"; "Fusion and regression" | projects.ts:76-91 | `/work/aapred` approach cards | Public | Preserved |
| PRJ-aapred-arch | "The model": 5 layers, 7 parts, 8 stated wires | architectures.ts:14-60 | `/work/aapred` exploded diagram | Public | Expanded |
| PRJ-aapred-evaluation | 577 complexes; 10-fold GroupKFold by PDB ID; matched comparisons | projects.ts:92-96 | `/work/aapred` | Public | Preserved |
| PRJ-aapred-results | RMSE/Pearson; residual analysis; reproducibility; graded A | projects.ts:97-101 | `/work/aapred` | Public | Preserved |
| PRJ-aapred-limitations | ~0.51 correlation framing; modest dataset; diagram conceptual | projects.ts:102-106 | `/work/aapred` | Public | Preserved |
| PRJ-aapred-tech | PyTorch, ESM-2 (650M), GatedGCN, Mamba, Cross-attention, GroupKFold, SAbDab | projects.ts:53-61 | `/work/aapred` stack chips; JSON-LD; ⌘K keywords | Public | Preserved |
| PRJ-aapred-demo | "Why the split matters" LeakageDemo (toy data, labelled) | work/[slug]/page.tsx:47-51; LeakageDemo.tsx | `/work/aapred#explore` | Public | Expanded |
| PRJ-llm-evaluation-panasonic | LLM Evaluation: titles, tagline, Panasonic, intern, Dec 2025 – Jun 2026, AI Evaluation, summary | projects.ts:109-122 | `/` deck card, universe; `/work` card; `/work/llm-evaluation-panasonic` header, meta, JSON-LD; `/experience` Panasonic chapter link [W]; ⌘K | Public | Preserved |
| PRJ-llm-evaluation-panasonic-problem | Model choice as an evaluation problem | projects.ts:129-131 | `/work/llm-evaluation-panasonic` | Public | Preserved |
| PRJ-llm-evaluation-panasonic-contribution | 4 bullets: framework; RAG; SlimInfer/CODI/Qualcomm; YOLOv8 API, −35% | projects.ts:132-137 | case page; `/experience` Panasonic highlights | Public | Preserved |
| PRJ-llm-evaluation-panasonic-approach | "Evaluation as a framework…"; "Failure modes, separated" | projects.ts:138-151 | case page | Public | Preserved |
| PRJ-llm-evaluation-panasonic-arch | "Evaluation framework" + "Inference API" (2 diagrams, tabs) | architectures.ts:61-133 | case page exploded diagram | Public | Expanded |
| PRJ-llm-evaluation-panasonic-evaluation | Long context; P50/P95/P99; reproduced claims | projects.ts:152-156 | case page | Public | Preserved |
| PRJ-llm-evaluation-panasonic-results | Model-selection basis; deployed API; −35% | projects.ts:157-161 | case page | Public | Preserved |
| PRJ-llm-evaluation-panasonic-limitations | Public-safe methods only | projects.ts:162-164 | case page | Public | Preserved |
| PRJ-llm-evaluation-panasonic-tech | LLaMA 3.1, Qwen2, RAG, FastAPI, Docker, Redis, GPU profiling | projects.ts:123 | case page chips; JSON-LD; ⌘K | Public | Preserved |
| PRJ-llm-evaluation-panasonic-demo | "Why tail latency, not the average" PercentileDemo (illustrative) | work/[slug]/page.tsx:52-56; PercentileDemo.tsx | `/work/llm-evaluation-panasonic#explore` | Public | Expanded |
| PRJ-production-ocr | Production OCR: titles, tagline, Inspiraz, intern, Dec 2024 – Feb 2025, Computer Vision, summary | projects.ts:167-180 | `/` deck card, universe; `/work` card; case page header, meta, JSON-LD; `/experience` Inspiraz chapter link [W]; ⌘K | Public | Preserved |
| PRJ-production-ocr-problem | Manual label checks on a live line | projects.ts:187-189 | case page | Public | Preserved |
| PRJ-production-ocr-contribution | 4 bullets incl. 6,444 images, 43 classes, character detection; 99.8%; −50%; −40% | projects.ts:190-195 | case page; `/experience` Inspiraz highlights | Uncertain (single-source figures, CONTENT_VERIFICATION.md:38, 102) | Preserved |
| PRJ-production-ocr-approach | "Every character is its own class" (43 classes); "Let the errors lead" | projects.ts:196-209 | case page | Uncertain (43 classes) | Preserved |
| PRJ-production-ocr-arch | "The pipeline": 6,444 images, character detection, live line 99.8% | architectures.ts:134-176 | case page exploded diagram | Uncertain (single source) | Expanded |
| PRJ-production-ocr-evaluation | Per-class validation during training; per-class breakdown | projects.ts:210-213 | case page | Uncertain (single source) | Preserved |
| PRJ-production-ocr-results | 99.8% on the live line; −50% inspection, −40% iteration | projects.ts:214-217 | case page | Public | Preserved |
| PRJ-production-ocr-limitations | Internship figures; cover is conceptual | projects.ts:218-221 | case page | Public | Preserved |
| PRJ-production-ocr-tech | YOLOv8, PyTorch, OCR, GAN augmentation, per-class error analysis | projects.ts:181 | case page chips; JSON-LD; ⌘K | Public | Preserved |
| PRJ-production-ocr-demo | "Defect lab" (43-class detector; invented label, labelled) | work/[slug]/page.tsx:57-61; DefectLab.tsx | `/work/production-ocr#explore` (the hero evidence link was removed with EvidenceIntro, 7 Nov) | Uncertain (cites 43 classes) | Expanded |
| PRJ-climate-risk-dashboard | Climate-Risk Analytics: titles, tagline, EOS · NTU, RA, Jul – Aug 2025, Full-stack, summary | projects.ts:224-236 | `/` index row, universe; `/work` card; case page header, meta, JSON-LD; `/experience` EOS chapter link [W]; ⌘K | Public | Preserved |
| PRJ-climate-risk-dashboard-problem | Researchers and partners need to navigate geospatial risk | projects.ts:242-244 | case page | Public | Preserved |
| PRJ-climate-risk-dashboard-contribution | 4 bullets: React front end; REST contracts; Docker Compose; Lighthouse, tests, runbook | projects.ts:245-250 | case page; `/experience` EOS highlights | Public | Preserved |
| PRJ-climate-risk-dashboard-approach | "Performance as a feature"; "Handoff that survives you" | projects.ts:251-264 | case page | Public | Preserved |
| PRJ-climate-risk-dashboard-arch | "The stack": 5 layers | architectures.ts:177-203 | case page exploded diagram | Public | Expanded |
| PRJ-climate-risk-dashboard-evaluation | Lighthouse; unit tests | projects.ts:265-268 | case page | Public | Preserved |
| PRJ-climate-risk-dashboard-results | Working dashboard; smaller bundle, fewer API calls | projects.ts:269-272 | case page | Public | Preserved |
| PRJ-climate-risk-dashboard-limitations | No live screenshots; conceptual cover | projects.ts:273-275 | case page | Public | Preserved |
| PRJ-climate-risk-dashboard-tech | React, Ruby on Rails, Azure, Docker, REST APIs | projects.ts:237 | case page chips; JSON-LD; ⌘K | Public | Preserved |
| PRJ-dxc-qa-automation | QA Automation @ DXC: titles, tagline, DXC, intern on a Singapore government system, May – Sep 2025, Engineering, summary | projects.ts:278-290 | `/` index row, universe; `/work` card; case page header, meta, JSON-LD; `/experience` DXC chapter link [W]; ⌘K | Public | Preserved |
| PRJ-dxc-qa-automation-problem | Manual QA prep and ID matching across teams | projects.ts:297-299 | case page | Public | Preserved |
| PRJ-dxc-qa-automation-contribution | 4 bullets: generator −60%; ID mapping −30%; Swing CRUD; 3 teams | projects.ts:300-305 | case page; `/experience` DXC highlights | Public | Preserved |
| PRJ-dxc-qa-automation-approach | "Automate the matrix, not the judgement" | projects.ts:306-313 | case page | Public | Preserved |
| PRJ-dxc-qa-automation-arch | "The tools": 3 layers | architectures.ts:204-226 | case page exploded diagram | Public | Expanded |
| PRJ-dxc-qa-automation-evaluation | Measured against manual baselines | projects.ts:314-316 | case page | Public | Preserved |
| PRJ-dxc-qa-automation-results | −60%; −30%; traceability across 3 teams | projects.ts:317-321 | case page | Public | Preserved |
| PRJ-dxc-qa-automation-limitations | Percentages tied to specific tools | projects.ts:322-324 | case page | Public | Preserved |
| PRJ-dxc-qa-automation-tech | Java, Apache POI, Swing, Test automation | projects.ts:291 | case page chips; JSON-LD; ⌘K | Public | Preserved |
| PRJ-lisa-sales-ai | LISA 1.0: titles, tagline, NTU Venture × Misumi Kaizen, Co-Lead, Aug – Dec 2025, Product, summary | projects.ts:327-339 | `/` index row, universe; `/work` card; case page header, meta, JSON-LD; `/experience` Misumi chapter link [W]; ⌘K | Public | Preserved |
| PRJ-lisa-sales-ai-problem | Student team turning an idea into a testable MVP | projects.ts:345-347 | case page | Public | Preserved |
| PRJ-lisa-sales-ai-contribution | 3 bullets: co-led; MVP stack; coordination | projects.ts:348-352 | case page; `/experience` Misumi highlights and Leadership "LISA 1.0" tab (bullets 1 and 3) | Public | Preserved |
| PRJ-lisa-sales-ai-approach | "Scope for a prototype, not a product" | projects.ts:353-360 | case page | Public | Preserved |
| PRJ-lisa-sales-ai-arch | "The MVP": 4 layers | architectures.ts:227-247 | case page exploded diagram | Public | Expanded |
| PRJ-lisa-sales-ai-evaluation | Tested against the intended workflow | projects.ts:361-363 | case page | Public | Preserved |
| PRJ-lisa-sales-ai-results | Working MVP and review materials | projects.ts:364-366 | case page | Public | Preserved |
| PRJ-lisa-sales-ai-limitations | Student MVP, not a commercial product | projects.ts:367-369 | case page | Public | Preserved |
| PRJ-lisa-sales-ai-tech | Perplexity AI API, Vercel, Railway, Supabase | projects.ts:340 | case page chips; JSON-LD; ⌘K | Public | Preserved |
| PRJ-human-centred-food-research | Food Research: titles, tagline, WKW · NTU, RA (SFA collaboration), May – Aug 2025, Research / Human-centred, summary | projects.ts:372-384 | `/` index row, universe; `/work` card; case page header, meta, JSON-LD; `/experience` WKW chapter link [W]; ⌘K | Public | Preserved |
| PRJ-human-centred-food-research-problem | Stated vs subconscious acceptance | projects.ts:390-392 | case page | Public | Preserved |
| PRJ-human-centred-food-research-contribution | 3 bullets: N = 3,148, 100 ads, 6 platforms; methods; SFA briefs | projects.ts:393-397 | case page; `/experience` WKW highlights | Public | Preserved |
| PRJ-human-centred-food-research-approach | "Measure the gap between stated and subconscious" | projects.ts:398-405 | case page | Public | Preserved |
| PRJ-human-centred-food-research-arch | "Triangulation": 4 layers | architectures.ts:248-285 | case page exploded diagram | Public | Expanded |
| PRJ-human-centred-food-research-evaluation | Triangulated methods | projects.ts:406-408 | case page | Public | Preserved |
| PRJ-human-centred-food-research-results | Executive briefs feeding policy work | projects.ts:409-411 | case page | Public | Preserved |
| PRJ-human-centred-food-research-limitations | Personal part distinct from team outcomes | projects.ts:412-414 | case page | Public | Preserved |
| PRJ-human-centred-food-research-tech | Regression, Sentiment analysis, IAT, Eye-tracking | projects.ts:385 | case page chips; JSON-LD; ⌘K | Public | Preserved |

## 6. Metrics

Project metrics render on the case page metrics row, on the `/` deck card (featured projects
only) and as "Verified results" in the linked `/experience` chapter (ChapterView and
CareerIndex). Impact metrics render only in `/` #evidence. Chapter facts render only in
`/experience` ChapterView [W] and CareerIndex.

| ID | Metric | Source | Destination | Privacy | Status |
|---|---|---|---|---|---|
| PRJ-aapred-metric-1 | 1.824 ± 0.139 kcal/mol RMSE (10-fold) | projects.ts:63 | `/` deck; `/work/aapred`; `/experience` CCDS research facts, Education fyp layer | Public | Preserved |
| PRJ-aapred-metric-2 | 0.507 ± 0.078 Pearson correlation | projects.ts:64 | same as metric-1 | Public | Preserved |
| PRJ-aapred-metric-3 | 577 SAbDab complexes | projects.ts:65 | same as metric-1 | Public | Preserved |
| PRJ-llm-evaluation-panasonic-metric-1 | 32K–128K context lengths evaluated | projects.ts:125 | `/` deck; case page; `/experience` Panasonic facts | Public | Preserved |
| PRJ-llm-evaluation-panasonic-metric-2 | P50/P95/P99 latency measured | projects.ts:126 | same | Public | Preserved |
| PRJ-llm-evaluation-panasonic-metric-3 | 35% lower peak GPU memory | projects.ts:127 | same | Public | Preserved |
| PRJ-production-ocr-metric-1 | 99.8% character accuracy on printed labels | projects.ts:183 | `/` deck; case page; `/experience` Inspiraz facts | Public | Preserved |
| PRJ-production-ocr-metric-2 | character detection across 43 character classes | projects.ts:184 | same | Uncertain (single source, CONTENT_VERIFICATION.md:38, 102) | Preserved |
| PRJ-production-ocr-metric-3 | 50% less manual inspection time | projects.ts:185 | same | Public | Preserved |
| PRJ-climate-risk-dashboard-metric-1 | React + Rails: full-stack delivery | projects.ts:239 | case page; `/experience` EOS facts | Public | Preserved |
| PRJ-climate-risk-dashboard-metric-2 | Docker Compose: dev/prod parity | projects.ts:240 | same | Public (not itemised) | Preserved |
| PRJ-dxc-qa-automation-metric-1 | 60% less QA preparation time | projects.ts:293 | case page; `/experience` DXC facts | Public | Preserved |
| PRJ-dxc-qa-automation-metric-2 | 30% fewer support tickets | projects.ts:294 | same | Public | Preserved |
| PRJ-dxc-qa-automation-metric-3 | 3 teams: standardised workflows | projects.ts:295 | same | Public | Preserved |
| PRJ-lisa-sales-ai-metric-1 | MVP: academic venture project | projects.ts:342 | case page; `/experience` Misumi facts | Public | Preserved |
| PRJ-lisa-sales-ai-metric-2 | Co-Lead: student project team | projects.ts:343 | same | Public | Preserved |
| PRJ-human-centred-food-research-metric-1 | N = 3,148 national survey | projects.ts:387 | case page; `/experience` WKW facts | Public | Preserved |
| PRJ-human-centred-food-research-metric-2 | 6 platforms: social-media analytics | projects.ts:388 | same | Public (not itemised) | Preserved |
| MET-impact-1 | 35% lower peak GPU memory (Panasonic) | profile.ts:171-176 | `/` #evidence Impact card + logo | Public | Preserved |
| MET-impact-2 | 99.8% character accuracy, live line (Inspiraz) | profile.ts:177-182 | `/` #evidence | Public | Preserved |
| MET-impact-3 | 60% less QA preparation time (DXC) | profile.ts:183-188 | `/` #evidence | Public | Preserved |
| MET-impact-4 | 32K–128K context lengths evaluated (Panasonic) | profile.ts:189-194 | `/` #evidence | Public | Preserved |
| MET-impact-5 | 577 complexes · 10-fold GroupKFold (AAPred, CCDS logo) | profile.ts:195-200 | `/` #evidence | Public | Preserved |
| MET-impact-6 | 50% less manual inspection time (Inspiraz) | profile.ts:201-206 | `/` #evidence | Public | Preserved |
| MET-impact-7 | 30% fewer support tickets (DXC) | profile.ts:207-212 | `/` #evidence | Public | Preserved |
| MET-impact-8 | N = 3,148 national survey respondents (Food Study, SFA logo) | profile.ts:213-218 | `/` #evidence | Public | Preserved |
| CAR-ccds-research-fact-1 | A: final-year project grade | career.ts:94 | `/experience` chapter facts | Public | Expanded |
| CAR-scds-fact-1 | 3 years: content, video & event design | career.ts:138 | `/experience` chapter facts | Public | Expanded |
| CAR-scds-fact-2 | TOP 2025: Head of Safety | career.ts:139 | `/experience` chapter facts | Public | Expanded |
| CAR-ccds-orientation-fact-1 | 30+ group leaders & facilitators led | career.ts:148 | `/experience` chapter facts | Public | Expanded |
| CAR-ccds-orientation-fact-2 | 150+ participants | career.ts:149 | `/experience` chapter facts | Public | Expanded |
| CAR-ntu-fact-1 | MOE Tuition Grant | career.ts:158 | `/experience` chapter facts | Public | Expanded |
| CAR-ntu-fact-2 | AI & DS: specialisation | career.ts:159 | `/experience` chapter facts | Public | Expanded |
| CAR-ntu-fact-3 | A: final-year project (AAPred) | career.ts:160 | `/experience` chapter facts | Public | Expanded |
| CAR-nps-fact-1 | 8 A* · 3 A: IGCSE results | career.ts IDENTITY.nps | chapter facts | Public | Expanded |
| CAR-nps-fact-2 | IB: Diploma Programme — Mathematics, Physics and Economics at Higher Level | career.ts IDENTITY.nps | chapter facts | Public | Expanded |
| CAR-nps-fact-3 | 200+: members of a club I founded and led | career.ts IDENTITY.nps | chapter facts | Public | Expanded |
| CAR-nps-fact-4 | 300+ hours of e-tutoring for 50+ IGCSE students, through a service I founded | career.ts IDENTITY.nps | chapter facts | Public | New (8 Nov 2026) |
| NUM-ocr-dataset | 6,444 images · 43 character classes (prose only) | projects.ts:191, 200; architectures.ts:143 | `/work/production-ocr` contribution, approach, diagram; "43" also in Defect lab copy | Uncertain (single source) | Preserved |
| NUM-ocr-iteration | −40% model iteration time | projects.ts:194, 216; architectures.ts:150 | `/work/production-ocr` | Public | Preserved |
| NUM-food-ads | Thematic analysis of 100 food ads | projects.ts:394; architectures.ts:258 | `/work/human-centred-food-research` | Public (not itemised) | Preserved |
| NUM-dxc-onboarding | New users productive in under an hour | projects.ts:303; architectures.ts:216 | `/work/dxc-qa-automation` | Public (not itemised) | Preserved |
| NUM-esm2 | 650M-parameter ESM-2 | projects.ts:55, 80; architectures.ts:28 | `/work/aapred`; `/` ProofLab dive caption (hardcoded) | Public | Preserved |
| NUM-tutoring | 300+ hours · 50+ students · six subjects | profile.ts:237 | `/about` card; `/experience` Leadership tab | Public | Preserved |

## 7. Skills & domains (`src/content/skills.ts`, `profile.skills`)

Every domain and skill renders on `/` #skills IntelligenceUniverse (3D map [E] and list view;
selection panel [I]). Domains also drive the `/experience` FilterBar, the constellation anchors
[W] and ⌘K (the hero map and the old CareerExplorer filters were removed on 7 Nov).
"Also" codes: **X** = `/experience` chapter chips and filters (role-linked skills) · **A** =
`/about` Capabilities chips · **H** = hero map popup — removed 7 Nov (the column is historical).

| ID | Item | Source | Destination | Privacy | Status |
|---|---|---|---|---|---|
| DOM-eval | AI evaluation + blurb | skills.ts:13-18 | `/` #skills, filters on `/` and `/experience`, ⌘K (the hero map was removed, 7 Nov) | Public | Expanded |
| DOM-ml | Machine learning + blurb | skills.ts:19-24 | same | Public | Expanded |
| DOM-dl | Deep learning research + blurb | skills.ts:25-30 | same | Public | Expanded |
| DOM-cv | Computer vision + blurb | skills.ts:31-36 | same | Public | Expanded |
| DOM-data | Data & human research + blurb | skills.ts:37-42 | same | Public | Expanded |
| DOM-eng | Software engineering + blurb | skills.ts:43-48 | same | Public | Expanded |
| DOM-lead | Leadership & communication + blurb | skills.ts:49-54 | same | Public | Expanded |
| SKL-grp-eval | "AI evaluation & ML" group (9 items) | profile.ts:88-101 | `/about` Capabilities | Public | Preserved |
| SKL-grp-research | "Research" group (6 items) | profile.ts:102-112 | `/about` Capabilities | Public | Preserved |
| SKL-grp-eng | "Engineering" group (9 items) | profile.ts:113-126 | `/about` Capabilities | Public | Preserved |

| ID | Skill | Domain | Case studies | Roles | Source | Also | Privacy | Status |
|---|---|---|---|---|---|---|---|---|
| SKL-ml-eval | AI/ML evaluation | eval | llm, aapred, ocr | Apple, Panasonic, CCDS research, Inspiraz | skills.ts:59 | X H | Public | Expanded |
| SKL-llm-eval | LLM evaluation | eval | llm | Panasonic | skills.ts:60 | X A H | Public | Expanded |
| SKL-rag-eval | RAG evaluation | eval | llm | Panasonic | skills.ts:61 | X A H | Public | Expanded |
| SKL-long-context | Long-context testing | eval | llm | Panasonic | skills.ts:62 | X A H | Public | Expanded |
| SKL-percentiles | Latency percentiles | eval | llm | Panasonic | skills.ts:63 | X H | Public | Expanded |
| SKL-failure | Failure analysis | eval | llm, ocr, aapred | Panasonic, CCDS research, Inspiraz | skills.ts:64 | X A H | Public | Expanded |
| SKL-leakage | Leakage-aware benchmarks | eval | aapred | CCDS research | skills.ts:65 | X A | Public | Expanded |
| SKL-repro | Reproducibility | eval | aapred | CCDS research | skills.ts:66 | X A | Public | Expanded |
| SKL-pytorch | PyTorch | ml | aapred, ocr | CCDS research, Inspiraz | skills.ts:68 | X A H | Public | Expanded |
| SKL-transformers | Transformers | ml | llm | Panasonic | skills.ts:69 | X A H | Public | Expanded |
| SKL-lora | LoRA / PEFT | ml | none | none | skills.ts:70 | A H | Public | Expanded |
| SKL-groupkfold | Grouped cross-validation | ml | aapred | CCDS research | skills.ts:71 | X A H | Public | Expanded |
| SKL-statistics | Statistical modelling | ml | food | WKW | skills.ts:72 | X A H | Public | Expanded |
| SKL-data-science | Data science | data | food | Apple, WKW | skills.ts:73 | X H | Public | Expanded |
| SKL-esm2 | Protein language models (ESM-2) | dl | aapred | CCDS research | skills.ts:75 | X A H | Public | Expanded |
| SKL-gnn | Graph neural networks | dl | aapred | CCDS research | skills.ts:76 | X A H | Public | Expanded |
| SKL-mamba | State-space models (Mamba) | dl | aapred | CCDS research | skills.ts:77 | X A H | Public | Expanded |
| SKL-xattn | Cross-attention fusion | dl | aapred | CCDS research | skills.ts:78 | X A H | Public | Expanded |
| SKL-yolo | YOLOv8 | cv | ocr, llm | Panasonic, Inspiraz | skills.ts:80 | X H | Public | Expanded |
| SKL-ocr | OCR | cv | ocr | Inspiraz | skills.ts:81 | X H | Public | Expanded |
| SKL-gan | GAN augmentation | cv | ocr | Inspiraz | skills.ts:82 | X H | Public | Expanded |
| SKL-per-class | Per-class error analysis | cv | ocr | Inspiraz | skills.ts:83 | X H | Public | Expanded |
| SKL-3d-vision | 3D vision & sensing | cv | none | Augmentus | skills.ts:84 | X H | Public | Expanded |
| SKL-regression | Regression modelling | data | food | WKW | skills.ts:86 | X H | Public | Expanded |
| SKL-sentiment | Sentiment analysis | data | food | WKW | skills.ts:87 | X H | Public | Expanded |
| SKL-iat | Implicit-association testing | data | food | WKW | skills.ts:88 | X H | Public | Expanded |
| SKL-eye-tracking | Eye-tracking | data | food | WKW | skills.ts:89 | X H | Public | Expanded |
| SKL-geospatial | Geospatial dashboards | data | climate | EOS | skills.ts:90 | X H | Public | Expanded |
| SKL-fastapi | FastAPI | eng | llm | Panasonic | skills.ts:92 | X A H | Public | Expanded |
| SKL-docker | Docker | eng | llm, climate | Panasonic, EOS | skills.ts:93 | X A H | Public | Expanded |
| SKL-redis | Redis | eng | llm | Panasonic | skills.ts:94 | X A H | Public | Expanded |
| SKL-gpu | GPU profiling | eng | llm | Panasonic | skills.ts:95 | X A H | Public | Expanded |
| SKL-react | React | eng | climate | EOS | skills.ts:96 | X A H | Public | Expanded |
| SKL-rails | Ruby on Rails | eng | climate | EOS | skills.ts:97 | X H | Public | Expanded |
| SKL-azure | Azure | eng | climate | EOS | skills.ts:98 | X A | Public | Expanded |
| SKL-java | Java | eng | dxc | DXC | skills.ts:99 | X | Public | Expanded |
| SKL-poi | Apache POI | eng | dxc | DXC | skills.ts:100 | X | Public | Expanded |
| SKL-test-automation | Test automation | eng | dxc | DXC | skills.ts:101 | X | Public | Expanded |
| SKL-llm-api | LLM APIs (Perplexity) | eng | lisa | Misumi | skills.ts:102 | X | Public | Expanded |
| SKL-deploy | Vercel · Railway · Supabase | eng | lisa | Misumi | skills.ts:103 | X | Public | Expanded |
| SKL-typescript | TypeScript | eng | none | none | skills.ts:104 | A | Public | Expanded |
| SKL-postgres | PostgreSQL | eng | none | none | skills.ts:105 | A | Public | Expanded |
| SKL-cicd | CI/CD | eng | none | Augmentus | skills.ts:106 | X A | Public | Expanded |
| SKL-robotics | Robotics software | eng | none | Augmentus | skills.ts:107 | X | Public | Expanded |
| SKL-team-leadership | Team leadership | lead | lisa | Misumi, CCDS orientation, NPS | skills.ts:109 | X H | Public | Expanded |
| SKL-communication | Technical communication | lead | none | LCC | skills.ts:110 | X H | Public | Expanded |
| SKL-mentoring | Coaching & tutoring | lead | none | LCC | skills.ts:111 | X H | Public | Expanded |
| SKL-event-ops | Event operations & safety | lead | none | SCDS, CCDS orientation | skills.ts:112 | X H | Public | Expanded |
| SKL-content-design | Content & event design | lead | none | SCDS | skills.ts:113 | X H | Public | Expanded |

SKL-lora, SKL-typescript and SKL-postgres are linked to no case study and no role; on `/`
#skills they show as "Toolkit". They come from `profile.skills` (traceable to the résumé per
profile.ts:2-3).

## 8. Publications & awards

| ID | Item | Source | Destination | Privacy | Status |
|---|---|---|---|---|---|
| PUB-gepbind | Co-authored GEPBind manuscript submitted to ECCB 2026: investigation + software; antigen-cluster-aware splitting, holdout, ablations | projects.ts:74; experience.ts:107; profile.ts:143; principles.ts:40; hardcoded roles.ts:33, AAPredDive.tsx:492 | `/work/aapred` contribution; `/experience` CCDS research summary and highlights; `/` Narrative "02 Research", the opening index's "AI/LLM Researcher" line (the name's own AAPred line omits it), ProofLab dive note and through-line evidence [I] | Uncertain (keep "in progress" until confirmed; the résumés word it differently: CONTENT_VERIFICATION.md:27, 94-95) | Preserved |
| EDU-moe-grant | MOE Tuition Grant | profile.ts:62 | `/about` LearningPath; `/experience` Education degree layer, NTU chapter summary, highlights, fact, caption | Public (both résumés; not on LinkedIn export) | Reorganized |
| AWD-fyp-grade | AAPred graded A | projects.ts:52, 100; experience.ts:107; career.ts:94, 160, 221 | `/about` LearningPath fact and heading ("From the IB to an A-graded thesis."), bio evidence note; `/` deck card; `/work/aapred` results; `/experience` Education fyp layer, NTU and CCDS chapters | Public | Preserved |

No other publications, awards or certifications exist in the content (CONTENT_VERIFICATION.md:123:
none invented). IGCSE results are EDU-nps-results.

## 9. Images & logos (`src/content/media.ts`, `src/content/logos.ts`, `src/assets/images/`)

Every file in `src/assets/images/` (24) is imported in `media.ts`; 21 of them render. Originals
are in the git-ignored `/images/` folder (`.gitignore:27-30`); the site never reads `/images`.

| ID | Item (asset ← original) | Source | Destination | Privacy | Status |
|---|---|---|---|---|---|
| IMG-portrait | portrait.jpg ← IMG_9766.jpg | media.ts:9, 36-39 | `/` opening plate (preloaded, unaltered; morphs to About); `/about` HeroPortrait; `/contact` chip; Finale×5 avatar; OG card (opengraph-image.tsx:10) | Public (no GPS or camera metadata) | Preserved |
| IMG-apple-eclipse-wide | apple/eclipse-landscape.jpg ← apple-logo-3840x2160-16996.jpg | media.ts:11, 83 | `/` #now EclipseScene, wide viewports [A] | Uncertain (Apple trademark check, CONTENT_VERIFICATION.md:69-83) | Preserved |
| IMG-apple-eclipse-tall | apple/eclipse-portrait.jpg ← Eclipse-Apple-Logo-Dark-950x1689.jpg | media.ts:12, 84 | `/` EclipseScene, tall viewports [A]; `/experience` AppleNow [A] | Uncertain (trademark) | Preserved |
| IMG-apple-1977 | apple/rainbow-1977.webp ← Apple_Computer_Logo_rainbow.svg.webp | media.ts:14, 56, 90 | `/` Apple at 50 "1977 · Six colours" [A]; Apple logo tile: `/about` portrait badge, Apple chapter on `/` CareerRiver and `/experience` [A] | Uncertain (trademark) | Preserved |
| IMG-apple-1998 | apple/blue-band.jpg ← p-1-91118042-…jpg.jxl (JXL to JPEG) | media.ts:17, 100 | `/` Apple at 50 "1998 · One colour" [A] | Uncertain (trademark) | Preserved |
| IMG-apple-2019 | apple/glass-2019.jpg ← yJaNqkw6JPf2QuXiYobcY3.jpg | media.ts:15, 109 | `/` Apple at 50 "2019 · Layers of glass" [A] | Uncertain (trademark) | Preserved |
| IMG-apple-2026 | apple/fifty-years.jpg ← Apple-50th-anniversary-wallpaper_Black_Mac.jpg | media.ts:13, 118 | `/` Apple at 50 "2026 · Fifty years" [A] | Uncertain (trademark; provenance known only from filename, CONTENT_VERIFICATION.md:48) | Preserved |
| IMG-apple-store | apple/store-sign.jpg ← images-4.jpeg | media.ts:16, 126 | `/` Apple at 50 photo [A] | Uncertain (trademark) | Preserved |
| IMG-logo-panasonic | logos/panasonic.webp ← Panasonic_logo_(Blue).svg.webp | media.ts:26, 57 | LLM cover plate (`/`, `/work`, case page); tiles on `/` Impact and Narrative, `/about` logo row, Panasonic chapter orb, project card and header | Public | Preserved |
| IMG-logo-augmentus | logos/augmentus-icon.png ← images-3.png | media.ts:33, 58 | Augmentus chapter (`/` CareerRiver, `/experience`); `/` Narrative; `/about` logo row | Public | Preserved |
| IMG-logo-augmentus-wordmark | logos/augmentus-wordmark.png ← og-image.png | media.ts:34, 59 | none (only referenced by the unused `marqueeRows`, logos.ts:45) | Public | Not rendered |
| IMG-logo-inspiraz | logos/inspiraz.png ← Inspiraz-01.png | media.ts:25, 60 | OCR cover plate; tiles on Impact, Narrative, `/about`, chapter orb, project card and header | Public | Preserved |
| IMG-logo-ntu | logos/ntu.png ← images.png | media.ts:19, 61 | NTU, WKW and LCC tiles and orbs; AAPred and Food project logos; `/about` LearningPath and logo row; Narrative | Public | Preserved |
| IMG-logo-ntu-padded | logos/ntu-padded.jpg ← ntu-placeholder-d.jpg | media.ts:20, 62 | none (no reference anywhere) | Public | Not rendered |
| IMG-logo-ntu-eos | logos/ntu-eos-lockup.png ← 2026-10-01-…EOS_NTU_logo_horizontal.png | media.ts:21, 63 | Climate cover plate | Public | Preserved |
| IMG-logo-ccds-light | logos/ccds-light.jpg ← images-2.jpeg | media.ts:23, 64 | CCDS tiles: two chapter orbs, Impact (AAPred), `/about` LearningPath and logo row, Narrative | Public | Preserved |
| IMG-logo-ccds-navy | logos/ccds-navy.png ← images-2.png | media.ts:24, 65 | AAPred cover plate | Public | Preserved |
| IMG-logo-eos | logos/eos.jpg ← images-5.jpeg | media.ts:22, 66 | EOS chapter orb, Narrative, `/about` logo row, Climate card and header logo | Public | Preserved |
| IMG-logo-sfa | logos/sfa.webp ← SFA_logo.webp | media.ts:27, 67 | Food cover plate; Impact (N = 3,148); Narrative; `/about` logo row | Public | Preserved |
| IMG-logo-dxc | logos/dxc.jpg ← dxc-technology_…1785404819219.jpg | media.ts:28, 68 | DXC cover plate; tiles on Impact, Narrative, `/about`, chapter orb, card and header | Public | Preserved |
| IMG-logo-misumi | logos/misumi-kaizen.png ← facebook_cover_photo_2_….png | media.ts:29, 69 | LISA cover plate; tiles on Narrative, `/about`, chapter orb, card and header | Public | Preserved |
| IMG-logo-nps | logos/nps-flame.jpg ← images-3.jpeg | media.ts:30, 70 | NPS chapter orb; `/about` LearningPath and logo row; Narrative | Public | Preserved |
| IMG-logo-nps-wordmark | logos/nps.png ← nps_logo-min.png | media.ts:31, 71 | none (only referenced by the unused `marqueeRows`, logos.ts:56) | Public | Not rendered |
| IMG-logo-scds | logos/scds-club.jpg ← images.jpeg | media.ts:32, 72 | SCDS chapter orb; Narrative; `/about` logo row | Public | Preserved |
| IMG-og-card | Generated share card: portrait, name, tagline, roles | opengraph-image.tsx:5-73 | og:image from the root segment (per-route inheritance not verified at runtime) | Public | Expanded |
| IMG-covers | 7 generative project covers with logo plates, labelled conceptual | Cover.tsx:253-260; BrandCover.tsx:7-15; work/[slug]/page.tsx:170-172 | `/` deck and index, `/work`, `/work/<slug>` | Public | Expanded |
| LOGO-specs | 14 organisation specs (art key, shortName, monogram fallback) | logos.ts:19-35 | every logo tile above; `shortName` visible only as `/` Narrative orbit labels [E] | Public | Preserved |
| LOGO-name-field | `name` (full organisation name "for accessibility/labels") ×14 | logos.ts:11, 20-34 | none (never read; tiles are aria-hidden) | Public | Not rendered |
| LOGO-marquee | `marqueeRows`: two rows of six logos | logos.ts:41-58 | none (no marquee component exists) | Public | Not rendered |
| IMG-src-internal-html | Apple-internal review page (HTML) in `/images/` | `/images/` (git-ignored) | none; no reference in `src/`, `scripts/`, `public/`, config or `.next/` | Private | Excluded (IMAGE_MANIFEST.md:62; CONTENT_VERIFICATION.md:120-121; .gitignore:27-29) |
| IMG-src-zip | aishwarya-portfolio.zip (1 Nov source snapshot) | `/images/` (git-ignored) | none | Private | Excluded (IMAGE_MANIFEST.md:63; .gitignore:27-29: "must never be published") |

## 10. Links & contact

| ID | Item | Source | Destination | Privacy | Status |
|---|---|---|---|---|---|
| LNK-linkedin | linkedin.com/in/aishwarya-anand-b963661b3 | profile.ts:50 | Finale×5 button and particle node [E]; Footer; `/contact` card (display text "in/aishwarya-anand" hardcoded, ContactParts.tsx:18); ⌘K; JSON-LD sameAs, authors | Uncertain (which vanity URL resolves is unconfirmed, CONTENT_VERIFICATION.md:91-93) | Preserved |
| LNK-github | github.com/aish-1509 | profile.ts:51 | Finale×5; Footer; `/contact` card ("aish-1509" hardcoded); ⌘K; JSON-LD sameAs | Uncertain (CONTENT_VERIFICATION.md:90) | Preserved |
| LNK-email | Personal email address | profile.ts:52 | Finale×5 (mailto, copy); Footer; `/contact` card and copy button; particle node [E]; ⌘K (copy, write; the address is shown as a hint) | Uncertain (publication unconfirmed, CONTENT_VERIFICATION.md:87-89) | Preserved |
| LNK-site-url | Placeholder domain or `NEXT_PUBLIC_SITE_URL` | site.ts:9 | canonical URLs, og:url, sitemap.xml, robots.txt, JSON-LD | Uncertain (placeholder, CONTENT_VERIFICATION.md:96-97) | Preserved |
| LNK-deep-links | Internal links: `/work/<slug>`, `/experience#chapter-<id>`, `/experience#domain-<id>`, `/#skills`, `/#proof`, `/#trust`, `/work/production-ocr#explore` | many components; handler Career.tsx:98-131 | cross-links between home, work and experience | Public | Expanded |
| LNK-resume | Résumé download | none | none | Private (until a sanitised version exists) | Excluded (CONTENT_VERIFICATION.md:98-99) |
| LNK-phone | Phone number | none | none | Private | Excluded (profile.ts:9; CONTENT_VERIFICATION.md:119) |

## 11. Copy written into components (outside `src/content`)

These strings live in `src/app` or `src/components`, not in the content files. They render
where they are written, but they do not follow edits to the content files.

| ID | Item | Source | Destination | Privacy | Status |
|---|---|---|---|---|---|
| CPY-about-bio-1 | Bio paragraph 1: degree, Apple title + "contract role" (no dates) | about/page.tsx:24 | `/about` | Public | Expanded |
| CPY-about-bio-2 | Bio paragraph 2 (near-copy of PRO-manifesto) | about/page.tsx:25 | `/about` | Public | Expanded |
| CPY-about-bio-3 | Bio paragraph 3 + 4 evidence notes | about/page.tsx:26, 30-35 | `/about` (tooltips [I]) | Public | Expanded |
| CPY-about-principles | 4 principles with "in practice" examples (a different set from principles.ts) | about/page.tsx:37-66 | `/about` PrincipleCards (flip [I]) | Public | Expanded |
| CPY-about-communities | "Communities" card (SCDS, TOP 2025, Camp Interstellar) | about/page.tsx:106-109 | `/about` | Public | Expanded |
| CPY-about-headings | Page title, Principles, Learning path, Capabilities, logo-row copy | about/page.tsx:78, 131-164, 181 | `/about` | Public | Expanded |
| CPY-principles | 5 principles with Panasonic and AAPred evidence | principles.ts:21-54 | `/` ProofLab meter, through-line threads and evidence [I] | Public | Expanded |
| CPY-hero-identities | 5 role lines and their evidence links (AI/ML Evaluation Engineer, Data Scientist, AI/LLM Researcher, LLM Evaluation, Software Developer) — what the name retrains as | identities.ts:28-85 (sources: profile.roles; experience.ts Panasonic and Augmentus summaries; the food-study and AAPred records) | `/` opening sentence slot [E] | Public | Expanded |
| CPY-hero-now | "Now": {title}, Apple + engagement · location | roles.ts:40; Opening.tsx (index) | `/` opening index | Public | Reorganized |
| CPY-hero-sentence | "I build and evaluate AI systems with precision, curiosity and a human-centred eye — around one question: do they actually work?" | Opening.tsx:564 | `/` opening (the sentence slot; a role's line takes its place while the name is that role) | Public | New (7 Nov; the Intelligence/Trust lenses were removed) |
| CPY-trust | Trust test: 4 checks, findings, levels, notes (hypothetical model) | removed (TrustTest.tsx no longer exists) | none | Public (labelled hypothetical) | Removed (6 Nov follow-up) |
| CPY-evallab | Evaluation lab readouts and notes (real: LLaMA 3.1 vs Qwen2, 32K–128K, −35%; SlimInfer, CODI, Qualcomm) | EvalLab.tsx:328-356, 499-507 | `/` #proof | Public (labelled illustrative) | Expanded |
| CPY-dive | AAPred dive captions, metrics and GEPBind note | AAPredDive.tsx:187-214, 408-417, 491-494 | `/` #proof | Public (mentions PUB-gepbind) | Expanded |
| CPY-eclipse | "06 — Now", "Apple.", title, "Singapore · September 2026 – Present", engagement, "Began in the year Apple turned fifty" | EclipseScene.tsx:36-62 | `/` #now [A] | Public (date hardcoded, not read from experience.ts) | Reorganized |
| CPY-apple-50 | "Apple at 50" lead + 4 dated captions (facts about the mark) | AppleChapter.tsx:18-22; media.ts:87-124 | `/` [A] | Public | Expanded |
| CPY-portrait-badge | "Now · Apple, Singapore · contract role" | HeroPortrait.tsx:85-93 | `/about` [A] | Public (short form of the statement) | Reorganized |
| CPY-applenow | AppleNow labels: "Experience", "Now · the current chapter", fact labels, CTA | AppleNow.tsx:57-93 | `/experience` | Public | Expanded |
| CPY-story-beats | 6 story beats (reworded narrative + "06 — Now: AI/ML evaluation and data science at Apple") | store.tsx:104-141 | `/experience` Story arrangement [W] | Public | Reorganized |
| CPY-leadership | 7 leadership stories: figures, captions, hardcoded club and ambassador bodies | Leadership.tsx:141-209 | `/experience` Leadership | Public | Expanded |
| CPY-education | 4 layer faces and subtitles; "Six subjects, two at Higher Level" | Education.tsx:27-32, 92 | `/experience` Education | Public | Expanded |
| CPY-section-heads | Section headings and leads (e.g. "Seven projects, one throughline…", "Numbers that mean something…", "Leadership, counted honestly.") | SelectedWork.tsx:22-25; Impact.tsx:16-20; IntelligenceUniverse.tsx:626-633; Narrative.tsx:241-246; ProofLab.tsx:56-62; river/CareerRiver.tsx:352-359; Career.tsx:154-164; Leadership.tsx:239-242; Education.tsx:178-184; work/page.tsx:17-21 | `/`, `/work`, `/experience` | Public | Expanded |
| CPY-meta | Page meta descriptions, keywords, JSON-LD (knowsAbout, alumniOf, address locality only) | layout.tsx:16-87; about/page.tsx:16-21; work/page.tsx:7-12; experience/page.tsx:9-14; contact/page.tsx:7-12 | `<head>` | Public | Expanded |
| CPY-og | OG card text, incl. eyebrow "AI & LLM Evaluation · Singapore" (pre-6 Nov role wording) | opengraph-image.tsx:5, 37-56 | og:image (root segment) | Public | Expanded |
| CPY-footer | Trademark and non-affiliation notice | Footer.tsx:78-84 | every route | Public | Expanded |
| CPY-contact-note | "Based in … · I read everything"; "For the quickest response…" | contact/page.tsx:36, 46-48; Finale.tsx:77 | `/contact`; Finale×5 | Public | Expanded |
| CPY-motif-labels | Canvas labels in chapter motifs (DXC tools, "LISA 1.0", "AI"/"Data Science", "IGCSE") | Motif.tsx:312-317, 556, 735-736, 751 | `/experience` Lens motif [W] | Public | Expanded |
| CPY-404 | "This page wandered off the path." | not-found.tsx:9-23 | 404 page | Public | Expanded |

## 12. Not rendered / needs destination

Each item below is defined in the code but reaches no visitor-facing surface. "Genuinely
unused" means no code reads it. "Indirect only" means code reads it, but only on a path that
never renders.

| # | ID | Field | File:line | Finding | Substance elsewhere? |
|---|---|---|---|---|---|
| 1 | PRO-availability | `profile.availability` | profile.ts:17 | Genuinely unused (also unused on 1 Nov) | Yes: "Based in {location}" is built in Finale.tsx:77 and contact/page.tsx:36 |
| 2 | PRO-introHeadline | `profile.introHeadline` | profile.ts:39 | Genuinely unused. Rendered by home `Intro.tsx` on 1 Nov; that section was removed | No |
| 3 | PRO-manifesto | `profile.manifesto` | profile.ts:41-42 | Genuinely unused. The comment says "Lit word-by-word on scroll (homepage)", but the `Manifesto` component no longer exists | Yes: near-identical sentence hardcoded in about/page.tsx:25 |
| 4 | PRO-introBody-1 | `profile.introBody[0]` | profile.ts:44 | Genuinely unused. Only `introBody[2]` is read (principles.ts:57). Was in home `Intro` on 1 Nov | Facts only (Panasonic framework, PRJ-llm…); the sentence is not shown |
| 5 | PRO-introBody-2 | `profile.introBody[1]` | profile.ts:45 | Same as #4 | Facts only (AAPred); the sentence is not shown |
| 6 | PRO-human-1 | `profile.human[0]` | profile.ts:224-227 | Genuinely unused. Was home `HumanSide` on 1 Nov | Partly: LEAD-lcc, LEAD-erudite. "Longtime tutor" wording not shown |
| 7 | PRO-human-2 | `profile.human[1]` | profile.ts:228-231 | Genuinely unused as a field. Its comment (profile.ts:222) names it the source of hardcoded Leadership.tsx:200-208 | Yes: LEAD-orientation + LEAD-ambassador |
| 8 | SITE-roleline | `site.roleline` | site.ts:5 | Genuinely unused | Yes: the same text is hardcoded in opengraph-image.tsx:55 |
| 9-17 | EXP-*-tags (9) | `Role.tags` | experience.ts:57, 74, 91, 108, 125, 142, 159, 176, 193 | Genuinely unused. `career.ts` does not copy `tags` into chapters. They were chips on the 1 Nov `/experience` | Mostly overlaps skill chips; tags such as "Team lead", "Safety lead", "Product", "MVP", "Behavioural", "Protein ML" are not shown |
| 18-20 | LEAD-*-tags (3) | `Role.tags` | experience.ts:209, 225, 241 | Same as #9-17 | Same |
| 21 | IMG-logo-augmentus-wordmark | `brandArt.augmentusWordmark` | media.ts:34, 59 | Indirect only: read by `marqueeRows` (logos.ts:45), which nothing reads | No (the Augmentus icon renders instead) |
| 22 | IMG-logo-nps-wordmark | `brandArt.npsWordmark` | media.ts:31, 71 | Indirect only: via `marqueeRows` (logos.ts:56) | No (the NPS flame renders instead) |
| 23 | IMG-logo-ntu-padded | `brandArt.ntuPadded` | media.ts:20, 62 | Genuinely unused (IMAGE_MANIFEST.md:40 still lists a "Foundations" banner, which no longer exists) | No (ntu.png renders instead) |
| 24 | LOGO-marquee | `marqueeRows` | logos.ts:41-58 | Genuinely unused export (no marquee component; README.md:40, 65, 72 still describe one) | Partly: `/about` "Logos along the way" shows 11 logos, without Apple |
| 25 | LOGO-name-field | `LogoSpec.name` ×14 | logos.ts:11, 20-34 | Genuinely unused field | Yes: org names come from experience.ts and projects.ts |

Not counted as content (unused metadata or config, listed for completeness):
`Role.kind` ×12 (experience.ts:24, 50 … 235; `career.ts` uses `lane`); `Role.confidential`
(experience.ts:38, 59); `Project.links` (type only, projects.ts:34; no project defines it);
monogram fallbacks `mark`/`hue`/`dark` (logos.ts; they show only if artwork is missing or Apple
art is switched off); the `#skill-<id>` deep-link handler (Career.tsx:104, 118; nothing links
to it); create-next-app files `public/file.svg`, `globe.svg`, `next.svg`, `vercel.svg`,
`window.svg` (unreferenced).

## 13. Rendered only under conditions (at risk, not omissions)

| Item | Condition | Where it is visible | Note |
|---|---|---|---|
| CAR-* figures (14) | [E]; desktop needs [W] | `/experience` Lens on open; phone TouchLens | Focus mode and the desktop list view never show them; the facts they restate are shown elsewhere |
| Per-role `location` | [W] | ChapterView kicker | Apple's location also shows in AppleNow and EclipseScene |
| Project full `title` (7) | [W] | `/experience` ChapterView project link; JSON-LD | No visible full title on `/work/<slug>` (the page uses `shortTitle`) |
| Summaries of the 4 non-featured projects | [I] | `/` IntelligenceUniverse project panel; meta description | `/work` cards show the tagline, not the summary |
| Role summaries on `/` | [E] | CareerRiver card and chapter canvas | Always visible on `/experience` |
| PRO-introBody-3 (through-line quote) | [I] | `/` ThroughLine, after all five principles are found or "reveal all five" | |
| CPY-principles evidence | [I] | `/` ThroughLine, after a lit thread is selected | |
| Apple chapter, gallery, eclipse, badge, Apple logo tiles | [A] | `/`, `/about`, `/experience` | `appleArtwork: false` removes them (site.ts:11-19) |
| Narrative orbit labels (`shortName`) | [E] | `/` #path | The static list shows logos without names |

## 14. Privacy findings

**Apple.** Every rendered mention matches "AI/ML Evaluation Engineer & Data Scientist, Apple,
Singapore, Sep 2026 – Present, contract role". `src/` contains no
assignments, teams, products, systems, datasets, methods or results (searched for Apple
product, team and service names: none found). Items that go beyond the minimal statement:

1. EXP-apple-summary, her one-sentence summary (experience.ts:55-56). It contains no internal
   detail and is documented as her approved wording (CONTENT_VERIFICATION.md:57-58). Shown on
   `/experience` (AppleNow, Lens, CareerIndex, ChapterView) and `/` CareerRiver [E].
2. Skill links "AI/ML evaluation" and "Data science" (experience.ts:58). They show as chips and
   create "Connections" threads from Apple to Panasonic, CCDS research, Inspiraz and Wee Kim Wee
   (`/` CareerRiver, `/experience` constellation and "Connected chapters"). They are derived
   from the summary (CONTENT_VERIFICATION.md:64-65).
3. Apple logo and artwork (7 images, logo tile), the "Apple at 50" gallery and "Began in the
   year Apple turned fifty": a trademark and brand-policy check is pending
   (CONTENT_VERIFICATION.md:69-83). These are not internal details.
4. Wording variants, not contradictions: HeroPortrait.tsx:90 "contract role"; the
   hero "Now" line and `/about` bio omit dates; EclipseScene.tsx:52 hardcodes the dates.
5. Unrendered: EXP-apple-tags; `confidential: true` is never read.

**In the repo but not rendered.** These would be exposed if `docs/` were ever published (for
example, a public repository):

- `docs/IMAGE_MANIFEST.md:62` quotes the title of the Apple-internal review page. That names an
  internal Apple project. Redact.
- `docs/CONTENT_VERIFICATION.md:63-64` names an Apple team or product from the LinkedIn export,
  the very item the site deliberately omits. Redact.
- `docs/CONTENT_VERIFICATION.md:120` names the internal file. This is minor, but the filename
  itself describes the work.
- `docs/CONTENT_VERIFICATION.md:9-14` lists local résumé paths. One filename names a prospective
  employer (job-search detail).

**Apple-internal HTML file.** It is not referenced anywhere: `src/`, `scripts/`, `public/`,
`next.config.ts` and the `.next/` build output were all searched. It sits in `/images/`, which
the project `.gitignore:27-30` ignores (confirmed with `git check-ignore`). The project folder is
untracked inside a git repository rooted at the parent Downloads folder. A second copy of the
file sits in that parent folder, outside the project.

**Other checks.** No phone number (profile.ts:9). No street address: JSON-LD has locality and
country only (layout.tsx:73). No unreleased products. No family, medical or financial details.
The portrait carries no GPS or camera metadata. The personal email is published in 5+ places
while its publication is still unconfirmed (LNK-email).

## 15. Routes and sections

| Route | File | Sections in order |
|---|---|---|
| `/` | src/app/page.tsx | One introduction, in order (7 Nov): 1 Hello (Opening: the name on two lines as points — a model that retrains as five roles — with the portrait plate, instrument line, statement, sentence slot, one CTA to the work + About, index of roles and Now, "Start with my story" cue) · 2 #path My story (6 steps, ending at 06 — Now: Apple) · 3 #now Now (EclipseScene + "Apple at 50" gallery [A]) · 4 #career Experience (all 16 roles and schools — kindergarten onward — as a list, newest first; the 8 that led to a project link down to it; Timeline view = the career river) · 5 #work The work (deck of 3 featured + index of 4; each project an anchor `#project-<slug>`) + #evidence In numbers (8 metrics) · 6 #proof Proof lab (EvalLab, AAPredDive, #through-line ThroughLine) · 7 #skills Intelligence map · 8 #contact Finale — a "Next" row between each |
| `/about` | src/app/about/page.tsx | PageHeader · Bio (HeroPortrait + 3 paragraphs with evidence notes) + Beyond the work (Erudite Assist, Communities, Languages, and a card to Roots — 8 Nov) · Principles (4 flip cards) · Learning path (3 stops) + Capabilities (3 skill groups, link to `/#skills`) + Logos along the way (11) · Finale |
| `/work` | src/app/work/page.tsx | PageHeader (lead counts 7 case studies, 3 with demos) · WorkExplorer (kind filters + 7 cards) · Finale |
| `/work/<slug>` (7, static) | src/app/work/[slug]/page.tsx | Header (kind, period, short title, tagline, logo, org, context, career link) · Cover + "conceptual" note · Metrics · CaseNav rail with #problem, #contribution, #approach, #architecture (all 7), #explore (aapred, llm-evaluation-panasonic, production-ocr), #evaluation, #results, #limits, #stack · Next project · Finale |
| `/experience` | src/app/experience/page.tsx | AppleNow (h1 "Experience", Now: Apple) · #universe Career (universe: Lens + Stage/ChapterView/CompareView + FilterBar + TimeScrubber; list: FilterBar + CareerIndex) · Leadership (7 stories) · Education (4 layers) · Finale |
| `/roots` (9 Nov 2026) | src/app/roots/page.tsx | Personal — her story before the work, one story on one map (`Atlas`, fixed): **Roots** (RootsHero; the palm leaves beside the temple stones; **the Earth**, lit by holding it; the journey beside the map — Woraiyur, Kamalavalli Nachiyar Kovil's doors and lotus, Srirangam and the Namperumal tradition, the two shrines and the lamp, the family's branches, Kumbakonam, Thanjavur) · **Beginnings** (Bangalore; the beginning — "Bangalore / Where my own story began. / 2003") · **Belonging** (the little things; a day at Paati and Thatha's, eight rooms from early morning to night, every interaction and every photograph; the 2026 return; every photograph, by theme) · **Becoming** (Singapore on the map; A life, to scale; the close; hand-on to /#path, /#career, /#skills). Copy: src/content/roots.ts (+ roots-birth.ts, server-only); places and lines: src/content/atlas.ts; geography: src/content/geo.ts (generated); photos: src/content/roots-photos.ts (135). No Tamil or Kannada script. |
| `/contact` | src/app/contact/page.tsx | Hero (eyebrow, headline, body, profile chip, particle name [E]) · Contact cards (LinkedIn, Email, GitHub) + copy button + note |
| 404 | src/app/not-found.tsx | Message · "Back home" · "See the work" |
| `/sitemap.xml`, `/robots.txt`, `/opengraph-image` | sitemap.ts, robots.ts, opengraph-image.tsx | 12 URLs (5 pages + 7 case studies, lastModified 2026-11-01) · allow all · portrait share card |
| Every route | layout.tsx, template.tsx | Skip link · Nav · main · Footer · CommandPalette · Toaster · EasterEgg · Cursor · Spotlight · SmoothScroll · JSON-LD Person · page view transitions |

## 16. Interactive features

| Feature (component) | Where | What the visitor can do | Without Explore (Focus, reduced motion, no JS) |
|---|---|---|---|
| The name as a model (Opening, name-model, compose, Signal) | `/` | Hover: the points part and flow in the pointer's wake; hold: a vortex that spins faster, then flings outward on release; drag: smear; click/tap the name (or **Retrain**): it retrains as the next role, outward from the click, and that role's line and evidence link take the sentence's place; **Scatter** or type "signal": it bursts; a live readout shows step, loss curve, loss and convergence time; it returns to the name after ~16 s idle and streams down into lanes on scroll | The crisp typographic name (the real h1), with its own CSS arrival |
| Opening index (Opening, roles.ts) | `/` (desktop; a band on tablets and phones) | Hover or focus a role to read its verified line and follow it to its evidence; the role the name has become is marked; "Now" opens the Apple chapter in place | Same |
| Lattice (field.ts) | `/` | Bends and brightens around the pointer, smears when dragged, folds into the river's lanes on scroll | Not shown |
| Portrait plate; portal CTAs (Opening, template.tsx) | `/` | The plate's wall light and edge light follow the pointer (the photograph moves a few px in depth only); "Explore the work" opens `/work` through a circle of light; "About me" carries the portrait to `/about` | Plain links |
| Experience (CareerRiver, river/) | `/` #career | A list of all 16 — every role and every school back to kindergarten — newest first: open any row (full-screen chapter canvas, own URL); project chips jump to the project in The work. **Timeline view** (remembered for the visit): drag, swipe, ←/→ or click a neighbour to travel the chapters drawn to scale; hover/scrub the timeline; Time lens; Inspect a chapter or explore the journey full-screen | The list (no Timeline view); no-JS rows link to `/experience` |
| Proof lab meter (ProofLab, discovery) | `/` #proof | Track principles uncovered (x/5); jump to the through-line | Same |
| Evaluation lab (EvalLab) | `/` #proof | Switch Quality, Latency, GPU memory or RAG failures; turn the context dial (32K–128K, pointer or keys); toggle matched conditions; mean vs P50/P95/P99; before/after profiling; diagnose 4 RAG cases; reveal "Also on the bench" | Same |
| Inside AAPred (AAPredDive) | `/` #proof | Drag the depth gauge through 4 levels; switch views (All, Sequence, Structure, Physicochemistry); hover the attention grid; toggle grouping by PDB identity; show the spread; "The protocol" | Same (no pulse animation) |
| Through-line (ThroughLine) | `/` #proof | Threads light as principles are found; select one for evidence on both sides; "reveal all five"; the synthesis quote appears | Same |
| Work deck and index (WorkStack, WorkIndex) | `/` #work, `/work/<slug>` | Pinned deck of 3 featured projects; hover index rows for a pointer-following cover preview | Plain list; inline thumbnails on touch |
| Intelligence map (IntelligenceUniverse, constellation.ts) | `/` #skills | Drag to turn (inertia), pinch/⌘-scroll/buttons to zoom toward the pointer, Shift-drag to pan, double-click to fly in, arrow keys, + − 0 Esc; hover for a glass card; select a domain, skill or case study (the console shows it with links to case studies and `/experience`, and a breadcrumb trail); Trace connections; filter by domain (sticky); expand to full screen; list view; ⌘K "Intelligence map" group selects any skill here | List view |
| The path (Narrative) | `/` #path | Scroll-pinned 5-chapter story with orbiting logos and a progress rail | Static list |
| Eclipse (EclipseScene) | `/` #now [A] | Scroll raises the light on the Apple artwork | Static lit frame |
| Finale (Finale, FinaleParticles, Magnetic) | Finale×5 | Push or gather the light; tap to cycle name, "Let's talk", then a network whose nodes are the real links; magnetic buttons; copy email (toast) | Buttons only |
| Portrait (HeroPortrait) | `/about` | Pointer tilt, light and sheen; scroll drift; morph from the hero | Still image |
| Annotated bio (Annotated) | `/about` | Hover, focus or tap four phrases for evidence tooltips | Same |
| Principle cards (PrincipleCards) | `/about` | Flip four cards to "See it in practice" | Both faces stacked |
| Learning path (LearningPath) | `/about` | Line draws through three stops on scroll | Fully drawn |
| Work explorer (WorkExplorer) | `/work` | Filter by kind (with counts); grid reflows | Same |
| Case navigation (CaseNav) | `/work/<slug>` | Sticky section rail with an active marker | Anchor links |
| Exploded architecture (Exploded) | `/work/<slug>` #architecture | Pull layers apart (scroll in, drag, slider); select parts for detail and From/Into links; tabs for the two LLM diagrams | Starts opened, no scroll animation; drag, slider and selection still work |
| Leakage demo (LeakageDemo) | `/work/aapred` | Random vs grouped split; reshuffle; count leaked complexes | Same |
| Percentile demo (PercentileDemo) | `/work/llm-evaluation-panasonic` | Tail-heaviness slider moves mean, P95, P99 | Same |
| Defect lab (DefectLab) | `/work/production-ocr` | Drag or select defects onto characters; confidence threshold; compare clean vs damaged; per-class view highlights characters; reset | Same |
| Page and card morphs (template.tsx, ViewTransition) | all | Cards morph into case-study titles and covers; pages crossfade | Plain navigation |
| Apple now (AppleNow) | `/experience` | Artwork opens like an eclipse; the pointer moves light, tilt and sheen [A] | Static artwork |
| Career universe (Career, Stage, store) | `/experience` #universe [W] | Arrange by Time (drag the orbit), Technology, Type or Story (step 6 beats); hover to preview; click to open; Compare mode | List view (CareerIndex) |
| Lens (Lens, Motif) | `/experience` [W] | Particle chapter name (push, swirl); click to open and the particles form the headline figure; animated motif; Open and Compare buttons | n/a (list view) |
| Chapter view (ChapterView) | `/experience` [W] | Step with arrows, Esc closes; skill chips light matching chapters; connected chapters; case-study link | Cards in list view |
| Compare (CompareView) | `/experience` | Pick two chapters: Venn of shared and unique skills, time spans, case studies, result counts | Same in list view |
| Filters and time (FilterBar, TimeScrubber) | `/experience` | Light chapters by domain then skill (counts); drag or step through months (keys: month, year, Home/End, Esc) | Filters only (time scrubber needs Explore) |
| Career list (CareerIndex, TouchLens) | `/experience` | Expand chapter cards (summary, highlights, facts, skills, case study, Compare); on phones, touch the particle name to reveal its figure | Cards |
| Deep links and completion (Career) | `/experience` | `#chapter-<id>` opens a chapter, `#domain-<id>` lights a domain; a toast after all 16 chapters are opened | Chapter cards open |
| Leadership (Leadership) | `/experience` | Pick one of 7 roles (tabs, arrow keys); the light rearranges into its numbers; push, hold, tap to burst | Static figure |
| Education stack (Education) | `/experience` | Separate 4 layers by scroll, hover or drag; select a layer for detail (grade tiles, subjects, degree points, FYP metrics and link) | Open and still |
| Contact (ContactParts) | `/contact` | Particle name [E]; three contact cards; copy email | Cards |
| Navigation (Nav) | all | Links (magnetic), scroll progress, homepage section indicator, mobile menu dialog (Esc, focus return) | Same |
| Command palette (CommandPalette) | all | ⌘K, Ctrl+K or "/": jump to pages, 7 projects, 16 chapters, 7 domains, 10 homepage sections; theme, mode, copy email, write email, open LinkedIn or GitHub | Same |
| Theme and mode (ThemeProvider, Nav, lib/mode) | all | Light/dark (spreads from the click point, saved); Explore/Focus (saved; reduced motion forces Focus) | Same |
| Cursor, spotlight, smooth scroll (Cursor, Spotlight, SmoothScroll) | all | Labelled cursor ring, card light, inertial scrolling (mouse, Explore) | Off |
| Easter egg (EasterEgg) | all | Type "signal" or the Konami code: the hero name bursts and a toast appears | Toast only |

## 17. Notes

- **Compared with the 1 Nov snapshot.** These rendered then and do not now:
  PRO-introHeadline and PRO-introBody-1/2 (home `Intro`), PRO-human-1/2 (home `HumanSide`), the
  role tags (chips on `/experience`), and the home logo wall (`LogoWall`; its successor
  `marqueeRows` is also unused). Two `human` cards were deleted from profile.ts outright:
  "Research across disciplines" (substance still in EXP-wkw and the Food case study) and
  "Multilingual" (its claim about research with non-English-speaking participants appears
  nowhere now; the language list is still on `/about`). No doc states a reason for any of
  these removals.
- **Stale docs.** README.md:33-46, 58-72 and DESIGN_REFERENCES.md:68 name components that no
  longer exist (LogoMarquee, Manifesto, ResearchShowcase, Foundations, ContactCTA). The same
  goes for MOTION_SPECIFICATION.md:51-67 (marquee, manifesto) and DESIGN_SYSTEM.md:133.
  IMAGE_MANIFEST.md's "Appears in" column (lines 26, 39-54) still lists the marquee,
  Foundations and Research showcase.
- **Drift risk.** Many verified facts are restated as hardcoded copy (section 11), so content
  edits will not reach them. There are two different principle sets: about/page.tsx:37-66 (4)
  and principles.ts (5). There are two narrative wordings: profile.ts:131-167 and
  store.tsx:104-141. The OG eyebrow still uses the pre-6 Nov "AI & LLM Evaluation" wording.
