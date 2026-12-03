/**
 * The intelligence map — verified skills only (profile.skills, each case
 * study's technologies, and what each role's own summary evidences), each
 * linked to the projects where it was actually used. Roles link to skills from
 * their side (src/content/experience.ts → `skills`). No proficiency scores: a
 * link means "used in this verified work".
 */

export type Domain = { id: string; label: string; color: string; blurb: string };
export type Skill = { id: string; label: string; domain: string; projects: string[] };

export const domains: Domain[] = [
  {
    id: "eval",
    label: "AI evaluation",
    color: "#3b82ff",
    blurb: "Deciding whether a model really works — under realistic conditions, with protocols that can't quietly leak.",
  },
  {
    id: "ml",
    label: "Machine learning",
    color: "#9b6bff",
    blurb: "Training and validating models so a strong number means generalisation, not memorisation.",
  },
  {
    id: "dl",
    label: "Deep learning research",
    color: "#e07bff",
    blurb: "Multimodal architectures for antibody–antigen binding: language models, graphs and state-space models.",
  },
  {
    id: "cv",
    label: "Computer vision",
    color: "#19c3d6",
    blurb: "Detection and OCR that hold up on a live production line, with errors read per class.",
  },
  {
    id: "data",
    label: "Data & human research",
    color: "#ff8a4c",
    blurb: "Quantitative and behavioural methods — surveys, sentiment, implicit measures and geospatial data.",
  },
  {
    id: "eng",
    label: "Software engineering",
    color: "#35d07f",
    blurb: "APIs, dashboards, tooling and deployment that other people can run and maintain.",
  },
  {
    id: "lead",
    label: "Leadership & communication",
    color: "#ffc23d",
    blurb: "Leading teams, coaching people to explain technical ideas, and running events safely.",
  },
];

export const skills: Skill[] = [
  // AI evaluation
  { id: "ml-eval", label: "AI/ML evaluation", domain: "eval", projects: ["llm-evaluation-panasonic", "aapred", "production-ocr"] },
  { id: "llm-eval", label: "LLM evaluation", domain: "eval", projects: ["llm-evaluation-panasonic"] },
  { id: "rag-eval", label: "RAG evaluation", domain: "eval", projects: ["llm-evaluation-panasonic"] },
  { id: "long-context", label: "Long-context testing", domain: "eval", projects: ["llm-evaluation-panasonic"] },
  { id: "percentiles", label: "Latency percentiles", domain: "eval", projects: ["llm-evaluation-panasonic"] },
  { id: "failure", label: "Failure analysis", domain: "eval", projects: ["llm-evaluation-panasonic", "production-ocr", "aapred"] },
  { id: "leakage", label: "Leakage-aware benchmarks", domain: "eval", projects: ["aapred"] },
  { id: "repro", label: "Reproducibility", domain: "eval", projects: ["aapred"] },
  // Machine learning
  { id: "pytorch", label: "PyTorch", domain: "ml", projects: ["aapred", "production-ocr"] },
  { id: "transformers", label: "Transformers", domain: "ml", projects: ["llm-evaluation-panasonic"] },
  { id: "lora", label: "LoRA / PEFT", domain: "ml", projects: [] },
  { id: "groupkfold", label: "Grouped cross-validation", domain: "ml", projects: ["aapred"] },
  { id: "statistics", label: "Statistical modelling", domain: "ml", projects: ["human-centred-food-research"] },
  { id: "data-science", label: "Data science", domain: "data", projects: ["human-centred-food-research"] },
  // Deep learning research
  { id: "esm2", label: "Protein language models (ESM-2)", domain: "dl", projects: ["aapred"] },
  { id: "gnn", label: "Graph neural networks", domain: "dl", projects: ["aapred"] },
  { id: "mamba", label: "State-space models (Mamba)", domain: "dl", projects: ["aapred"] },
  { id: "xattn", label: "Cross-attention fusion", domain: "dl", projects: ["aapred"] },
  // Computer vision
  { id: "yolo", label: "YOLOv8", domain: "cv", projects: ["production-ocr", "llm-evaluation-panasonic"] },
  { id: "ocr", label: "OCR", domain: "cv", projects: ["production-ocr"] },
  { id: "gan", label: "GAN augmentation", domain: "cv", projects: ["production-ocr"] },
  { id: "per-class", label: "Per-class error analysis", domain: "cv", projects: ["production-ocr"] },
  { id: "3d-vision", label: "3D vision & sensing", domain: "cv", projects: [] },
  // Data & human research
  { id: "regression", label: "Regression modelling", domain: "data", projects: ["human-centred-food-research"] },
  { id: "sentiment", label: "Sentiment analysis", domain: "data", projects: ["human-centred-food-research"] },
  { id: "iat", label: "Implicit-association testing", domain: "data", projects: ["human-centred-food-research"] },
  { id: "eye-tracking", label: "Eye-tracking", domain: "data", projects: ["human-centred-food-research"] },
  { id: "geospatial", label: "Geospatial dashboards", domain: "data", projects: ["climate-risk-dashboard"] },
  // Software engineering
  { id: "fastapi", label: "FastAPI", domain: "eng", projects: ["llm-evaluation-panasonic"] },
  { id: "docker", label: "Docker", domain: "eng", projects: ["llm-evaluation-panasonic", "climate-risk-dashboard"] },
  { id: "redis", label: "Redis", domain: "eng", projects: ["llm-evaluation-panasonic"] },
  { id: "gpu", label: "GPU profiling", domain: "eng", projects: ["llm-evaluation-panasonic"] },
  { id: "react", label: "React", domain: "eng", projects: ["climate-risk-dashboard"] },
  { id: "rails", label: "Ruby on Rails", domain: "eng", projects: ["climate-risk-dashboard"] },
  { id: "azure", label: "Azure", domain: "eng", projects: ["climate-risk-dashboard"] },
  { id: "java", label: "Java", domain: "eng", projects: ["dxc-qa-automation"] },
  { id: "poi", label: "Apache POI", domain: "eng", projects: ["dxc-qa-automation"] },
  { id: "test-automation", label: "Test automation", domain: "eng", projects: ["dxc-qa-automation"] },
  { id: "llm-api", label: "LLM APIs (Perplexity)", domain: "eng", projects: ["lisa-sales-ai"] },
  { id: "deploy", label: "Vercel · Railway · Supabase", domain: "eng", projects: ["lisa-sales-ai"] },
  { id: "typescript", label: "TypeScript", domain: "eng", projects: [] },
  { id: "postgres", label: "PostgreSQL", domain: "eng", projects: [] },
  { id: "cicd", label: "CI/CD", domain: "eng", projects: [] },
  { id: "robotics", label: "Robotics software", domain: "eng", projects: [] },
  // Leadership & communication
  { id: "team-leadership", label: "Team leadership", domain: "lead", projects: ["lisa-sales-ai"] },
  { id: "communication", label: "Technical communication", domain: "lead", projects: [] },
  { id: "mentoring", label: "Coaching & tutoring", domain: "lead", projects: [] },
  { id: "event-ops", label: "Event operations & safety", domain: "lead", projects: [] },
  { id: "content-design", label: "Content & event design", domain: "lead", projects: [] },
];

export const skillById = (id: string) => skills.find((s) => s.id === id);

export const domainById = (id: string) => domains.find((d) => d.id === id)!;
