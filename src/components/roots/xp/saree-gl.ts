/**
 * The silk on the counter, lit. A saree is a surface here, not a picture: a grid laid along the counter, over
 * its front edge and hanging in folds, its shape worked out each frame from where the cloth is in its unfolding
 * (the pallu leads out of the folded bundle, floats and ripples while it moves, settles as it stops), how heavy
 * the silk is, and where it is being touched. It is shaded per pixel from three textures painted from the
 * saree's design (silk.ts): the warp's colours, the weft's — so a "shot" silk turns between two colours as the
 * light and the folds move — and where the zari is, which is lit as metal. The sheen is anisotropic, as silk's
 * is: a band of light along the threads that travels as the lamp moves. A soft shadow falls on the counter.
 *
 * Under the lens (Look closer) the same cloth is drawn at a few millimetres across: warp and weft as threads,
 * plain-woven over and under, their colours from the same design, the zari as gilt wound round a core,
 * floating over the warp; a korvai border's two colours interlocking at the join.
 *
 * The scene is seen through one camera; project() is shared with the drawing of the shop (SareeShop.tsx), so
 * the counter drawn in SVG and the cloth drawn here line up exactly.
 */

import { CLOTH, paintSaree, type Saree } from "./silk";

export type V3 = [number, number, number];
const TAU = Math.PI * 2;
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/* ------------------------------------------------------------------ the camera, shared with the drawing */

/** The drawing's own units: the shop is drawn in a 1000 × 800 box. */
export const VIEW = { w: 1000, h: 800 } as const;
const EYE: V3 = [0, 3.7, 6.3];
const TARGET: V3 = [0, -0.3, -0.45];
const FWD = norm(sub(TARGET, EYE));
const RIGHT = norm(cross(FWD, [0, 1, 0]));
const UP = cross(RIGHT, FWD);
const FOC = 1500;
const CX = 400;
const CY = 545;

/** A point in the shop (metres: x along the counter, y up from its top, z toward you from its front edge) → the drawing. */
export function project(p: V3): [number, number] {
  const d = sub(p, EYE);
  const zc = dot(d, FWD);
  return [CX + (FOC * dot(d, RIGHT)) / zc, CY - (FOC * dot(d, UP)) / zc];
}
/** Where a point of the drawing lands on the counter's top (y = 0), or on its front face (z = 0). */
export function pick(sx: number, sy: number, plane: "top" | "front"): V3 {
  const a = (sx - CX) / FOC;
  const b = -(sy - CY) / FOC;
  const dir: V3 = [RIGHT[0] * a + UP[0] * b + FWD[0], RIGHT[1] * a + UP[1] * b + FWD[1], RIGHT[2] * a + UP[2] * b + FWD[2]];
  const t = plane === "top" ? -EYE[1] / (dir[1] || -1e-6) : -EYE[2] / (dir[2] || -1e-6);
  return [EYE[0] + dir[0] * t, EYE[1] + dir[1] * t, EYE[2] + dir[2] * t];
}

/** The counter, and the folded saree on it. */
export const COUNTER = { x0: -1.62, x1: 1.62, d: 1.0, h: 0.92 } as const;
export const BUNDLE = { x0: -1.5, x1: -1.04, z0: -0.72, z1: -0.1, h: 0.08 } as const;

/* ------------------------------------------------------------------ the cloth's shape */

export type Pose = {
  /** How much is unfolded, 0–1. */
  p: number;
  /** How far the leading part floats while moving (metres), and how strongly it ripples. */
  lift: number;
  ripple: number;
  time: number;
  /** Pleats gathered by a hand, and where along the counter (x, metres). */
  gather: number;
  gx: number;
  /** A flick: its strength, where (x) and how long ago (s). */
  wave: number;
  wx: number;
  wt: number;
  /** 1 heavy … 0 light. */
  weight: number;
};
export const POSE0: Pose = { p: 0, lift: 0, ripple: 0, time: 0, gather: 0, gx: 0, wave: 0, wx: 0, wt: 0, weight: 1 };

const ZB = -0.8;
const RHO = 0.028;
const EPS = 0.0025;
const A_TOP = -RHO - ZB;
const A_BEND = A_TOP + (RHO * Math.PI) / 2;
const HANG = CLOTH.W - A_BEND;
/** Across the cloth (v, 0–1): where its front border begins to hang. */
export const V_EDGE = A_BEND / CLOTH.W;

/** One point of the cloth: s along it from the pallu's end, w across it from the back edge (metres). */
export function clothPoint(s: number, w: number, q: Pose, out: Float32Array | number[], o = 0) {
  const Lo = q.p * CLOTH.L;
  const se = Math.min(s, Lo);
  const x = BUNDLE.x1 + (Lo - se);
  const d = x - BUNDLE.x1;
  const wt = q.weight;
  let y: number;
  let z: number;
  let hf = 0;
  if (w <= A_TOP) {
    z = ZB + w;
    y = EPS;
  } else if (w <= A_BEND) {
    const th = (w - A_TOP) / RHO;
    z = -RHO + (RHO + EPS) * Math.sin(th);
    y = -RHO + (RHO + EPS) * Math.cos(th);
  } else {
    const h = w - A_BEND;
    hf = h / HANG;
    z = EPS;
    y = -RHO - h;
  }
  const gk = q.gather ? q.gather * Math.exp(-(((x - q.gx) / 0.26) ** 2)) : 0;
  if (hf > 0) {
    // Folds where it hangs — broader in heavy silk, finer and deeper in light — opening toward the hem.
    const lam = 0.16 + 0.08 * wt - gk * 0.05;
    const ph = x / lam + 0.38 * Math.sin(x * 2.1 + 0.6) + 0.17 * Math.sin(x * 5.3 + 1.9);
    const fold = 0.5 - 0.5 * Math.cos(TAU * ph);
    const amp = (0.036 - 0.013 * wt + gk * 0.034) * Math.pow(hf, 1.2);
    z += amp * fold;
    y += amp * 0.22 * fold * hf;
  } else if (w < A_TOP) {
    y += 0.0021 * Math.sin(x * 19 + w * 7.3) * Math.sin(w * 4.1 - x * 3.2) * Math.min(1, d * 4);
    if (gk) y += gk * 0.022 * (0.55 + 0.45 * Math.sin(x / 0.021)) * Math.sin(Math.PI * Math.min(1, w / A_TOP));
  }
  y += 0.004 * Math.exp(-se / 0.03);
  if (q.lift || q.ripple) {
    const fl = q.lift * Math.exp(-se / (0.42 + 0.3 * (1 - wt))) * (1 + 0.7 * Math.exp(-se / 0.07));
    const rp = q.ripple * Math.sin(TAU * (se / 0.36) - q.time * 7) * Math.exp(-se / 0.9);
    y += fl + rp * 0.014 + fl * 0.45 * hf;
    z += (fl * 0.6 + Math.abs(rp) * 0.006) * hf;
  }
  if (q.wave > 0.0001) {
    const r = Math.abs(x - q.wx);
    const front = q.wt * 1.5;
    if (r < front) {
      const k = q.wave * Math.exp(-r / 1.3) * Math.sin(TAU * ((front - r) / 0.42)) * Math.min(1, (front - r) / 0.2);
      y += k * 0.016 * (hf ? 0.4 : 1);
      z += k * 0.02 * hf;
    }
  }
  const g = d < 0.36 ? smooth(1 - d / 0.36) : 0;
  if (g > 0) {
    const bz = BUNDLE.z0 + 0.03 + (BUNDLE.z1 - BUNDLE.z0 - 0.06) * (w / CLOTH.W);
    const by = BUNDLE.h + 0.003 + 0.008 * Math.abs(Math.sin(w * 26));
    z += (bz - z) * g;
    y += (by - y) * g;
  }
  out[o] = x;
  out[o + 1] = y;
  out[o + 2] = z;
}

/* ------------------------------------------------------------------ shaders */

const PROJ = `
uniform vec3 uEye, uR, uU, uF;
uniform vec2 uC, uSize, uOff;
uniform float uFoc, uScale;
vec4 proj(vec3 p) {
  vec3 d = p - uEye;
  float zc = dot(d, uF);
  vec2 s = uC + uFoc * vec2(dot(d, uR), -dot(d, uU)) / zc;
  vec2 px = uOff + s * uScale;
  vec2 ndc = vec2(px.x / uSize.x * 2.0 - 1.0, 1.0 - px.y / uSize.y * 2.0);
  float zz = (zc - 4.0) / 6.0 * 2.0 - 1.0;
  return vec4(ndc * zc, zz * zc, zc);
}`;

const CLOTH_VS = `
attribute vec3 aPos; attribute vec3 aNor; attribute vec3 aTan; attribute vec2 aUv;
varying vec3 vPos; varying vec3 vNor; varying vec3 vTan; varying vec2 vUv;
${PROJ}
void main() { vPos = aPos; vNor = aNor; vTan = aTan; vUv = aUv; gl_Position = proj(aPos); }`;

const CLOTH_FS = `
precision highp float;
uniform sampler2D uWarp, uWeft, uZari;
uniform vec3 uEye, uLight, uLightCol, uAmb;
uniform float uShot, uSheen;
varying vec3 vPos; varying vec3 vNor; varying vec3 vTan; varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec3 N = normalize(vNor);
  vec3 V = normalize(uEye - vPos);
  if (dot(N, V) < 0.0) N = -N;
  vec3 T = normalize(vTan - N * dot(vTan, N));
  vec3 B = cross(N, T);
  vec3 L = normalize(uLight - vPos);
  vec3 H = normalize(L + V);
  vec3 warp = texture2D(uWarp, vUv).rgb;
  vec3 weft = texture2D(uWeft, vUv).rgb;
  float zr = texture2D(uZari, vUv).r;
  float NL = dot(N, L);
  float wrap = clamp((NL + 0.32) / 1.32, 0.0, 1.0);
  float NV = clamp(dot(N, V), 0.0, 1.0);
  float lit = smoothstep(-0.15, 0.3, NL);
  float TH = dot(T, H);
  float BH = dot(B, H);
  float slub = 0.86 + 0.28 * hash(vec2(floor(vUv.y * 1400.0), 3.0));
  float kkW = pow(sqrt(max(1.0 - TH * TH, 0.0)), 70.0) * slub;
  float kkF = pow(sqrt(max(1.0 - BH * BH, 0.0)), 22.0);
  // Shot silk: the weft shows more as the cloth turns away, and in the sheen across the threads.
  float shot = clamp(uShot * (0.2 + 0.8 * pow(1.0 - NV, 1.6)) + uShot * 0.35 * kkF, 0.0, 0.95);
  vec3 base = mix(warp, weft, shot);
  vec3 col = base * (uAmb + uLightCol * wrap * 0.92);
  col += (warp * 1.35 + 0.05) * kkW * lit * uLightCol * 0.8 * uSheen;
  col += (weft * 1.2 + 0.03) * kkF * lit * uLightCol * 0.22 * uSheen;
  // Zari: gilt thread, lit as metal — the lamp in it, and the warm room.
  vec3 R = reflect(-V, N);
  float rl = max(dot(R, L), 0.0);
  float env = 0.05 + 0.3 * smoothstep(0.1, 0.95, R.y) + 1.1 * pow(rl, 24.0) + 0.35 * pow(rl, 4.0);
  vec3 gold = vec3(1.0, 0.74, 0.32);
  float glint = hash(floor(vUv * vec2(3100.0, 1450.0)));
  float kz = pow(sqrt(max(1.0 - BH * BH, 0.0)), 16.0);
  float spz = pow(max(dot(N, H), 0.0), 90.0) * (0.4 + 1.4 * glint) + 0.55 * kz * (0.6 + 0.8 * glint);
  vec3 zc = gold * (0.06 + 0.2 * wrap + 0.75 * env) + mix(gold, vec3(1.0), 0.5) * spz * lit * 1.35;
  col = mix(col, zc, zr);
  gl_FragColor = vec4(col, 1.0);
}`;

const SHADOW_VS = `
attribute vec3 aPos; attribute vec2 aUv;
uniform vec3 uLight; uniform float uX0;
varying float vA;
${PROJ}
void main() {
  vec3 p = aPos; vec3 q; float a;
  if (p.z < -0.006) {
    vec3 Ld = normalize(uLight - p);
    float t = max(p.y - 0.001, 0.0) / max(Ld.y, 0.25);
    q = p - Ld * t; q.y = 0.001;
    a = 0.4 * exp(-max(p.y, 0.0) / 0.07);
  } else {
    q = vec3(p.x + 0.006, p.y - 0.012 - p.z * 0.35, 0.0008);
    a = 0.5 * exp(-max(p.z, 0.0) / 0.045);
  }
  a *= smoothstep(uX0, uX0 + 0.25, p.x) * smoothstep(0.0, 0.03, aUv.x) * smoothstep(0.0, 0.04, aUv.y);
  vA = a;
  gl_Position = proj(q);
}`;
const SHADOW_FS = `precision mediump float; varying float vA; void main() { gl_FragColor = vec4(0.06, 0.02, 0.0, 1.0) * vA; }`;

const QUAD_VS = `attribute vec2 aQ; void main() { gl_Position = vec4(aQ, 0.0, 1.0); }`;
/** The weave, a few millimetres across: plain weave, zari floats, the korvai join. */
const MACRO_FS = `
precision highp float;
uniform sampler2D uWarp, uWeft, uZari;
uniform vec3 uLoupe;
uniform vec2 uSize;
uniform vec3 uFab;
uniform vec2 uCloth;
uniform vec3 uLdir;
uniform float uKorvai;
uniform vec4 uPatch;
uniform vec2 uJoin;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec2 pc(vec2 m) { return clamp((m - uPatch.xy) / uPatch.zw, vec2(0.001), vec2(0.999)); }
vec3 sampleAt(sampler2D t, vec2 m) { return texture2D(t, pc(m)).rgb; }
void main() {
  vec2 frag = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
  vec2 d = (frag - uLoupe.xy) / uLoupe.z;
  float rr = dot(d, d);
  if (rr > 1.0) discard;
  vec2 dd = d * (1.0 + 0.06 * rr);
  vec2 m = uFab.xy * uCloth + dd * uFab.z * 0.5;
  float pw = 0.000115;
  float pf = 0.000135;
  vec2 g = vec2(m.x / pf, m.y / pw);
  vec2 id = floor(g);
  vec2 f = fract(g);
  vec2 cellC = (id + 0.5) * vec2(pf, pw);
  bool zari = texture2D(uZari, pc(cellC)).r > 0.5;
  // At a korvai join the two colours' wefts turn round each other: the boundary steps a warp or two, pick by pick.
  float jd = min(abs(m.y - uJoin.x), abs(m.y - uJoin.y));
  bool nearJ = uKorvai > 0.5 && jd < 3.0 * pw;
  float kv = uKorvai * (mod(id.x, 2.0) * 2.0 - 1.0) * pw * 1.6;
  vec3 weftC = sampleAt(uWeft, vec2(cellC.x, m.y + kv));
  vec3 warpC = sampleAt(uWarp, vec2(m.x, cellC.y));
  bool warpTop = zari ? mod(id.x + id.y * 3.0, 4.0) < 1.0 : mod(id.x + id.y, 2.0) < 1.0;
  if (nearJ) warpTop = mod(id.x + id.y, 3.0) < 1.0;
  vec3 L = normalize(uLdir);
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 H = normalize(L + V);
  float across = warpTop ? f.y - 0.5 : f.x - 0.5;
  float along = warpTop ? f.x - 0.5 : f.y - 0.5;
  float jit = hash(warpTop ? vec2(id.y, 7.0) : vec2(id.x, 3.0));
  float rad = (zari && !warpTop ? 0.48 : 0.42) * (0.94 + 0.12 * jit);
  float a = across / rad;
  vec3 col;
  if (abs(a) > 1.0) {
    vec3 under = warpTop ? weftC : warpC;
    float t = clamp((abs(across) - rad) / max(0.5 - rad, 0.001), 0.0, 1.0);
    col = under * mix(0.3, 0.1, t);
  } else {
    float hgt = sqrt(1.0 - a * a);
    float rise = cos(along * 3.14159);
    float tilt = -sin(along * 3.14159) * (zari && !warpTop ? 0.25 : 0.7);
    vec3 n = warpTop ? normalize(vec3(tilt, a * 0.95, hgt)) : normalize(vec3(a * 0.95, tilt, hgt));
    vec3 T = warpTop ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
    float NL = max(dot(n, L), 0.0);
    float ao = (0.45 + 0.55 * hgt) * (0.55 + 0.45 * rise);
    float TH = dot(T, H);
    float kk = pow(sqrt(max(1.0 - TH * TH, 0.0)), 48.0);
    if (zari && !warpTop) {
      float sp = fract(f.y * 2.6 + a * 0.6 + jit * 0.5);
      vec3 nf = normalize(n + vec3(0.0, (sp - 0.5) * 1.1, 0.0));
      vec3 R = reflect(-V, nf);
      float rl = max(dot(R, L), 0.0);
      float env = 0.1 + 0.55 * smoothstep(-0.4, 0.8, R.y) + 1.4 * pow(rl, 30.0);
      vec3 gold = vec3(1.0, 0.75, 0.33);
      col = gold * (0.1 + 0.4 * max(dot(nf, L), 0.0) + 0.6 * env) * ao;
      col += mix(gold, vec3(1.0), 0.55) * pow(max(dot(nf, H), 0.0), 70.0) * 1.8;
      col *= 0.78 + 0.22 * smoothstep(0.0, 0.14, sp) * smoothstep(1.0, 0.86, sp);
    } else {
      vec3 c = (warpTop ? warpC : weftC) * (0.93 + 0.14 * jit);
      float fib = 0.9 + 0.1 * sin(a * 21.0 + jit * 6.28 + along * 2.0);
      col = c * (0.16 + 0.95 * NL) * ao * fib;
      col += (c * 0.7 + vec3(0.18)) * kk * NL * ao * 0.9;
    }
  }
  float vig = smoothstep(1.0, 0.78, rr);
  col *= 0.5 + 0.5 * vig;
  gl_FragColor = vec4(col, 1.0);
}`;

/* ------------------------------------------------------------------ the renderer */

const NS = 220;
const W_STEPS: number[] = (() => {
  const out: number[] = [];
  const add = (a: number, b: number, n: number) => {
    for (let i = 0; i < n; i++) out.push(a + ((b - a) * i) / n);
  };
  add(0, A_TOP - 0.06, 14);
  add(A_TOP - 0.06, A_BEND + 0.02, 18);
  add(A_BEND + 0.02, CLOTH.W, 16);
  out.push(CLOTH.W);
  return out;
})();
const NW = W_STEPS.length;

type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null>; a: Record<string, number> };

export type Loupe = { cx: number; cy: number; r: number; u: number; v: number; span: number; lx: number; ly: number };

export class SareeGL {
  ok = false;
  private gl: WebGLRenderingContext | null = null;
  private cloth!: Prog;
  private shadow!: Prog;
  private macro!: Prog;
  private vbo: WebGLBuffer | null = null;
  private uvb: WebGLBuffer | null = null;
  private ibo: WebGLBuffer | null = null;
  private qbo: WebGLBuffer | null = null;
  private tex: (WebGLTexture | null)[] = [];
  private nIdx = 0;
  private data = new Float32Array(NS * NW * 9);
  private pos = new Float32Array(NS * NW * 3);
  private size = { w: 1, h: 1, dpr: 1 };
  private sareeId = "";
  private sareeDef: Saree | null = null;
  private shot = 0.5;
  private korvai = 0;
  private join: [number, number] = [0.12, CLOTH.W - 0.12];
  private texW: number;
  private texH: number;

  constructor(
    private canvas: HTMLCanvasElement,
    low: boolean,
  ) {
    this.texW = low ? 1024 : 2048;
    this.texH = low ? 512 : 1024;
    this.init();
  }

  private init() {
    const gl = (this.canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true, stencil: true, depth: true, powerPreference: "default" }) ??
      this.canvas.getContext("experimental-webgl")) as WebGLRenderingContext | null;
    if (!gl) return;
    this.gl = gl;
    try {
      this.cloth = this.program(CLOTH_VS, CLOTH_FS, ["aPos", "aNor", "aTan", "aUv"]);
      this.shadow = this.program(SHADOW_VS, SHADOW_FS, ["aPos", "aUv"]);
      this.macro = this.program(QUAD_VS, MACRO_FS, ["aQ"]);
    } catch {
      this.gl = null;
      return;
    }
    this.vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
    const uv = new Float32Array(NS * NW * 2);
    for (let i = 0; i < NS; i++)
      for (let j = 0; j < NW; j++) {
        uv[(i * NW + j) * 2] = i / (NS - 1);
        uv[(i * NW + j) * 2 + 1] = W_STEPS[j] / CLOTH.W;
      }
    this.uvb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.uvb);
    gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
    const idx = new Uint16Array((NS - 1) * (NW - 1) * 6);
    let k = 0;
    for (let i = 0; i < NS - 1; i++)
      for (let j = 0; j < NW - 1; j++) {
        const a = i * NW + j;
        const b = a + NW;
        idx[k++] = a;
        idx[k++] = b;
        idx[k++] = a + 1;
        idx[k++] = a + 1;
        idx[k++] = b;
        idx[k++] = b + 1;
      }
    this.nIdx = k;
    this.ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    this.qbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.qbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    this.tex = Array.from({ length: 6 }, () => gl.createTexture());
    this.patch = null;
    this.sareeId = "";
    this.ok = true;
  }

  private program(vs: string, fs: string, attrs: string[]): Prog {
    const gl = this.gl!;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
      return s;
    };
    const p = gl.createProgram()!;
    gl.attachShader(p, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "link");
    const u: Prog["u"] = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < n; i++) {
      const info = gl.getActiveUniform(p, i);
      if (info) u[info.name.replace(/\[0\]$/, "")] = gl.getUniformLocation(p, info.name);
    }
    const a: Prog["a"] = {};
    for (const name of attrs) a[name] = gl.getAttribLocation(p, name);
    return { p, u, a };
  }

  /** Lose the context on purpose when the component goes (frees the GPU memory at once). */
  dispose() {
    const gl = this.gl;
    if (!gl) return;
    this.tex.forEach((t) => gl.deleteTexture(t));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    this.gl = null;
    this.ok = false;
  }

  resize(w: number, h: number, dpr: number) {
    this.size = { w, h, dpr };
    const W = Math.max(1, Math.round(w * dpr));
    const H = Math.max(1, Math.round(h * dpr));
    if (this.canvas.width !== W || this.canvas.height !== H) {
      this.canvas.width = W;
      this.canvas.height = H;
    }
  }

  /** Weave the saree's three textures (once per saree). */
  setSaree(s: Saree) {
    const gl = this.gl;
    if (!gl || this.sareeId === s.id) return;
    this.sareeId = s.id;
    this.sareeDef = s;
    this.shot = s.shot;
    this.korvai = s.korvai ? 1 : 0;
    this.join = [s.bw, CLOTH.W - s.bw];
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic") ?? gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic");
    (["warp", "weft", "zari"] as const).forEach((ch, i) => {
      const cv = paintSaree(s, ch, this.texW, this.texH);
      gl.bindTexture(gl.TEXTURE_2D, this.tex[i]);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, cv);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT) as number));
    });
  }

  /** Work out the cloth's shape for a pose, with its normals and the threads' direction. */
  private shape(q: Pose) {
    const P = this.pos;
    const D = this.data;
    for (let i = 0; i < NS; i++) {
      const s = (i / (NS - 1)) * CLOTH.L;
      for (let j = 0; j < NW; j++) clothPoint(s, W_STEPS[j], q, P, (i * NW + j) * 3);
    }
    for (let i = 0; i < NS; i++) {
      const i0 = Math.max(0, i - 1);
      const i1 = Math.min(NS - 1, i + 1);
      for (let j = 0; j < NW; j++) {
        const j0 = Math.max(0, j - 1);
        const j1 = Math.min(NW - 1, j + 1);
        const a = (i1 * NW + j) * 3;
        const b = (i0 * NW + j) * 3;
        const c = (i * NW + j1) * 3;
        const e = (i * NW + j0) * 3;
        const ts: V3 = [P[a] - P[b], P[a + 1] - P[b + 1], P[a + 2] - P[b + 2]];
        const tw: V3 = [P[c] - P[e], P[c + 1] - P[e + 1], P[c + 2] - P[e + 2]];
        let n = cross(ts, tw);
        const ln = Math.hypot(n[0], n[1], n[2]);
        n = ln > 1e-9 ? [n[0] / ln, n[1] / ln, n[2] / ln] : [0, 1, 0];
        const lt = Math.hypot(ts[0], ts[1], ts[2]);
        const t: V3 = lt > 1e-9 ? [ts[0] / lt, ts[1] / lt, ts[2] / lt] : [1, 0, 0];
        const o = (i * NW + j) * 9;
        const p = (i * NW + j) * 3;
        D[o] = P[p];
        D[o + 1] = P[p + 1];
        D[o + 2] = P[p + 2];
        D[o + 3] = n[0];
        D[o + 4] = n[1];
        D[o + 5] = n[2];
        D[o + 6] = t[0];
        D[o + 7] = t[1];
        D[o + 8] = t[2];
      }
    }
  }

  private common(pr: Prog) {
    const gl = this.gl!;
    const { w, h, dpr } = this.size;
    const sc = Math.max(w / VIEW.w, h / VIEW.h);
    gl.uniform3fv(pr.u.uEye, EYE);
    gl.uniform3fv(pr.u.uR, RIGHT);
    gl.uniform3fv(pr.u.uU, UP);
    gl.uniform3fv(pr.u.uF, FWD);
    gl.uniform2f(pr.u.uC, CX, CY);
    gl.uniform1f(pr.u.uFoc, FOC);
    gl.uniform2f(pr.u.uSize, w * dpr, h * dpr);
    gl.uniform2f(pr.u.uOff, ((w - VIEW.w * sc) / 2) * dpr, ((h - VIEW.h * sc) / 2) * dpr);
    gl.uniform1f(pr.u.uScale, sc * dpr);
  }

  /** Point a program's attributes at the cloth's buffers (only those it has), or let them go. */
  private bindCloth(pr: Prog) {
    const gl = this.gl!;
    const at = (name: string, buf: WebGLBuffer | null, n: number, stride: number, off: number) => {
      const loc = pr.a[name];
      if (loc === undefined || loc < 0) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, n, gl.FLOAT, false, stride, off);
    };
    at("aPos", this.vbo, 3, 36, 0);
    at("aNor", this.vbo, 3, 36, 12);
    at("aTan", this.vbo, 3, 36, 24);
    at("aUv", this.uvb, 2, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);
  }
  private release(pr: Prog) {
    const gl = this.gl!;
    for (const loc of Object.values(pr.a)) if (loc >= 0) gl.disableVertexAttribArray(loc);
  }

  private bindTex(pr: Prog, first: number) {
    const gl = this.gl!;
    (["uWarp", "uWeft", "uZari"] as const).forEach((n, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, this.tex[first + i]);
      gl.uniform1i(pr.u[n], i);
    });
  }

  /** The design under the lens, painted again finely (three times the lens's span), when the lens moves on. */
  private patch: { s: string; x0: number; y0: number; w: number; h: number } | null = null;
  private ensurePatch(l: Loupe, s: Saree) {
    const gl = this.gl!;
    const cx = l.u * CLOTH.L;
    const cy = l.v * CLOTH.W;
    const P = this.patch;
    if (P && P.s === s.id && Math.abs(cx - (P.x0 + P.w / 2)) < P.w / 6 && Math.abs(cy - (P.y0 + P.h / 2)) < P.h / 6) return;
    const w = l.span * 3;
    const view = { x0: cx - w / 2, y0: cy - w / 2, x1: cx + w / 2, y1: cy + w / 2 };
    (["warp", "weft", "zari"] as const).forEach((ch, i) => {
      const cv = paintSaree(s, ch, 768, 768, undefined, view);
      gl.bindTexture(gl.TEXTURE_2D, this.tex[3 + i]);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, cv);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    });
    this.patch = { s: s.id, x0: view.x0, y0: view.y0, w, h: w };
  }

  /**
   * Draw: the cloth in its pose, lit from `light` (a point in the shop), its shadow; and, when looking closer,
   * the weave under the lens (canvas pixels; u, v on the cloth; span in metres; lx, ly the light, −1…1).
   */
  draw(q: Pose, light: V3, loupe: Loupe | null, dim = 0) {
    const gl = this.gl;
    if (!gl || !this.ok || gl.isContextLost()) return;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.disable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.clearStencil(0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    if (!this.sareeId) return;
    if (q.p > 0.0005) {
      this.shape(q);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data);
      // The shadow, once over (the stencil keeps overlapping folds from darkening it twice).
      const sh = this.shadow;
      gl.useProgram(sh.p);
      this.common(sh);
      gl.uniform3fv(sh.u.uLight, light);
      gl.uniform1f(sh.u.uX0, BUNDLE.x1);
      this.bindCloth(sh);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.STENCIL_TEST);
      gl.stencilFunc(gl.EQUAL, 0, 0xff);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR);
      gl.drawElements(gl.TRIANGLES, this.nIdx, gl.UNSIGNED_SHORT, 0);
      gl.disable(gl.STENCIL_TEST);
      gl.disable(gl.BLEND);
      this.release(sh);
      // The cloth.
      const c = this.cloth;
      gl.useProgram(c.p);
      this.common(c);
      this.bindCloth(c);
      this.bindTex(c, 0);
      gl.uniform3fv(c.u.uLight, light);
      const k = 1 - dim * 0.55;
      gl.uniform3f(c.u.uLightCol, 1.08 * k, 0.93 * k, 0.76 * k);
      gl.uniform3f(c.u.uAmb, 0.22 * k, 0.16 * k, 0.13 * k);
      gl.uniform1f(c.u.uShot, this.shot);
      gl.uniform1f(c.u.uSheen, 1);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.drawElements(gl.TRIANGLES, this.nIdx, gl.UNSIGNED_SHORT, 0);
      gl.disable(gl.DEPTH_TEST);
      this.release(c);
    }
    if (loupe && this.sareeDef) {
      this.ensurePatch(loupe, this.sareeDef);
      const dpr = this.size.dpr;
      const m = this.macro;
      gl.useProgram(m.p);
      gl.enable(gl.SCISSOR_TEST);
      const x0 = Math.floor((loupe.cx - loupe.r) * dpr);
      const y0 = Math.floor(this.canvas.height - (loupe.cy + loupe.r) * dpr);
      gl.scissor(x0, y0, Math.ceil(loupe.r * 2 * dpr) + 1, Math.ceil(loupe.r * 2 * dpr) + 1);
      gl.uniform3f(m.u.uLoupe, loupe.cx * dpr, loupe.cy * dpr, loupe.r * dpr);
      gl.uniform2f(m.u.uSize, this.canvas.width, this.canvas.height);
      gl.uniform3f(m.u.uFab, loupe.u, loupe.v, loupe.span);
      gl.uniform2f(m.u.uCloth, CLOTH.L, CLOTH.W);
      gl.uniform3f(m.u.uLdir, loupe.lx, -loupe.ly, 0.85);
      gl.uniform1f(m.u.uKorvai, this.korvai);
      gl.uniform2f(m.u.uJoin, this.join[0], this.join[1]);
      const P = this.patch!;
      gl.uniform4f(m.u.uPatch, P.x0, P.y0, P.w, P.h);
      this.bindTex(m, 3);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.qbo);
      gl.enableVertexAttribArray(m.a.aQ);
      gl.vertexAttribPointer(m.a.aQ, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disableVertexAttribArray(m.a.aQ);
      gl.disable(gl.SCISSOR_TEST);
    }
  }
}

/** Where on the drawing a point of the cloth is (for the lens's marker), in a pose. */
export function clothAt(u: number, v: number, q: Pose): [number, number] {
  const out = [0, 0, 0];
  clothPoint(u * CLOTH.L, v * CLOTH.W, q, out);
  return project(out as V3);
}
