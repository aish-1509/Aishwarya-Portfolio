import { profile } from "./profile.ts";
import { experience } from "./experience.ts";
import { studies } from "./study-records.ts";
import type { Excerpt } from "@/lib/notebook/answers";
const apple = experience.find((r) => r.id === "apple")!;
const panasonic = experience.find((r) => r.id === "panasonic")!;
export const excerpts: Excerpt[] = [
  {
    topic: "Apple assignment",
    terms:
      "current role company job employment title dates ongoing apple contract working works",
    body:
      [apple.title, apple.org, apple.engagement, apple.period].join(" · ") +
      ". " +
      apple.summary,
    href: "/resume#experience",
  },
  {
    topic: "LLM evaluation",
    terms:
      "panasonic llm llms evaluate evaluated evaluating evaluation benchmarking long context rag latency models gpu memory",
    body: panasonic.summary!,
    href: "/work/llm-evaluation-panasonic",
  },
  {
    topic: "AAPred research",
    terms:
      "aapred thesis folds many grade accuracy rmse pearson grouped cross validation binding affinity research metrics",
    body:
      studies.thesis.split +
      " on " +
      studies.thesis.records +
      " complexes. RMSE " +
      studies.thesis.rmse +
      " kcal/mol. Pearson r " +
      studies.thesis.pearson +
      ". Final-year project grade: " + studies.thesis.grade + ".",
    href: "/research#protocols",
  },
  {
    topic: "Availability",
    terms:
      "available availability hiring full time opportunities roles looking seeking",
    body: profile.availability + ". Based in " + profile.location + ".",
    href: "/resume",
  },
  {
    topic: "Education",
    terms:
      "education studied degree university qualifications scholarship grant tuition studied school",
    body: [
      profile.education.degree,
      profile.education.specialisation,
      profile.education.school,
      profile.education.tuitionGrant,
    ].join(" · "),
    href: "/resume#education",
  },
  {
    topic: "Contact",
    terms: "contact linkedin email reach recruiter github resume cv download",
    body:
      "Email " +
      profile.links.email +
      ". The recruiter view includes my résumé, LinkedIn and GitHub.",
    href: "/resume",
  },
];
