"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import type { Motif as MotifKind } from "@/content/career";
import { countItems, schools } from "@/content/schools";

/**
 * Each chapter's visual identity — a small interactive scene drawn on canvas,
 * reacting to the pointer. Illustrative motifs, not data: none of them shows
 * an employer's systems, datasets or results (labels used are the public
 * names of the work, e.g. DXC's three tools, LISA 1.0, the IGCSE grades).
 * Paused offscreen and after a few idle seconds; not mounted in Focus mode or
 * under reduced motion.
 */

type Pal = readonly [string, string, string];
type Ptr = { x: number; y: number; on: boolean };
type Box = { data?: unknown };
type Draw = (g: CanvasRenderingContext2D, W: number, H: number, t: number, p: Ptr, pal: Pal, box: Box, dt: number) => void;

const keep = <T,>(box: Box, init: () => T): T => (box.data ??= init()) as T;

const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const;
};
const rgba = (hex: string, a: number) => {
  const [r, g, b] = rgb(hex);
  return `rgba(${r},${g},${b},${a})`;
};
const near = (p: Ptr, x: number, y: number, r: number) => p.on && (p.x - x) ** 2 + (p.y - y) ** 2 < r * r;
const roundRect = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
};
const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Helvetica, Arial, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

/* ------------------------------------------------------------- Apple */
// The present chapter: white light split into the six colours of the 1977 mark — an arc rising over the
// corner of the room, its centre beyond the corner so only the arc comes in (it never crosses the words).
// Brightest toward the pointer; near it the colours spread apart, as through a prism; a point of white
// light travels it. Nothing dark — no disc, no eclipse.
const SIX = ["#61bb46", "#fdb827", "#f5821f", "#e03a3e", "#963d97", "#009ddc"] as const;
const apple: Draw = (g, W, H, t, p, _pal, box) => {
  const dust = keep(box, () => Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random(), ph: Math.random() * 6.28 })));
  for (const s of dust) {
    g.fillStyle = `rgba(255,255,255,${(0.04 + s.r * 0.14 * (0.65 + 0.35 * Math.sin(t * 0.7 + s.ph))).toFixed(3)})`;
    g.fillRect(s.x * W, s.y * H, 1.1, 1.1);
  }
  const cx = W * 1.08;
  const cy = -H * 0.17;
  const R = W * 0.645;
  const toward = p.on ? Math.atan2(p.y - cy, p.x - cx) : Math.PI * 0.74 + Math.sin(t * 0.22) * 0.16;
  const prism = p.on ? Math.max(0, 1 - Math.abs(Math.hypot(p.x - cx, p.y - cy) - R) / 150) : 0;
  const gap = Math.max(3, W * 0.0085) * (1 + prism * 0.9);
  const lit = (a: number) => 0.16 + 0.84 * Math.pow(Math.max(0, Math.cos(a - toward)), 7);
  // The light along the arc, as a conic gradient: one seamless stroke per band.
  const conic = typeof g.createConicGradient === "function";
  const along = (hex: string, alpha: number, lift = 0) => {
    const [r, gg, b] = rgb(hex);
    const c = (k: number) => `rgba(${Math.min(255, r + lift)},${Math.min(255, gg + lift)},${Math.min(255, b + lift)},${k.toFixed(3)})`;
    if (!conic) return c(alpha * 0.5);
    const grd = g.createConicGradient(0, cx, cy);
    for (let k = 0; k <= 48; k++) grd.addColorStop(k / 48, c(alpha * lit((k / 48) * Math.PI * 2)));
    return grd;
  };
  const a0 = Math.PI * 0.42;
  const a1 = Math.PI * 1.1;
  g.globalCompositeOperation = "lighter";
  // The light spilling into the room, inside the arc.
  g.strokeStyle = along("#ffffff", 0.05);
  g.lineWidth = gap * 16;
  g.beginPath();
  g.arc(cx, cy, R - gap * 9, a0, a1);
  g.stroke();
  SIX.forEach((hex, i) => {
    const r = R - i * gap;
    g.strokeStyle = along(hex, 0.24);
    g.lineWidth = gap * 1.7;
    g.beginPath();
    g.arc(cx, cy, r, a0, a1);
    g.stroke();
    g.strokeStyle = along(hex, 0.95, 70);
    g.lineWidth = 1.3;
    g.beginPath();
    g.arc(cx, cy, r, a0, a1);
    g.stroke();
  });
  // Now: a point of white light, travelling.
  const an = a0 + (a1 - a0) * ((t * 0.045) % 1);
  const nx = cx + Math.cos(an) * (R - gap * 2.5);
  const ny = cy + Math.sin(an) * (R - gap * 2.5);
  const glow = g.createRadialGradient(nx, ny, 0, nx, ny, gap * 6);
  glow.addColorStop(0, "rgba(255,255,255,0.9)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = glow;
  g.beginPath();
  g.arc(nx, ny, gap * 6, 0, Math.PI * 2);
  g.fill();
  g.globalCompositeOperation = "source-over";
};

/* --------------------------------------------- Augmentus — robotics */
const PHI = (1 + Math.sqrt(5)) / 2;
const ICO = [
  [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
  [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
  [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
].map(([x, y, z]) => {
  const l = Math.hypot(x, y, z);
  return [x / l, y / l, z / l];
});
const ICO_EDGES: [number, number][] = [];
ICO.forEach((a, i) =>
  ICO.forEach((b, j) => {
    if (j > i && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1.1) ICO_EDGES.push([i, j]);
  }),
);
const robotics: Draw = (g, W, H, t, p, pal) => {
  const cx = W / 2;
  const cy = H * 0.46;
  const S = Math.min(W, H) * 0.3;
  const yaw = t * 0.45 + (p.on ? (p.x / W - 0.5) * 2.4 : 0);
  const pitch = 0.42 + (p.on ? (p.y / H - 0.5) * 1.2 : 0);
  const pts = ICO.map(([x, y, z]) => {
    const x1 = x * Math.cos(yaw) - z * Math.sin(yaw);
    const z1 = x * Math.sin(yaw) + z * Math.cos(yaw);
    const y1 = y * Math.cos(pitch) - z1 * Math.sin(pitch);
    const z2 = y * Math.sin(pitch) + z1 * Math.cos(pitch);
    const k = 3.2 / (3.2 + z2);
    return { x: cx + x1 * S * k, y: cy + y1 * S * k, z: z2 };
  });
  // Turntable — rotary calibration.
  const ty = cy + S * 1.22;
  g.strokeStyle = rgba(pal[0], 0.32);
  g.lineWidth = 1;
  g.beginPath();
  g.ellipse(cx, ty, S * 1.25, S * 0.26, 0, 0, Math.PI * 2);
  g.stroke();
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2 + yaw;
    const x = cx + Math.cos(a) * S * 1.25;
    const y = ty + Math.sin(a) * S * 0.26;
    g.fillStyle = rgba(pal[1], Math.sin(a) > 0 ? 0.7 : 0.25);
    g.fillRect(x - 1, y - 1, 2, 2);
  }
  // Wireframe.
  ICO_EDGES.forEach(([a, b]) => {
    const z = (pts[a].z + pts[b].z) / 2;
    g.strokeStyle = rgba(pal[0], 0.25 + (1 - (z + 1) / 2) * 0.6);
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(pts[a].x, pts[a].y);
    g.lineTo(pts[b].x, pts[b].y);
    g.stroke();
  });
  // Scan line — 3D sensing.
  const scan = cy + Math.sin(t * 1.3) * S * 1.05;
  const grad = g.createLinearGradient(cx - S * 1.6, 0, cx + S * 1.6, 0);
  grad.addColorStop(0, rgba(pal[1], 0));
  grad.addColorStop(0.5, rgba(pal[1], 0.75));
  grad.addColorStop(1, rgba(pal[1], 0));
  g.fillStyle = grad;
  g.fillRect(cx - S * 1.6, scan - 0.75, S * 3.2, 1.5);
  pts.forEach((q) => {
    const hit = Math.abs(q.y - scan) < 7;
    g.fillStyle = hit ? "#fff" : rgba(pal[1], 0.85);
    g.beginPath();
    g.arc(q.x, q.y, hit ? 3.2 : 2, 0, Math.PI * 2);
    g.fill();
    if (hit) {
      g.strokeStyle = rgba(pal[1], 0.9);
      g.strokeRect(q.x - 7, q.y - 7, 14, 14);
    }
  });
};

/* ------------------------------------------ Panasonic — neural signals */
type NState = { nodes: { x: number; y: number; l: number; glow: number }[]; layers: number[][]; sig: { a: number; b: number; s: number; v: number }[]; spawn: number };
const neural: Draw = (g, W, H, _t, p, pal, box, dt) => {
  const st = keep<NState>(box, () => ({ nodes: [], layers: [], sig: [], spawn: 0 }));
  const SHAPE = [3, 5, 6, 5, 3];
  if (!st.nodes.length || st.nodes[0].x > W) {
    st.nodes = [];
    st.layers = SHAPE.map((count, l) =>
      Array.from({ length: count }, (_, i) => {
        st.nodes.push({ x: W * (0.12 + (l / (SHAPE.length - 1)) * 0.76), y: H * (0.5 + (i - (count - 1) / 2) * (0.78 / Math.max(count, 4))), l, glow: 0 });
        return st.nodes.length - 1;
      }),
    );
  }
  const fire = (from: number) => {
    const l = st.nodes[from].l;
    if (l >= SHAPE.length - 1) return;
    st.layers[l + 1].forEach((to) => {
      if (Math.random() < 0.45) st.sig.push({ a: from, b: to, s: 0, v: 0.018 + Math.random() * 0.02 });
    });
  };
  st.spawn -= dt;
  if (st.spawn <= 0) {
    st.spawn = 22;
    fire(st.layers[0][Math.floor(Math.random() * st.layers[0].length)]);
  }
  // The pointer is a stimulus: the nearest node fires.
  if (p.on) {
    let best = -1;
    let bd = 60 * 60;
    st.nodes.forEach((n, i) => {
      const d = (n.x - p.x) ** 2 + (n.y - p.y) ** 2;
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    if (best >= 0 && Math.random() < 0.18 * dt) {
      st.nodes[best].glow = 1;
      fire(best);
    }
  }
  g.lineWidth = 1;
  for (let l = 0; l < SHAPE.length - 1; l++)
    st.layers[l].forEach((a) =>
      st.layers[l + 1].forEach((b) => {
        g.strokeStyle = rgba(pal[0], 0.09);
        g.beginPath();
        g.moveTo(st.nodes[a].x, st.nodes[a].y);
        g.lineTo(st.nodes[b].x, st.nodes[b].y);
        g.stroke();
      }),
    );
  g.globalCompositeOperation = "lighter";
  st.sig = st.sig.filter((s) => {
    s.s += s.v * dt;
    const A = st.nodes[s.a];
    const B = st.nodes[s.b];
    const x = A.x + (B.x - A.x) * s.s;
    const y = A.y + (B.y - A.y) * s.s;
    g.strokeStyle = rgba(pal[1], 0.35);
    g.beginPath();
    g.moveTo(A.x + (B.x - A.x) * Math.max(0, s.s - 0.18), A.y + (B.y - A.y) * Math.max(0, s.s - 0.18));
    g.lineTo(x, y);
    g.stroke();
    g.fillStyle = rgba(pal[1], 0.95);
    g.fillRect(x - 1.5, y - 1.5, 3, 3);
    if (s.s >= 1) {
      B.glow = 1;
      if (Math.random() < 0.55) fire(s.b);
      return false;
    }
    return true;
  });
  if (st.sig.length > 160) st.sig.splice(0, st.sig.length - 160);
  st.nodes.forEach((n) => {
    n.glow *= Math.pow(0.94, dt);
    g.fillStyle = rgba(pal[0], 0.35 + n.glow * 0.6);
    g.beginPath();
    g.arc(n.x, n.y, 3.4 + n.glow * 2.6, 0, Math.PI * 2);
    g.fill();
  });
  g.globalCompositeOperation = "source-over";
};

/* --------------------------------- NTU CCDS research — antibody binding */
const molecule: Draw = (g, W, H, t, p, pal, box) => {
  const ag = keep(box, () => ({ x: W * 0.72, y: H * 0.36 }));
  const tx = p.on ? Math.min(W * 0.9, Math.max(W * 0.5, p.x)) : W * 0.72 + Math.sin(t * 0.6) * 10;
  const ty = p.on ? Math.min(H * 0.8, Math.max(H * 0.2, p.y)) : H * 0.36 + Math.cos(t * 0.5) * 8;
  ag.x += (tx - ag.x) * 0.08;
  ag.y += (ty - ag.y) * 0.08;
  const bead = (x: number, y: number, r: number, c: string, i: number) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x + Math.sin(t * 3 + i) * 0.9, y + Math.cos(t * 2.6 + i) * 0.9, r, 0, Math.PI * 2);
    g.fill();
  };
  // Antibody: a Y of heavy-chain beads, with the light chain alongside each arm.
  const base = { x: W * 0.3, y: H * 0.9 };
  const fork = { x: W * 0.3, y: H * 0.56 };
  const armL = { x: W * 0.16, y: H * 0.2 };
  const armR = { x: W * 0.44, y: H * 0.24 };
  const chain = (a: { x: number; y: number }, b: { x: number; y: number }, c: string, off = 0) => {
    const n = Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 11);
    const nx = -(b.y - a.y) / (Math.hypot(b.x - a.x, b.y - a.y) || 1);
    const ny = (b.x - a.x) / (Math.hypot(b.x - a.x, b.y - a.y) || 1);
    for (let i = 0; i <= n; i++) bead(a.x + ((b.x - a.x) * i) / n + nx * off, a.y + ((b.y - a.y) * i) / n + ny * off, 4, c, i + off);
  };
  chain(base, fork, rgba(pal[0], 0.85));
  chain(fork, armL, rgba(pal[0], 0.85));
  chain(fork, armR, rgba(pal[0], 0.85));
  chain({ x: (fork.x + armL.x) / 2, y: (fork.y + armL.y) / 2 }, armL, rgba(pal[1], 0.75), 9);
  chain({ x: (fork.x + armR.x) / 2, y: (fork.y + armR.y) / 2 }, armR, rgba(pal[1], 0.75), -9);
  // Antigen: a cluster of beads that follows the pointer (a probe).
  const N = 34;
  const surface: { x: number; y: number }[] = [];
  for (let i = 0; i < N; i++) {
    const r = Math.sqrt((i + 0.5) / N) * H * 0.2;
    const a = i * 2.39996;
    const x = ag.x + Math.cos(a) * r;
    const y = ag.y + Math.sin(a) * r;
    bead(x, y, 3.6, rgba(pal[2], 0.85), i * 2);
    if (i > N - 12) surface.push({ x, y });
  }
  // Binding interface: the arm tip to the nearest antigen surface beads.
  const tip = armR;
  const sorted = surface.sort((a, b) => (a.x - tip.x) ** 2 + (a.y - tip.y) ** 2 - ((b.x - tip.x) ** 2 + (b.y - tip.y) ** 2));
  const dist = Math.hypot(sorted[0].x - tip.x, sorted[0].y - tip.y);
  const strength = Math.max(0, 1 - dist / (W * 0.5));
  g.setLineDash([3, 4]);
  g.lineDashOffset = -t * 12;
  sorted.slice(0, 3).forEach((s) => {
    g.strokeStyle = rgba(pal[1], 0.25 + strength * 0.6);
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(tip.x, tip.y);
    g.lineTo(s.x, s.y);
    g.stroke();
  });
  g.setLineDash([]);
};

/* ------------------------------------------------ DXC — the toolchain */
const systems: Draw = (g, W, H, t, p, pal) => {
  const center = { x: W / 2, y: H / 2, w: 104, h: 34, label: "Government system" };
  const mods = [
    { x: W * 0.2, y: H * 0.22, label: "Test-case generator" },
    { x: W * 0.8, y: H * 0.22, label: "ID-mapping service" },
    { x: W * 0.2, y: H * 0.78, label: "CRUD app" },
    { x: W * 0.8, y: H * 0.78, label: "QA workflows ×3 teams" },
  ];
  g.font = `600 10.5px ${FONT}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  mods.forEach((m, i) => {
    const hot = near(p, m.x, m.y, 70);
    const path = [
      { x: m.x, y: m.y },
      { x: m.x, y: center.y },
      { x: center.x + (m.x < center.x ? -center.w / 2 : center.w / 2), y: center.y },
    ];
    g.strokeStyle = rgba(pal[0], hot ? 0.6 : 0.22);
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(path[0].x, path[0].y + (m.y < center.y ? 14 : -14));
    g.lineTo(path[1].x, path[1].y);
    g.lineTo(path[2].x, path[2].y);
    g.stroke();
    // Packets along the connector.
    const len1 = Math.abs(path[1].y - path[0].y);
    const len2 = Math.abs(path[2].x - path[1].x);
    for (let k = 0; k < 2; k++) {
      const s = ((t * (hot ? 0.9 : 0.35) + k * 0.5 + i * 0.13) % 1) * (len1 + len2);
      const x = s < len1 ? path[0].x : path[1].x + Math.sign(path[2].x - path[1].x) * (s - len1);
      const y = s < len1 ? path[0].y + Math.sign(path[1].y - path[0].y) * s : path[1].y;
      g.fillStyle = k ? rgba(pal[2], 0.95) : rgba(pal[1], 0.95);
      g.fillRect(x - 2.5, y - 2.5, 5, 5);
    }
    const w = Math.max(96, g.measureText(m.label).width + 22);
    roundRect(g, m.x - w / 2, m.y - 14, w, 28, 8);
    g.fillStyle = hot ? rgba(pal[0], 0.32) : "rgba(255,255,255,0.06)";
    g.fill();
    g.strokeStyle = rgba(pal[0], hot ? 0.95 : 0.4);
    g.stroke();
    g.fillStyle = hot ? "#fff" : "rgba(255,255,255,0.72)";
    g.fillText(m.label, m.x, m.y + 0.5);
  });
  roundRect(g, center.x - center.w / 2 - 8, center.y - center.h / 2, center.w + 16, center.h, 10);
  g.fillStyle = rgba(pal[2], 0.28);
  g.fill();
  g.strokeStyle = rgba(pal[2], 0.7);
  g.stroke();
  g.fillStyle = "#fff";
  g.fillText(center.label, center.x, center.y + 0.5);
};

/* ---------------------------------------------------- EOS — contours */
const contours: Draw = (g, W, H, t, p, pal) => {
  const C = 56;
  const R = 30;
  const cw = W / C;
  const ch = H / R;
  const peaks = [
    { x: W * (0.3 + Math.sin(t * 0.13) * 0.08), y: H * (0.4 + Math.cos(t * 0.11) * 0.1), a: 1, s: W * 0.2 },
    { x: W * (0.7 + Math.cos(t * 0.09) * 0.06), y: H * (0.62 + Math.sin(t * 0.12) * 0.08), a: 0.8, s: W * 0.16 },
    { x: W * 0.55, y: H * 0.18, a: 0.5, s: W * 0.12 },
  ];
  if (p.on) peaks.push({ x: p.x, y: p.y, a: 0.9, s: 52 });
  const f = new Float32Array((C + 1) * (R + 1));
  for (let j = 0; j <= R; j++)
    for (let i = 0; i <= C; i++) {
      const x = i * cw;
      const y = j * ch;
      let v = 0.08 * Math.sin(x * 0.03 + t * 0.2) * Math.cos(y * 0.04 - t * 0.15);
      for (const k of peaks) v += k.a * Math.exp(-((x - k.x) ** 2 + (y - k.y) ** 2) / (k.s * k.s));
      f[j * (C + 1) + i] = v;
    }
  const levels = [0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84];
  g.lineWidth = 1.1;
  levels.forEach((lv, li) => {
    g.strokeStyle = rgba(li % 2 ? pal[1] : pal[0], 0.22 + (li / levels.length) * 0.55);
    g.beginPath();
    for (let j = 0; j < R; j++)
      for (let i = 0; i < C; i++) {
        const a = f[j * (C + 1) + i];
        const b = f[j * (C + 1) + i + 1];
        const c = f[(j + 1) * (C + 1) + i + 1];
        const d = f[(j + 1) * (C + 1) + i];
        const idx = (a > lv ? 8 : 0) | (b > lv ? 4 : 0) | (c > lv ? 2 : 0) | (d > lv ? 1 : 0);
        if (idx === 0 || idx === 15) continue;
        const x = i * cw;
        const y = j * ch;
        const lerp = (u: number, v: number) => (lv - u) / (v - u || 1e-6);
        const top = { x: x + cw * lerp(a, b), y };
        const right = { x: x + cw, y: y + ch * lerp(b, c) };
        const bottom = { x: x + cw * lerp(d, c), y: y + ch };
        const left = { x, y: y + ch * lerp(a, d) };
        const segs: [typeof top, typeof top][] =
          idx === 1 || idx === 14 ? [[left, bottom]]
          : idx === 2 || idx === 13 ? [[bottom, right]]
          : idx === 3 || idx === 12 ? [[left, right]]
          : idx === 4 || idx === 11 ? [[top, right]]
          : idx === 5 ? [[left, top], [bottom, right]]
          : idx === 6 || idx === 9 ? [[top, bottom]]
          : idx === 7 || idx === 8 ? [[left, top]]
          : [[top, right], [left, bottom]];
        segs.forEach(([u, v]) => {
          g.moveTo(u.x, u.y);
          g.lineTo(v.x, v.y);
        });
      }
    g.stroke();
  });
  if (p.on) {
    g.strokeStyle = rgba(pal[1], 0.9);
    g.beginPath();
    g.arc(p.x, p.y, 10, 0, Math.PI * 2);
    g.moveTo(p.x - 16, p.y);
    g.lineTo(p.x + 16, p.y);
    g.moveTo(p.x, p.y - 16);
    g.lineTo(p.x, p.y + 16);
    g.stroke();
  }
};

/* ------------------------------------------- Inspiraz — OCR detection */
const GLYPHS = "ABCDEFGHJKLMNPRSTUVWXYZ0123456789";
const vision: Draw = (g, W, H, t, p, pal, box) => {
  const st = keep(box, () => ({
    rows: Array.from({ length: 3 }, () => Array.from({ length: 11 }, () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)])),
    seen: new Map<string, number>(),
  }));
  const x0 = W * 0.1;
  const y0 = H * 0.24;
  const w = W * 0.8;
  const h = H * 0.52;
  roundRect(g, x0, y0, w, h, 12);
  g.fillStyle = "rgba(255,255,255,0.05)";
  g.fill();
  g.strokeStyle = "rgba(255,255,255,0.16)";
  g.stroke();
  const scan = x0 + (((t * 0.22) % 1.2) - 0.1) * w;
  const beam = g.createLinearGradient(scan - 30, 0, scan + 30, 0);
  beam.addColorStop(0, rgba(pal[0], 0));
  beam.addColorStop(0.5, rgba(pal[0], 0.22));
  beam.addColorStop(1, rgba(pal[0], 0));
  g.fillStyle = beam;
  g.fillRect(scan - 30, y0, 60, h);
  const size = Math.min(22, h / 4.2);
  g.font = `600 ${size}px ${MONO}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  const now = t;
  st.rows.forEach((row, r) =>
    row.forEach((ch, c) => {
      const cx = x0 + w * ((c + 0.75) / (row.length + 0.5));
      const cy = y0 + h * ((r + 0.65) / 3.3);
      const key = `${r}:${c}`;
      if (Math.abs(cx - scan) < 10 || near(p, cx, cy, 46)) st.seen.set(key, now);
      const age = now - (st.seen.get(key) ?? -9);
      g.fillStyle = "rgba(255,255,255,0.78)";
      g.fillText(ch, cx, cy);
      if (age < 1.6) {
        const a = 1 - age / 1.6;
        const bw = size * 0.86;
        const bh = size * 1.12;
        g.strokeStyle = rgba(pal[0], 0.95 * a);
        g.lineWidth = 1.3;
        g.strokeRect(cx - bw / 2, cy - bh / 2, bw, bh);
        g.fillStyle = rgba(pal[0], 0.9 * a);
        g.fillRect(cx - bw / 2, cy - bh / 2 - 11, 14, 10);
        g.fillStyle = `rgba(0,0,0,${a})`;
        g.font = `700 8px ${MONO}`;
        g.fillText(ch, cx - bw / 2 + 7, cy - bh / 2 - 5.5);
        g.font = `600 ${size}px ${MONO}`;
      }
    }),
  );
};

/* -------------------------------------------- Wee Kim Wee — eye-tracking */
type Fix = { x: number; y: number; dwell: number };
const gaze: Draw = (g, W, H, t, p, pal, box, dt) => {
  const st = keep(box, () => ({ fix: [{ x: W / 2, y: H / 2, dwell: 0 }] as Fix[], heat: [] as Fix[] }));
  // Six stimuli (an ad study's thumbnails, abstracted).
  for (let r = 0; r < 2; r++)
    for (let c = 0; c < 3; c++) {
      const x = W * (0.1 + c * 0.28);
      const y = H * (0.14 + r * 0.42);
      roundRect(g, x, y, W * 0.24, H * 0.32, 8);
      g.fillStyle = "rgba(255,255,255,0.045)";
      g.fill();
      g.strokeStyle = "rgba(255,255,255,0.1)";
      g.stroke();
      g.fillStyle = "rgba(255,255,255,0.08)";
      g.beginPath();
      g.arc(x + W * 0.12, y + H * 0.13, H * 0.06, 0, Math.PI * 2);
      g.fill();
      g.fillRect(x + W * 0.04, y + H * 0.24, W * 0.16, 3);
    }
  const target = p.on ? p : { x: W * (0.5 + Math.sin(t * 0.7) * 0.36), y: H * (0.47 + Math.sin(t * 1.3) * 0.3), on: false };
  const last = st.fix[st.fix.length - 1];
  if (Math.hypot(target.x - last.x, target.y - last.y) > 28) {
    st.fix.push({ x: target.x, y: target.y, dwell: 0 });
    if (st.fix.length > 10) st.fix.shift();
  } else last.dwell += dt / 60;
  if (Math.random() < 0.5) st.heat.push({ x: last.x, y: last.y, dwell: 1 });
  if (st.heat.length > 70) st.heat.shift();
  g.globalCompositeOperation = "lighter";
  st.heat.forEach((h, i) => {
    const a = (i / st.heat.length) * 0.05;
    const grd = g.createRadialGradient(h.x, h.y, 0, h.x, h.y, 34);
    grd.addColorStop(0, rgba(pal[2], a));
    grd.addColorStop(1, rgba(pal[2], 0));
    g.fillStyle = grd;
    g.fillRect(h.x - 34, h.y - 34, 68, 68);
  });
  g.globalCompositeOperation = "source-over";
  g.strokeStyle = rgba(pal[1], 0.55);
  g.lineWidth = 1;
  g.beginPath();
  st.fix.forEach((f, i) => (i ? g.lineTo(f.x, f.y) : g.moveTo(f.x, f.y)));
  g.stroke();
  st.fix.forEach((f, i) => {
    const r = 4 + Math.min(16, f.dwell * 10);
    g.fillStyle = rgba(pal[0], 0.12 + (i / st.fix.length) * 0.3);
    g.strokeStyle = rgba(pal[0], 0.4 + (i / st.fix.length) * 0.55);
    g.beginPath();
    g.arc(f.x, f.y, r, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  });
};

/* -------------------------------------------- Misumi — LISA 1.0 chat */
type Bubble = { side: 0 | 1; w: number; lines: number; born: number };
const venture: Draw = (g, W, H, t, p, pal, box) => {
  const st = keep(box, () => ({ list: [] as Bubble[], next: 0 }));
  if (t > st.next) {
    const side = (st.list.length ? 1 - st.list[st.list.length - 1].side : 0) as 0 | 1;
    st.list.push({ side, w: 0.28 + Math.random() * 0.3, lines: side ? 2 + Math.round(Math.random()) : 1, born: t });
    if (st.list.length > 8) st.list.shift();
    st.next = t + 1.5;
  }
  g.font = `700 10px ${FONT}`;
  g.textAlign = "left";
  g.textBaseline = "top";
  g.fillStyle = rgba(pal[1], 0.85);
  g.fillText("LISA 1.0", 14, 12);
  let y = H - 14;
  for (let i = st.list.length - 1; i >= 0; i--) {
    const b = st.list[i];
    const age = t - b.born;
    const typing = b.side === 1 && age < 0.7;
    const bh = typing ? 22 : 12 + b.lines * 9;
    const bw = typing ? 44 : W * b.w;
    y -= bh + 8;
    if (y < 26) break;
    const x = b.side ? W - 14 - bw : 14;
    const rise = Math.min(1, age / 0.35);
    const yy = y + (1 - rise) * 10;
    const hot = p.on && p.x > x && p.x < x + bw && p.y > yy && p.y < yy + bh;
    roundRect(g, x, yy, bw, bh, 11);
    g.fillStyle = b.side ? rgba(pal[0], hot ? 0.5 : 0.28) : `rgba(255,255,255,${hot ? 0.2 : 0.1})`;
    g.fill();
    if (typing) {
      for (let k = 0; k < 3; k++) {
        g.fillStyle = rgba(pal[1], 0.4 + 0.6 * Math.max(0, Math.sin(t * 8 - k)));
        g.beginPath();
        g.arc(x + 13 + k * 9, yy + bh / 2, 2.4, 0, Math.PI * 2);
        g.fill();
      }
    } else
      for (let k = 0; k < b.lines; k++) {
        g.fillStyle = b.side ? rgba(pal[1], 0.75) : "rgba(255,255,255,0.4)";
        g.fillRect(x + 10, yy + 9 + k * 9, (bw - 20) * (k === b.lines - 1 ? 0.6 : 1), 3);
      }
  }
};

/* -------------------------------------------- NTU LCC — two voices */
const voice: Draw = (g, W, H, t, p, pal) => {
  const speakerLeft = p.on ? p.x < W / 2 : Math.floor(t / 2.6) % 2 === 0;
  const cy = H / 2;
  const L = { x: W * 0.13, y: cy };
  const R = { x: W * 0.87, y: cy };
  [L, R].forEach((s, i) => {
    const on = (i === 0) === speakerLeft;
    g.fillStyle = on ? rgba(pal[0], 0.5) : "rgba(255,255,255,0.08)";
    g.strokeStyle = on ? rgba(pal[1], 0.9) : "rgba(255,255,255,0.2)";
    g.beginPath();
    g.arc(s.x, s.y, 18, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    if (on) {
      g.strokeStyle = rgba(pal[1], 0.4 * (1 - ((t * 1.4) % 1)));
      g.beginPath();
      g.arc(s.x, s.y, 18 + ((t * 1.4) % 1) * 16, 0, Math.PI * 2);
      g.stroke();
    }
  });
  const N = 46;
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1);
    const x = W * 0.22 + u * W * 0.56;
    const dist = speakerLeft ? u : 1 - u;
    const wave = Math.sin(t * 7 - dist * 9) * 0.5 + 0.5;
    const env = Math.exp(-dist * 1.6);
    const amp = 3 + (Math.sin(i * 1.7 + t * 3) * 0.5 + 0.5) * 30 * wave * env + 4 * env;
    g.fillStyle = rgba(i % 2 ? pal[0] : pal[1], 0.45 + env * 0.5);
    roundRect(g, x - 1.6, cy - amp / 2, 3.2, amp, 1.6);
    g.fill();
  }
};

/* ------------------------------ NTU CCDS orientation — 30 groups × 5 */
const crowd: Draw = (g, W, H, t, p, pal) => {
  const cols = 6;
  const rows = 5;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const k = r * cols + c;
      let x = W * (0.1 + (c / (cols - 1)) * 0.8) + Math.sin(k * 3.1) * 6;
      let y = H * (0.14 + (r / (rows - 1)) * 0.72) + Math.cos(k * 2.3) * 5;
      if (p.on) {
        const d = Math.hypot(p.x - x, p.y - y);
        if (d < 110) {
          x += ((p.x - x) / d) * (110 - d) * 0.16;
          y += ((p.y - y) / d) * (110 - d) * 0.16;
        }
      }
      const speed = p.on && Math.hypot(p.x - x, p.y - y) < 110 ? 2.4 : 0.7;
      for (let m = 0; m < 5; m++) {
        const a = t * speed + (m / 5) * Math.PI * 2 + k;
        g.fillStyle = rgba(pal[0], 0.75);
        g.beginPath();
        g.arc(x + Math.cos(a) * 11, y + Math.sin(a) * 8, 1.7, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = rgba(pal[1], 0.95);
      g.beginPath();
      g.arc(x, y, 2.8, 0, Math.PI * 2);
      g.fill();
    }
};

/* ------------------------------------- SCDS club — three years of posts */
const mosaic: Draw = (g, W, H, t, p, pal) => {
  const cols = 10;
  const years = ["22–23", "23–24", "24–25"];
  const gx = W * 0.16;
  const tw = (W * 0.8) / cols;
  const th = (H * 0.78) / years.length;
  g.font = `600 9.5px ${FONT}`;
  g.textAlign = "right";
  g.textBaseline = "middle";
  years.forEach((yr, r) => {
    const y = H * 0.11 + r * th;
    g.fillStyle = "rgba(255,255,255,0.5)";
    g.fillText(yr, gx - 8, y + th / 2);
    for (let c = 0; c < cols; c++) {
      const x = gx + c * tw;
      const cx = x + tw / 2;
      const cy = y + th / 2;
      const hot = near(p, cx, cy, 48);
      const wave = (Math.sin(t * 1.3 - c * 0.45 - r * 0.8) + 1) / 2;
      const flip = hot ? 1 : wave > 0.55 ? 1 : 0;
      const sy = Math.abs(Math.cos((1 - flip) * Math.PI * 0.5 + (hot ? 0 : 0)));
      const w = tw - 5;
      const h = (th - 6) * Math.max(0.12, sy);
      roundRect(g, x + 2.5, cy - h / 2, w, h, 5);
      g.fillStyle = flip ? rgba(c % 3 === 0 ? pal[2] : pal[0], hot ? 0.75 : 0.34) : "rgba(255,255,255,0.06)";
      g.fill();
      if (flip && h > 14) {
        g.fillStyle = "rgba(255,255,255,0.85)";
        if ((c + r) % 4 === 0) {
          g.beginPath();
          g.moveTo(cx - 3.5, cy - 5);
          g.lineTo(cx + 5, cy);
          g.lineTo(cx - 3.5, cy + 5);
          g.fill();
        } else {
          g.fillRect(x + 7, cy - 3, w - 9, 2);
          g.fillRect(x + 7, cy + 2, (w - 9) * 0.6, 2);
        }
      }
    }
  });
};

/* -------------------------------------------- NTU — AI ∩ Data Science */
const campus: Draw = (g, W, H, t, p, pal) => {
  const r = Math.min(W * 0.24, H * 0.36);
  const pull = p.on ? Math.max(0, 1 - Math.abs(p.x - W / 2) / (W / 2)) : 0.5 + Math.sin(t * 0.8) * 0.15;
  const sep = r * (1.35 - pull * 0.6);
  const A = { x: W / 2 - sep / 2, y: H / 2 };
  const B = { x: W / 2 + sep / 2, y: H / 2 };
  g.globalCompositeOperation = "lighter";
  [
    [A, pal[0]],
    [B, pal[2]],
  ].forEach(([c, col]) => {
    const o = c as { x: number; y: number };
    const grd = g.createRadialGradient(o.x, o.y, r * 0.2, o.x, o.y, r);
    grd.addColorStop(0, rgba(col as string, 0.22));
    grd.addColorStop(1, rgba(col as string, 0.06));
    g.fillStyle = grd;
    g.beginPath();
    g.arc(o.x, o.y, r, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = rgba(col as string, 0.7);
    g.lineWidth = 1.2;
    g.stroke();
  });
  // Particles trace a figure-eight through the overlap.
  for (let i = 0; i < 70; i++) {
    const s = t * 0.5 + i * 0.09;
    const x = W / 2 + Math.sin(s) * (sep / 2 + r * 0.55);
    const y = H / 2 + Math.sin(s * 2) * r * 0.42;
    g.fillStyle = rgba(i % 2 ? pal[1] : "#ffffff", 0.75);
    g.fillRect(x - 1, y - 1, 2, 2);
  }
  g.globalCompositeOperation = "source-over";
  g.font = `600 12px ${FONT}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = "rgba(255,255,255,0.9)";
  g.fillText("AI", A.x - r * 0.45, A.y);
  g.fillText("Data Science", B.x + r * 0.42, B.y);
};

/* -------------------------------------------- NPS — IGCSE 8 A* · 3 A */
const GRADES = [...Array.from({ length: 8 }, () => "A*"), ...Array.from({ length: 3 }, () => "A")];
const school: Draw = (g, W, H, t, p, pal) => {
  const rows = [6, 5];
  const gap = 10;
  const tw = Math.min(50, W / 8.4);
  const th = tw * 1.1;
  const y0 = H / 2 - (th * rows.length + 12 * (rows.length - 1)) / 2;
  g.font = `600 10px ${FONT}`;
  g.textAlign = "left";
  g.textBaseline = "top";
  g.fillStyle = "rgba(255,255,255,0.55)";
  g.fillText("IGCSE", 14, 12);
  let i = 0;
  rows.forEach((n, r) => {
    const x0 = W / 2 - (n * (tw + gap) - gap) / 2;
    for (let c = 0; c < n; c++, i++) {
      const gr = GRADES[i];
      const x = x0 + c * (tw + gap);
      const y = y0 + r * (th + 12) + Math.sin(t * 2 - i * 0.6) * 3;
      const cx = x + tw / 2;
      const cy = y + th / 2;
      const lean = p.on ? Math.max(-0.22, Math.min(0.22, (p.x - cx) / W)) : 0;
      const lift = near(p, cx, cy, 60) ? -6 : 0;
      g.save();
      g.translate(cx, cy + lift);
      g.transform(1, 0, lean, 1, 0, 0);
      roundRect(g, -tw / 2, -th / 2, tw, th, 10);
      g.fillStyle = gr === "A*" ? rgba(pal[0], 0.85) : rgba(pal[1], 0.5);
      g.fill();
      g.fillStyle = gr === "A*" ? "#1d1300" : "#fff";
      g.font = `800 ${tw * 0.36}px ${FONT}`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(gr, 0, 1);
      g.restore();
    }
  });
};

/* The GIIS swirl's five colours (its dark blue lifted, to read on the night). */
const GIIS5 = ["#2f80d8", "#00aeef", "#a6ce39", "#f7941d", "#ed1c24"] as const;

/* ------------------------------------- GIIS primary — everything, one swirl */
// Five arms in the swirl's colours turn slowly; along them travel points of light, one for each studio,
// sport, art and club on her record (counted from it). The pointer quickens the turn and lights the points it passes.
const SPARKS = countItems(schools["giis-primary"]);
type Spark = { arm: number; u: number; v: number; glow: number };
const swirl: Draw = (g, W, H, _t, p, _pal, box, dt) => {
  // Set right of centre, so the chapter's title on the left meets its outer arms, not its heart.
  const cx = W * 0.6;
  const cy = H * 0.45;
  const R = Math.min(W, H) * 0.34;
  const st = keep(box, () => ({
    spin: 0,
    sparks: Array.from({ length: SPARKS }, (_, i): Spark => ({ arm: i % 5, u: (i * 0.618034) % 1, v: 0.0011 + (((i * 37) % 11) / 11) * 0.0013, glow: 0 })),
  }));
  st.spin += dt * (p.on ? 0.0062 : 0.0024);
  const at = (k: number, u: number) => {
    const a = st.spin + (k * Math.PI * 2) / 5 + u * Math.PI * 1.15;
    const r = R * (0.3 + 0.7 * u);
    return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * 0.94 };
  };
  g.lineCap = "round";
  for (let k = 0; k < 5; k++) {
    const S = 30;
    for (let s = 0; s < S; s++) {
      const a = at(k, s / S);
      const b = at(k, (s + 1) / S);
      const u = (s + 1) / S;
      g.strokeStyle = rgba(GIIS5[k], 0.1 + 0.42 * u);
      g.lineWidth = 1 + u * u * R * 0.095;
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.lineTo(b.x, b.y);
      g.stroke();
    }
  }
  g.globalCompositeOperation = "lighter";
  st.sparks.forEach((d) => {
    d.u += d.v * dt * (p.on ? 1.8 : 1);
    if (d.u > 1) d.u -= 1;
    const q = at(d.arm, d.u);
    d.glow += ((near(p, q.x, q.y, 74) ? 1 : 0) - d.glow) * Math.min(1, 0.12 * dt);
    const r = 1.6 + d.u * 1.4 + d.glow * 3.2;
    g.fillStyle = rgba(GIIS5[d.arm], 0.5 + 0.5 * d.glow);
    g.beginPath();
    g.arc(q.x, q.y, r, 0, Math.PI * 2);
    g.fill();
    if (d.glow > 0.05) {
      g.fillStyle = `rgba(255,255,255,${(d.glow * 0.85).toFixed(3)})`;
      g.beginPath();
      g.arc(q.x, q.y, r * 0.42, 0, Math.PI * 2);
      g.fill();
    }
  });
  g.globalCompositeOperation = "source-over";
};

/* ------------------------------------------ GIIS kindergarten — first blocks */
// A small tower of toy blocks in the swirl's colours, K1 and K2 on the two at its foot. They breathe
// while idle; point at one and it hops — carrying whatever is stacked on it.
type Block = {
  x: number;
  y: number;
  s: number;
  shape: "square" | "circle" | "triangle" | "arch";
  c: string;
  ph: number;
  /** Index of the block it rests on. */
  on?: number;
  label?: string;
  off: number;
  vy: number;
  was: boolean;
};
const blocks: Draw = (g, W, H, t, p, _pal, box, dt) => {
  const st = keep(box, () => {
    const s = Math.min(W * 0.11, H * 0.13, 84);
    const floor = H * 0.64;
    const x = W * 0.5;
    const b = (o: Omit<Block, "off" | "vy" | "was">): Block => ({ ...o, off: 0, vy: 0, was: false });
    const list: Block[] = [
      b({ x: x - s * 1.62, y: floor, s, shape: "square", c: GIIS5[1], ph: 0.2, label: "K1" }),
      b({ x: x - s * 0.54, y: floor, s, shape: "square", c: GIIS5[2], ph: 1.1, label: "K2" }),
      b({ x: x - s * 1.62, y: floor - s * 1.02, s: s * 0.9, shape: "triangle", c: GIIS5[4], ph: 2.3, on: 0 }),
      b({ x: x - s * 0.54, y: floor - s * 1.02, s: s * 0.84, shape: "circle", c: GIIS5[3], ph: 1.9, on: 1 }),
      b({ x: x + s * 0.68, y: floor, s: s * 1.08, shape: "arch", c: GIIS5[0], ph: 0.7 }),
      b({ x: x + s * 0.68, y: floor - s * 1.1, s: s * 0.66, shape: "square", c: GIIS5[3], ph: 2.8, on: 4 }),
      b({ x: x + s * 1.82, y: floor, s: s * 0.74, shape: "triangle", c: GIIS5[2], ph: 0.4 }),
    ];
    return { list, floor };
  });
  // The floor: a soft line of light.
  const fl = g.createLinearGradient(W * 0.2, 0, W * 0.8, 0);
  fl.addColorStop(0, "rgba(255,255,255,0)");
  fl.addColorStop(0.5, "rgba(255,255,255,0.22)");
  fl.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = fl;
  g.fillRect(W * 0.2, st.floor + 1, W * 0.6, 1.2);
  // Bases come before what rests on them, so a block's lift is its own hop plus its base's.
  const lift: number[] = [];
  st.list.forEach((b, i) => {
    const base = b.on === undefined ? 0 : lift[b.on];
    const hot = near(p, b.x, b.y - b.s / 2 + b.off + base, b.s * 0.7);
    if (hot && !b.was && b.off === 0 && b.vy === 0) b.vy = -5.2;
    b.was = hot;
    if (b.vy !== 0 || b.off < 0) {
      b.vy += 0.42 * dt;
      b.off += b.vy * dt;
      if (b.off >= 0) {
        b.off = 0;
        b.vy = b.vy > 1.6 ? -b.vy * 0.28 : 0;
      }
    }
    lift[i] = b.off + base;
    const half = (b.s / 2) * (1 + Math.sin(t * 1.6 + b.ph) * 0.012);
    g.save();
    g.translate(b.x, b.y - b.s / 2 + lift[i]);
    g.rotate(Math.sin(t * 0.9 + b.ph) * 0.025 + b.off * -0.002);
    g.fillStyle = rgba(b.c, 0.88);
    g.strokeStyle = "rgba(255,255,255,0.35)";
    g.lineWidth = 1;
    g.beginPath();
    if (b.shape === "square") g.roundRect(-half, -half, half * 2, half * 2, half * 0.22);
    else if (b.shape === "circle") g.arc(0, 0, half, 0, Math.PI * 2);
    else if (b.shape === "triangle") {
      g.moveTo(0, -half);
      g.lineTo(half, half);
      g.lineTo(-half, half);
      g.closePath();
    } else {
      g.moveTo(-half, half);
      g.lineTo(-half, -half * 0.1);
      g.arc(0, -half * 0.1, half, Math.PI, 0);
      g.lineTo(half, half);
      g.lineTo(half * 0.42, half);
      g.arc(0, half, half * 0.42, 0, Math.PI, true);
      g.closePath();
    }
    g.fill();
    g.stroke();
    if (b.label) {
      g.fillStyle = "rgba(5,5,7,0.82)";
      g.font = `800 ${(half * 0.78).toFixed(1)}px ${FONT}`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(b.label, 0, 1);
    }
    g.restore();
  });
};

const DRAW: Record<MotifKind, Draw> = { apple, robotics, neural, molecule, systems, contours, vision, gaze, venture, voice, crowd, mosaic, campus, school, swirl, blocks };

export function Motif({ kind, palette, className }: { kind: MotifKind; palette: Pal; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const latest = useRef({ kind, palette });
  const wakeRef = useRef<() => void>(() => {});
  useLayoutEffect(() => {
    latest.current = { kind, palette };
  });

  useEffect(() => {
    const c = ref.current;
    const g = c?.getContext("2d");
    if (!c || !g) return;
    let W = 1;
    let H = 1;
    let dpr = 1;
    const measure = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = Math.max(1, c.clientWidth);
      H = Math.max(1, c.clientHeight);
      c.width = Math.round(W * dpr);
      c.height = Math.round(H * dpr);
    };
    measure();
    const ptr: Ptr = { x: -1e4, y: -1e4, on: false };
    const aim = { x: -1e4, y: -1e4, on: false };
    const boxes = new Map<MotifKind, Box>();
    let raf = 0;
    let visible = true;
    let last = performance.now();
    let lastInput = last;
    const t0 = last;
    const host = c.parentElement ?? c;

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(2.4, (now - last) / 16.667);
      last = now;
      if (aim.on) {
        if (!ptr.on) Object.assign(ptr, { x: aim.x, y: aim.y });
        ptr.x += (aim.x - ptr.x) * 0.2 * dt;
        ptr.y += (aim.y - ptr.y) * 0.2 * dt;
      }
      ptr.on = aim.on;
      const { kind: k, palette: pal } = latest.current;
      if (!boxes.has(k)) boxes.set(k, {});
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      DRAW[k](g, W, H, (now - t0) / 1000, ptr, pal, boxes.get(k)!, dt);
      // Rest after a few idle seconds; any pointer movement wakes it.
      if (visible && !document.hidden && (aim.on || now - lastInput < 7000)) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      lastInput = performance.now();
      if (!raf && visible && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    wakeRef.current = wake;
    const move = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      aim.x = e.clientX - r.left;
      aim.y = e.clientY - r.top;
      aim.on = aim.x >= 0 && aim.y >= 0 && aim.x <= r.width && aim.y <= r.height;
      wake();
    };
    const leave = () => {
      aim.on = false;
      wake();
    };
    host.addEventListener("pointermove", move, { passive: true });
    host.addEventListener("pointerdown", move, { passive: true });
    host.addEventListener("pointerleave", leave);
    const ro = new ResizeObserver(() => {
      measure();
      boxes.clear();
      wake();
    });
    ro.observe(c);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) wake();
    });
    io.observe(c);
    const vis = () => !document.hidden && wake();
    document.addEventListener("visibilitychange", vis);
    wake();
    return () => {
      cancelAnimationFrame(raf);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerdown", move);
      host.removeEventListener("pointerleave", leave);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  useEffect(() => {
    wakeRef.current();
  }, [kind]);

  return <canvas ref={ref} className={className} aria-hidden />;
}
