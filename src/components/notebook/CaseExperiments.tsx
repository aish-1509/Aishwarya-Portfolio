"use client";
import { useHydrated } from "@/lib/useEnhancedMotion";
import { useState } from "react";
import sample from "@/content/climate-sample.json";
export function ClimateSample() {
  const hydrated = useHydrated();
  const [place, setPlace] = useState(0),
    [year, setYear] = useState("2024"),
    [metric, setMetric] = useState<"rain" | "temperature">("rain");
  const site = sample[place],
    rows = site.months.filter((m) => m.month.startsWith(year)),
    unit = metric === "rain" ? "mm/day" : "°C";
  return (
    <div className="nb-card">
      <h3>Explore a public climate record</h3>
      <p>
        NASA POWER monthly grid estimates for three locations. Select a series
        to inspect its twelve monthly values. Precipitation is the monthly mean
        daily rate.
      </p>
      <label htmlFor="climate-location">Location</label>
      <select disabled={!hydrated} id="climate-location" value={place} onChange={(e) => setPlace(+e.target.value)}>
          {sample.map((s, i) => (
            <option key={s.name} value={i}>
              {s.name}
            </option>
          ))}
        </select>
      <label htmlFor="climate-year">Year</label>
      <select disabled={!hydrated} id="climate-year" value={year} onChange={(e) => setYear(e.target.value)}>
          <option>2023</option>
          <option>2024</option>
        </select>
      <label htmlFor="climate-variable">Variable</label>
      <select disabled={!hydrated} id="climate-variable"
          value={metric}
          onChange={(e) => setMetric(e.target.value as typeof metric)}
        >
          <option value="rain">Precipitation</option>
          <option value="temperature">Air temperature at 2 m</option>
        </select>
      <p>
        {site.latitude}° N, {site.longitude}° E · {year} · {unit}
      </p>
      <svg
        viewBox="0 0 300 75"
        className="nb-cloud"
        aria-label={
          "Monthly " + metric + " in " + site.name + "; values listed below."
        }
        role="img"
      >
        {rows.map((m, i) => {
          const h = (60 * m[metric]) / Math.max(...rows.map((r) => r[metric]));
          return (
            <rect
              key={m.month}
              x={i * 25 + 2}
              y={72 - h}
              height={h}
              width={18}
              fill="currentColor"
            />
          );
        })}
      </svg>
      <details>
        <summary>Read the monthly values</summary>
        <table className="nb-table">
          <thead>
            <tr>
              <th>Month</th>
              <th>{unit}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((m) => (
              <tr key={m.month}>
                <th>
                  {m.month.slice(0, 4)}-{m.month.slice(4)}
                </th>
                <td>{m[metric]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      <p>
        Archived API response from NASA POWER. These grid-cell estimates
        illustrate public data handling and cannot establish local asset risk.
      </p>
      <a href={site.source}>Retrieve this series from NASA</a>
    </div>
  );
}
export function Traceability() {
  const hydrated = useHydrated();
  const [spec, setSpec] = useState(
      "A booking must contain between 1 and 8 seats.",
    ),
    [result, setResult] = useState(""),
    [copied, setCopied] = useState(false);
  const match = result.match(/between (\d+) and (\d+) seats/i);
  const lo = Number(match?.[1]),
    hi = Number(match?.[2]);
  const valid =
    match &&
    Number.isSafeInteger(lo) &&
    Number.isSafeInteger(hi) &&
    lo >= 1 &&
    hi >= lo &&
    hi < 100000;
  const cases = valid
    ? [...new Set([lo - 1, lo, hi, hi + 1])].map((v, i) => [
        "R1",
        "T" + (i + 1),
        String(v),
        v >= lo && v <= hi ? "Accept" : "Reject",
      ])
    : [];
  const csv = [["Requirement", "Case", "Seats", "Expected"], ...cases]
    .map((v) => v.join(","))
    .join("\n");
  return (
    <div className="nb-card">
      <h3>Build a boundary test matrix</h3>
      <p>
        Independent rule-based example. Enter a booking requirement containing
        “between 1 and 8 seats”, or change the bounds. Each generated case links
        to requirement R1.
      </p>
      <label>
        Requirement
        <input disabled={!hydrated}
          maxLength={180}
          value={spec}
          onChange={(e) => {
            setSpec(e.target.value);
            setResult("");
            setCopied(false);
          }}
        />
      </label>
      <button disabled={!hydrated}
        className="btn btn-outline"
        onClick={() => setResult(spec.trim() || " ")}
      >
        Generate matrix
      </button>
      {result &&
        (valid ? (
          <>
            <table className="nb-table">
              <thead>
                <tr>
                  {["Requirement", "Case", "Seats", "Expected"].map((s) => (
                    <th key={s}>{s}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cases.map((c) => (
                  <tr key={c[1]}>
                    {c.map((v, i) => (
                      <td key={i}>{v}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="nb-actions">
              <a
                href={"data:text/csv;charset=utf-8," + encodeURIComponent(csv)}
                download="booking-test-matrix.csv"
              >
                Export CSV
              </a>
              <button disabled={!hydrated}
                className="link"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(csv);
                    setCopied(true);
                  } catch {
                    setCopied(false);
                  }
                }}
              >
                {copied ? "Copied" : "Copy matrix"}
              </button>
            </div>
          </>
        ) : (
          <p role="status">
            Use two whole-number bounds between 1 and 99,999. The upper bound
            must be at least the lower bound.
          </p>
        ))}
    </div>
  );
}
export function FoodSample() {
  const hydrated = useHydrated();
  const [group, setGroup] = useState(0);
  const samples = [
    [0, 1, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0],
    [1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0],
  ];
  const row = samples[group],
    n = row.length,
    p = row.reduce((s, v) => s + v, 0) / n,
    z = 1.96,
    den = 1 + (z * z) / n;
  const mid = (p + (z * z) / (2 * n)) / den,
    half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / den;
  return (
    <div className="nb-card">
      <h3>What do twelve responses tell you?</h3>
      <p>
        Two invented survey arms. Each observation records a yes or no. Choose
        an arm to recompute its response proportion and 95% Wilson interval.
      </p>
      <label htmlFor="food-arm">Message arm</label>
      <select disabled={!hydrated} id="food-arm" value={group} onChange={(e) => setGroup(+e.target.value)}>
          <option value="0">Reference wording</option>
          <option value="1">Alternative wording</option>
        </select>
      <p aria-live="polite">
        <strong>
          {row.reduce((s, v) => s + v, 0)} of {n} yes
        </strong>{" "}
        · {(100 * p).toFixed(1)}% · interval {((mid - half) * 100).toFixed(1)}–
        {((mid + half) * 100).toFixed(1)}%
      </p>
      <p>
        Responses in order: {row.map((n) => (n ? "yes" : "no")).join(", ")}. A
        difference between these invented samples has no bearing on the national
        study.
      </p>
    </div>
  );
}
export function SalesSample() {
  const hydrated = useHydrated();
  const [market, setMarket] = useState("Retail"),
    [review, setReview] = useState(false);
  return (
    <div className="nb-card">
      <h3>Review a research brief</h3>
      <p>
        Independent workflow sketch using fictional company records and
        deterministic matching. Select a market, inspect its source note and
        decide whether to approve the brief.
      </p>
      <label htmlFor="sales-market">Target market</label>
      <select disabled={!hydrated} id="sales-market"
          value={market}
          onChange={(e) => {
            setMarket(e.target.value);
            setReview(false);
          }}
        >
          <option>Retail</option>
          <option>Logistics</option>
        </select>
      <blockquote>
        {market === "Retail"
          ? "Record R1 · Example Shop operates two stores and lists a stock-counting pilot."
          : "Record L1 · Example Freight operates a depot and lists a routing pilot."}
      </blockquote>
      <p>
        Draft lead ·{" "}
        {market === "Retail"
          ? "Example Shop, stock-counting pilot (R1)"
          : "Example Freight, routing pilot (L1)"}
      </p>
      <button disabled={!hydrated}
        className="btn btn-outline"
        aria-pressed={review}
        onClick={() => setReview(!review)}
      >
        {review ? "Approved · undo" : "Approve sourced brief"}
      </button>
    </div>
  );
}
