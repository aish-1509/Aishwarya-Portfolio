/**
 * What the name can become. Click it (or "Retrain") and the model retrains
 * itself as the next one: her roles, in her own words — profile.roles, then
 * the Panasonic and Augmentus titles from experience.ts — and back to her
 * name. Each carries its own light for both themes, one verified sentence and
 * where its evidence lives. The Apple mention states the engagement (a
 * contract role; the agency is never named).
 */

import { profile } from "@/content/profile";
import { palette, type Palette } from "@/components/hero/name-model";

export type IdentityId = "name" | "eval" | "ds" | "research" | "llm" | "sw";

export type Identity = {
  id: IdentityId;
  /** As announced and shown in the training readout. */
  label: string;
  /** The two lines it is written on — alternatives in order of preference (the first that fits well wins). */
  lines: [string, string][];
  light: Palette; // points of light on the night theme
  ink: Palette; // ink on ivory
  line?: string;
  link?: { label: string; href: string };
};

const [EVAL, DS, RESEARCH] = profile.roles; // "AI/ML Evaluation Engineer", "Data Scientist", "AI/LLM Researcher"

export const IDENTITIES: Identity[] = [
  {
    id: "name",
    label: profile.name,
    lines: [["Aishwarya", "Anand"]],
    light: palette("#dfedff", "#89caff", "#c4a4ff"),
    ink: palette("#181a35", "#244bba", "#6536ce"),
  },
  {
    id: "eval",
    label: EVAL,
    lines: [
      ["AI/ML Evaluation", "Engineer"],
      ["AI/ML", "Evaluation"],
    ],
    light: palette("#dafdff", "#46d9ec", "#2f8cff"),
    ink: palette("#06333d", "#077a8e", "#1f5fe0"),
    line: "LLM evaluation at Panasonic R&D; now AI/ML evaluation at Apple, in a contract role.",
    link: { label: "Use the evaluation lab", href: "/lab/instruments#proof" },
  },
  {
    id: "ds",
    label: DS,
    lines: [["Data", "Scientist"]],
    light: palette("#fff3dc", "#ffc061", "#ff8a4c"),
    ink: palette("#3d2400", "#a45f00", "#c4471f"),
    line: "Regression, sentiment and implicit-association analysis for the national Singapore Food Study (N = 3,148).",
    link: { label: "Read the case study", href: "/work/human-centred-food-research" },
  },
  {
    id: "research",
    label: RESEARCH,
    lines: [["AI/LLM", "Researcher"]],
    light: palette("#ffe3fb", "#e07bff", "#9b6bff"),
    ink: palette("#3a0948", "#9420bd", "#5a2fd0"),
    line: "AAPred: multimodal deep learning for antibody–antigen binding — and LLM evaluation research at Panasonic R&D.",
    link: { label: "Go inside AAPred", href: "/work/aapred" },
  },
  {
    id: "llm",
    label: "LLM Evaluation",
    lines: [["LLM", "Evaluation"]],
    light: palette("#ffe6ee", "#ff8fb1", "#c9a0ff"),
    ink: palette("#4a0a22", "#c0265a", "#7a3fd0"),
    line: "An LLM evaluation framework at Panasonic R&D — LLaMA 3.1 vs Qwen2 across 32K–128K context.",
    link: { label: "Read the case study", href: "/work/llm-evaluation-panasonic" },
  },
  {
    id: "sw",
    label: "Software Developer",
    lines: [["Software", "Developer"]],
    light: palette("#e2fff2", "#35d07f", "#46d9ec"),
    ink: palette("#06382a", "#12805a", "#0a7f93"),
    line: "Robotics software, 3D vision and CI/CD at Augmentus Robotics — release pipelines and 3D-sensing workflows.",
    link: { label: "Open the chapter", href: "/story?chapter=augmentus" },
  },
];

export const identityById = (id: IdentityId) => IDENTITIES.find((i) => i.id === id)!;
export const nextIdentity = (id: IdentityId) => IDENTITIES[(IDENTITIES.findIndex((i) => i.id === id) + 1) % IDENTITIES.length].id;
