"use client";

import { useEffect, useState, type RefObject } from "react";
import type { ModelStats } from "@/components/hero/name-model";

export type SignalHub = { begin: (label: string | null) => void; stats: (st: ModelStats) => void };

type Readout = { phase: "idle" | "live" | "done"; label: string | null; loss: number; steps: number; secs: number; spark: number[] };
const IDLE: Readout = { phase: "idle", label: null, loss: 0, steps: 0, secs: 0, spark: [] };

const fmt = (v: number) => (v >= 1000 ? Math.round(v).toLocaleString("en-GB") : v >= 10 ? v.toFixed(1) : v >= 0.01 ? v.toFixed(3) : v.toExponential(1));

/**
 * The instrument line above the name. At rest, an invitation; while the name
 * trains — on arrival, after a disturbance, or toward a new role — the live
 * readout: the step, the loss curve, the loss (mean squared distance from
 * home, px²), then how long it took to converge. The two controls are the
 * keyboard's way into the model, and stay put while the readout changes.
 */
export function Signal({ hubRef, compact, touch, next, onRetrain, onScatter }: { hubRef: RefObject<SignalHub | null>; compact: boolean; touch: boolean; next: string; onRetrain: () => void; onScatter: () => void }) {
  const [r, setR] = useState<Readout>(IDLE);

  useEffect(() => {
    const t = { active: false, done: false, label: null as string | null, start: 0, steps: 0, settledAt: 0, loss: 0, spark: [] as number[], frame: 0 };
    let doneTimer = 0;
    let hideTimer = 0;
    const push = () => setR({ phase: t.done ? "done" : "live", label: t.label, loss: t.loss, steps: t.steps, secs: ((t.done ? t.settledAt : performance.now()) - t.start) / 1000, spark: [...t.spark] });
    const begin = (label: string | null) => {
      clearTimeout(doneTimer);
      clearTimeout(hideTimer);
      Object.assign(t, { active: true, done: false, label, start: performance.now(), steps: 0, settledAt: 0, spark: [], frame: 0 });
    };
    // Converged = under the threshold for a moment (the model may already be resting, so a timer decides).
    const finish = () => {
      if (!t.active) return;
      t.done = true;
      push();
      hideTimer = window.setTimeout(() => {
        t.active = false;
        setR(IDLE);
      }, 3200);
    };
    hubRef.current = {
      begin,
      stats(st) {
        if (!t.active ? st.disturbed : t.settledAt > 0 && st.disturbedAt > t.settledAt) begin(null);
        if (!t.active) return;
        t.steps++;
        t.loss = st.loss;
        if (t.steps % 2 === 0) {
          t.spark.push(st.loss);
          if (t.spark.length > 90) t.spark.shift();
        }
        if (st.settled) {
          if (!t.settledAt) {
            t.settledAt = performance.now();
            doneTimer = window.setTimeout(finish, 420);
          }
        } else if (t.settledAt) {
          t.settledAt = 0;
          t.done = false;
          clearTimeout(doneTimer);
          clearTimeout(hideTimer);
        }
        if (++t.frame % 6 === 0 && !t.done) push();
      },
    };
    return () => {
      clearTimeout(doneTimer);
      clearTimeout(hideTimer);
      hubRef.current = null;
    };
  }, [hubRef]);

  const max = Math.max(1e-3, ...r.spark);
  const d = r.spark.length > 1 ? `M${r.spark.map((v, i) => `${((i / (r.spark.length - 1)) * 64).toFixed(1)},${(13 - (Math.log1p(v) / Math.log1p(max)) * 11).toFixed(1)}`).join(" L")}` : "";
  const verb = touch ? "tap" : "click";

  return (
    <div className="op-signal" data-state={r.phase}>
      <p className="op-sig-status" aria-live="off">
        <span className="op-sig-dot" aria-hidden />
        {r.phase === "idle" ? (
          <span>{compact ? `Your name is a model — ${verb} it.` : `Your name is a model — ${verb} it, drag it, hold it.`}</span>
        ) : r.phase === "live" ? (
          <>
            <span className="op-sig-what">
              {r.label && !compact ? (
                <>
                  Retraining <span aria-hidden>→</span> <b>{r.label}</b>
                </>
              ) : r.label ? (
                "Retraining"
              ) : (
                "Training"
              )}
            </span>
            {!compact && (
              <span className="op-sig-k">
                step <b className="tabular-nums">{r.steps}</b>
              </span>
            )}
            <svg viewBox="0 0 64 14" className="op-sig-spark" aria-hidden>
              <path d={d} />
            </svg>
            <span className="op-sig-k">
              loss <b className="tabular-nums">{fmt(r.loss)}</b>
            </span>
          </>
        ) : (
          <span>
            {/* On a phone the role is already written in the points: the line keeps to the numbers. */}
            {r.label && !compact ? (
              <>
                <b>{r.label}</b> — converged
              </>
            ) : (
              "Converged"
            )}{" "}
            in <span className="tabular-nums">{r.secs.toFixed(1)}</span> s{!compact && <span className="tabular-nums"> · {r.steps} steps</span>}
          </span>
        )}
      </p>
      <span className="op-sig-ctl">
        <button type="button" className="op-sig-btn" onClick={onRetrain} aria-label={`Retrain the name as ${next}`} title={`Retrain it as: ${next}`}>
          Retrain
        </button>
        <button type="button" className="op-sig-btn" onClick={onScatter} aria-label="Scatter the name">
          Scatter
        </button>
      </span>
    </div>
  );
}
