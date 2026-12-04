/**
 * The opening's index — the three roles, each with one verified line and where
 * its evidence lives (the same sentences the earlier hero's identities used;
 * profile.roles for the names). The Apple mention states the engagement — a
 * contract role; the agency is never named.
 */

import { profile } from "@/content/profile";
import { experience } from "@/content/experience";

const [EVAL, DS, RESEARCH] = profile.roles; // "AI/ML Evaluation Engineer", "Data Scientist", "AI/LLM Researcher"
const apple = experience.find((r) => r.id === "apple")!;

export type Role = { id: string; label: string; line: string; href: string; cta: string };

export const ROLES: Role[] = [
  {
    id: "eval",
    label: EVAL,
    line: "LLM evaluation at Panasonic R&D; now AI/ML evaluation at Apple, in a contract role.",
    href: "/lab/instruments#proof",
    cta: "Use the evaluation lab",
  },
  {
    id: "ds",
    label: DS,
    line: "Regression, sentiment and implicit-association analysis for the national Singapore Food Study (N = 3,148).",
    href: "/work/human-centred-food-research",
    cta: "Food research case study",
  },
  {
    id: "research",
    label: RESEARCH,
    line: "AAPred: multimodal deep learning for antibody–antigen binding, built around leakage-aware evaluation — co-author on GEPBind (manuscript submitted to ECCB 2026).",
    href: "/work/aapred",
    cta: "AAPred case study",
  },
];

export const NOW = { title: apple.title, org: "Apple", engagement: apple.engagement ?? "", location: apple.location };
