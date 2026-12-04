import Link from "next/link";
import { pageMetadata } from "@/lib/page-metadata";
import { calculate, experiments } from "@/lib/notebook/experiments";
import { PortfolioAssistant } from "@/components/notebook/PortfolioAssistant";
import "../notebook.css";
export const metadata = pageMetadata(
  "/lab",
  "Intelligence Lab",
  "Six reproducible browser experiments in evaluation, retrieval, attention, molecular data splitting, computer vision and point-cloud processing.",
);
export default function Lab() {
  return (
    <div className="nb">
      <header className="nb-head">
        <p className="eyebrow">Experimental notebook</p>
        <h1>Intelligence Lab</h1>
        <p>
          Change an input. Inspect the calculation. Find the point where the
          method breaks down.
        </p>
      </header>
      <div className="nb-grid">
        {experiments.map((spec) => {
          const data = calculate(spec.id, spec.initial);
          return (
            <article className="nb-card" key={spec.id}>
              <p className="eyebrow">{spec.field}</p>
              <svg
                className="nb-figure"
                viewBox="0 0 260 60"
                aria-hidden="true"
                preserveAspectRatio="xMinYMid meet"
              >
                {data.points
                  ? data.points.map(([x, y, z], i) => (
                      <circle
                        key={i}
                        cx={10 + 40 * x + 15 * y}
                        cy={27 + 6 * y - 3 * x - 14 * z}
                        r="1.2"
                        fill="currentColor"
                      />
                    ))
                  : data.pixels
                    ? data.pixels.map(
                        (v, i) =>
                          v === 1 && (
                            <rect
                              key={i}
                              x={(i % 5) * 8}
                              y={Math.floor(i / 5) * 8}
                              width="7"
                              height="7"
                              fill="currentColor"
                            />
                          ),
                      )
                    : data.series.map((v, i) => {
                        const h =
                          3 +
                          (47 * v.value) /
                            Math.max(...data.series.map((s) => s.value), 0.001);
                        return (
                          <rect
                            key={i}
                            x={i * 26}
                            y={54 - h}
                            width="18"
                            height={h}
                            fill="currentColor"
                            opacity={
                              0.42 + (0.55 * (i + 1)) / data.series.length
                            }
                          />
                        );
                      })}
              </svg>
              <h2 style={{ fontSize: "1.48rem" }}>
                <Link href={"/lab/" + spec.id}>{spec.title}</Link>
              </h2>
              <p>{spec.method}</p>
            </article>
          );
        })}
      </div>
      <section className="nb-section mt-12">
        <h2>Inside the projects</h2>
        <div className="nb-actions">
          <Link href="/lab/instruments#proof">
            Long-context benchmarks and AAPred
          </Link>
          <Link href="/lab/instruments#skills">
            Explore the intelligence map
          </Link>
          <Link href="/research">Research and protocols</Link>
        </div>
      </section>
      <PortfolioAssistant />
    </div>
  );
}
