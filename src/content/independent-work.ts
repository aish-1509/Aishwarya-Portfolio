export const answerEvaluator = {
  repo: "deriv-onlinehands-on-assessment",
  name: "AI answer evaluation API",
  origin: "Public coding assessment",
  tags: ["AI/ML", "LLM", "Engineering"],
  href: "/work/ai-evaluation-api",
  method: "A FastAPI endpoint and a command-line tool share the same deterministic text scorer.",
  result: "The four-item sample averaged 0.45, including one exact match",
  limit: "Token overlap can reward contradictions and penalise equally valid answers.",
};

export const independentWork = [
  answerEvaluator,
  { origin: "Public engineering project", tags: ["Computer vision", "Engineering"], href: null, repo: "person-attribute-recognition-convnext", name: "Pedestrian attribute recognition", method: "A shared ConvNeXt encoder predicts six attributes. Group-aware splits keep the same pedestrian out of both train and test.", result: "0.83 test mean macro-F1", limit: "A result on this evaluation set. Performance can vary with the attribute and camera conditions." },
  { origin: "Public coding assessment", tags: ["Computer vision", "Engineering"], href: "/work/point-cloud", repo: "augmentus-point-cloud", name: "3D point-cloud processing", method: "An Open3D pipeline for Euclidean clustering, registration and reconstruction, with repeatable tests for the processing stages.", result: "19 passing tests in the documented release", limit: "The tests cover the published pipeline. They do not establish accuracy on every sensor or scene." },
  { origin: "Public team project", tags: ["AI/ML"], href: null, repo: "writing-quality-ensemble", name: "Writing quality from keystroke logs", method: "On a five-person team, I explored the interaction data and evaluated Ridge and Lasso baselines for the final ensemble.", result: "Top 9.3% on the public leaderboard", limit: "The ranking is the team ensemble’s public score. It is not an individual model score." },
];
