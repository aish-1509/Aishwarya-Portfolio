import Link from "next/link";
import { answerEvaluator } from "@/content/independent-work";
import { profile } from "@/content/profile";
import { pageMetadata } from "@/lib/page-metadata";
import "../../notebook.css";

const source = profile.links.github + "/" + answerEvaluator.repo + "/blob/adba0a232bce1cc1799b095b60bb9c64355ab073";

export const metadata = pageMetadata(
  "/work/ai-evaluation-api",
  "AI answer evaluation API",
  "A reproducible FastAPI assessment with a token-overlap rubric, a four-answer batch and two examples of where its scores mislead.",
);

export default function AnswerEvaluationPage() {
  return (
    <article className="nb">
      <header className="nb-head">
        <Link href="/work">← Work</Link>
        <p className="eyebrow mt-8">Public coding assessment · Python and FastAPI</p>
        <h1>What counts as a correct answer?</h1>
        <p>I built a local evaluator that takes a batch of reference and candidate answers. An API and a command-line tool use the same scoring function, so a reviewer can reproduce every decision.</p>
      </header>

      <section className="nb-section">
        <h2>One rubric, two entry points</h2>
        <p>Submit JSON to <code>POST /evaluate</code> or pass a file to the CLI. Input validation happens before scoring. Each item receives a score and a reason. The batch summary reports the mean, exact matches and zero-score items.</p>
        <p className="mt-4">The scorer trims whitespace and lowercases both answers. Empty answers score zero. An exact match scores one. Other pairs receive the F1 overlap of their unique word tokens, capped at 0.99. This makes the same input reproducible without model weights, a network call or a paid API.</p>
      </section>

      <section className="nb-section">
        <h2>The published batch</h2>
        <p>The four included examples produced scores of 0.40, 0.00, 0.40 and 1.00. {answerEvaluator.result}. This is a regression fixture. It contains too few examples to estimate model quality.</p>
        <details className="mt-4">
          <summary>Inspect two scoring failures</summary>
          <div className="nb-rule"><h3>Two valid answers can share no words</h3><p>The sample asks for a primary colour. The reference is “red” and the response is “blue”. Both can satisfy the request, yet the evaluator assigns zero because their tokens differ.</p></div>
          <div className="nb-rule"><h3>A contradiction can score highly</h3><p>In a separate test pair, adding “not” to “the door is open” reverses the meaning. Four shared words still produce a score of 0.8889. The scoring rule cannot detect negation.</p></div>
        </details>
      </section>

      <section className="nb-section">
        <h2>Reproduce the result</h2>
        <p>Install the dependencies in the repository’s README and run <code>python main.py sample_input.json</code>. The repository test suite passed all 21 checks in a fresh environment. It covers the scorer, validation, batch service and command-line behaviour.</p>
        <div className="nb-actions">
          <a href={source + "/README.md"}>Setup and sample output</a>
          <a href={source + "/app/scoring.py"}>Scoring function</a>
          <a href={source.replace("/blob/", "/tree/") + "/tests"}>Test suite</a>
          <Link href="/lab/evaluation">Try the evaluation lab</Link>
        </div>
      </section>
    </article>
  );
}
