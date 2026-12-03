"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { animate, AnimatePresence, motion, useInView, useMotionValue, useMotionValueEvent } from "motion/react";
import type { Architecture, Part } from "@/content/architectures";
import { stable } from "@/lib/stable";
import { useEnhancedMotion } from "@/lib/useEnhancedMotion";

const vars = (v: Record<string, string | number>) => v as CSSProperties;
const C = Math.sqrt(3) / 2; // cos 30° — sqrt is exactly rounded in every engine; cos is not
const S = 0.5;
const PW = 440; // plane width (u)
const PD = 150; // plane depth (v)
const BOX = 12; // box height
const PAD = 26;
const LABEL = 118; // room for layer labels on the right
const GAP_MIN = 24;
const GAP_MAX = 92;

type Placed = Part & { layer: number; uc: number; vc: number; bw: number; bd: number };

function place(arch: Architecture): Placed[] {
  return arch.layers.flatMap((l, li) =>
    l.parts.map((p, i) => {
      const n = l.parts.length;
      return { ...p, layer: li, uc: (PW * (i + 0.5)) / n, vc: PD / 2, bw: Math.min((PW / n) * 0.84, 176), bd: PD * 0.58 };
    }),
  );
}

/**
 * An exploded diagram of one case study's architecture — isometric layers you
 * can pull apart (scroll it in, drag up/down on it, or use the slider) and
 * parts you can select to read what they do and what they connect to. Only
 * connections the case study states are drawn. Static in Focus mode.
 */
function Diagram({ arch, hue }: { arch: Architecture; hue: number }) {
  const enhanced = useEnhancedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const parts = place(arch);
  const L = arch.layers.length;
  const zMax = (L - 1) * GAP_MAX;
  const OX = PAD + PD * C;
  const OY = PAD + zMax + BOX + 18;
  const W = PAD * 2 + (PW + PD) * C + LABEL;
  const H = OY + (PW + PD) * S + PAD;

  const gapMV = useMotionValue(enhanced ? GAP_MIN : GAP_MAX * 0.82);
  const [gap, setGap] = useState(gapMV.get());
  useMotionValueEvent(gapMV, "change", (v) => setGap(v));
  useEffect(() => {
    if (!enhanced) {
      gapMV.set(GAP_MAX * 0.82);
      return;
    }
    if (!inView) {
      gapMV.set(GAP_MIN); // assembled until it scrolls in, then it comes apart
      return;
    }
    const a = animate(gapMV, GAP_MAX * 0.82, { type: "spring", stiffness: 70, damping: 14, delay: 0.15 });
    return () => a.stop();
  }, [inView, enhanced, gapMV]);

  const [sel, setSel] = useState<string>(parts[0].id);
  const [hot, setHot] = useState<string | null>(null);
  const focus = hot ?? sel;
  const linked = new Set(arch.wires.filter(([a, b]) => a === focus || b === focus).flatMap((w) => w));

  const P = (u: number, v: number, z: number) => ({ x: stable(OX + (u - v) * C, 1), y: stable(OY + (u + v) * S - z, 1) });
  const pts = (list: { x: number; y: number }[]) => list.map((p) => `${p.x},${p.y}`).join(" ");
  const zOf = (layer: number) => layer * gap;
  const byId = Object.fromEntries(parts.map((p) => [p.id, p]));

  const drag = useRef<{ y: number; g: number } | null>(null);
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as Element).closest("[data-part]")) return;
    drag.current = { y: e.clientY, g: gapMV.get() };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    gapMV.set(Math.max(GAP_MIN * 0.6, Math.min(GAP_MAX * 1.08, drag.current.g + (drag.current.y - e.clientY) * 0.5)));
  };
  const onUp = () => {
    drag.current = null;
  };

  const selected = byId[sel];
  const from = arch.wires.filter(([, b]) => b === sel).map(([a]) => byId[a]);
  const to = arch.wires.filter(([a]) => a === sel).map(([, b]) => byId[b]);
  const partKey = (e: KeyboardEvent<SVGGElement>, id: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setSel(id);
    }
  };

  return (
    <div className="xd" style={vars({ "--xh": hue })}>
      <div
        ref={ref}
        className="xd-stage"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        data-cursor="Pull apart"
      >
        <svg viewBox={`0 0 ${Math.round(W)} ${Math.round(H)}`} className="xd-svg" role="group" aria-label={`${arch.title}: an exploded diagram — select a part for detail`}>
          {arch.layers.map((layer, li) => {
            const z = zOf(li);
            const corners = [P(0, 0, z), P(PW, 0, z), P(PW, PD, z), P(0, PD, z)];
            const labelAt = P(PW, PD * 0.5, z);
            const mine = parts.filter((p) => p.layer === li);
            return (
              <g key={layer.id}>
                <polygon points={pts(corners)} className="xd-plane" />
                <text x={stable(labelAt.x + 14, 1)} y={stable(labelAt.y + 4, 1)} className="xd-layer">
                  {layer.label}
                </text>
                {/* Wires that start on this layer, drawn before the layers above. */}
                {arch.wires
                  .filter(([a]) => byId[a]?.layer === li)
                  .map(([a, b]) => {
                    const A = byId[a];
                    const B = byId[b];
                    const p1 = P(A.uc, A.vc, zOf(A.layer) + BOX);
                    const p2 = P(B.uc, B.vc, zOf(B.layer));
                    const on = a === focus || b === focus;
                    return (
                      <line key={`${a}-${b}`} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} className={on ? "xd-wire xd-wire-on" : "xd-wire"} />
                    );
                  })}
                {mine.map((p) => {
                  const u0 = p.uc - p.bw / 2;
                  const u1 = p.uc + p.bw / 2;
                  const v0 = p.vc - p.bd / 2;
                  const v1 = p.vc + p.bd / 2;
                  const top = [P(u0, v0, z + BOX), P(u1, v0, z + BOX), P(u1, v1, z + BOX), P(u0, v1, z + BOX)];
                  const right = [P(u1, v0, z + BOX), P(u1, v1, z + BOX), P(u1, v1, z), P(u1, v0, z)];
                  const left = [P(u0, v1, z + BOX), P(u1, v1, z + BOX), P(u1, v1, z), P(u0, v1, z)];
                  const c = P(p.uc, p.vc, z + BOX);
                  // Hovering dims what isn't connected; a selection only highlights.
                  const state = p.id === sel ? "sel" : p.id === hot ? "hot" : linked.has(p.id) ? "linked" : hot ? "dim" : "idle";
                  return (
                    <g
                      key={p.id}
                      data-part={p.id}
                      data-state={state}
                      className="xd-part"
                      tabIndex={0}
                      role="button"
                      aria-pressed={p.id === sel}
                      aria-label={`${p.label}${p.sub ? `, ${p.sub}` : ""} — ${layer.label}`}
                      onPointerEnter={() => setHot(p.id)}
                      onPointerLeave={() => setHot(null)}
                      onFocus={() => setHot(p.id)}
                      onBlur={() => setHot(null)}
                      onClick={() => setSel(p.id)}
                      onKeyDown={(e) => partKey(e, p.id)}
                    >
                      <polygon points={pts(left)} className="xd-side-l" />
                      <polygon points={pts(right)} className="xd-side-r" />
                      <polygon points={pts(top)} className="xd-top" />
                      <text x={c.x} y={stable(c.y + (p.sub ? -3 : 4), 1)} className="xd-label" textAnchor="middle">
                        {p.label}
                      </text>
                      {p.sub && (
                        <text x={c.x} y={stable(c.y + 13, 1)} className="xd-sub" textAnchor="middle">
                          {p.sub}
                        </text>
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="xd-side">
        <label className="xd-range">
          <span>Separation</span>
          <input
            type="range"
            min={GAP_MIN * 0.6}
            max={GAP_MAX * 1.08}
            step={1}
            value={Math.round(gap)}
            onChange={(e) => gapMV.set(Number(e.target.value))}
          />
        </label>
        <AnimatePresence mode="wait">
          <motion.div
            key={selected.id}
            className="xd-detail"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            aria-live="polite"
          >
            <p className="xd-kicker">{arch.layers[selected.layer].label}</p>
            <h4 className="xd-title">
              {selected.label}
              {selected.sub && <span> · {selected.sub}</span>}
            </h4>
            <p className="xd-text">{selected.detail}</p>
            {(from.length > 0 || to.length > 0) && (
              <div className="xd-links">
                {from.length > 0 && (
                  <p>
                    <span>From</span>
                    {from.map((f) => (
                      <button key={f.id} type="button" onClick={() => setSel(f.id)}>
                        {f.label}
                      </button>
                    ))}
                  </p>
                )}
                {to.length > 0 && (
                  <p>
                    <span>Into</span>
                    {to.map((t) => (
                      <button key={t.id} type="button" onClick={() => setSel(t.id)}>
                        {t.label}
                      </button>
                    ))}
                  </p>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export function Exploded({ list, hue }: { list: Architecture[]; hue: number }) {
  const [i, setI] = useState(0);
  return (
    <div>
      {list.length > 1 && (
        <div className="seg mb-6" role="tablist" aria-label="Architecture" onKeyDown={event => {
          const n = list.length;
          const next = event.key === "ArrowRight" ? (i + 1) % n : event.key === "ArrowLeft" ? (i + n - 1) % n : event.key === "Home" ? 0 : event.key === "End" ? n - 1 : null;
          if (next === null) return;
          event.preventDefault();
          setI(next);
          event.currentTarget.querySelectorAll<HTMLButtonElement>("button")[next]?.focus();
        }}>
          {list.map((a, k) => (
            <button key={a.id} type="button" role="tab" tabIndex={k === i ? 0 : -1} aria-selected={k === i} className="seg-btn" onClick={() => setI(k)}>
              {a.title}
            </button>
          ))}
        </div>
      )}
      <Diagram key={list[i].id} arch={list[i]} hue={hue} />
      <details className="mt-6"><summary className="link cursor-pointer">Read the architecture as text</summary>
        {list.map(arch => <section key={arch.id} className="mt-5"><h3 className="font-semibold">{arch.title}</h3>
          {arch.layers.map(layer => <div key={layer.id} className="mt-3"><h4>{layer.label}</h4><ul className="list-disc pl-6">{layer.parts.map(part => <li key={part.id}><strong>{part.label}.</strong> {part.detail}</li>)}</ul></div>)}
        </section>)}
      </details>
    </div>
  );
}
