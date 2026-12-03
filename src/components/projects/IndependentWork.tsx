import { ArrowUpRight } from "lucide-react";
import { profile } from "@/content/profile";

const work = [
  { repo: "person-attribute-recognition-convnext", name: "Pedestrian attribute recognition", method: "A shared ConvNeXt encoder predicts six attributes. Group-aware splits keep the same pedestrian out of both train and test.", result: "0.83 test mean macro-F1", limit: "A result on this evaluation set. Performance can vary with the attribute and camera conditions." },
  { repo: "augmentus-point-cloud", name: "3D point-cloud processing", method: "An Open3D pipeline for Euclidean clustering, registration and reconstruction, with repeatable tests for the processing stages.", result: "19 passing tests in the documented release", limit: "The tests cover the published pipeline. They do not establish accuracy on every sensor or scene." },
  { repo: "writing-quality-ensemble", name: "Writing quality from keystroke logs", method: "On a five-person team, I explored the interaction data and evaluated Ridge and Lasso baselines for the final ensemble.", result: "Top 9.3% on the public leaderboard", limit: "The ranking is the team ensemble’s public score. It is not an individual model score." },
];

export function IndependentWork() {
  return <section id="open-source" className="section-tight independent" aria-labelledby="code-title">
    <div className="container-wide">
      <p className="eyebrow">Public repositories</p><h2 className="t-title mt-3" id="code-title">Engineering you can inspect.</h2>
      <div className="independent-grid">{work.map(item => <article key={item.repo}>
        <h3>{item.name}</h3><p>{item.method}</p><strong>{item.result}</strong><p>{item.limit}</p>
        <a href={`${profile.links.github}/${item.repo}`}>Read the repository <ArrowUpRight size={16} aria-hidden /></a>
      </article>)}</div>
    </div>
  </section>;
}
