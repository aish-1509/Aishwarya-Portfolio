"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type RefObject, type KeyboardEvent as RKeyboardEvent, type PointerEvent as RPointerEvent } from "react";
import { KIND, monthLabel } from "@/content/career";
import {
  LANE_KINDS,
  LANES,
  LO,
  N,
  NEWEST,
  ORDER,
  concurrency,
  datesOf,
  duration,
  lensWindow,
  makeScale,
  precisionOf,
  spanOf,
  yearTicks,
} from "@/components/river/time";
import { usePainter, useRiver } from "@/components/river/store";

const vars = (v: Record<string, string | number>) => v as CSSProperties;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const f1 = (v: number) => v.toFixed(1);

/** Width share the Time Lens gives its window. */
const SHARE = 0.56;
const MONTH_POOL = 40;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type Geom = {
  W: number;
  H: number;
  x0: number;
  innerW: number;
  laneY: number[];
  lanesTop: number;
  lanesBottom: number;
  riverTop: number;
  riverH: number;
  axisY: number;
  narrow: boolean;
};

function geometry(W: number, narrow: boolean): Geom {
  const G = narrow ? 2 : 96;
  const LH = narrow ? 10 : 11.5;
  const GG = narrow ? 5 : 7;
  const top = 24; // a band above the lanes for the pointer read-out
  const laneY: number[] = [];
  let y = top;
  LANES.lanes.forEach((l, i) => {
    if (i > 0 && l.kind !== LANES.lanes[i - 1].kind) y += GG;
    laneY.push(y + LH / 2);
    y += LH;
  });
  const lanesBottom = y;
  const riverTop = lanesBottom + 8;
  const riverH = narrow ? 16 : 20;
  const axisY = riverTop + riverH + 8;
  return { W, H: axisY + 20, x0: G, innerW: Math.max(10, W - G - 8), laneY, lanesTop: top, lanesBottom, riverTop, riverH, axisY, narrow };
}

export type TimelineGeo = { anchorX: number; anchorY: number; lanesTop: number };

/**
 * The timeline as an instrument. Every chapter is drawn to scale in its kind's
 * lane — overlaps visible, year-only dates feathered at the ends — above the
 * river: a band as wide as the number of chapters running at once. The light
 * on it is `pos`, the same value that poses the cards, so dragging either one
 * moves the other. Hover previews; press-and-drag scrubs (the gallery follows,
 * Escape puts it back); a tap selects. The Time Lens magnifies the selected
 * chapter's stretch of time and says so.
 */
export function Timeline({ geoRef }: { geoRef: RefObject<TimelineGeo> }) {
  const r = useRiver();
  const { pos, lensAmt, lensA, lensB, sel, preview, setPreview, go, step, setScrubbing, lens, setLens, present, hi, calm } = r;
  const wrap = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(0);
  const [narrow, setNarrow] = useState(false);
  const g = useMemo(() => geometry(W, narrow), [W, narrow]);
  const gRef = useRef(g);
  const selRef = useRef(sel);
  const previewRef = useRef(preview);
  useLayoutEffect(() => {
    gRef.current = g;
    selRef.current = sel;
    previewRef.current = preview;
  });

  const spans = useMemo(() => ORDER.map((c) => spanOf(c, present)), [present]);
  const river = useMemo(() => concurrency(present, LO, hi), [present, hi]);
  const years = useMemo(() => yearTicks(LO, hi), [hi]);

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => {
      setW(el.clientWidth);
      setNarrow(el.clientWidth < 720);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* ---- refs to everything the painter moves ---- */
  const seg = useRef<(SVGLineElement | null)[]>([]);
  const glow = useRef<(SVGLineElement | null)[]>([]);
  const grad = useRef<(SVGLinearGradientElement | null)[]>([]);
  const hits = useRef<(HTMLButtonElement | null)[]>([]);
  const yearEls = useRef<(SVGGElement | null)[]>([]);
  const monthEls = useRef<(SVGGElement | null)[]>([]);
  const riverPath = useRef<SVGPathElement>(null);
  const riverLit = useRef<SVGPathElement>(null);
  const riverLight = useRef<SVGRadialGradientElement>(null);
  const lensBand = useRef<SVGGElement>(null);
  const lensRect = useRef<SVGRectElement>(null);
  const lensLabel = useRef<SVGTextElement>(null);
  const playhead = useRef<SVGGElement>(null);
  const pulse = useRef<SVGCircleElement>(null);
  const bracket = useRef<SVGPathElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const caret = useRef<HTMLSpanElement>(null);
  const cardW = useRef(240);
  const lastGeoKey = useRef("");
  const xs = useRef<{ a: number; b: number }[]>([]);

  usePainter(() => {
    const G = gRef.current;
    if (!G.W) return;
    const amt = lensAmt.get();
    const la = lensA.get();
    const lb = lensB.get();
    const p = clamp(pos.get(), -0.6, NEWEST + 0.6);
    const sc = makeScale(LO, hi, amt > 0.0005 ? { a: la, b: lb, share: SHARE, amt } : null);
    const X = (m: number) => G.x0 + sc.x(m) * G.innerW;

    // Geometry that depends only on the scale: segments, ticks, river, lens band.
    const key = `${G.W}|${G.narrow}|${amt.toFixed(4)}|${la.toFixed(3)}|${lb.toFixed(3)}`;
    if (key !== lastGeoKey.current) {
      lastGeoKey.current = key;
      xs.current = spans.map((s) => {
        let a = X(s.a);
        let b = X(s.b);
        if (b - a < 7) {
          const m = (a + b) / 2;
          a = m - 3.5;
          b = m + 3.5;
        }
        return { a, b };
      });
      xs.current.forEach(({ a, b }, k) => {
        const y = G.laneY[LANES.laneOf[k]];
        const inset = Math.min(1.6, (b - a) / 2);
        for (const el of [seg.current[k], glow.current[k]]) {
          if (!el) continue;
          el.setAttribute("x1", f1(a + inset));
          el.setAttribute("x2", f1(b - inset));
          el.setAttribute("y1", f1(y));
          el.setAttribute("y2", f1(y));
        }
        const gr = grad.current[k];
        if (gr) {
          gr.setAttribute("x1", f1(a));
          gr.setAttribute("x2", f1(b));
        }
        const h = hits.current[k];
        if (h) {
          h.style.transform = `translate(${f1(a - 3)}px, ${f1(y - 7)}px)`;
          h.style.width = `${f1(b - a + 6)}px`;
        }
      });
      // Years: thin the labels where time is compressed.
      let lastX = -1e9;
      years.forEach((m, i) => {
        const el = yearEls.current[i];
        if (!el) return;
        const x = X(m);
        el.setAttribute("transform", `translate(${f1(x)},0)`);
        const room = x - lastX >= (G.narrow ? 34 : 40);
        el.style.opacity = room ? "1" : "0";
        if (room) lastX = x;
      });
      // Months, inside the lens only.
      const firstM = Math.ceil(la);
      const showMonths = amt > 0.02;
      for (let i = 0; i < MONTH_POOL; i++) {
        const el = monthEls.current[i];
        if (!el) continue;
        const m = firstM + i;
        if (!showMonths || m >= lb || m % 12 === 0) {
          el.style.display = "none";
          continue;
        }
        el.style.display = "";
        el.setAttribute("transform", `translate(${f1(X(m))},0)`);
        el.style.opacity = (amt * 0.9).toFixed(2);
        const label = el.lastElementChild as SVGTextElement | null;
        if (label && label.textContent !== MONTHS[m % 12]) label.textContent = MONTHS[m % 12];
        if (label) label.style.opacity = (X(m + 1) - X(m) > 26 && m % 3 === 0) || X(m + 1) - X(m) > 44 ? "1" : "0";
      }
      // The river: as wide, at each month, as the number of chapters running.
      const mid = G.riverTop + G.riverH / 2;
      const top: string[] = [];
      const bot: string[] = [];
      river.smooth.forEach((v, i) => {
        const x = X(LO + i + 0.5);
        const h = 1.2 + (v / river.max) * (G.riverH / 2 - 1.2);
        top.push(`${f1(x)},${f1(mid - h)}`);
        bot.push(`${f1(x)},${f1(mid + h)}`);
      });
      const d = `M${top.join(" L")} L${bot.reverse().join(" L")} Z`;
      riverPath.current?.setAttribute("d", d);
      riverLit.current?.setAttribute("d", d);
      // The lens band.
      const lb0 = X(la);
      const lb1 = X(lb);
      if (lensBand.current) lensBand.current.style.opacity = amt.toFixed(3);
      if (lensRect.current) {
        lensRect.current.setAttribute("x", f1(lb0));
        lensRect.current.setAttribute("width", f1(Math.max(0, lb1 - lb0)));
      }
      if (lensLabel.current) {
        lensLabel.current.setAttribute("x", f1(lb1 - 6));
        lensLabel.current.textContent = `×${sc.mag((la + lb) / 2).toFixed(1)}`;
      }
    }

    // What follows `pos`: the light on each line, the playhead, the floating card.
    const k0 = Math.floor(clamp(p, 0, NEWEST));
    const k1 = Math.min(NEWEST, k0 + 1);
    const t = clamp(p - k0, 0, 1);
    const P = xs.current;
    if (!P.length) return;
    const anchor = (k: number) => P[k].a + Math.min(10, (P[k].b - P[k].a) / 2);
    const ax = anchor(k0) + (anchor(k1) - anchor(k0)) * t;
    const ay = G.laneY[LANES.laneOf[k0]] + (G.laneY[LANES.laneOf[k1]] - G.laneY[LANES.laneOf[k0]]) * t;
    const hov = previewRef.current;
    ORDER.forEach((_, k) => {
      const light = clamp(1 - Math.abs(k - p), 0, 1);
      const s = seg.current[k];
      const gl = glow.current[k];
      if (s) {
        s.style.opacity = (0.42 + 0.58 * Math.max(light, hov === k ? 0.55 : 0)).toFixed(3);
        s.setAttribute("stroke-width", f1(3 + light * 2.2));
      }
      if (gl) gl.style.opacity = (light * 0.55).toFixed(3);
    });
    playhead.current?.setAttribute("transform", `translate(${f1(ax)},0)`);
    const dot = playhead.current?.lastElementChild;
    if (dot) dot.setAttribute("cy", f1(ay));
    pulse.current?.setAttribute("cy", f1(G.laneY[LANES.laneOf[Math.round(clamp(p, 0, NEWEST))]]));
    riverLight.current?.setAttribute("cx", f1(ax));
    const ks = Math.round(clamp(p, 0, NEWEST));
    if (bracket.current) {
      const { a, b } = P[ks];
      const y = G.riverTop + G.riverH + 3;
      bracket.current.setAttribute("d", `M${f1(a)},${f1(y - 3)} L${f1(a)},${f1(y)} L${f1(b)},${f1(y)} L${f1(b)},${f1(y - 3)}`);
    }
    // The floating detail card: above the timeline, kept inside it, its caret on the light.
    const w = cardW.current;
    const left = clamp(ax - w / 2, 0, Math.max(0, G.W - w));
    if (card.current) card.current.style.transform = `translate3d(${f1(left)}px,0,0)`;
    if (caret.current) caret.current.style.transform = `translate3d(${f1(clamp(ax - left, 14, w - 14))}px,0,0)`;
    geoRef.current.anchorX = ax;
    geoRef.current.anchorY = ay;
    geoRef.current.lanesTop = G.lanesTop;
  });

  // Re-measure the floating card when its text changes.
  useLayoutEffect(() => {
    if (card.current) cardW.current = card.current.offsetWidth;
    r.schedule();
  }, [sel, W, r]);
  // Geometry is stale whenever the layout or the data's "now" changes.
  useLayoutEffect(() => {
    lastGeoKey.current = "";
    r.schedule();
  }, [g, spans, river, r]);

  /* ---- pointer: hover previews, press-and-drag scrubs, tap selects ---- */
  const [hover, setHover] = useState<{ x: number; k: number | null; m: number } | null>(null);
  const scrub = useRef<{ id: number; x0: number; k0: number; last: number; moved: boolean } | null>(null);

  const pick = (x: number, y: number, threshold: number) => {
    const G = gRef.current;
    let best = -1;
    let bestD = Infinity;
    xs.current.forEach(({ a, b }, k) => {
      const dx = x < a ? a - x : x > b ? x - b : 0;
      const dy = (Math.abs(y - G.laneY[LANES.laneOf[k]]) / 13) * 9;
      const d = Math.hypot(dx, dy);
      if (d < bestD) {
        bestD = d;
        best = k;
      }
    });
    return bestD <= threshold ? best : -1;
  };
  const local = (e: { clientX: number; clientY: number }) => {
    const rect = wrap.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };
  const timeAt = (x: number) => {
    const G = gRef.current;
    const amt = lensAmt.get();
    const sc = makeScale(LO, hi, amt > 0.0005 ? { a: lensA.get(), b: lensB.get(), share: SHARE, amt } : null);
    return sc.m(clamp((x - G.x0) / G.innerW, 0, 1));
  };

  const endScrub = (commit: boolean) => {
    const s = scrub.current;
    scrub.current = null;
    setScrubbing(false);
    if (!s) return;
    go(commit ? s.last : s.k0);
  };

  const onPointerDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if ((e.target as HTMLElement).closest("button.rv-tl-toggle")) return;
    const { x, y } = local(e);
    const k = pick(x, y, Infinity);
    scrub.current = { id: e.pointerId, x0: e.clientX, k0: selRef.current, last: k, moved: false };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
  };
  const onPointerMove = (e: RPointerEvent<HTMLDivElement>) => {
    const { x, y } = local(e);
    const s = scrub.current;
    if (s && s.id === e.pointerId) {
      if (!s.moved && Math.abs(e.clientX - s.x0) < 4) return;
      if (!s.moved) {
        s.moved = true;
        setScrubbing(true);
      }
      const k = pick(x, y, Infinity);
      setHover({ x, k, m: timeAt(x) });
      if (k >= 0 && k !== s.last) {
        s.last = k;
        go(k, { soft: true }); // the gallery glides after the scrub, chapter by chapter
      }
      return;
    }
    if (e.pointerType === "touch") return;
    const k = pick(x, y, 26);
    setHover({ x, k: k >= 0 ? k : null, m: timeAt(x) });
    setPreview(k >= 0 ? k : null);
  };
  const onPointerUp = (e: RPointerEvent<HTMLDivElement>) => {
    const s = scrub.current;
    if (!s || s.id !== e.pointerId) return;
    if (s.moved) endScrub(true);
    else {
      scrub.current = null;
      if (s.last >= 0) go(s.last);
    }
    if (e.pointerType === "touch") setHover(null);
  };
  const onPointerCancel = () => {
    if (scrub.current) endScrub(false);
    setHover(null);
  };
  const onLeave = () => {
    if (scrub.current) return;
    setHover(null);
    setPreview(null);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && scrub.current?.moved) {
        e.preventDefault();
        e.stopPropagation();
        endScrub(false);
        setHover(null);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
    // endScrub only touches refs and stable store actions.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---- keyboard: a radio group in time order ---- */
  const focusK = (k: number) => requestAnimationFrame(() => hits.current[clamp(k, 0, NEWEST)]?.focus({ preventScroll: true }));
  const onKey = (e: RKeyboardEvent<HTMLDivElement>) => {
    const k = selRef.current;
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      step(-1);
      focusK(k - 1);
    } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      step(1);
      focusK(k + 1);
    } else if (e.key === "Home") {
      go(0);
      focusK(0);
    } else if (e.key === "End") {
      go(NEWEST);
      focusK(NEWEST);
    } else if (e.key.toLowerCase() === "l" && !e.metaKey && !e.ctrlKey) setLens(!lens);
    else return;
    e.preventDefault();
  };

  const c = ORDER[sel];
  const dur = duration(c, present);
  const hc = hover?.k != null ? ORDER[hover.k] : null;
  const hoverLeft = hover ? clamp(hover.x, 90, Math.max(90, W - 90)) : 0;

  return (
    <div className="rv-tl-wrap" data-narrow={narrow || undefined} data-lens={lens || undefined}>
      <div
        ref={wrap}
        className="rv-tl"
        style={vars({ height: `${g.H}px` })}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onPointerLeave={onLeave}
        data-cursor="Scrub"
      >
        {!narrow &&
          LANE_KINDS.map((kind) => {
            const ls = LANES.lanes.map((l, i) => ({ l, i })).filter((x) => x.l.kind === kind);
            const y = (g.laneY[ls[0].i] + g.laneY[ls[ls.length - 1].i]) / 2;
            return (
              <span key={kind} className="rv-tl-kind" style={vars({ top: `${y}px`, "--kind": KIND[kind].color })} aria-hidden>
                {KIND[kind].label}
              </span>
            );
          })}
        {narrow || <span className="rv-tl-river-label" style={{ top: `${g.riverTop + g.riverH / 2}px` }} aria-hidden>At once</span>}

        <svg className="rv-tl-svg" width={W || 1} height={g.H} viewBox={`0 0 ${W || 1} ${g.H}`} aria-hidden>
          <defs>
            <linearGradient id="rv-river-fill" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#a0a5b2" stopOpacity="0.18" />
              <stop offset="0.75" stopColor="#c7cbe0" stopOpacity="0.26" />
              <stop offset="1" stopColor="#f5f5f7" stopOpacity="0.32" />
            </linearGradient>
            <radialGradient ref={riverLight} id="rv-river-light" gradientUnits="userSpaceOnUse" cx="0" cy={g.riverTop + g.riverH / 2} r={narrow ? 60 : 110}>
              <stop offset="0" stopColor={c.palette[0]} stopOpacity="0.95" />
              <stop offset="1" stopColor={c.palette[0]} stopOpacity="0" />
            </radialGradient>
            {ORDER.map((ch, k) =>
              precisionOf(ch) === "year" ? (
                <linearGradient key={ch.id} ref={(n) => void (grad.current[k] = n)} id={`rv-feather-${ch.id}`} gradientUnits="userSpaceOnUse" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0" stopColor={KIND[ch.kind].color} stopOpacity="0" />
                  <stop offset="0.035" stopColor={KIND[ch.kind].color} stopOpacity="1" />
                  <stop offset="0.965" stopColor={KIND[ch.kind].color} stopOpacity="1" />
                  <stop offset="1" stopColor={KIND[ch.kind].color} stopOpacity="0" />
                </linearGradient>
              ) : null,
            )}
          </defs>

          {/* Lane guides */}
          {g.laneY.map((y, i) => (
            <line key={i} x1={g.x0} x2={g.x0 + g.innerW} y1={y} y2={y} className="rv-tl-guide" />
          ))}

          {/* The lens band */}
          <g ref={lensBand} className="rv-tl-lens" style={{ opacity: 0 }}>
            <rect ref={lensRect} x="0" y={g.lanesTop - 8} width="0" height={g.axisY - g.lanesTop + 10} rx="10" />
            <text ref={lensLabel} y={g.lanesTop - 1} textAnchor="end" className="rv-tl-lens-label">
              ×1
            </text>
          </g>

          {/* Years and (inside the lens) months */}
          {years.map((m, i) => (
            <g key={m} ref={(n) => void (yearEls.current[i] = n)} className="rv-tl-year">
              <line y1={g.lanesTop - 4} y2={g.axisY - 2} />
              <text y={g.axisY + 10} textAnchor="middle">
                {Math.floor(m / 12)}
              </text>
            </g>
          ))}
          {Array.from({ length: MONTH_POOL }, (_, i) => (
            <g key={i} ref={(n) => void (monthEls.current[i] = n)} className="rv-tl-month" style={{ display: "none" }}>
              <line y1={g.riverTop + g.riverH + 1} y2={g.riverTop + g.riverH + 5} />
              <text y={g.axisY + 10} textAnchor="middle">
                {""}
              </text>
            </g>
          ))}

          {/* The river */}
          <path ref={riverPath} className="rv-tl-river" fill="url(#rv-river-fill)" />
          <path ref={riverLit} className="rv-tl-river-lit" fill="url(#rv-river-light)" />

          {/* The chapters */}
          {ORDER.map((ch, k) => {
            const feather = precisionOf(ch) === "year";
            return (
              <g key={ch.id} data-k={k} className="rv-tl-seg" style={vars({ "--accent": ch.palette[0], "--kind": KIND[ch.kind].color })}>
                <line ref={(n) => void (glow.current[k] = n)} className="rv-tl-glow" stroke={feather ? `url(#rv-feather-${ch.id})` : ch.palette[0]} />
                <line ref={(n) => void (seg.current[k] = n)} className="rv-tl-line" stroke={feather ? `url(#rv-feather-${ch.id})` : KIND[ch.kind].color} />
              </g>
            );
          })}

          {/* The selected chapter's span, bracketed on the axis */}
          <path ref={bracket} className="rv-tl-bracket" style={vars({ "--accent": c.palette[0] })} />

          {/* The light that follows pos */}
          <g ref={playhead} className="rv-tl-playhead" style={vars({ "--accent": c.palette[0] })}>
            <line y1={g.lanesTop - 6} y2={g.H + 8} />
            {!calm && <circle key={`pulse-${sel}`} ref={pulse} r="4.5" cy="0" className="rv-tl-pulse" />}
            <circle r="4.5" cy="0" />
          </g>
        </svg>

        {/* Pointer read-out */}
        {hover && (
          <>
            <span className="rv-tl-pointer" style={{ transform: `translateX(${hover.x}px)` }} aria-hidden />
            <span className="rv-tl-hover" style={{ transform: `translate(${hoverLeft}px, 0) translateX(-50%)` }} aria-hidden>
              {hc ? (
                <>
                  <b>{hc.short.replace("\n", " ")}</b> · {datesOf(hc)}
                </>
              ) : (
                monthLabel(Math.floor(hover.m))
              )}
            </span>
          </>
        )}

        {/* Keyboard and assistive tech: one radio per chapter, in time order */}
        <div className="rv-tl-hits" role="radiogroup" aria-label="Every chapter in time order — arrow keys move through them, L toggles the time lens" onKeyDown={onKey}>
          {ORDER.map((ch, k) => (
            <button
              key={ch.id}
              ref={(n) => void (hits.current[k] = n)}
              type="button"
              role="radio"
              aria-checked={k === sel}
              tabIndex={k === sel ? 0 : -1}
              aria-label={`${ch.org}: ${ch.title}, ${datesOf(ch)}, ${duration(ch, present).long}`}
              onClick={(e) => {
                if (e.detail === 0) go(k); // keyboard activation; pointers are handled by the timeline
              }}
              className="rv-tl-hit"
              data-calm={calm || undefined}
            />
          ))}
        </div>
      </div>
      <div className="rv-tl-detail-row" aria-hidden>
        <div ref={card} className="rv-tl-detail" style={vars({ "--accent": c.palette[0], "--kind": KIND[c.kind].color })}>
          <span ref={caret} className="rv-tl-caret" />
          <div key={sel} className={calm ? undefined : "rv-tl-detail-in"}>
          <p className="rv-tl-detail-top">
            <b>{c.short.replace("\n", " ")}</b>
            <span className="tabular-nums">
              Chapter {sel + 1} of {N}
            </span>
          </p>
          <p className="rv-tl-detail-role">{c.title}</p>
          <p className="rv-tl-detail-dates tabular-nums">
            {datesOf(c)} · {dur.short}
            {precisionOf(c) === "year" && <span className="rv-tl-approx"> · dated to the year</span>}
          </p>
          </div>
        </div>
      </div>

    </div>
  );
}

/** "Drawn to scale" ⇄ "Time lens": what the timeline is showing, and the switch between them. */
export function LensControl() {
  const { lens, setLens, sel, present, hi } = useRiver();
  const [a, b] = lensWindowLabel(sel, present, hi);
  return (
    <span className="rv-lens">
      <button type="button" className="rv-tl-toggle" aria-pressed={lens} onClick={() => setLens(!lens)} title="Magnify the selected chapter's stretch of time (L)">
        <span className="rv-tl-toggle-glass" aria-hidden />
        Time lens
      </button>
      <span className="rv-tl-scale" aria-live="polite">
        {lens ? (
          <>
            <b>Magnified</b> {a} – {b}, the rest compressed
          </>
        ) : (
          <>
            <b>Drawn to scale</b> · every month the same width
          </>
        )}
      </span>
    </span>
  );
}

const lensWindowLabel = (k: number, present: number, hi: number) => {
  const [a, b] = lensWindow(ORDER[k], present, LO, hi);
  return [monthLabel(Math.round(a)), monthLabel(Math.round(b) - 1)];
};
