import { studies } from "./study-records";
import { experience } from "./experience";
/**
 * Selected work — verified case studies. Metrics and claims trace to the
 * résumé / LinkedIn export (docs/CONTENT_VERIFICATION.md). Conceptual diagrams
 * are labelled as such; no fabricated screenshots or datasets.
 */

import { countWord } from "@/lib/format";

export type CaseSection = { heading: string; body: string[] };

export type Project = {
  slug: string;
  title: string;
  shortTitle: string;
  tagline: string;
  org: string;
  logoKey: string; // → src/content/logos.ts
  context: string;
  period: string;
  kind: "Research" | "AI Evaluation" | "Computer Vision" | "Full-stack" | "Engineering" | "Product" | "Research / Human-centred";
  featured?: boolean;
  accentHue?: string; // for the generated cover illustration only
  summary: string;
  tech: string[];
  metrics?: { value: string; label: string }[];
  // Case-study body
  problem: string[];
  contribution: string[];
  approach: CaseSection[];
  evaluation: string[];
  results: string[];
  limitations: string[];
  // Optional, only when verified
  links?: { label: string; href: string }[];
};

const caseStudies: (Omit<Project, "period"> & { studyPeriod?: string })[] = [
  {
    slug: "aapred",
    links: [{ label: "Code and evaluation protocol", href: studies.thesis.code }],
    logoKey: "ntu",
    title:
      "AAPred: Integrative Multimodal Sequence–Structure Deep Learning for Antibody–Antigen Binding Affinity Prediction",
    shortTitle: "AAPred",
    tagline: "Does a model genuinely generalise — or only look strong under a permissive split?",
    org: "Nanyang Technological University",
    context: "Final-Year Project · Undergraduate Research Assistant, CCDS",
    studyPeriod: "2025 – 2026",
    kind: "Research",
    featured: true,
    accentHue: "210",
    summary:
      "A multimodal deep-learning system that predicts antibody–antigen binding free energy from protein sequence, structure and physicochemistry — built around a leakage-aware evaluation protocol. Graded A.",
    tech: [
      "PyTorch",
      "ESM-2 (650M)",
      "GatedGCN",
      "Mamba",
      "Cross-attention",
      "GroupKFold",
      "SAbDab",
    ],
    metrics: [
      { value: studies.thesis.rmse, label: "kcal/mol RMSE (10-fold)" },
      { value: studies.thesis.pearson, label: "Pearson correlation" },
      { value: String(studies.thesis.records), label: "SAbDab complexes" },
    ],
    problem: [
      "Binding-affinity models often report strong numbers that quietly depend on data leakage — test complexes that share a PDB structure with training examples. The headline question of the project was an evaluation question: does the model actually generalise, or does it only appear strong under a permissive split?",
      "Getting this wrong matters downstream: an over-optimistic model sends wet-lab effort toward the wrong candidates.",
    ],
    contribution: [
      "Designed and built the full multimodal system end-to-end — the three representation branches, the fusion, and the regression head.",
      "Designed the evaluation protocol: leakage-aware grouped cross-validation, baseline benchmarking, residual and variance analysis, and reproducibility documentation.",
      "The work developed into the co-authored GEPBind manuscript submitted to ECCB 2026, where I contributed investigation and software and strengthened evaluation with antigen-cluster-aware splitting, an independent holdout and controlled ablations.",
    ],
    approach: [
      {
        heading: "Three representations of one molecule",
        body: [
          "Sequence — frozen 650M-parameter ESM-2 protein-language embeddings capture evolutionary and contextual signal per residue.",
          "Structure — residue-level Cα graphs processed by GatedGCN for local message passing, with a Mamba selective state-space module for long-range global context.",
          "Physicochemistry — AAindex descriptors reduced by PCA, encoding amino-acid properties the first two branches don't directly see.",
        ],
      },
      {
        heading: "Fusion and regression",
        body: [
          "Cross-attention fuses the sequence and structure branches before a regression head predicts binding free energy — so the model can weight structural context against sequence context rather than concatenating blindly.",
        ],
      },
    ],
    evaluation: [
      "Trained and evaluated on 577 SAbDab-derived complexes.",
      "10-fold GroupKFold grouped by PDB ID, so no structure appears in both train and test — the specific leakage this field is prone to.",
      "Reported RMSE and Pearson correlation with fold-level variance, and benchmarked multiple baselines. Comparisons were only drawn where datasets, splits, metrics and configurations matched; where they didn't, that was documented rather than glossed over.",
    ],
    results: [
      "10-fold cross-validation RMSE of 1.824 ± 0.139 kcal/mol and Pearson correlation of 0.507 ± 0.078.",
      "Residual, overfitting and protocol analysis made the model's weaknesses legible rather than hidden.",
      "Repository artefacts, hyperparameters, commands and caveats were documented for reproducibility. Project graded A.",
    ],
    limitations: [
      "Correlation of ~0.51 is a measure of a hard problem partially solved, not a solved one — the honest framing is that the protocol is trustworthy, not that the biology is cracked.",
      "Fold-level results use sample standard deviations. The archive contains ablation configurations without measured results for every run.",
      "The dataset is modest (577 complexes); results are reported with fold variance precisely because single-number claims would overstate certainty.",
      "The diagram on this page is a conceptual illustration of the architecture, not a visualisation of measured model output.",
    ],
  },

  {
    slug: "llm-evaluation-panasonic",
    logoKey: "panasonic",
    title: "LLM Evaluation & Efficient Inference Research",
    shortTitle: "LLM Evaluation",
    tagline: "Making large language models reliable enough to put into production.",
    org: "Panasonic R&D Center Singapore",
    context: "Generative AI Engineer Intern",
    kind: "AI Evaluation",
    featured: true,
    accentHue: "265",
    summary:
      "Designed an evaluation framework comparing frontier open models across long contexts, evaluated RAG pipelines by failure mode, and reproduced efficient-inference research to test production feasibility.",
    tech: ["LLaMA 3.1", "Qwen2", "RAG", "FastAPI", "Docker", "Redis", "GPU profiling"],
    metrics: [
      { value: studies.panasonic.context, label: "context lengths evaluated" },
      { value: "P50/P95/P99", label: "latency measured" },
      { value: studies.panasonic.peakMemoryReduction, label: "lower peak GPU memory" },
    ],
    problem: [
      "Choosing a model for production is an evaluation problem, not a leaderboard problem. The team needed a defensible answer on which model to run, under real conditions — long contexts, retrieval, and finite GPU memory.",
    ],
    contribution: [
      "Designed and ran the evaluation framework comparing LLaMA 3.1 and Qwen2 across 32K–128K context lengths — measuring quality, factual adherence, instruction-following, P50/P95/P99 latency, throughput and GPU memory.",
      "Evaluated RAG pipelines across retrieval quality, context utilisation and hallucination behaviour — distinguishing retrieval failures from generation / context-utilisation failures.",
      "Reproduced frontier research (SlimInfer, CODI, Qualcomm on-device deployment) to assess efficient inference and production feasibility.",
      "Built a production YOLOv8 inference API (FastAPI, Docker, Redis, SQL audit logging) and diagnosed a GPU out-of-memory failure, cutting peak GPU memory by 35%.",
    ],
    approach: [
      {
        heading: "Long-context benchmarking",
        body: [
          "Both models were tested on matched inputs. Serving configuration, precision and batching can also affect the observed differences. Quality metrics sat next to systems metrics (latency percentiles, throughput, memory) because a model that's slightly better but far slower isn't better for production.",
        ],
      },
      {
        heading: "Failure modes, separated",
        body: [
          "For RAG, a wrong answer can come from bad retrieval or from a model ignoring good context. Treating those as one number hides the fix — so they were measured apart.",
        ],
      },
    ],
    evaluation: [
      "Long-context behaviour measured where it degrades, not only at short prompts.",
      "Latency reported as P50/P95/P99 rather than an average, because tail latency is what users feel.",
      "Efficient-inference claims from papers were reproduced before being trusted for production decisions.",
    ],
    results: [
      "A data-backed basis for model selection under production conditions.",
      "A deployed inference API with full observability (audit logging) that other engineers can maintain.",
      "35% lower peak GPU memory after systematic profiling of an out-of-memory failure.",
    ],
    limitations: [
      "This case study describes publicly shareable methods and outcomes only; internal benchmarks, datasets, dashboards and code are not reproduced here.",
    ],
  },

  {
    slug: "production-ocr",
    logoKey: "inspiraz",
    title: "Production-Line OCR & Defect Detection",
    shortTitle: "Production OCR",
    tagline: "Reading printed labels on a live production line — accurately enough to replace the manual check.",
    org: "Inspiraz Technology (VizCam)",
    context: "Deep Learning Engineer Intern",
    kind: "Computer Vision",
    featured: true,
    accentHue: "112",
    summary:
      "A YOLOv8 defect-detection and OCR pipeline deployed on a live production line, reading printed labels at 99.8% character accuracy and replacing manual QA checks.",
    tech: ["YOLOv8", "PyTorch", "OCR", "GAN augmentation", "Per-class error analysis"],
    metrics: [
      { value: "99.8%", label: "character accuracy on printed labels" },
      { value: "43", label: "character classes" },
      { value: "50%", label: "less manual inspection time" },
    ],
    problem: [
      "Printed labels on a production line were being checked by hand — slow, repetitive work where every misread label matters. The question was whether a vision model could read them reliably enough to take over that check on the live line.",
    ],
    contribution: [
      "Character accuracy uses individual characters as its denominator. Whole-label accuracy requires all characters on a label to be correct.",
      "Trained YOLOv8 OCR models on 6,444 images across 43 character classes.",
      "Deployed the defect-detection and OCR pipeline on a live production line at 99.8% character accuracy on printed labels, replacing manual QA checks and cutting inspection time by 50%.",
      "Built the image labelling, training and validation tools, and ran per-class error analysis to trace false negatives.",
      "Automated PyTorch training with GAN-based augmentation, cutting model iteration time by 40%.",
    ],
    approach: [
      {
        heading: "Every character is its own class",
        body: [
          "The detector learns 43 character classes, so each character on a label is located and read in a single pass — and every class can be inspected on its own rather than hidden inside one accuracy number.",
        ],
      },
      {
        heading: "Let the errors lead",
        body: [
          "Per-class error analysis traced false negatives back to specific characters, while GAN-based augmentation broadened the training data and automated training kept each iteration short.",
        ],
      },
    ],
    evaluation: [
      "Checked errors by character class during training and measured character accuracy on the production line (99.8%).",
      "Results broken down per class, so a strong average couldn't hide a weak character.",
    ],
    results: [
      "99.8% character accuracy on printed labels on a live production line.",
      "Manual QA checks replaced, with inspection time cut by 50% and model iteration time by 40%.",
    ],
    limitations: [
      "Figures come from the internship deployment; datasets, line images and internal tooling are not reproduced here.",
      "The cover is a conceptual illustration, not a capture from the production line.",
    ],
  },

  {
    slug: "climate-risk-dashboard",
    logoKey: "eos",
    title: "Climate-Risk Analytics Dashboard",
    shortTitle: "Climate-Risk Analytics",
    tagline: "Turning geospatial climate data into something researchers can actually explore.",
    org: "Earth Observatory of Singapore · NTU",
    context: "Research Assistant — Full-Stack Development & Deployment",
    kind: "Full-stack",
    accentHue: "150",
    summary:
      "A React dashboard with interactive maps, trend charts and geospatial drill-downs for researchers and government partners — designed with a Rails backend team and containerised for dev/prod parity.",
    tech: ["React", "Ruby on Rails", "Azure", "Docker", "REST APIs"],
    metrics: [
      { value: "React + Rails", label: "full-stack delivery" },
      { value: "Docker Compose", label: "dev/prod parity" },
    ],
    problem: [
      "Climate-risk data is geospatial, multi-layered and only useful if the people who need it can navigate it. Researchers and government partners needed to explore risk across maps and trends without an engineer in the loop.",
    ],
    contribution: [
      "Built the dashboard front end in React — interactive maps, trend charts and geospatial drill-downs.",
      "Designed REST API contracts with the Rails backend team; implemented client-side caching, memoisation and code-splitting to reduce bundle size and API calls.",
      "Containerised the full dev environment (React + Rails API + DB) with Docker Compose for consistent dev/prod parity and fast onboarding.",
      "Shipped Lighthouse performance checks, unit tests on critical components, and a contributor runbook for the ongoing team.",
    ],
    approach: [
      {
        heading: "Performance as a feature",
        body: [
          "Geospatial UIs get heavy fast. Caching, memoisation and code-splitting kept interaction responsive and reduced redundant API calls — measured with Lighthouse rather than assumed.",
        ],
      },
      {
        heading: "Handoff that survives you",
        body: [
          "A contributor runbook and containerised environment meant the next person could run and extend the system without tribal knowledge.",
        ],
      },
    ],
    evaluation: [
      "Lighthouse performance checks on the deployed front end.",
      "Unit tests on the components most likely to break.",
      "The résumé reports 2.8 s to 1.7 s page loads. Device, cache state and sample size are unavailable for independent reproduction.",
    ],
    results: [
      "A working climate-risk dashboard used by researchers and government partners.",
      "Reduced bundle size and API calls through deliberate front-end optimisation.",
    ],
    limitations: [
      "Screenshots of the live research system aren't reproduced here; the cover is an explicitly conceptual geospatial illustration.",
    ],
  },

  {
    slug: "dxc-qa-automation",
    logoKey: "dxc",
    title: "QA Automation & Engineering Tools",
    shortTitle: "QA Automation @ DXC",
    tagline: "Removing the manual steps that slow engineering teams down.",
    org: "DXC Technology",
    context: "Software Developer Intern · Singapore government system",
    kind: "Engineering",
    accentHue: "28",
    summary:
      "Engineering tools for a government system: a test-case generator, an ID-mapping service and an onboarding-friendly CRUD app — with QA workflows standardised across three teams.",
    tech: ["Java", "Apache POI", "Swing", "Test automation"],
    metrics: [
      { value: "60%", label: "less QA preparation time" },
      { value: "30%", label: "fewer support tickets" },
      { value: "3 teams", label: "standardised workflows" },
    ],
    problem: [
      "QA preparation and ID matching were manual, slow and error-prone across a Singapore government system spanning multiple engineering teams.",
    ],
    contribution: [
      "Built a Java tool that auto-generates test-case matrices from requirements documents — cutting QA preparation time by 60%.",
      "Shipped an ID-mapping service with Apache POI Excel export, eliminating manual-matching errors and reducing support tickets by 30%.",
      "Delivered a Swing CRUD application with inline onboarding guides so new users were productive in under an hour.",
      "Standardised QA workflows and traceability documentation across three engineering teams.",
    ],
    approach: [
      {
        heading: "Automate the matrix, not the judgement",
        body: [
          "Test-case matrices were generated from the requirements themselves, so coverage traced back to a source rather than to someone's memory.",
        ],
      },
    ],
    evaluation: [
      "Impact measured against the manual baselines each tool replaced (preparation time, support-ticket volume, onboarding time).",
    ],
    results: [
      "60% reduction in QA preparation time for the test-case tool specifically.",
      "30% fewer support tickets following the ID-mapping service.",
      "Standardised traceability documentation adopted across three teams.",
    ],
    limitations: [
      "The percentages are tied to the specific tools above, not to the whole system or organisation.",
    ],
  },

  {
    slug: "lisa-sales-ai",
    logoKey: "misumi",
    title: "LISA 1.0 — Singapore-Focused Sales AI MVP",
    shortTitle: "LISA 1.0",
    tagline: "Co-leading a student team to a working sales-AI prototype.",
    org: "NTU Venture × Misumi Kaizen OÜ Group",
    context: "Co-Lead, Student Project Team",
    kind: "Product",
    accentHue: "330",
    summary:
      "An academic venture project: a Singapore-focused sales-AI MVP, taken from workflow design through prototype and testing with a small deployed stack.",
    tech: ["Perplexity AI API", "Vercel", "Railway", "Supabase"],
    metrics: [
      { value: "MVP", label: "academic venture project" },
      { value: "Co-Lead", label: "student project team" },
    ],
    problem: [
      "A student venture team needed to turn a sales-AI idea into a testable MVP for an industry partner, under academic project constraints.",
    ],
    contribution: [
      "Co-led the NTU Venture academic project team developing LISA 1.0.",
      "Co-led a five-person team, translated client requirements into features, tested the integrations and supported handover using the Perplexity AI API, Vercel, Railway and Supabase.",
      "Supported team coordination, GitHub artefact organisation and the final presentation materials for project review.",
    ],
    approach: [
      {
        heading: "Scope for a prototype, not a product",
        body: [
          "The work was an MVP for review — a lightweight deployed stack to validate the workflow, not a commercial release. Framing it honestly was part of the job.",
        ],
      },
    ],
    evaluation: [
      "Prototype tested against the intended sales workflow and presented at project review.",
    ],
    results: [
      "A working MVP and a coherent set of artefacts and presentation materials for review.",
    ],
    limitations: [
      "LISA 1.0 is a student MVP, not a fully deployed commercial product — and is presented as such.",
    ],
  },

  {
    slug: "human-centred-food-research",
    logoKey: "wkw",
    title: "Human-Centred Food Research",
    shortTitle: "Food Research",
    tagline: "What actually moves people toward alternative proteins?",
    org: "Wee Kim Wee School of Communication & Information · NTU",
    context: "Research Assistant — Quantitative & Human-Centred Research (SFA collaboration)",
    kind: "Research / Human-centred",
    accentHue: "95",
    summary:
      "Quantitative and behavioural research feeding Singapore's national food-security work — national survey, ad analysis, social-media analytics and implicit-association and eye-tracking measures.",
    tech: ["Regression", "Sentiment analysis", "Implicit-association testing", "Eye-tracking"],
    metrics: [
      { value: "N = 3,148", label: "national survey" },
      { value: "6 platforms", label: "social-media analytics" },
    ],
    problem: [
      "Food-security policy needs to know not just what people say about alternative proteins, but how associations and visual attention relate to acceptance — and stated preference and real behaviour often diverge.",
    ],
    contribution: [
      "Contributed to the national Singapore Food Study: a survey of N = 3,148, thematic analysis of 100 food ads, and social-media analytics across X, Instagram, Facebook, Reddit, YouTube and TikTok.",
      "Applied regression modelling, sentiment analysis, implicit-association testing and eye-tracking to investigate associations with alternative-protein acceptance.",
      "Produced executive briefs, research posters and stakeholder presentations for the Singapore Food Agency, to inform food-security discussions.",
    ],
    approach: [
      {
        heading: "Compare reported preferences and behavioural measures",
        body: [
          "Response-time differences measure associations. Gaze measures visual attention. Both need interpretation alongside survey responses and experimental design.",
        ],
      },
    ],
    evaluation: [
      "The 3,148-person national survey and the 811-person message experiment used different samples. Survey associations and message responses answer different questions.",
    ],
    results: [
      "Delivered executive briefs and stakeholder presentations. The public evidence establishes communication of findings, not a subsequent policy decision.",
    ],
    limitations: [
      "This was team research; the contribution above is the personal part, distinct from the wider study's collective outcomes.",
    ],
  },
];

export const projects: Project[] = caseStudies.map(({ studyPeriod, ...project }) => {
  const period = studyPeriod ?? experience.find(role => role.project === project.slug)?.period;
  if (!period) throw new Error(`Missing project dates for ${project.slug}`);
  return { ...project, period };
});

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug);

/** "Seven" — for headlines, so copy never drifts from the data. */
export const projectCountWord = countWord(projects.length);
