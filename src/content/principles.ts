/**
 * The through-line, as data: five evaluation principles, each evidenced in the
 * two projects from their own verified text (projects.ts / profile.ts). Where a
 * principle shows up in only one project, the other side says so — nothing is
 * stretched to make the pair symmetrical.
 */

import { profile } from "@/content/profile";

export type PrincipleId = "define" | "fair" | "leak" | "tail" | "repro";

export type Principle = {
  id: PrincipleId;
  title: string;
  /** Evidence at Panasonic R&D (LLM evaluation), or null where it wasn't the point. */
  panasonic: string | null;
  /** Evidence in AAPred (NTU final-year project). */
  aapred: string;
};

export const PRINCIPLES: Principle[] = [
  {
    id: "define",
    title: "Decide what “good” means first",
    panasonic:
      "Quality, factual adherence and instruction-following sat next to latency percentiles, throughput and GPU memory — a slightly better model that's far slower isn't better for production.",
    aapred: "The target was binding free energy, judged by RMSE and Pearson correlation and benchmarked against baselines.",
  },
  {
    id: "fair",
    title: "Compare like with like",
    panasonic: "Both models ran under matched conditions, so a difference could be attributed to the model.",
    aapred: "The protocol paired leakage-aware grouped cross-validation with baseline benchmarking.",
  },
  {
    id: "leak",
    title: "Don't let the test leak",
    panasonic: null,
    aapred:
      "10-fold GroupKFold by PDB identity, so related complexes never sit on both sides of a split. GEPBind later added antigen-cluster-aware splitting and an independent holdout.",
  },
  {
    id: "tail",
    title: "Look past the average",
    panasonic: "Latency as P50 / P95 / P99, and RAG failures separated into retrieval vs. generation.",
    aapred: "Residual and variance analysis — results carry their spread across folds: 1.824 ± 0.139 kcal/mol RMSE.",
  },
  {
    id: "repro",
    title: "Make it reproducible",
    panasonic: "Frontier research — SlimInfer, CODI and Qualcomm on-device deployment — was reproduced to test production feasibility.",
    aapred: "Commands, hyperparameters and caveats were documented with the protocol.",
  },
];

/** Her own words for what joins the two (profile.introBody). */
export const THROUGH_LINE = profile.introBody[2];
