"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Crosshair, X } from "lucide-react";
import { useDiscovery } from "@/components/lab/discovery";
import { stable } from "@/lib/stable";

/*
 * The Panasonic R&D evaluation lab — an instrument, not a card.
 *
 * Verified (projects.ts): two models (LLaMA 3.1 vs Qwen2) compared under
 * matched conditions across 32K–128K context, on quality, factual adherence,
 * instruction-following, P50/P95/P99 latency, throughput and GPU memory; RAG
 * failures separated into retrieval vs generation; a production YOLOv8
 * inference API whose GPU out-of-memory failure was diagnosed, cutting peak
 * GPU memory by 35%. Everything else on the screen — curve shapes, latency
 * values, the memory trace, the RAG cases — is illustrative, and says so.
 */

type Mode = "quality" | "latency" | "memory" | "rag";
const MODES: { id: Mode; label: string }[] = [
  { id: "quality", label: "Quality" },
  { id: "latency", label: "Latency" },
  { id: "memory", label: "GPU memory" },
  { id: "rag", label: "RAG failures" },
];
const A = "#46d9ec";
const B = "#ad92ff";
const W = 640;
const H = 330;

/* ---- illustrative instrument physics (not results) ---- */
const k = (ctx: number) => (ctx - 32) / 96;
const lat = (m: "A" | "B", ctx: number) =>
  m === "A" ? { med: 300 + 600 * k(ctx), sig: 0.28 + 0.42 * k(ctx) } : { med: 340 + 640 * k(ctx), sig: 0.26 + 0.18 * k(ctx) };
const pct = (p: { med: number; sig: number }, z: number) => p.med * Math.exp(p.sig * z);
const mean = (p: { med: number; sig: number }) => p.med * Math.exp((p.sig * p.sig) / 2);
const Z = { P50: 0, P95: 1.6449, P99: 2.3263 } as const;
const qual = (m: "A" | "B", ctx: number) =>
  m === "A"
    ? [0.9 - 0.08 * k(ctx), 0.88 - 0.2 * k(ctx), 0.9 - 0.06 * k(ctx)]
    : [0.86 - 0.04 * k(ctx), 0.84 - 0.07 * k(ctx), 0.87 - 0.05 * k(ctx)];
const CRITERIA = ["Quality", "Factual adherence", "Instruction-following"];

const RAG_CASES: { id: number; stage: "retrieval" | "generation" }[] = [
  { id: 1, stage: "retrieval" },
  { id: 2, stage: "generation" },
  { id: 3, stage: "generation" },
  { id: 4, stage: "retrieval" },
];

/* ------------------------------------------------------------------ knob */

function Knob({ value, onChange, disabled }: { value: number; onChange: (v: number) => void; disabled: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const angle = -135 + (270 * (value - 32)) / 96;
  const fromPointer = (e: PointerEvent<SVGSVGElement>) => {
    const r = ref.current!.getBoundingClientRect();
    const a = (Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180) / Math.PI;
    const clamped = Math.max(-135, Math.min(135, a));
    onChange(Math.round(32 + ((clamped + 135) / 270) * 96));
  };
  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    const step: Record<string, number> = { ArrowRight: 8, ArrowUp: 8, ArrowLeft: -8, ArrowDown: -8 };
    if (e.key in step) onChange(Math.max(32, Math.min(128, value + step[e.key])));
    else if (e.key === "Home") onChange(32);
    else if (e.key === "End") onChange(128);
    else return;
    e.preventDefault();
  };
  const arc = (a0: number, a1: number, r: number) => {
    const p = (a: number) => ({ x: 70 + r * Math.sin((a * Math.PI) / 180), y: 70 - r * Math.cos((a * Math.PI) / 180) });
    const s = p(a0);
    const e = p(a1);
    return `M${stable(s.x)},${stable(s.y)} A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${stable(e.x)},${stable(e.y)}`;
  };
  const ticks = [32, 64, 96, 128];
  return (
    <svg
      ref={ref}
      viewBox="0 0 140 140"
      className="lab-knob"
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label="Context length"
      aria-valuemin={32}
      aria-valuemax={128}
      aria-valuenow={value}
      aria-valuetext={`${value}K tokens`}
      aria-disabled={disabled || undefined}
      data-disabled={disabled || undefined}
      onPointerDown={(e) => {
        if (disabled) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        fromPointer(e);
      }}
      onPointerMove={(e) => !disabled && e.currentTarget.hasPointerCapture(e.pointerId) && fromPointer(e)}
      onKeyDown={onKey}
    >
      <path d={arc(-135, 135, 54)} className="lab-knob-track" />
      <path d={arc(-135, Math.max(-134.9, angle), 54)} className="lab-knob-fill" />
      {ticks.map((t) => {
        const a = ((-135 + (270 * (t - 32)) / 96) * Math.PI) / 180;
        return (
          <text key={t} x={stable(70 + 66 * Math.sin(a))} y={stable(70 - 66 * Math.cos(a) + 3)} className="lab-knob-tick" textAnchor="middle">
            {t}K
          </text>
        );
      })}
      <g transform={`rotate(${stable(angle, 1)} 70 70)`}>
        <circle cx={70} cy={70} r={38} className="lab-knob-cap" />
        <line x1={70} y1={40} x2={70} y2={52} className="lab-knob-mark" />
      </g>
      <text x={70} y={68} textAnchor="middle" className="lab-knob-value">
        {value}K
      </text>
      <text x={70} y={84} textAnchor="middle" className="lab-knob-unit">
        tokens
      </text>
    </svg>
  );
}

/* --------------------------------------------------------------- displays */

function QualityDisplay({ ctx, matched }: { ctx: number; matched: boolean }) {
  const a = qual("A", ctx);
  const b = qual("B", matched ? ctx : 32);
  const x0 = 200;
  const x1 = 600;
  const sx = (v: number) => stable(x0 + ((v - 0.55) / 0.45) * (x1 - x0));
  return (
    <g>
      <defs>
        <pattern id="lab-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="#ffb340" strokeWidth="2" />
        </pattern>
      </defs>
      {CRITERIA.map((c, i) => {
        const y = 70 + i * 82;
        return (
          <g key={c}>
            <text x={24} y={y + 12} className="lab-axis-label">
              {c}
            </text>
            <rect x={x0} y={y} width={x1 - x0} height={30} rx={6} className="lab-well" />
            <motion.rect x={x0} y={y + 3} height={11} rx={4} fill={A} initial={false} animate={{ width: sx(a[i]) - x0 }} transition={{ type: "spring", stiffness: 160, damping: 22 }} />
            <motion.rect x={x0} y={y + 16} height={11} rx={4} fill={matched ? B : "url(#lab-hatch)"} initial={false} animate={{ width: sx(b[i]) - x0 }} transition={{ type: "spring", stiffness: 160, damping: 22 }} />
          </g>
        );
      })}
      <text x={x0} y={312} className="lab-axis">
        relative score (illustrative)
      </text>
      {!matched && (
        <g>
          <rect x={360} y={22} width={256} height={26} rx={13} className="lab-flag" />
          <text x={488} y={39} textAnchor="middle" className="lab-flag-text">
            B ran at 32K — not comparable
          </text>
        </g>
      )}
    </g>
  );
}

function LatencyDisplay({ ctx, report }: { ctx: number; report: "mean" | "pct" }) {
  const pa = lat("A", ctx);
  const pb = lat("B", ctx);
  const xMax = 4200;
  const sx = (v: number) => 40 + (Math.min(v, xMax) / xMax) * (W - 80);
  const base = 262;
  const curve = (p: { med: number; sig: number }) => {
    const f = (x: number) => Math.exp(-((Math.log(x) - Math.log(p.med)) ** 2) / (2 * p.sig * p.sig)) / (x * p.sig);
    const xs = Array.from({ length: 90 }, (_, i) => 20 + (i / 89) * xMax);
    const ys = xs.map(f);
    const peak = Math.max(...ys);
    return { d: `M${xs.map((x, i) => `${stable(sx(x), 1)},${stable(base - (ys[i] / peak) * 170, 1)}`).join(" L")}`, peak };
  };
  const ca = curve(pa);
  const cb = curve(pb);
  const marks = (p: typeof pa, col: string, row: number) =>
    report === "mean" ? (
      <g key={`m${row}`}>
        <line x1={stable(sx(mean(p)), 1)} x2={stable(sx(mean(p)), 1)} y1={60} y2={base} stroke={col} strokeDasharray="4 4" strokeWidth={1.6} />
        <text x={stable(sx(mean(p)) + 6, 1)} y={72 + row * 16} fill={col} className="lab-mark">
          mean {Math.round(mean(p))} ms
        </text>
      </g>
    ) : (
      (Object.keys(Z) as (keyof typeof Z)[]).map((z) => (
        <g key={`${z}${row}`}>
          <line x1={stable(sx(pct(p, Z[z])), 1)} x2={stable(sx(pct(p, Z[z])), 1)} y1={base - 6} y2={base + 10 + row * 22} stroke={col} strokeWidth={1.6} />
          <text x={stable(sx(pct(p, Z[z])), 1)} y={base + 24 + row * 22} fill={col} textAnchor="middle" className="lab-mark">
            {z}
          </text>
        </g>
      ))
    );
  return (
    <g>
      <path d={ca.d} stroke={A} className="lab-trace" />
      <path d={cb.d} stroke={B} className="lab-trace" />
      <line x1={40} x2={W - 40} y1={base} y2={base} className="lab-axis-line" />
      {marks(pa, A, 0)}
      {marks(pb, B, 1)}
      <text x={40} y={322} className="lab-axis">
        0 ms
      </text>
      <text x={W - 40} y={322} textAnchor="end" className="lab-axis">
        {xMax} ms · illustrative
      </text>
    </g>
  );
}

function MemoryDisplay({ fixed }: { fixed: boolean }) {
  const n = 120;
  const y = (v: number) => 280 - (v / 125) * 230;
  const trace = Array.from({ length: n }, (_, i) => {
    const spike = i % 24 > 18 ? Math.sin(((i % 24) - 18) / 6 * Math.PI) : 0;
    const v = 52 + 6 * Math.sin(i / 3.2) + spike * 60; // peaks ≈ 112% of device memory (illustrative)
    return fixed ? v * 0.65 : v; // the 35% peak reduction is real
  });
  const sx = (i: number) => 40 + (i / (n - 1)) * (W - 80);
  const d = `M${trace.map((v, i) => `${stable(sx(i), 1)},${stable(y(v), 1)}`).join(" L")}`;
  const ooms = trace.map((v, i) => ({ v, i })).filter((p, j, arr) => p.v > 100 && (j === 0 || arr[j - 1].v <= 100));
  return (
    <g>
      <line x1={40} x2={W - 40} y1={stable(y(100))} y2={stable(y(100))} className="lab-limit" />
      <text x={W - 40} y={stable(y(100) - 8)} textAnchor="end" className="lab-limit-text">
        device memory
      </text>
      <motion.path d={d} stroke={fixed ? "#35d07f" : "#ff8a4c"} className="lab-trace" initial={false} animate={{ d }} transition={{ duration: 0.7, ease: [0.23, 1, 0.32, 1] }} />
      {!fixed &&
        ooms.map((p) => (
          <g key={p.i} transform={`translate(${stable(sx(p.i))} ${stable(y(100))})`}>
            <circle r={11} className="lab-oom" />
            <text y={4} textAnchor="middle" className="lab-oom-x">
              ×
            </text>
          </g>
        ))}
      <text x={40} y={322} className="lab-axis">
        requests over time · production YOLOv8 inference API · trace illustrative
      </text>
    </g>
  );
}

function RagDisplay({ caseId }: { caseId: number | null }) {
  const stages = ["Question", "Retriever", "Context", "Generator", "Answer"];
  const c = RAG_CASES.find((x) => x.id === caseId);
  const failAt = c ? (c.stage === "retrieval" ? 1 : 3) : -1;
  return (
    <g>
      {stages.map((s, i) => {
        const x = 70 + i * 125;
        const state = !c ? "idle" : i === failAt ? "fail" : i < failAt ? "ok" : i === 4 ? "fail" : "dim";
        return (
          <g key={s} transform={`translate(${x} 130)`}>
            {i < stages.length - 1 && <line x1={34} x2={91} y1={0} y2={0} className="lab-pipe" />}
            <motion.circle r={30} className="lab-stage" data-state={state} initial={false} animate={{ scale: state === "fail" ? 1.08 : 1 }} />
            <text y={4} textAnchor="middle" className="lab-stage-label">
              {s}
            </text>
          </g>
        );
      })}
      {c && (
        <motion.circle
          key={c.id}
          r={7}
          cy={130}
          className="lab-probe"
          initial={{ cx: 70 }}
          animate={{ cx: 70 + failAt * 125 }}
          transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
        />
      )}
      <text x={320} y={220} textAnchor="middle" className="lab-rag-note">
        {!c
          ? "Pick a wrong answer to trace where it went wrong."
          : c.stage === "retrieval"
            ? "The passage that answers it was never retrieved — the generator never stood a chance."
            : "The right passage was in the context — the generator didn't use it."}
      </text>
      <text x={320} y={250} textAnchor="middle" className="lab-axis">
        illustrative cases
      </text>
    </g>
  );
}

/* -------------------------------------------------------------------- lab */

export function EvalLab() {
  const { discover } = useDiscovery();
  const [mode, setMode] = useState<Mode>("quality");
  const [ctx, setCtx] = useState(64);
  const [matched, setMatched] = useState(true);
  const [report, setReport] = useState<"mean" | "pct">("mean");
  const [fixed, setFixed] = useState(false);
  const [caseId, setCaseId] = useState<number | null>(null);
  const [diagnosed, setDiagnosed] = useState<Set<number>>(() => new Set());
  const [bench, setBench] = useState(false);

  const pick = (m: Mode) => {
    setMode(m);
    if (m === "quality") discover("define");
  };
  const onModesKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = MODES.findIndex((m) => m.id === mode);
    const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = MODES[(i + dir + MODES.length) % MODES.length];
    pick(next.id);
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-lab-mode="${next.id}"]`)?.focus());
  };

  const pa = lat("A", ctx);
  const pb = lat("B", ctx);
  const tally = { retrieval: [...diagnosed].filter((id) => RAG_CASES.find((c) => c.id === id)?.stage === "retrieval").length, generation: 0 };
  tally.generation = diagnosed.size - tally.retrieval;

  const readout = (() => {
    if (mode === "quality")
      return matched
        ? `At ${ctx}K tokens both models see identical inputs on identical hardware — so a gap in a bar is a gap in the model. Turn the dial: the criteria don't fall together.`
        : "Model B was quietly run at 32K while A ran at the dial's setting. B's bars look better — but the difference is the setup, not the model.";
    if (mode === "latency") {
      if (report === "mean")
        return `By the mean, A answers in ${Math.round(mean(pa))} ms and B in ${Math.round(mean(pb))} ms. Now switch to percentiles — the slow requests are the ones users remember.`;
      return `P99 — the slowest 1% — is ${Math.round(pct(pa, Z.P99))} ms for A and ${Math.round(pct(pb, Z.P99))} ms for B at ${ctx}K. ${
        pct(pa, Z.P99) > pct(pb, Z.P99) && mean(pa) < mean(pb) ? "A wins on average and loses where it hurts." : "Turn the dial up and watch the tails pull apart."
      }`;
    }
    if (mode === "memory")
      return fixed
        ? "After profiling the out-of-memory failure, peak GPU memory is 35% lower — the same traffic now fits on the device."
        : "Peaks cross the device's memory: in production, that's an out-of-memory failure, not a slow response.";
    return diagnosed.size
      ? `One number says ${diagnosed.size} wrong. Split, it says: ${tally.retrieval} retrieval failure${tally.retrieval === 1 ? "" : "s"}, ${tally.generation} generation failure${tally.generation === 1 ? "" : "s"} — two different fixes.`
      : "Four wrong answers. Trace each one — is it the retriever or the generator?";
  })();

  return (
    <div className="lab-room" aria-labelledby="lab-eval-title">
      <header className="lab-room-head">
        <p className="lab-kicker">Panasonic R&amp;D · GenAI &amp; LLM evaluation</p>
        <h3 id="lab-eval-title" className="lab-room-title">
          An evaluation lab
        </h3>
        <p className="lab-room-lead">Two models, one bench. Change what you measure and the conditions you measure under — and watch the conclusion move.</p>
      </header>

      <div className="lab-bench">
        <div className="lab-controls">
          <div className="lab-modes" role="radiogroup" aria-label="Measure" onKeyDown={onModesKey}>
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={mode === m.id}
                tabIndex={mode === m.id ? 0 : -1}
                data-lab-mode={m.id}
                className="lab-mode"
                onClick={() => pick(m.id)}
              >
                {mode === m.id && <motion.span layoutId="lab-mode-pill" className="lab-mode-pill" transition={{ type: "spring", bounce: 0.2, duration: 0.45 }} />}
                <span className="relative">{m.label}</span>
              </button>
            ))}
          </div>

          <div className="lab-knob-wrap" data-off={mode === "memory" || mode === "rag" || undefined}>
            <Knob value={ctx} onChange={setCtx} disabled={mode === "memory" || mode === "rag"} />
            <p className="lab-control-label">{mode === "memory" || mode === "rag" ? "Context — not used here" : "Context length · turn the dial"}</p>
          </div>

          {mode === "quality" && (
            <button
              type="button"
              role="switch"
              aria-checked={matched}
              className="lab-switch"
              onClick={() => {
                setMatched((m) => !m);
                discover("fair");
              }}
            >
              <span className="lab-switch-track" aria-hidden>
                <motion.span className="lab-switch-dot" layout transition={{ type: "spring", stiffness: 500, damping: 32 }} />
              </span>
              Matched conditions
            </button>
          )}
          {mode === "latency" && (
            <div className="lab-modes lab-modes-sm" role="radiogroup" aria-label="Report latency as">
              {(["mean", "pct"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  role="radio"
                  aria-checked={report === r}
                  className="lab-mode"
                  onClick={() => {
                    setReport(r);
                    if (r === "pct") discover("tail");
                  }}
                >
                  {report === r && <motion.span layoutId="lab-report-pill" className="lab-mode-pill" />}
                  <span className="relative">{r === "mean" ? "Mean" : "P50 / P95 / P99"}</span>
                </button>
              ))}
            </div>
          )}
          {mode === "memory" && (
            <button type="button" role="switch" aria-checked={fixed} className="lab-switch" onClick={() => setFixed((f) => !f)}>
              <span className="lab-switch-track" aria-hidden>
                <motion.span className="lab-switch-dot" layout transition={{ type: "spring", stiffness: 500, damping: 32 }} />
              </span>
              After profiling the failure
            </button>
          )}
          {mode === "rag" && (
            <ul className="lab-cases" aria-label="Wrong answers to diagnose">
              {RAG_CASES.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    className="lab-case"
                    aria-pressed={caseId === c.id}
                    onClick={() => {
                      setCaseId(c.id);
                      setDiagnosed((d) => new Set([...d, c.id]));
                      discover("tail");
                    }}
                  >
                    <Crosshair size={14} aria-hidden /> Wrong answer {c.id}
                    {diagnosed.has(c.id) && (
                      <span className="lab-case-tag" data-stage={c.stage}>
                        {c.stage}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lab-screen">
          <div className="lab-screen-bar" aria-hidden>
            <span>
              <i style={{ background: A }} /> Model A
            </span>
            <span>
              <i style={{ background: B }} /> Model B
            </span>
            <span className="lab-screen-state">
              {mode === "memory" ? "inference API" : mode === "rag" ? "retrieval-augmented" : `${ctx}K · ${matched || mode !== "quality" ? "matched" : "unmatched"}`}
            </span>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="lab-svg" aria-hidden>
            <AnimatePresence mode="wait">
              <motion.g key={mode} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                {mode === "quality" && <QualityDisplay ctx={ctx} matched={matched} />}
                {mode === "latency" && <LatencyDisplay ctx={ctx} report={report} />}
                {mode === "memory" && <MemoryDisplay fixed={fixed} />}
                {mode === "rag" && <RagDisplay caseId={caseId} />}
              </motion.g>
            </AnimatePresence>
          </svg>
          <p className="lab-readout" aria-live="polite">
            {readout}
          </p>
        </div>
      </div>

      <footer className="lab-room-foot">
        <button
          type="button"
          className="lab-bench-more"
          aria-expanded={bench}
          onClick={() => {
            setBench((b) => !b);
            discover("repro");
          }}
        >
          {bench ? <X size={14} aria-hidden /> : <Check size={14} aria-hidden />} Also on the bench
        </button>
        <AnimatePresence>
          {bench && (
            <motion.p className="lab-bench-text" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
              Frontier research reproduced to test efficient inference and production feasibility: SlimInfer, CODI and Qualcomm on-device
              deployment.
            </motion.p>
          )}
        </AnimatePresence>
        <p className="lab-note">
          An illustrative instrument: curve shapes, latency values, the memory trace and the RAG cases are invented to show how the
          evaluation reads. The real comparison was LLaMA 3.1 vs Qwen2 across 32K–128K context; the 35% lower peak GPU memory is real.
        </p>
      </footer>
    </div>
  );
}
