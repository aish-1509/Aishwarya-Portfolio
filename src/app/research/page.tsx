import Link from "next/link";
import { pageMetadata } from "@/lib/page-metadata";
import { studies } from "@/content/study-records";
import folds from "@/content/aapred-folds.json";
import "../notebook.css";
export const metadata = pageMetadata(
  "/research",
  "Research notebook",
  "Compare AAPred evaluation protocols, inspect all ten validation folds and trace results to the original research.",
);
const repo = studies.thesis.code + "/blob/main/";
export default function Research() {
  return (
    <div className="nb">
      <header className="nb-head">
        <p className="eyebrow">Research notebook</p>
        <h1>What survives the split?</h1>
        <p>
          Related records can make a model look more accurate than it is. AAPred
          and GEPBind tested generalisation at different levels. Here is the
          evidence for each.
        </p>
      </header>
      <section id="protocols" className="nb-section">
        <h2>Three evaluations, three questions</h2>
        {[
          {
            ...studies.thesis,
            note:
              "Original final-year project. " +
              studies.thesis.records +
              " measured complexes. Grouping by PDB identity prevents the same complex from appearing on both sides. Related antigen families can still cross the split.",
          },
          {
            ...studies.checkpoint,
            note: "A diagnostic from a selected checkpoint. Model selection limits its value as an independent test.",
          },
          {
            ...studies.manuscript,
            note: "Later co-authored work with a different model and dataset. Antigen sequences were clustered at 75% similarity. Direct comparisons with the thesis would mix protocols.",
          },
        ].map((s) => (
          <article className="nb-rule" key={s.name}>
            <p>{s.name}</p>
            <div>
              <h3>{s.split}</h3>
              <p>
                RMSE {s.rmse} kcal/mol · Pearson r {s.pearson}
              </p>
              <p>{s.note}</p>
            </div>
          </article>
        ))}
        <div className="nb-actions">
          <Link href="/work/aapred">AAPred case study</Link>
          <a
            href={repo + "research/final-submission/RESULTS_EVIDENCE_LEDGER.md"}
          >
            Evidence ledger
          </a>
          <a href={repo + "docs/manuscript/GEPBind_ECCB_2026.md"}>
            Read the manuscript
          </a>
          <a href="https://www.eccb.org/2026/embeds/posters-proteins-a.html">
            ECCB poster A-P.09
          </a>
        </div>
      </section>
      <section className="nb-section" id="folds">
        <h2>The ten AAPred folds</h2>
        <p>
          Each row is a held-out fold. The thesis reports sample standard
          deviations across folds. The summary CSV uses the population
          convention in its last row. Neither spread is a confidence interval.
        </p>
        <table className="nb-table">
          <caption className="sr-only">AAPred fold-level test results</caption>
          <thead>
            <tr>
              <th>Fold ID</th>
              <th>RMSE (kcal/mol)</th>
              <th>Pearson r</th>
            </tr>
          </thead>
          <tbody>
            {folds.map((r) => (
              <tr key={r.fold}>
                <th scope="row">{r.fold}</th>
                <td>{r.rmse.toFixed(3)}</td>
                <td>{r.pearson.toFixed(3)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-5">The final-year project received grade {studies.thesis.grade}. To check the reported spread, compute the arithmetic mean of each column and the standard deviation with nine degrees of freedom. These fold aggregates cannot reconstruct individual prediction errors.</p>
        <div className="nb-actions">
          <a href={repo + "aapred/DATA_AVAILABILITY.md"}>Data availability and access</a>
          <a href={repo + "aapred/hybrid_cv_summary.csv"}>
            Original fold records
          </a>
          <a
            href={
              repo +
              "docs/presentation/AAPred_FYP_Defense_Final_Presentation_Slides.pdf"
            }
          >
            Defence slides
          </a>
          <Link href="/lab/splits">Run the synthetic splitting experiment</Link>
        </div>
      </section>
      <section id="assistant" className="nb-section">
        <p className="eyebrow">Independent engineering study</p>
        <h2>When the portfolio should stay silent</h2>
        <p>
          The portfolio assistant ranks six approved excerpts using inverse
          document frequency. A minimum score, a margin over the second
          candidate and query-term coverage determine whether it answers. Each
          result returns the stored excerpt and its source verbatim.
        </p>
        <div className="nb-rule">
          <p>Evaluation</p>
          <div>
            <h3>Correct source or abstention</h3>
            <p>
              The regression suite checks questions about current employment,
              LLM evaluation, education and research, alongside unrelated,
              ambiguous and private requests. Exact wording and unfamiliar
              synonyms can change retrieval.
            </p>
          </div>
        </div>
        <div className="nb-rule">
          <p>Data handling</p>
          <div>
            <p>
              Queries run in this tab. A 240-character input limit and an
              eight-query burst limit bound interactive use. The tool has no
              server endpoint, model credentials, external tools or query
              history outside the tab.
            </p>
          </div>
        </div>
        <div className="nb-actions">
          <Link href="/lab#ask">Ask a question</Link>
          <a href="https://github.com/aish-1509/Aishwarya-Portfolio/blob/main/scripts/notebook.test.mjs">
            Inspect the evaluation cases
          </a>
        </div>
      </section>
    </div>
  );
}
