/**
 * Career & leadership timeline — verified from the LinkedIn export and résumés
 * (see docs/CONTENT_VERIFICATION.md). Newest first: the current role leads.
 *
 * PRIVACY: The Apple entry is limited to employer, engagement (a contract
 * role — never presented as permanent employment; the agency is never named),
 * title, location, dates and the one-sentence public summary Aishwarya supplied
 * (6 Nov 2026). No assignments, systems, teams, products, datasets, methods or
 * results are described or inferred. All other entries use publicly shareable,
 * high-level summaries.
 *
 * `skills` (→ src/content/skills.ts) are only those evidenced by the role's own
 * summary or by the case study that came from it.
 */

export type Role = {
  /** Stable id — anchors (#chapter-…) and cross-links. */
  id: string;
  org: string;
  title: string;
  location: string;
  period: string;
  logoKey: string; // → src/content/logos.ts
  kind: "work" | "leadership";
  /** Lane on the career map. */
  lane: "industry" | "research" | "leadership";
  /** Machine-readable months for the career map (same records as `period`); end null = present. */
  start: string;
  end: string | null;
  /** The case study that came from this role, if any (→ src/content/projects.ts). */
  project?: string;
  /** How the role is engaged, when it isn't direct employment. */
  engagement?: string;
  summary?: string;
  tags?: string[];
  /** Verified skills used in this role (→ src/content/skills.ts). */
  skills: string[];
  confidential?: boolean;
};

export const experience: Role[] = [
  {
    id: "apple",
    org: "Apple",
    title: "Data Scientist, AI/ML & LLM Evaluation",
    engagement: "Contract role",
    location: "Singapore",
    period: "Sep 2026 – Present",
    logoKey: "apple",
    kind: "work",
    lane: "industry",
    start: "2026-09",
    end: null,
    // Aishwarya's own public wording — nothing beyond it (see privacy note above).
    summary:
      "Working in AI/ML evaluation and data science, with a focus on assessing the quality, reliability, and performance of AI-driven systems.",
    tags: ["AI/ML evaluation", "Data science"],
    skills: ["ml-eval", "data-science"],
    confidential: true,
  },
  {
    id: "augmentus",
    org: "Augmentus Robotics",
    title: "Software Developer, Perception Team",
    location: "Singapore",
    period: "Jul 2026",
    logoKey: "augmentus",
    kind: "work",
    lane: "industry",
    start: "2026-07",
    end: "2026-07",
    summary:
      "Robotics software, 3D vision, CI/CD and developer tooling — including release-pipeline parity, rotary-calibration and 3D-sensing workflows, and integration setup for industrial scanning systems. Delivered through Jira, source control and engineering review.",
    tags: ["Robotics", "3D vision", "CI/CD"],
    skills: ["robotics", "3d-vision", "cicd"],
  },
  {
    id: "panasonic",
    org: "Panasonic R&D Center Singapore",
    title: "Generative AI Engineer Intern",
    location: "Singapore",
    period: "Dec 2025 – Jun 2026",
    logoKey: "panasonic",
    kind: "work",
    lane: "industry",
    start: "2025-12",
    end: "2026-06",
    project: "llm-evaluation-panasonic",
    summary:
      "Designed an LLM evaluation framework (LLaMA 3.1 vs Qwen2, 32K–128K context), evaluated RAG pipelines by failure mode, reproduced efficient-inference research, and built a production YOLOv8 inference API — cutting peak GPU memory by 35%.",
    tags: ["LLM evaluation", "RAG", "FastAPI", "GPU profiling"],
    skills: ["ml-eval", "llm-eval", "rag-eval", "long-context", "percentiles", "failure", "transformers", "yolo", "fastapi", "docker", "redis", "gpu"],
  },
  {
    id: "ccds-research",
    org: "NTU College of Computing & Data Science",
    title: "Undergraduate Research Assistant",
    location: "Singapore",
    period: "Apr 2025 – Jun 2026",
    logoKey: "ccds",
    kind: "work",
    lane: "research",
    start: "2025-04",
    end: "2026-06",
    project: "aapred",
    summary:
      "Completed AAPred, a multimodal deep-learning system for antibody–antigen binding affinity with leakage-aware evaluation (graded A). Work developed into the co-authored GEPBind manuscript submitted to ECCB 2026.",
    tags: ["Deep learning", "Protein ML", "Evaluation"],
    skills: ["ml-eval", "leakage", "repro", "failure", "pytorch", "groupkfold", "esm2", "gnn", "mamba", "xattn"],
  },
  {
    id: "misumi",
    org: "Misumi Kaizen OÜ Group (NTU Venture)",
    title: "Student Co-Lead, LISA 1.0 Sales AI MVP",
    location: "Singapore",
    period: "Aug 2025 – Nov 2025",
    logoKey: "misumi",
    kind: "work",
    lane: "industry",
    start: "2025-08",
    end: "2025-11",
    project: "lisa-sales-ai",
    summary:
      "Co-led a student venture team building LISA 1.0, a Singapore-focused sales-AI MVP — workflow design, prototype, testing and documentation on a lightweight deployed stack.",
    tags: ["Product", "MVP", "Team lead"],
    skills: ["llm-api", "deploy", "team-leadership"],
  },
  {
    id: "dxc",
    org: "DXC Technology",
    title: "Software Engineering Intern",
    location: "Singapore",
    period: "May 2025 – Sep 2025",
    logoKey: "dxc",
    kind: "work",
    lane: "industry",
    start: "2025-05",
    end: "2025-09",
    project: "dxc-qa-automation",
    summary:
      "Built engineering tools for a government system — a test-case generator (−60% QA prep time), an ID-mapping service (−30% support tickets) and an onboarding-friendly CRUD app — and standardised QA workflows across three teams.",
    tags: ["Java", "QA automation", "Tooling"],
    skills: ["java", "poi", "test-automation"],
  },
  {
    id: "eos",
    org: "Earth Observatory of Singapore · NTU",
    title: "Research Assistant, Full-Stack Web Development",
    location: "Singapore",
    period: "Jul 2025 – Aug 2025",
    logoKey: "eos",
    kind: "work",
    lane: "research",
    start: "2025-07",
    end: "2025-08",
    project: "climate-risk-dashboard",
    summary:
      "Built a climate-risk analytics dashboard (React, interactive maps, geospatial drill-downs), designed REST contracts with a Rails team, and containerised the environment for dev/prod parity.",
    tags: ["React", "Ruby on Rails", "Azure", "Docker"],
    skills: ["geospatial", "react", "rails", "azure", "docker"],
  },
  {
    id: "wkw",
    org: "Wee Kim Wee School of Communication & Information · NTU",
    title: "Research Assistant, Singapore Food Agency Study",
    location: "Singapore",
    period: "May 2025 – Aug 2025",
    logoKey: "wkw",
    kind: "work",
    lane: "research",
    start: "2025-05",
    end: "2025-08",
    project: "human-centred-food-research",
    summary:
      "Contributed to the national Singapore Food Study (N = 3,148) with the Singapore Food Agency — regression, sentiment analysis, implicit-association and eye-tracking work feeding Singapore's '30 by 30' food-security policy.",
    tags: ["Research", "Statistics", "Behavioural"],
    skills: ["data-science", "statistics", "regression", "sentiment", "iat", "eye-tracking"],
  },
  {
    id: "inspiraz",
    org: "Inspiraz Technology (VizCam)",
    title: "Deep Learning Engineer Intern",
    location: "Singapore",
    period: "Dec 2024 – Feb 2025",
    logoKey: "inspiraz",
    kind: "work",
    lane: "industry",
    start: "2024-12",
    end: "2025-02",
    project: "production-ocr",
    summary:
      "Deployed a YOLOv8 defect-detection and OCR pipeline on a live production line at 99.8% character accuracy on printed labels — replacing manual QA checks and cutting inspection time by 50% — with GAN-based augmentation and per-class error analysis.",
    tags: ["Computer vision", "OCR", "PyTorch"],
    skills: ["ml-eval", "yolo", "ocr", "gan", "per-class", "failure", "pytorch"],
  },
  {
    id: "schaeffler",
    org: "Schaeffler Hub for Advanced Research",
    title: "Embedded Engineering Intern",
    location: "Singapore",
    period: "May 2024 – Aug 2024",
    logoKey: "schaeffler",
    kind: "work",
    lane: "industry",
    start: "2024-05",
    end: "2024-08",
    summary: "Developed and hardware-tested embedded C for industrial sensors.",
    tags: ["Embedded C", "Industrial sensors"],
    skills: [],
  },
  {
    id: "lcc",
    org: "NTU — Language & Communication Centre",
    title: "Peer Tutoring — Communication Coach",
    location: "Singapore",
    period: "May 2025 – Aug 2025",
    logoKey: "lcc",
    kind: "leadership",
    lane: "leadership",
    start: "2025-05",
    end: "2025-08",
    summary:
      "Coached fellow students on communicating technical ideas clearly and confidently.",
    tags: ["Communication", "Mentorship"],
    skills: ["communication", "mentoring"],
  },
  {
    id: "scds",
    org: "NTU Students' Computing & Data Science Club",
    title: "Publicity & Publications Committee",
    location: "Singapore",
    period: "Aug 2022 – Jul 2025",
    logoKey: "scds",
    kind: "leadership",
    lane: "leadership",
    start: "2022-08",
    end: "2025-07",
    summary:
      "Three years of social-media content, video highlights and event design for the computing school's student club — and Head of Safety for the SCDS Transitional Orientation Programme (TOP) 2025.",
    tags: ["Content", "Events", "Safety lead"],
    skills: ["content-design", "event-ops"],
  },
  {
    id: "ccds-orientation",
    org: "NTU College of Computing & Data Science",
    title: "Chief Group Leader — Orientation Programme",
    location: "Singapore",
    period: "2022 – 2023",
    logoKey: "ccds",
    kind: "leadership",
    lane: "leadership",
    start: "2022-08",
    end: "2023-09",
    summary:
      "Led 30+ group leaders and facilitators across 150+ participants for Camp Interstellar, a multi-day orientation programme — logistics, safety oversight and faculty engagement.",
    tags: ["Leadership", "Operations"],
    skills: ["team-leadership", "event-ops"],
  },
];
