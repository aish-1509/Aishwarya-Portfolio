"use client";
import { useHydrated } from "@/lib/useEnhancedMotion";
import { useState } from "react";
import {
  calculate,
  experiments,
  options,
  type ExperimentId,
} from "@/lib/notebook/experiments";
export function Experiment({ id }: { id: ExperimentId }) {
  const hydrated = useHydrated();
  const spec = experiments.find((item) => item.id === id)!;
  const [value, setValue] = useState<number>(spec.initial),
    [choice, setChoice] = useState(0);
  const result = calculate(id, value, choice);
  const choices = id in options ? options[id as keyof typeof options] : [];
  const max = Math.max(0.001, ...result.series.map((d) => d.value));
  return (
    <section className="nb-instrument" aria-label={spec.field + " experiment"}>
      <div className="nb-controls">
        <h2>Experiment settings</h2>
        {choices.length > 0 && (
          <label>
            {
              (
                {
                  retrieval: "Question",
                  attention: "Query token",
                  splits: "Split protocol",
                  vision: "Source digit",
                } as Record<string, string>
              )[id]
            }
            <select disabled={!hydrated}
              value={choice}
              onChange={(e) => setChoice(Number(e.target.value))}
            >
              {choices.map((s, i) => (
                <option value={i} key={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          {spec.control}{" "}
          <strong>
            {value}
            {spec.unit}
          </strong>
          <input disabled={!hydrated}
            type="range"
            min={spec.min}
            max={spec.max}
            step={spec.step}
            value={value}
            onChange={(e) => setValue(e.target.valueAsNumber)}
          />
        </label>
        <button disabled={!hydrated}
          type="button"
          className="link"
          onClick={() => {
            setValue(spec.initial);
            setChoice(0);
          }}
        >
          Reset experiment
        </button>
      </div>
      <div className="nb-output">
        <p className="eyebrow">Computed output</p>
        <h2 aria-live="polite">{result.headline}</h2>
        {result.pixels && (
          <div
            className="nb-glyph"
            role="img"
            aria-label={"Binary glyph. " + result.headline}
          >
            {result.pixels.map((v, i) => (
              <i data-lit={v === 1} key={i} />
            ))}
          </div>
        )}
        {result.points && (
          <svg
            viewBox="0 0 300 112"
            className="nb-cloud"
            role="img"
            aria-label={result.detail}
          >
            {result.points.map(([x, y, z], i) => (
              <circle
                key={i}
                cx={20 + 47 * x + 23 * y}
                cy={60 + 10 * y - 5 * x - 27 * z}
                r={1.7}
                fill="currentColor"
              />
            ))}
          </svg>
        )}
        <p>{result.detail}</p>
        <table>
          <caption className="sr-only">Calculated values</caption>
          <thead>
            <tr>
              <th scope="col">Observation</th>
              <th scope="col">Value</th>
            </tr>
          </thead>
          <tbody>
            {result.series.map((s) => (
              <tr key={s.label}>
                <th scope="row">{s.label}</th>
                <td>
                  <span
                    className="nb-meter"
                    style={{ width: (85 * s.value) / max + "%" }}
                  />
                  {Number(s.value.toFixed(3))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
