"use client";

import { TAU, mix, place, rgba, rnd, shadow, windowLight, type Paint } from "@/components/roots/xp/paint";

/**
 * The rasmalai's painted things: the discs (raw chenna, swollen from the syrup, soaked in saffron milk) as
 * sprites the drawing places and scales; the curds forming as the milk splits; the crumbly chenna before it is
 * kneaded; and the garnish scattered over the bowl — pistachio slivers, almond slivers, dried rose petals.
 */

type Ctx = CanvasRenderingContext2D;
type Box = { x: number; y: number; w: number; h: number };

/* ===================================================================== a disc */

/** A disc's sprite box: the disc centred, its top face rx × ry, its side `t` deep. */
export const DISC = { w: 100, h: 72, rx: 40, ry: 23, t: 10 };

type DiscLook = { seed: number; tint: number; gloss: number; pores: number; puff: number; base: [string, string, string] };
function* disc(g: Ctx, k: number, o: DiscLook) {
  const r = rnd(o.seed);
  const cx = DISC.w / 2;
  const cy = DISC.h / 2 - 5;
  const { rx, ry } = DISC;
  const t = DISC.t * (1 + o.puff * 0.35);
  // The side, in shade below the top.
  place(g, k, cx, cy);
  const side = new Path2D();
  side.ellipse(0, t, rx, ry, 0, 0, Math.PI);
  side.lineTo(-rx, 0);
  side.ellipse(0, 0, rx, ry, 0, Math.PI, 0, true);
  side.closePath();
  const sg = g.createLinearGradient(0, 0, 0, t + ry);
  sg.addColorStop(0, o.base[1]);
  sg.addColorStop(1, o.base[2]);
  g.fillStyle = sg;
  g.fill(side);
  // The top: soft and creamy, a little domed when swollen.
  const top = new Path2D();
  top.ellipse(0, 0, rx, ry, 0, 0, TAU);
  const tg = g.createRadialGradient(-rx * 0.25, -ry * 0.35, 2, 0, 0, rx * 1.05);
  tg.addColorStop(0, o.base[0]);
  tg.addColorStop(0.6, mix(o.base[0], o.base[1], 0.55));
  tg.addColorStop(1, o.base[1]);
  g.fillStyle = tg;
  g.fill(top);
  yield;
  // The pores of the sponge: fine holes, each lit on its lower lip.
  g.save();
  const all = new Path2D();
  all.addPath(top);
  all.addPath(side);
  g.clip(all);
  for (let i = 0; i < o.pores; i++) {
    const a = r() * TAU;
    const rr = Math.sqrt(r());
    const onSide = r() < 0.28;
    const x = Math.cos(a) * rr * rx * 0.97;
    const y = onSide ? Math.abs(Math.sin(a)) * ry * 0.9 + r() * t : Math.sin(a) * rr * ry * 0.95;
    const s = (0.25 + r() * r() * 0.9) * (1 + o.puff * 0.4);
    g.fillStyle = `rgba(${onSide ? "120,92,50" : "150,118,70"},${0.22 + r() * 0.25})`;
    g.beginPath();
    g.ellipse(x, y, s * 1.2, s * 0.8, 0, 0, TAU);
    g.fill();
    g.fillStyle = "rgba(255,252,240,0.45)";
    g.beginPath();
    g.ellipse(x + s * 0.25, y + s * 0.45, s * 0.7, s * 0.3, 0, 0, TAU);
    g.fill();
    if (i % 120 === 119) yield;
  }
  // Saffron, drunk in from the edges.
  if (o.tint > 0) {
    const sf = g.createRadialGradient(0, -ry * 0.1, rx * 0.25, 0, t * 0.4, rx * 1.1);
    sf.addColorStop(0, "rgba(246,190,80,0)");
    sf.addColorStop(0.55, `rgba(246,184,70,${o.tint * 0.35})`);
    sf.addColorStop(1, `rgba(236,150,40,${o.tint * 0.8})`);
    g.fillStyle = sf;
    g.fill(all);
    for (let i = 0; i < 14; i++) {
      const a = r() * TAU;
      const rr = 0.4 + r() * 0.6;
      g.fillStyle = `rgba(238,160,48,${o.tint * (0.12 + r() * 0.2)})`;
      g.beginPath();
      g.ellipse(Math.cos(a) * rr * rx * 0.8, Math.sin(a) * rr * ry * 0.8, 4 + r() * 8, 2 + r() * 4, a, 0, TAU);
      g.fill();
    }
  }
  g.restore();
  // Its rounded edge catching the light, and the wet gloss on top.
  g.strokeStyle = "rgba(255,253,244,0.55)";
  g.lineWidth = 1.4;
  g.beginPath();
  g.ellipse(0, 0, rx - 1, ry - 1, 0, Math.PI * 1.05, Math.PI * 1.75);
  g.stroke();
  if (o.gloss > 0) {
    const gl = g.createRadialGradient(-rx * 0.3, -ry * 0.42, 1, -rx * 0.3, -ry * 0.42, rx * 0.5);
    gl.addColorStop(0, `rgba(255,255,255,${o.gloss * 0.7})`);
    gl.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gl;
    g.beginPath();
    g.ellipse(-rx * 0.3, -ry * 0.42, rx * 0.5, ry * 0.32, -0.15, 0, TAU);
    g.fill();
    g.strokeStyle = `rgba(255,255,255,${o.gloss * 0.6})`;
    g.lineWidth = 1.1;
    g.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.ellipse(rx * (0.05 + i * 0.12), -ry * (0.3 - i * 0.12), rx * 0.18, ry * 0.08, -0.2, Math.PI * 1.1, Math.PI * 1.8);
      g.stroke();
    }
  }
}

const discPaint = (key: string, o: DiscLook): Paint => ({ key, w: DISC.w, h: DISC.h, hi: 1.6, draw: (g, k) => disc(g, k, o) });
export const P_DISC_RAW = discPaint("rm-disc-raw", { seed: 601, tint: 0, gloss: 0.15, pores: 140, puff: 0, base: ["#fffdf6", "#f1e9d6", "#cfc1a0"] });
export const P_DISC_PUFF = discPaint("rm-disc-puff", { seed: 603, tint: 0.05, gloss: 0.75, pores: 420, puff: 1, base: ["#fffbee", "#f3e6c8", "#cdb98e"] });
export const P_DISC_SOAK = discPaint("rm-disc-soak", { seed: 605, tint: 0.85, gloss: 0.9, pores: 420, puff: 1, base: ["#fff6dc", "#f6dfa6", "#d9b064"] });

/* ===================================================================== curds, as the milk splits */

/** The curds in the pan, in plane (top-down) units, three stages; the SVG lays them flat and turns them with the spoon. */
export const CURD_R = 186;
function curds(stage: 1 | 2 | 3): Paint {
  const size = CURD_R * 2 + 20;
  return {
    key: `rm-curds-${stage}`,
    w: size,
    h: size,
    hi: 0.8,
    *draw(g, k) {
      const r = rnd(611 + stage);
      const c = size / 2;
      const n = [0, 70, 150, 260][stage];
      for (let i = 0; i < n; i++) {
        const a = r() * TAU;
        const rr = Math.sqrt(r()) * CURD_R * 0.95;
        const x = c + Math.cos(a) * rr;
        const y = c + Math.sin(a) * rr;
        const s = (stage === 3 ? 6 : 4) + r() * (stage === 3 ? 12 : 8);
        shadow(g, k, x + s * 0.2, y + s * 0.3, s * 1.1, s * 0.9, 0.18, "#5a5a20");
        place(g, k, x, y, r() * TAU);
        // A soft clump: a few overlapping lobes, white and matte.
        const lobes = 3 + Math.floor(r() * 4);
        for (let j = 0; j < lobes; j++) {
          const lx = (r() - 0.5) * s;
          const ly = (r() - 0.5) * s * 0.8;
          const lr = s * (0.45 + r() * 0.35);
          const lg = g.createRadialGradient(lx - lr * 0.3, ly - lr * 0.35, lr * 0.1, lx, ly, lr);
          lg.addColorStop(0, "#ffffff");
          lg.addColorStop(0.7, "#f7f4e8");
          lg.addColorStop(1, "rgba(226,220,196,0.9)");
          g.fillStyle = lg;
          g.beginPath();
          g.arc(lx, ly, lr, 0, TAU);
          g.fill();
        }
        if (i % 25 === 24) yield;
      }
    },
  };
}
export const P_CURDS = [curds(1), curds(2), curds(3)] as const;

/* ===================================================================== chenna, crumbly, before kneading */

export const CRUMB_BOX: Box = { x: 150, y: 226, w: 340, h: 150 };
export const P_CRUMBS: Paint = {
  key: "rm-crumbs",
  w: CRUMB_BOX.w,
  h: CRUMB_BOX.h,
  *draw(g, k) {
    const r = rnd(621);
    const cx = CRUMB_BOX.w / 2;
    const cy = CRUMB_BOX.h / 2 + 6;
    shadow(g, k, cx + 10, cy + 18, 150, 50, 0.35);
    const pts = Array.from({ length: 900 }, () => {
      const a = r() * TAU;
      const rr = Math.sqrt(r());
      const h = (1 - rr * rr) * 34;
      return { x: cx + Math.cos(a) * rr * 140, y: cy + Math.sin(a) * rr * 46 - h, z: Math.sin(a) * rr + h / 34, s: 2 + r() * 4.5, a: r() * TAU };
    }).sort((p, q) => p.z - q.z);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      place(g, k, p.x + 1, p.y + 1.6, p.a);
      g.fillStyle = "rgba(120,100,60,0.25)";
      g.beginPath();
      g.ellipse(0, 0, p.s, p.s * 0.75, 0, 0, TAU);
      g.fill();
      place(g, k, p.x, p.y, p.a);
      const lg = g.createRadialGradient(-p.s * 0.3, -p.s * 0.35, p.s * 0.1, 0, 0, p.s);
      lg.addColorStop(0, "#fffef8");
      lg.addColorStop(0.7, "#f3ecda");
      lg.addColorStop(1, "#d9cdb0");
      g.fillStyle = lg;
      g.beginPath();
      for (let j = 0; j < 7; j++) {
        const t = (j / 7) * TAU;
        const rr2 = p.s * (0.75 + r() * 0.4);
        if (j) g.lineTo(Math.cos(t) * rr2, Math.sin(t) * rr2 * 0.8);
        else g.moveTo(Math.cos(t) * rr2, Math.sin(t) * rr2 * 0.8);
      }
      g.closePath();
      g.fill();
      if (i % 150 === 149) yield;
    }
    windowLight(g, CRUMB_BOX.w, CRUMB_BOX.h, k, 0.25);
  },
};

/* ===================================================================== the garnish, over the bowl */

/** The bowl's surface of saffron milk (stage units), and the garnish layer's box. */
export const BOWL = { cx: 320, cy: 256, rx: 188, ry: 68 };
export const GARNISH_BOX: Box = { x: 124, y: 182, w: 392, h: 148 };
const inBowl = (r: () => number, m = 0.92) => {
  const a = r() * TAU;
  const rr = Math.sqrt(r()) * m;
  return { x: BOWL.cx + Math.cos(a) * rr * BOWL.rx - GARNISH_BOX.x, y: BOWL.cy + Math.sin(a) * rr * BOWL.ry - GARNISH_BOX.y };
};

function sliver(g: Ctx, L: number, W: number, inner: [string, string], skin: string, skinW: number) {
  const p = new Path2D(`M${-L / 2} 0 C${-L * 0.3} ${-W * 0.62} ${L * 0.3} ${-W * 0.6} ${L / 2} ${-W * 0.05} C${L * 0.32} ${W * 0.6} ${-L * 0.3} ${W * 0.62} ${-L / 2} 0Z`);
  const lg = g.createLinearGradient(0, -W / 2, 0, W / 2);
  lg.addColorStop(0, inner[0]);
  lg.addColorStop(1, inner[1]);
  g.fillStyle = lg;
  g.fill(p);
  g.save();
  g.clip(p);
  g.strokeStyle = skin;
  g.lineWidth = skinW;
  g.beginPath();
  g.moveTo(-L / 2, W * 0.42);
  g.quadraticCurveTo(0, W * 0.75, L / 2, W * 0.3);
  g.stroke();
  g.restore();
  g.strokeStyle = "rgba(255,255,255,0.5)";
  g.lineWidth = W * 0.12;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(-L * 0.3, -W * 0.22);
  g.quadraticCurveTo(0, -W * 0.38, L * 0.28, -W * 0.2);
  g.stroke();
}

export const P_PISTA: Paint = {
  key: "rm-pista",
  w: GARNISH_BOX.w,
  h: GARNISH_BOX.h,
  hi: 1.5,
  *draw(g, k) {
    const r = rnd(631);
    for (let i = 0; i < 70; i++) {
      const { x, y } = inBowl(r);
      shadow(g, k, x + 1, y + 1.4, 5, 2.4, 0.3, "#6a4a10");
      place(g, k, x, y, r() * TAU, 0.9 + r() * 0.4, 0.7);
      const deep = r();
      sliver(g, 9 + r() * 4, 2.6 + r() * 1.2, [mix("#cfe58a", "#a8cf5a", deep), mix("#7fb03a", "#5d8f2a", deep)], r() < 0.5 ? "#9b3a66" : "#7c2c52", 1.4 + r());
      if (i % 20 === 19) yield;
    }
  },
};
export const P_ALMOND: Paint = {
  key: "rm-almond",
  w: GARNISH_BOX.w,
  h: GARNISH_BOX.h,
  hi: 1.5,
  *draw(g, k) {
    const r = rnd(633);
    for (let i = 0; i < 46; i++) {
      const { x, y } = inBowl(r);
      shadow(g, k, x + 1, y + 1.4, 5, 2.4, 0.28, "#6a4a10");
      place(g, k, x, y, r() * TAU, 0.9 + r() * 0.35, 0.72);
      sliver(g, 10 + r() * 4, 3.2 + r() * 1.2, ["#fffaf0", "#efe3c8"], "#a5683a", 1.1 + r() * 0.8);
      if (i % 20 === 19) yield;
    }
  },
};
export const P_ROSE: Paint = {
  key: "rm-rose",
  w: GARNISH_BOX.w,
  h: GARNISH_BOX.h,
  hi: 1.5,
  *draw(g, k) {
    const r = rnd(635);
    for (let i = 0; i < 30; i++) {
      const { x, y } = inBowl(r, 0.88);
      const s = 4 + r() * 3;
      shadow(g, k, x + 1, y + 1.5, s * 1.1, s * 0.6, 0.28, "#5a1a10");
      place(g, k, x, y, r() * TAU, 1, 0.72);
      const p = new Path2D();
      for (let j = 0; j <= 10; j++) {
        const t = (j / 10) * TAU;
        const rr = s * (0.8 + 0.22 * Math.sin(t * 3 + r()));
        if (j) p.lineTo(Math.cos(t) * rr * 1.2, Math.sin(t) * rr * 0.8);
        else p.moveTo(Math.cos(t) * rr * 1.2, Math.sin(t) * rr * 0.8);
      }
      p.closePath();
      const lg = g.createRadialGradient(-s * 0.3, -s * 0.3, 0.5, 0, 0, s * 1.2);
      lg.addColorStop(0, "#ea6a8c");
      lg.addColorStop(0.6, "#c22c56");
      lg.addColorStop(1, "#86123a");
      g.fillStyle = lg;
      g.fill(p);
      g.strokeStyle = "rgba(90,8,30,0.4)";
      g.lineWidth = 0.4;
      g.beginPath();
      g.moveTo(-s, 0);
      g.quadraticCurveTo(0, -s * 0.2, s, 0.2);
      g.stroke();
      g.fillStyle = "rgba(255,210,220,0.35)";
      g.beginPath();
      g.ellipse(-s * 0.35, -s * 0.25, s * 0.4, s * 0.16, -0.4, 0, TAU);
      g.fill();
    }
    yield;
    // A few saffron threads with the petals.
    for (let i = 0; i < 16; i++) {
      const { x, y } = inBowl(r, 0.85);
      place(g, k, x, y, r() * TAU, 1, 0.75);
      g.strokeStyle = "#b81e0c";
      g.lineWidth = 0.7;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(-4, 0);
      g.quadraticCurveTo(0, -1.2, 4, 0.3);
      g.stroke();
      g.strokeStyle = rgba("#f08a2a", 0.9);
      g.beginPath();
      g.moveTo(3.4, 0.2);
      g.lineTo(4.8, 0.9);
      g.stroke();
    }
  },
};

export const RASMALAI_PAINTS: readonly Paint[] = [P_DISC_RAW, P_CURDS[0], P_CURDS[1], P_CURDS[2], P_CRUMBS, P_DISC_PUFF, P_DISC_SOAK, P_PISTA, P_ALMOND, P_ROSE];
