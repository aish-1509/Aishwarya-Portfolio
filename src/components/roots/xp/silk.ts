/**
 * Silk and gold — what the saree shop and the jewellery box share: the sarees on the shelves (illustrations of
 * two well-known kinds of South Indian silk, said generally), which jhumkas go with each (illustrative
 * combinations, not a rule), the saree chosen on this visit, and the painter that weaves a saree's design into
 * the three textures the counter's cloth is lit from: the warp's colours, the weft's (silk "shot" with two
 * colours changes as the light moves), and where the zari is.
 *
 * Facts are only the well-established, general ones: Kanchipuram silk is from Tamil Nadu, heavy mulberry silk,
 * often with contrasting borders joined to the body by korvai, temple borders, checks, peacocks and annams, and
 * rich zari; Mysore silk is from Karnataka, lighter and smooth, often a plain body with a gold zari border.
 */

export type SilkKind = "kanchipuram" | "mysore";
type Pair = [warp: string, weft: string];

export type Saree = {
  id: string;
  kind: SilkKind;
  /** Short, for buttons and labels. */
  name: string;
  /** What to notice in it. */
  text: string;
  body: Pair;
  border: Pair;
  pallu: Pair;
  /** A fine contrasting line in the border, or the lines of the checks. */
  line: Pair;
  bodyMotif: "butta" | "checks" | "annam" | "plain";
  borderStyle: "temple" | "stripes" | "peacock" | "zari";
  palluStyle: "mango" | "stripes" | "peacock" | "zari";
  /** Border width, metres. */
  bw: number;
  korvai: boolean;
  /** 1 heavy … 0 light: how the cloth moves and falls. */
  weight: number;
  /** How strongly the weft shows through as the cloth turns. */
  shot: number;
  jhumkas: readonly { id: string; why: string }[];
};

export const SAREES: readonly Saree[] = [
  {
    id: "kanchi-red",
    kind: "kanchipuram",
    name: "Red, with a green temple border",
    text: "A deep red body scattered with small zari buttas; the green border is a different colour from the body, its temple-tower triangles stepping into the red, and the pallu is green and gold.",
    body: ["#8f0e1e", "#6a0a2c"],
    border: ["#0f5c35", "#1d4724"],
    pallu: ["#0f5c35", "#1d4724"],
    line: ["#c21a3a", "#9c1530"],
    bodyMotif: "butta",
    borderStyle: "temple",
    palluStyle: "mango",
    bw: 0.135,
    korvai: true,
    weight: 1,
    shot: 0.5,
    jhumkas: [
      { id: "temple", why: "Gold relief and red kemp, like the temple border." },
      { id: "kemp", why: "Red and green stones — the saree's own two colours." },
      { id: "festive", why: "Heavy silk carries a heavy, two-tier pair." },
    ],
  },
  {
    id: "kanchi-checks",
    kind: "kanchipuram",
    name: "Mustard checks, magenta border",
    text: "Checks — kattam — of magenta on a mustard body, a small gold dot where the lines cross; a contrasting magenta border and pallu banded in zari.",
    body: ["#c88f17", "#b0640f"],
    border: ["#9e104c", "#7b0b5c"],
    pallu: ["#9e104c", "#7b0b5c"],
    line: ["#9e104c", "#7b0b5c"],
    bodyMotif: "checks",
    borderStyle: "stripes",
    palluStyle: "stripes",
    bw: 0.12,
    korvai: true,
    weight: 0.95,
    shot: 0.42,
    jhumkas: [
      { id: "jimikki", why: "A simple gold bell lets the checks speak." },
      { id: "pearl", why: "Pearls soften the strong mustard and magenta." },
      { id: "bell", why: "Plain gold, to match the zari bands." },
    ],
  },
  {
    id: "kanchi-peacock",
    kind: "kanchipuram",
    name: "Peacock blue, peacocks and annams",
    text: "A peacock-blue body woven with a violet weft, so it turns between blue and violet as it moves; zari annams (swans) across it, and a pink border with a row of zari peacocks.",
    body: ["#0b6075", "#4b2a7e"],
    border: ["#b4145f", "#8b0f4f"],
    pallu: ["#b4145f", "#8b0f4f"],
    line: ["#e0b54a", "#c99a3a"],
    bodyMotif: "annam",
    borderStyle: "peacock",
    palluStyle: "peacock",
    bw: 0.14,
    korvai: true,
    weight: 1,
    shot: 0.7,
    jhumkas: [
      { id: "hers", why: "Blue enamel and pink lotuses — the blue pair from my photograph." },
      { id: "temple", why: "Gold relief, for a saree this rich." },
      { id: "statement", why: "Green kemp and long pearls beside the peacocks." },
    ],
  },
  {
    id: "mysore-green",
    kind: "mysore",
    name: "Bottle green, gold border",
    text: "A plain, smooth bottle-green body and a narrow gold zari border — light silk that falls softly.",
    body: ["#14653d", "#0f5434"],
    border: ["#14653d", "#0f5434"],
    pallu: ["#14653d", "#0f5434"],
    line: ["#b8102e", "#951027"],
    bodyMotif: "plain",
    borderStyle: "zari",
    palluStyle: "zari",
    bw: 0.055,
    korvai: false,
    weight: 0.3,
    shot: 0.3,
    jhumkas: [
      { id: "pearl", why: "Pearls, light like the silk." },
      { id: "jimikki", why: "A small gold bell, to match the narrow zari." },
      { id: "everyday", why: "Simple and light, as this saree is." },
    ],
  },
  {
    id: "mysore-rose",
    kind: "mysore",
    name: "Rose pink, gold border",
    text: "Plain rose-pink silk with a gold zari border — smooth, light and soft in the fall.",
    body: ["#cf4c79", "#b23869"],
    border: ["#cf4c79", "#b23869"],
    pallu: ["#cf4c79", "#b23869"],
    line: ["#6d1838", "#5a1430"],
    bodyMotif: "plain",
    borderStyle: "zari",
    palluStyle: "zari",
    bw: 0.05,
    korvai: false,
    weight: 0.25,
    shot: 0.34,
    jhumkas: [
      { id: "pearl", why: "Soft pearls with soft pink." },
      { id: "bell", why: "A smooth gold bell, as plain as the body." },
      { id: "everyday", why: "Light enough for a long day in it." },
    ],
  },
  {
    id: "mysore-blue",
    kind: "mysore",
    name: "Royal blue, gold border",
    text: "Royal blue, plain and smooth, with a gold zari border and a pallu banded in gold.",
    body: ["#22389b", "#1a2a7a"],
    border: ["#22389b", "#1a2a7a"],
    pallu: ["#22389b", "#1a2a7a"],
    line: ["#c4234a", "#9e1c3c"],
    bodyMotif: "plain",
    borderStyle: "zari",
    palluStyle: "zari",
    bw: 0.06,
    korvai: false,
    weight: 0.32,
    shot: 0.36,
    jhumkas: [
      { id: "hers", why: "The blue pair from my photograph — blue on blue." },
      { id: "pearl", why: "Pearl drops, pale against the blue." },
      { id: "jimikki", why: "Gold, to answer the zari border." },
    ],
  },
];

export const saree = (id: string | null | undefined) => SAREES.find((s) => s.id === id) ?? null;

/** The two kinds, compared — general, well-established points only. */
export const SILK_KINDS: Record<SilkKind, { name: string; rows: readonly { k: string; v: string }[] }> = {
  kanchipuram: {
    name: "Kanchipuram silk",
    rows: [
      { k: "From", v: "Kanchipuram, in Tamil Nadu" },
      { k: "The silk", v: "Heavy mulberry silk" },
      { k: "The border", v: "Often a contrasting colour, joined to the body by korvai — the two colours' threads interlocked" },
      { k: "Motifs", v: "Temple borders, checks, peacocks and annams (swans)" },
      { k: "Zari", v: "Rich gold zari, in the border and the pallu" },
    ],
  },
  mysore: {
    name: "Mysore silk",
    rows: [
      { k: "From", v: "Mysore, in Karnataka" },
      { k: "The silk", v: "Lighter, and smooth" },
      { k: "The border", v: "Often a gold zari border" },
      { k: "Motifs", v: "Often a plain body" },
      { k: "Zari", v: "Gold, in the border and the pallu" },
    ],
  },
};

/* ------------------------------------------------------------------ the chosen saree, for this visit */

/** The saree on the counter is kept in the visit's `opened` map as `saree:<id>`, one at a time. */
export const chosenSaree = (opened: Record<string, boolean>) => SAREES.find((s) => opened[`saree:${s.id}`]) ?? null;
export function chooseSaree(a: { opened: Record<string, boolean>; open: (id: string, v?: boolean) => void }, id: string) {
  for (const s of SAREES) if (s.id !== id && a.opened[`saree:${s.id}`]) a.open(`saree:${s.id}`, false);
  a.open(`saree:${id}`, true);
}

/* ------------------------------------------------------------------ the cloth's design, painted */

/** The part of a saree seen on the counter, in metres: its length from the pallu's end, its width. */
export const CLOTH = { L: 2.55, W: 1.15, P: 0.86 } as const;
export type Channel = "warp" | "weft" | "zari";

const TAU = Math.PI * 2;

/** A temple tower, stepped as a woven motif is: base (x, y), width w, height h, pointing dir (+1 down the cloth, −1 up). */
function temple(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, dir: number) {
  const steps = 5;
  g.beginPath();
  g.moveTo(x - w / 2, y);
  for (let k = 0; k < steps; k++) {
    const hw = (w / 2) * (1 - k / steps);
    const y0 = y + dir * h * (k / steps);
    const y1 = y + dir * h * ((k + 1) / steps);
    g.lineTo(x - hw, y0);
    g.lineTo(x - hw, y1);
  }
  g.lineTo(x, y + dir * h * 1.08);
  for (let k = steps - 1; k >= 0; k--) {
    const hw = (w / 2) * (1 - k / steps);
    const y0 = y + dir * h * (k / steps);
    const y1 = y + dir * h * ((k + 1) / steps);
    g.lineTo(x + hw, y1);
    g.lineTo(x + hw, y0);
  }
  g.closePath();
}

/** An annam (swan), facing right, in a unit box centred on (x, y), size s; flip mirrors it. */
function annam(g: CanvasRenderingContext2D, x: number, y: number, s: number, flip = 1) {
  const P = (px: number, py: number): [number, number] => [x + px * s * flip, y + py * s];
  const c = (a: number, b: number, c1: number, d: number, e: number, f: number) => {
    const p1 = P(a, b), p2 = P(c1, d), p3 = P(e, f);
    g.bezierCurveTo(p1[0], p1[1], p2[0], p2[1], p3[0], p3[1]);
  };
  g.beginPath();
  g.moveTo(...P(0.44, -0.35));
  g.lineTo(...P(0.31, -0.43));
  c(0.22, -0.47, 0.15, -0.4, 0.17, -0.31);
  c(0.2, -0.18, 0.08, -0.06, 0.06, 0.02);
  c(-0.1, -0.02, -0.28, -0.1, -0.44, -0.24);
  c(-0.4, -0.06, -0.5, 0.1, -0.36, 0.22);
  c(-0.2, 0.36, 0.12, 0.38, 0.26, 0.2);
  c(0.32, 0.1, 0.27, -0.05, 0.25, -0.15);
  c(0.24, -0.24, 0.27, -0.3, 0.33, -0.33);
  g.closePath();
}

/** A peacock, facing right, its tail sweeping back and down. */
function peacock(g: CanvasRenderingContext2D, x: number, y: number, s: number, flip = 1) {
  const P = (px: number, py: number): [number, number] => [x + px * s * flip, y + py * s];
  const c = (a: number, b: number, c1: number, d: number, e: number, f: number) => {
    const p1 = P(a, b), p2 = P(c1, d), p3 = P(e, f);
    g.bezierCurveTo(p1[0], p1[1], p2[0], p2[1], p3[0], p3[1]);
  };
  g.beginPath();
  g.moveTo(...P(0.34, -0.36));
  g.lineTo(...P(0.22, -0.4));
  c(0.15, -0.41, 0.12, -0.35, 0.14, -0.28);
  c(0.17, -0.16, 0.1, -0.05, 0.02, 0.02);
  c(-0.14, 0.08, -0.34, 0.12, -0.56, 0.32);
  c(-0.44, 0.44, -0.1, 0.44, 0.1, 0.3);
  c(0.2, 0.22, 0.25, 0.06, 0.21, -0.08);
  c(0.2, -0.18, 0.22, -0.27, 0.26, -0.31);
  g.closePath();
  // the crest
  for (const [cx, cy] of [
    [0.13, -0.53],
    [0.18, -0.56],
    [0.23, -0.53],
  ]) {
    const p = P(cx, cy);
    g.moveTo(p[0] + s * 0.03, p[1]);
    g.arc(p[0], p[1], s * 0.03, 0, TAU);
  }
}

/** A mango (paisley), its tip curling. */
function mango(g: CanvasRenderingContext2D, x: number, y: number, s: number, rot = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.beginPath();
  for (let i = 0; i <= 40; i++) {
    const t = (i / 40) * TAU;
    const r = 0.5 + 0.5 * Math.cos(t / 2) ** 2;
    const px = (0.36 * r * Math.sin(t) + 0.16 * Math.sin(t) ** 3) * s;
    const py = (0.5 - 0.42 * r * Math.cos(t)) * s - s * 0.5;
    if (i) g.lineTo(px, py);
    else g.moveTo(px, py);
  }
  g.closePath();
  g.restore();
}

function star(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const rr = i % 2 ? r * 0.42 : r;
    g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  g.closePath();
}

/**
 * Paint one channel of a saree's design at W×H pixels: x along the cloth from the pallu's end (0) to the
 * bundle (L), y across it from the back edge (0) to the front hem (W). "warp" and "weft" paint the colours of
 * each set of threads; "zari" paints white where the gold thread is.
 */
export function paintSaree(s: Saree, ch: Channel, W: number, H: number, into?: HTMLCanvasElement, view?: { x0: number; y0: number; x1: number; y1: number }) {
  const cv = into ?? document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const g = cv.getContext("2d");
  if (!g) return cv;
  const L = CLOTH.L;
  const CW = CLOTH.W;
  const P = CLOTH.P;
  const vw = view ?? { x0: 0, y0: 0, x1: L, y1: CW };
  const kx = W / (vw.x1 - vw.x0);
  const ky = H / (vw.y1 - vw.y0);
  g.setTransform(kx, 0, 0, ky, -vw.x0 * kx, -vw.y0 * ky);
  /** Only what can be seen is drawn (the lens paints a few centimetres of the cloth, finely). */
  const inV = (x: number, y: number, r: number) => x > vw.x0 - r && x < vw.x1 + r && y > vw.y0 - r && y < vw.y1 + r;
  const Z = ch === "zari";
  const i = ch === "weft" ? 1 : 0;
  const C = (p: Pair) => (Z ? "#000" : p[i]);
  const ZARI = Z ? "#fff" : i ? "#a8803a" : "#d2aa55";
  const ZHALF = Z ? "#9a9a9a" : i ? "#9c7a3c" : "#c39d52";
  const bw = s.bw;
  const rect = (x: number, y: number, w: number, h: number, c: string) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  };
  // The ground: body, pallu, both borders running the whole length.
  rect(0, 0, L, CW, C(s.body));
  rect(0, 0, P, CW, C(s.pallu));
  rect(0, 0, L, bw, C(s.border));
  rect(0, CW - bw, L, bw, C(s.border));

  // The body.
  const y0 = bw + 0.02;
  const y1 = CW - bw - 0.02;
  if (s.bodyMotif === "butta") {
    g.fillStyle = ZARI;
    for (let r = 0, y = y0 + 0.03; y < y1; y += 0.07, r++) for (let x = P + 0.05 + (r % 2) * 0.042; x < L; x += 0.084) {
      if (!inV(x, y, 0.02)) continue;
      star(g, x, y, 0.011);
      g.fill();
    }
  } else if (s.bodyMotif === "checks") {
    g.fillStyle = C(s.line);
    for (let x = P + 0.03; x < L; x += 0.078) g.fillRect(x, bw, 0.009, CW - 2 * bw);
    for (let y = bw + 0.035; y < CW - bw - 0.01; y += 0.078) g.fillRect(P, y, L - P, 0.009);
    g.fillStyle = ZARI;
    for (let x = P + 0.0345; x < L; x += 0.078)
      for (let y = bw + 0.0395; y < CW - bw - 0.01; y += 0.078) {
        if (!inV(x, y, 0.01)) continue;
        g.beginPath();
        g.arc(x, y, 0.0075, 0, TAU);
        g.fill();
      }
  } else if (s.bodyMotif === "annam") {
    g.fillStyle = ZARI;
    for (let r = 0, y = y0 + 0.05; y < y1 - 0.02; y += 0.13, r++)
      for (let x = P + 0.08 + (r % 2) * 0.08; x < L; x += 0.16) {
        if (!inV(x, y, 0.05)) continue;
        annam(g, x, y, 0.05, r % 2 ? -1 : 1);
        g.fill();
      }
  }

  // The borders: zari bands, the fine line, and the motif row — mirrored for the back and the front.
  const border = (outer: number, dir: number) => {
    // outer: the cloth's edge; dir: +1 inward from the back edge, −1 inward from the front hem
    const at = (d: number) => (dir > 0 ? outer + d : outer - d);
    const band = (d: number, w: number, c: string) => rect(0, dir > 0 ? at(d) : at(d + w), L, w, c);
    if (s.borderStyle === "zari") {
      band(0.006, bw - 0.016, ZARI);
      band(0.015, 0.004, C(s.body));
      band(bw - 0.026, 0.003, C(s.line));
      band(bw - 0.006, 0.006, ZHALF);
      return;
    }
    band(0.008, 0.012, ZARI);
    band(0.024, 0.003, ZHALF);
    if (s.borderStyle === "temple") {
      g.fillStyle = ZARI;
      for (let x = 0.01; x < L; x += 0.024) {
        if (!inV(x, at(0.04), 0.01)) continue;
        g.beginPath();
        g.arc(x, at(0.04), 0.0062, 0, TAU);
        g.fill();
      }
      band(0.052, 0.022, ZARI);
      band(0.058, 0.004, C(s.line));
      band(0.066, 0.003, C(s.border));
      band(0.084, 0.004, ZHALF);
    } else if (s.borderStyle === "stripes") {
      band(0.036, 0.03, ZARI);
      for (let x = 0.012; x < L; x += 0.03) {
        if (!inV(x, at(0.051), 0.012)) continue;
        g.fillStyle = C(s.border);
        g.beginPath();
        const yy = at(0.051);
        g.moveTo(x, yy - 0.009);
        g.lineTo(x + 0.009, yy);
        g.lineTo(x, yy + 0.009);
        g.lineTo(x - 0.009, yy);
        g.closePath();
        g.fill();
      }
      band(0.074, 0.006, ZARI);
      band(0.09, 0.003, ZHALF);
    } else if (s.borderStyle === "peacock") {
      band(0.03, 0.004, ZHALF);
      g.fillStyle = ZARI;
      for (let x = 0.05, k = 0; x < L; x += 0.1, k++) {
        if (!inV(x, at(0.072), 0.06)) continue;
        peacock(g, x, at(0.072), 0.058, k % 2 ? -1 : 1);
        g.fill();
      }
      band(0.104, 0.008, ZARI);
      band(0.116, 0.003, ZHALF);
    }
    if (s.borderStyle === "temple") {
      // The temple towers stand on the border's inner edge and step into the body, in the border's colour.
      g.fillStyle = C(s.border);
      for (let x = 0.03; x < L; x += 0.06) {
        if (!inV(x, at(bw), 0.06)) continue;
        temple(g, x, at(bw - 0.002), 0.05, 0.048, dir);
        g.fill();
      }
      g.strokeStyle = ZARI;
      g.lineWidth = 0.0035;
      for (let x = 0.03; x < L; x += 0.06) {
        if (!inV(x, at(bw), 0.06)) continue;
        temple(g, x, at(bw - 0.002), 0.05, 0.048, dir);
        g.stroke();
      }
    }
  };
  border(0, 1);
  border(CW, -1);

  // The pallu: its head of zari bands where the body ends, its field, and the bands at the very end.
  const vband = (x: number, w: number, c: string, top = 0, bot: number = CW) => rect(x, top, w, bot - top, c);
  if (s.palluStyle === "zari") {
    vband(P - 0.26, 0.24, ZARI, bw * 0.5, CW - bw * 0.5);
    for (let x = P - 0.25; x < P - 0.03; x += 0.022) vband(x, 0.003, C(s.body), bw * 0.5, CW - bw * 0.5);
    vband(P - 0.012, 0.006, ZHALF);
    vband(0.03, 0.05, ZARI);
    vband(0.088, 0.006, ZHALF);
  } else {
    vband(P - 0.02, 0.012, ZARI);
    vband(P - 0.04, 0.004, ZHALF);
    vband(P - 0.12, 0.06, ZARI);
    vband(P - 0.1, 0.004, C(s.pallu));
    vband(P - 0.082, 0.004, C(s.pallu));
    if (s.palluStyle === "mango") {
      g.fillStyle = ZARI;
      for (let x = P - 0.25, k = 0; x > 0.14; x -= 0.15, k++)
        for (let y = bw + 0.13; y < CW - bw - 0.08; y += 0.22) {
          mango(g, x, y + (k % 2) * 0.11 - 0.05, 0.13, k % 2 ? 0.5 : -0.5);
          g.fill();
        }
      vband(0.1, 0.03, ZARI);
    } else if (s.palluStyle === "stripes") {
      const w = [0.03, 0.008, 0.05, 0.008, 0.02, 0.008, 0.07, 0.008, 0.03];
      let x = P - 0.16;
      for (let k = 0; x > 0.12; k++) {
        const ww = w[k % w.length];
        if (k % 2 === 0) vband(x - ww, ww, ZARI);
        x -= ww + 0.016;
      }
    } else if (s.palluStyle === "peacock") {
      g.fillStyle = ZARI;
      for (let x = P - 0.26, k = 0; x > 0.18; x -= 0.2, k++) {
        peacock(g, x - 0.05, CW / 2 - 0.13, 0.19, 1);
        g.fill();
        peacock(g, x + 0.05, CW / 2 + 0.17, 0.19, -1);
        g.fill();
        annam(g, x, CW / 2 + 0.01, 0.08, k % 2 ? 1 : -1);
        g.fill();
      }
      vband(0.12, 0.012, ZARI);
    }
    vband(0.03, 0.05, ZARI);
    vband(0.088, 0.006, ZHALF);
  }
  // The fringe at the end of the pallu.
  for (let y = 0.004; y < CW; y += 0.009) rect(0, y, 0.022, 0.004, Z ? "#000" : C(s.pallu));
  g.setTransform(1, 0, 0, 1, 0, 0);
  return cv;
}

/** A small picture of a saree's design (its warp colours), as an image URL — for the drape and the swatches. */
const urls = new Map<string, Promise<string>>();
export function sareeImage(s: Saree): Promise<string> {
  let u = urls.get(s.id);
  if (!u) {
    u = new Promise<string>((res) => {
      const cv = paintSaree(s, "warp", 1280, 576);
      cv.toBlob((b) => res(b ? URL.createObjectURL(b) : cv.toDataURL("image/png")), "image/png");
    });
    urls.set(s.id, u);
  }
  return u;
}
