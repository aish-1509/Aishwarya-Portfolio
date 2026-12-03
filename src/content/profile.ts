/**
 * Verified profile content. Every claim here is traceable to Aishwarya's
 * master résumé and LinkedIn export (see docs/CONTENT_VERIFICATION.md).
 *
 * PRIVACY: The Apple role is represented by employer, engagement (a contract
 * role — the agency is never named), title, location, dates and Aishwarya's own
 * one-sentence public summary — no assignments, systems, teams, products or
 * results.
 * Phone number is intentionally never included.
 */

export const profile = {
  name: "Aishwarya Anand",
  roles: ["AI/ML Evaluation Engineer", "Data Scientist", "AI/LLM Researcher"], // the third in her own wording (7 Nov)
  tagline: "Engineering intelligence. Designing trust.",
  location: "Singapore",
  availability: "Open to full-time AI/ML engineering, LLM evaluation and data science roles",

  heroSub:
    "I build and evaluate AI systems with one question in front: do they actually work? Measured honestly, tested for failure, reproducible enough to decide on.",

  // Hover/tap annotations on heroSub — each the verified evidence behind the phrase.
  heroNotes: [
    {
      term: "Measured honestly",
      note: "Latency reported as P50 / P95 / P99 rather than an average, comparing LLaMA 3.1 and Qwen2 at Panasonic R&D.",
    },
    {
      term: "tested for failure",
      note: "RAG failures separated into retrieval vs. generation; per-class error analysis on a production OCR line.",
    },
    {
      term: "reproducible enough to decide on",
      note: "AAPred: 10-fold GroupKFold by PDB ID, with commands, hyperparameters and caveats documented.",
    },
  ],

  // Grounded first-person intro — no buzzwords, every clause evidenced. Shown on /about ("The short version").
  introHeadline: "The best AI isn't just intelligent. It's dependable.",
  // The About bio's second paragraph reads from this.
  manifesto:
    "It's easy to make a model look good. The harder, more useful job is finding out whether it actually is — under realistic conditions, with benchmarks that can't quietly leak, and with failure modes made visible rather than averaged away.",
  introBody: [
    "My work sits where machine learning meets measurement. At Panasonic R&D I designed an evaluation framework for large language models — comparing LLaMA 3.1 and Qwen2 across 32K–128K context lengths on quality, factual adherence, instruction-following, latency and GPU memory.",
    "For my NTU final-year project I built a multimodal model for antibody–antigen binding affinity, then spent most of the effort proving whether its results would survive an honest data split rather than a permissive one.",
    "The through-line across both: define success before the metric, design benchmarks that can't leak, and separate real improvement from evaluation artefacts.",
  ],

  links: {
    resume: "/Aishwarya-Anand-Resume.pdf",
    linkedin: "https://www.linkedin.com/in/aishwarya-anand-b963661b3/",
    github: "https://github.com/aish-1509",
    email: "aishwaryaanand15@gmail.com", // on public LinkedIn contact card — confirm before deploy
  },

  // Education — verified; no invented GPA/honours classification beyond the record.
  education: {
    school: "Nanyang Technological University, Singapore",
    degree: "Bachelor of Computing (Honours), Computer Science",
    specialisation: "Specialisation in Artificial Intelligence",
    period: "2022 – 2026",
    note: "Graduated July 2026",
    tuitionGrant: "MOE Tuition Grant",
    start: "2022-07", // career-map positioning (LinkedIn education dates)
    end: "2026-07",
  },

  // Secondary school — résumés + LinkedIn agree on programme and years. IGCSE: 8 A* and 3 A, from her own
  // LinkedIn text and confirmed by her on 8 Nov 2026 (earlier résumés said 7 A*). Full record: schools.ts.
  school: {
    name: "NPS International School, Singapore",
    programme: "International Baccalaureate Diploma Programme & IGCSE",
    period: "2015 – 2022",
    results: "IGCSE: 8 A* and 3 A",
    subjects:
      "IB: Mathematics: Analysis & Approaches (HL), Physics (HL), Economics (HL), English A: Literature (SL), Chemistry (SL), French (SL)",
    leadership: "Founder & President, Economics and Business Club (200+ members)",
    start: "2015-03", // career-map positioning (LinkedIn education dates)
    end: "2022-07",
  },

  // Kindergarten and primary — her LinkedIn education entry (sent 8 Nov 2026), where GIIS is listed under
  // Global Schools Group. Singapore and the kindergarten years confirmed by her the same day.
  primarySchool: {
    name: "Global Indian International School, Singapore",
    programme: "Kindergarten 1 & 2, then Primary School, Grades 1–6",
    period: "2007 – 2015",
    results: "A+ in all academic subjects",
    start: "2007-04",
    end: "2015-04",
    // K1 and K2 are its first two school years; the month the primary years began isn't on the record,
    // so both are shown to the year only.
    kindergarten: { period: "2007 – 2009", start: "2007-04", end: "2009-03" },
    primary: { period: "2009 – 2015", start: "2009-04", end: "2015-04" },
  },

  languages: [
    { name: "English", level: "Native / Bilingual" },
    { name: "Tamil", level: "Native / Bilingual" },
    { name: "Hindi", level: "Native / Bilingual" },
    { name: "French", level: "Professional working" },
    { name: "Spanish", level: "Limited working" },
  ],

  skills: [
    {
      group: "AI evaluation & ML",
      items: [
        "LLM evaluation",
        "RAG evaluation",
        "Long-context",
        "Failure analysis",
        "Leakage-aware benchmarks",
        "Reproducibility",
        "PyTorch",
        "Transformers",
        "LoRA / PEFT",
      ],
    },
    {
      group: "Research",
      items: [
        "Protein language models (ESM-2)",
        "Graph neural networks",
        "State-space models (Mamba)",
        "Cross-attention fusion",
        "Grouped cross-validation",
        "Statistical modelling",
      ],
    },
    {
      group: "Engineering",
      items: [
        "FastAPI",
        "React",
        "TypeScript",
        "Docker",
        "Redis",
        "PostgreSQL",
        "CI/CD",
        "GPU profiling",
        "Azure",
      ],
    },
  ],

  // Narrative beats for the scroll-linked career section. `logos` are the
  // organisations behind each chapter (→ src/content/logos.ts).
  narrative: [
    {
      id: "foundations",
      kicker: "01 — Foundations",
      title: "The schools that shaped me — then a degree built around AI.",
      body: "Kindergarten and primary at GIIS, then IGCSE (8 A*) and the IB Diploma at NPS International, where I founded a club and a tutoring service — and on to Honours in Computer Science at NTU, with the MOE Tuition Grant.",
      logos: ["giis", "nps", "ntu", "ccds"],
    },
    {
      id: "research",
      kicker: "02 — Research",
      title: "Asking whether a model really generalises.",
      body: "Antibody–antigen binding affinity with protein language models, structural graphs and leakage-aware evaluation — alongside climate-risk and national food research. Co-author on the GEPBind manuscript submitted to ECCB 2026.",
      logos: ["ccds", "eos", "sfa"],
    },
    {
      id: "engineering",
      kicker: "03 — Engineering",
      title: "Shipping systems that other people depend on.",
      body: "Production OCR on a live line, climate-risk dashboards, QA automation, a sales-AI MVP and robotics tooling — delivered through real review, source control and documentation.",
      logos: ["inspiraz", "dxc", "misumi", "augmentus"],
    },
    {
      id: "evaluation",
      kicker: "04 — Evaluation",
      title: "Measuring large language models honestly.",
      body: "At Panasonic R&D: long-context and RAG evaluation, efficient-inference research, and reproducing frontier work to test production feasibility.",
      logos: ["panasonic"],
    },
    {
      id: "human",
      kicker: "05 — Human-centred",
      title: "Keeping people in the frame.",
      body: "National behavioural research, communication coaching, a student club and leading orientation teams — technical depth paired with how it lands for people.",
      logos: ["scds", "ntu", "sfa"],
    },
    {
      // Where the story arrives. Only what the Apple record allows (experience.ts privacy note): the employer,
      // the engagement, place, dates and her one-sentence public summary.
      id: "now",
      kicker: "06 — Now",
      title: "AI/ML evaluation and data science at Apple.",
      body: "A contract role in Singapore since September 2026 — with a focus on assessing the quality, reliability and performance of AI-driven systems.",
      logos: ["apple"],
    },
  ],

  // Impact metrics — each pinned to its exact original context and the project it came from (→ projects.ts).
  // No company-wide claims.
  impact: [
    {
      value: "35%",
      label: "lower peak GPU memory",
      context: "Panasonic R&D — after profiling a production out-of-memory failure",
      logoKey: "panasonic",
      project: "llm-evaluation-panasonic",
    },
    {
      value: "99.8%",
      label: "character accuracy, live line",
      context: "Inspiraz — YOLOv8 OCR on printed production labels",
      logoKey: "inspiraz",
      project: "production-ocr",
    },
    {
      value: "60%",
      label: "less QA preparation time",
      context: "DXC Technology — a Java tool that auto-generated test-case matrices",
      logoKey: "dxc",
      project: "dxc-qa-automation",
    },
    {
      value: "32K–128K",
      label: "context lengths evaluated",
      context: "Panasonic R&D — LLaMA 3.1 vs Qwen2 evaluation framework",
      logoKey: "panasonic",
      project: "llm-evaluation-panasonic",
    },
    {
      value: "577",
      label: "complexes · 10-fold GroupKFold",
      context: "AAPred — leakage-aware evaluation by PDB identity",
      logoKey: "ccds",
      project: "aapred",
    },
    {
      value: "50%",
      label: "less manual inspection time",
      context: "Inspiraz — OCR replacing manual QA checks on the line",
      logoKey: "inspiraz",
      project: "production-ocr",
    },
    {
      value: "30%",
      label: "fewer support tickets",
      context: "DXC Technology — an ID-mapping service with Excel export",
      logoKey: "dxc",
      project: "dxc-qa-automation",
    },
    {
      value: "N = 3,148",
      label: "national survey respondents",
      context: "Singapore Food Study — with the Singapore Food Agency",
      logoKey: "sfa",
      project: "human-centred-food-research",
    },
  ],

  // Public, professional dimensions only — no private/family/medical/financial.
  // Verified copy: the source for the Leadership story's "Head Student Ambassador" line (/experience).
  // Shown on /about ("Beyond the work"); restored 6 Nov from the 1 Nov copy — no item dropped.
  human: [
    {
      title: "Research across disciplines",
      body: "Contributed to the national Singapore Food Study (N = 3,148) — regression, sentiment analysis, implicit-association and eye-tracking work feeding into food-security policy briefs.",
    },
    {
      title: "Communication coaching",
      body: "Peer communication coach at NTU's Language & Communication Centre, and a longtime tutor — helping people explain technical ideas clearly.",
    },
    {
      title: "Leading teams",
      body: "Chief Group Leader for a university orientation programme: led 30+ group leaders and facilitators across 150+ participants. Head Student Ambassador for campus tours and delegations.",
    },
    {
      title: "Multilingual",
      body: "Works across English, Tamil and Hindi (native), with professional French — useful in research with non-English-speaking participants.",
    },
  ],

  // Beyond the work — 28 Sep résumé + LinkedIn (17 Oct) agree.
  tutoring: {
    title: "Founder, Erudite Assist",
    body: "A self-run e-tutoring service: 300+ hours of personalised instruction to 50+ IGCSE students across six subjects.",
  },

  contact: {
    headline: "Let's build something meaningful.",
    body: "Interested in rigorous AI evaluation, thoughtful engineering, or research collaboration? I'd love to hear from you.",
  },
} as const;

export type Profile = typeof profile;
