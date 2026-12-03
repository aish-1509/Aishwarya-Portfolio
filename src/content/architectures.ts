/**
 * Architectures for the exploded diagrams on case-study pages. Every part and
 * detail is lifted from that case study's own verified text (projects.ts);
 * wires are drawn only where the text states the connection. Where the source
 * names a component without saying how it connects (e.g. Redis, Azure, the
 * LISA hosting stack), it appears without an invented wire — or not at all.
 */

export type Part = { id: string; label: string; sub?: string; detail: string };
export type Layer = { id: string; label: string; parts: Part[] };
export type Architecture = { id: string; title: string; layers: Layer[]; wires: [string, string][] };

export const architectures: Record<string, Architecture[]> = {
  aapred: [
    {
      id: "model",
      title: "The model",
      layers: [
        {
          id: "data",
          label: "Data",
          parts: [{ id: "sabdab", label: "SAbDab", sub: "577 complexes", detail: "577 antibody–antigen complexes from SAbDab — the set the model is trained and evaluated on." }],
        },
        {
          id: "repr",
          label: "Representations",
          parts: [
            { id: "seq", label: "Sequence", sub: "ESM-2 · 650M", detail: "Frozen 650M-parameter ESM-2 protein-language embeddings capture evolutionary and contextual signal per residue." },
            { id: "struct", label: "Structure", sub: "GatedGCN + Mamba", detail: "Residue-level Cα graphs processed by GatedGCN for local message passing, with a Mamba selective state-space module for long-range global context." },
            { id: "phys", label: "Physicochemistry", sub: "AAindex · PCA", detail: "AAindex descriptors reduced by PCA, encoding amino-acid properties the first two branches don't directly see." },
          ],
        },
        {
          id: "fusion",
          label: "Fusion",
          parts: [{ id: "xattn", label: "Cross-attention", sub: "sequence ⇄ structure", detail: "Cross-attention fuses the sequence and structure branches, so the model can weight structural context against sequence context rather than concatenating blindly." }],
        },
        {
          id: "head",
          label: "Prediction",
          parts: [{ id: "reg", label: "Regression head", sub: "binding free energy", detail: "Predicts antibody–antigen binding free energy from the three representation branches." }],
        },
        {
          id: "eval",
          label: "Evaluation",
          parts: [{ id: "gkf", label: "10-fold GroupKFold", sub: "by PDB identity", detail: "Leakage-aware: folds are grouped by PDB identity, so related complexes never sit on both sides of a split. 1.824 ± 0.139 kcal/mol RMSE · Pearson 0.507 ± 0.078." }],
        },
      ],
      wires: [
        ["sabdab", "seq"],
        ["sabdab", "struct"],
        ["sabdab", "phys"],
        ["seq", "xattn"],
        ["struct", "xattn"],
        ["xattn", "reg"],
        ["phys", "reg"],
        ["reg", "gkf"],
      ],
    },
  ],
  "llm-evaluation-panasonic": [
    {
      id: "framework",
      title: "Evaluation framework",
      layers: [
        {
          id: "models",
          label: "Models",
          parts: [
            { id: "llama", label: "LLaMA 3.1", detail: "Run under matched conditions with Qwen2, so differences were attributable." },
            { id: "qwen", label: "Qwen2", detail: "Run under matched conditions with LLaMA 3.1, so differences were attributable." },
          ],
        },
        {
          id: "conditions",
          label: "Conditions",
          parts: [
            { id: "ctx", label: "Long context", sub: "32K–128K", detail: "Both models compared across 32K–128K context lengths." },
            { id: "rag", label: "RAG pipelines", detail: "Evaluated on retrieval quality, context utilisation and hallucination behaviour." },
          ],
        },
        {
          id: "metrics",
          label: "Metrics",
          parts: [
            { id: "quality", label: "Quality", sub: "adherence · instructions", detail: "Quality, factual adherence and instruction-following — measured next to systems metrics, because a slightly better but far slower model isn't better for production." },
            { id: "systems", label: "Systems", sub: "P50/P95/P99 · memory", detail: "Latency as P50 / P95 / P99 percentiles rather than an average, plus throughput and GPU memory." },
          ],
        },
        {
          id: "diagnosis",
          label: "Diagnosis",
          parts: [{ id: "attr", label: "Failure attribution", sub: "retrieval vs generation", detail: "A wrong RAG answer can come from bad retrieval or from a model ignoring good context — measured apart, because one number hides the fix." }],
        },
      ],
      wires: [
        ["llama", "ctx"],
        ["qwen", "ctx"],
        ["llama", "rag"],
        ["qwen", "rag"],
        ["ctx", "quality"],
        ["ctx", "systems"],
        ["rag", "quality"],
        ["rag", "attr"],
      ],
    },
    {
      id: "api",
      title: "Inference API",
      layers: [
        { id: "pack", label: "Packaging", parts: [{ id: "docker", label: "Docker", detail: "The service ships as a container." }] },
        {
          id: "model",
          label: "Model",
          parts: [{ id: "yolo", label: "YOLOv8", sub: "on GPU", detail: "A GPU out-of-memory failure was diagnosed and fixed — cutting peak GPU utilisation by 35%." }],
        },
        {
          id: "service",
          label: "Service",
          parts: [
            { id: "fastapi", label: "FastAPI", detail: "The production inference API in front of the model." },
            { id: "redis", label: "Redis", detail: "Part of the service stack." },
            { id: "audit", label: "SQL audit log", detail: "Audit logging for full observability, so other engineers can maintain it." },
          ],
        },
      ],
      wires: [
        ["docker", "yolo"],
        ["yolo", "fastapi"],
        ["fastapi", "audit"],
      ],
    },
  ],
  "production-ocr": [
    {
      id: "pipeline",
      title: "The pipeline",
      layers: [
        {
          id: "data",
          label: "Data",
          parts: [
            { id: "images", label: "6,444 images", sub: "43 classes", detail: "Training images across 43 character classes." },
            { id: "tools", label: "Labelling tools", detail: "Image labelling, training and validation tools, built for the work." },
          ],
        },
        {
          id: "aug",
          label: "Training",
          parts: [{ id: "gan", label: "GAN augmentation", sub: "automated PyTorch", detail: "GAN-based augmentation broadened the training data; automated PyTorch training cut model iteration time by 40%." }],
        },
        {
          id: "model",
          label: "Model",
          parts: [{ id: "yolo", label: "YOLOv8 OCR", sub: "Character detection", detail: "Every character is its own class, so each character on a label is located and read in a single pass. The detector distinguishes 43 character classes." }],
        },
        {
          id: "analysis",
          label: "Analysis",
          parts: [{ id: "perclass", label: "Per-class errors", detail: "Per-class error analysis traced false negatives back to specific characters — every class inspected on its own, not hidden in one accuracy number." }],
        },
        {
          id: "line",
          label: "Production",
          parts: [{ id: "live", label: "Live line", sub: "99.8% accuracy", detail: "Deployed on a live production line at 99.8% character accuracy on printed labels, replacing manual QA checks and cutting inspection time by 50%." }],
        },
      ],
      wires: [
        ["images", "gan"],
        ["tools", "gan"],
        ["gan", "yolo"],
        ["yolo", "perclass"],
        ["perclass", "live"],
      ],
    },
  ],
  "climate-risk-dashboard": [
    {
      id: "stack",
      title: "The stack",
      layers: [
        { id: "env", label: "Environment", parts: [{ id: "compose", label: "Docker Compose", sub: "dev/prod parity", detail: "The full dev environment — React, the Rails API and the database — containerised for consistent dev/prod parity and fast onboarding." }] },
        {
          id: "backend",
          label: "Backend",
          parts: [
            { id: "db", label: "Database", detail: "Part of the containerised stack." },
            { id: "rails", label: "Rails API", detail: "Built by the backend team; the REST contracts were designed together." },
          ],
        },
        { id: "contract", label: "Contract", parts: [{ id: "rest", label: "REST contracts", detail: "Designed with the Rails team; client-side caching and memoisation reduced redundant API calls." }] },
        { id: "front", label: "Front end", parts: [{ id: "react", label: "React dashboard", sub: "maps · drill-downs", detail: "Interactive maps, trend charts and geospatial drill-downs; code-splitting kept the bundle small." }] },
        { id: "quality", label: "Quality", parts: [{ id: "checks", label: "Checks & runbook", detail: "Lighthouse performance checks, unit tests on critical components, and a contributor runbook for the ongoing team." }] },
      ],
      wires: [
        ["compose", "rails"],
        ["compose", "db"],
        ["rails", "rest"],
        ["rest", "react"],
        ["react", "checks"],
      ],
    },
  ],
  "dxc-qa-automation": [
    {
      id: "tools",
      title: "The tools",
      layers: [
        { id: "inputs", label: "Inputs", parts: [{ id: "reqs", label: "Requirements", detail: "Requirements documents — the source every generated test case traces back to." }] },
        {
          id: "tools",
          label: "Tools",
          parts: [
            { id: "gen", label: "Test-case generator", sub: "Java", detail: "Auto-generates test-case matrices from requirements documents — cutting QA preparation time by 60%." },
            { id: "map", label: "ID-mapping service", sub: "Apache POI", detail: "Excel export with Apache POI eliminated manual-matching errors and reduced support tickets by 30%." },
            { id: "crud", label: "CRUD app", sub: "Swing", detail: "Inline onboarding guides so new users were productive in under an hour." },
          ],
        },
        { id: "practice", label: "Practice", parts: [{ id: "qa", label: "QA workflows", sub: "3 teams", detail: "Standardised QA workflows and traceability documentation across three engineering teams." }] },
      ],
      wires: [
        ["reqs", "gen"],
        ["gen", "qa"],
      ],
    },
  ],
  "lisa-sales-ai": [
    {
      id: "mvp",
      title: "The MVP",
      layers: [
        { id: "workflow", label: "Workflow", parts: [{ id: "flow", label: "Workflow design", detail: "MVP workflow design for LISA 1.0, a Singapore-focused sales-AI prototype." }] },
        { id: "ai", label: "Language model", parts: [{ id: "pplx", label: "Perplexity AI API", detail: "The language-model API the prototype was built on." }] },
        {
          id: "stack",
          label: "Deployed stack",
          parts: [
            { id: "vercel", label: "Vercel", detail: "Part of the lightweight deployed stack used to validate the workflow." },
            { id: "railway", label: "Railway", detail: "Part of the lightweight deployed stack used to validate the workflow." },
            { id: "supabase", label: "Supabase", detail: "Part of the lightweight deployed stack used to validate the workflow." },
          ],
        },
        { id: "review", label: "Review", parts: [{ id: "docs", label: "Testing & docs", detail: "Prototype testing, documentation, GitHub artefacts and the final presentation materials for project review." }] },
      ],
      wires: [["flow", "pplx"]],
    },
  ],
  "human-centred-food-research": [
    {
      id: "triangulation",
      title: "Triangulation",
      layers: [
        {
          id: "signals",
          label: "Signals",
          parts: [
            { id: "survey", label: "Survey", sub: "N = 3,148", detail: "A national survey of 3,148 respondents." },
            { id: "ads", label: "100 food ads", detail: "Thematic analysis of 100 food advertisements." },
            { id: "social", label: "Social media", sub: "6 platforms", detail: "Social-media analytics across X, Instagram, Facebook, Reddit, YouTube and TikTok." },
          ],
        },
        {
          id: "methods",
          label: "Methods",
          parts: [
            { id: "reg", label: "Regression", detail: "Regression modelling." },
            { id: "sent", label: "Sentiment", detail: "Sentiment analysis." },
            { id: "iat", label: "IAT", detail: "Implicit-association testing — drivers people can't self-report." },
            { id: "eye", label: "Eye-tracking", detail: "Eye-tracking — attention people can't self-report." },
          ],
        },
        { id: "insight", label: "Insight", parts: [{ id: "drivers", label: "Subconscious drivers", detail: "Drivers of alternative-protein acceptance, triangulated across survey, social-media and implicit measures." }] },
        { id: "impact", label: "Impact", parts: [{ id: "sfa", label: "SFA briefs", sub: "'30 by 30'", detail: "Executive briefs, research posters and stakeholder presentations for the Singapore Food Agency, feeding into Singapore's '30 by 30' food-security policy." }] },
      ],
      wires: [
        ["survey", "reg"],
        ["social", "sent"],
        ["reg", "drivers"],
        ["sent", "drivers"],
        ["iat", "drivers"],
        ["eye", "drivers"],
        ["drivers", "sfa"],
      ],
    },
  ],
};
