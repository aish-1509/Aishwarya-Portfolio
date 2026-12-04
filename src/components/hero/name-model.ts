/**
 * The name, as a model.
 *
 * Thousands of points form her name — or one of her roles — and answer the
 * visitor: they part around the pointer and flow in its wake, swirl into a
 * vortex while held (and fling outward when let go), smear when dragged, keep
 * off the portrait, and stream into the river's lanes as the page moves on.
 *
 * Every point is pulled home by gradient descent with momentum on
 * L = ½‖x − target‖²:  v ← μ(v − η∇L),  x ← x + v.  The model reports L each
 * frame — the opening shows it, truthfully — and colours every point by its
 * own error: hot while it is far from home, cooling as it converges.
 *
 * WebGL points over typed arrays. The loop sleeps the moment nothing moves,
 * and pauses offscreen.
 */

import type { Pt } from "@/lib/particles";

export type RGB = [number, number, number];
export type Palette = [RGB, RGB, RGB];
/** A point of a composition; `t` (0–1) picks its colour along the palette. */
export type Target = Pt & { t: number };
export type ModelStats = { loss: number; energy: number; settled: boolean; disturbed: boolean; disturbedAt: number };
type Rect = { x0: number; y0: number; x1: number; y1: number };

const hex = (h: string): RGB => {
  const n = parseInt(h.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
export const palette = (a: string, b: string, c: string): Palette => [hex(a), hex(b), hex(c)];

// The error colour: amber light on the night theme, vermilion ink on ivory.
const HOT_DARK = hex("#ffae5c");
const HOT_LIGHT = hex("#d9480f");

const VERT = `
attribute vec2 aPos; attribute float aT; attribute vec2 aDyn;
uniform vec2 uRes; uniform float uSize; uniform vec2 uMouse; uniform float uOver;
varying float vT; varying float vHeat; varying float vNear;
void main(){
  vec2 c = (aPos / uRes) * 2.0 - 1.0;
  gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
  vec2 m = aPos - uMouse;
  float near = uOver * exp(-dot(m, m) / 16200.0);
  gl_PointSize = uSize * (1.0 + aDyn.y * 0.6 + near * 0.22);
  vT = aT; vHeat = aDyn.x; vNear = near;
}`;
const FRAG = `
precision mediump float;
uniform vec3 uA; uniform vec3 uB; uniform vec3 uC; uniform vec3 uHot;
uniform float uAlpha; uniform float uInk; uniform float uHeat; uniform float uGain;
varying float vT; varying float vHeat; varying float vNear;
void main(){
  float d = length(gl_PointCoord - 0.5);
  // Ivory: crisp ink dots, a printed halftone. Night: soft points of light, bright at the core.
  float soft = smoothstep(0.5, 0.08, d);
  float ink = smoothstep(0.5, 0.3, d);
  float a = mix(soft * (0.6 + 0.4 * soft), ink * ink, uInk) * uAlpha;
  vec3 col = vT < 0.5 ? mix(uA, uB, vT * 2.0) : mix(uB, uC, (vT - 0.5) * 2.0);
  col = mix(col, uHot, clamp(vHeat * uHeat, 0.0, 1.0));
  col = mix(col, uC, 0.65 * vNear);
  col *= 1.0 + vNear * 0.3 * (1.0 - uInk);
  gl_FragColor = vec4(col * a * uGain, a);
}`;

function program(gl: WebGLRenderingContext) {
  const make = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    return s;
  };
  const p = gl.createProgram()!;
  gl.attachShader(p, make(gl.VERTEX_SHADER, VERT));
  gl.attachShader(p, make(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("link");
  return p;
}

type Options = { software?: boolean; capacity: number; size: number; dark: boolean; onStats?: (s: ModelStats) => void };

export type Compose = {
  /** "nebula": gather out of a turning cloud (the arrival); "targets": already formed; default: flow from where they are. */
  from?: "nebula" | "targets";
  /** Over how long the release travels (ms). */
  sweep?: number;
  /** Release outward from here (a click), instead of in reading order. */
  origin?: Pt;
  /** Orders points and targets alike, so each point takes the nearest-ranked home (reading order by default: x). */
  key?: (x: number, y: number) => number;
};

function webGLRenderer(canvas: HTMLCanvasElement) {
  const g = canvas.getContext("webgl", { failIfMajorPerformanceCaveat: true, powerPreference: "low-power", alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!g || g.isContextLost()) throw new Error("WebGL unavailable");
  const prog = program(g);
  const attr = (name: string) => g.getAttribLocation(prog, name);
  const uniform = (name: string) => g.getUniformLocation(prog, name);
  return {
    g, prog, posBuf: g.createBuffer(), tBuf: g.createBuffer(), dynBuf: g.createBuffer(),
    a: { pos: attr("aPos"), t: attr("aT"), dyn: attr("aDyn") },
    u: { res: uniform("uRes"), size: uniform("uSize"), mouse: uniform("uMouse"), over: uniform("uOver"), alpha: uniform("uAlpha"), ink: uniform("uInk"), heat: uniform("uHeat"), gain: uniform("uGain"), A: uniform("uA"), B: uniform("uB"), C: uniform("uC"), hot: uniform("uHot") }
  };
}

export class NameModel {
  private c: HTMLCanvasElement;
  private renderer: ReturnType<typeof webGLRenderer> | CanvasRenderingContext2D;
  private o: Options;
  readonly count: number;
  private x: Float32Array;
  private y: Float32Array;
  private vx: Float32Array;
  private vy: Float32Array;
  private tx: Float32Array;
  private ty: Float32Array;
  private wait: Float64Array;
  private free: Uint8Array;
  private tcol: Float32Array;
  private pos: Float32Array;
  private dyn: Float32Array;
  private W = 1;
  private H = 1;
  private dpr = 1;
  private placed = false;
  private eta = 0.055;
  private mu = 0.84;
  private ptr = { x: -1e5, y: -1e5, over: false, down: false, vx: 0, vy: 0, t: 0 };
  private attract = false;
  private holdAt = 0;
  private obstacle: Rect | null = null;
  private col: Palette = palette("#f4f7ff", "#a9c6ff", "#c9b4ff");
  private colTarget: Palette = this.col;
  private energy = 0;
  private heat = 0.3;
  private kin = 0;
  private alpha = 1;
  private raf = 0;
  private last = 0;
  private restAt = 0;
  private visible = true;
  private dead = false;
  private disturbedAt = -Infinity;
  private swirlUntil = 0;
  private swirlSpan = 1;
  private releaseUntil = 0;
  private cx = 0;
  private cy = 0;

  constructor(canvas: HTMLCanvasElement, options: Options) {
    this.c = canvas;
    this.o = options;
    const renderer = options.software ? canvas.getContext("2d") : webGLRenderer(canvas);
    if (!renderer) throw new Error("Canvas unavailable");
    this.renderer = renderer;
    const n = (this.count = Math.max(1, Math.round(options.capacity)));
    this.x = new Float32Array(n);
    this.y = new Float32Array(n);
    this.vx = new Float32Array(n);
    this.vy = new Float32Array(n);
    this.tx = new Float32Array(n);
    this.ty = new Float32Array(n);
    this.wait = new Float64Array(n);
    this.free = new Uint8Array(n);
    this.tcol = new Float32Array(n);
    this.pos = new Float32Array(n * 2);
    this.dyn = new Float32Array(n * 2);
    this.measure();
    for (let i = 0; i < n; i++) {
      this.x[i] = this.tx[i] = Math.random() * this.W;
      this.y[i] = this.ty[i] = Math.random() * this.H;
      this.tcol[i] = Math.random();
    }
    this.upload();
    document.addEventListener("visibilitychange", this.onVisibility);
  }

  /* ------------------------------------------------------------ public */

  resize() {
    this.measure();
    this.wake();
  }

  /**
   * Set the composition. Targets are fitted to the points (thinned evenly, or
   * repeated with a little jitter), then paired by rank under `key`, so every
   * point takes the nearest-ranked home and the change reads as one flow.
   */
  compose(targets: Target[], how: Compose = {}) {
    const N = this.count;
    const m = targets.length;
    if (!m) return;
    const now = performance.now();
    const sweep = how.sweep ?? 520;
    const T: Target[] = new Array(N);
    if (m >= N) for (let k = 0; k < N; k++) T[k] = targets[Math.floor((k * m) / N)];
    else
      for (let k = 0; k < N; k++) {
        const p = targets[k % m];
        T[k] = k < m ? p : { x: p.x + (Math.random() - 0.5) * 1.6, y: p.y + (Math.random() - 0.5) * 1.6, t: p.t };
      }
    let sx = 0;
    let sy = 0;
    let minX = Infinity;
    let maxX = -Infinity;
    for (const p of T) {
      sx += p.x;
      sy += p.y;
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
    }
    const cx = (this.cx = sx / N);
    const cy = (this.cy = sy / N);
    const nebula = how.from === "nebula" || (!this.placed && how.from !== "targets");
    if (nebula) {
      for (let i = 0; i < N; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.pow(Math.random(), 0.6) * Math.max(this.W, this.H) * 0.55;
        this.x[i] = cx + Math.cos(a) * r * 1.3;
        this.y[i] = cy + Math.sin(a) * r * 0.7;
        this.vx[i] = this.vy[i] = 0;
      }
      // The cloud turns slowly while the name gathers out of it.
      this.swirlSpan = sweep + 1100;
      this.swirlUntil = now + this.swirlSpan;
    }
    // Arrival: pair by angle around the centre, so the light converges radially (and curls in).
    const key = nebula ? (x: number, y: number) => Math.atan2(y - cy, (x - cx) * 0.55) : (how.key ?? ((x: number) => x));
    const kp = new Float64Array(N);
    const kt = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      kp[i] = key(this.x[i], this.y[i]);
      kt[i] = key(T[i].x, T[i].y);
    }
    const byP = Array.from({ length: N }, (_, i) => i).sort((a, b) => kp[a] - kp[b]);
    const byT = Array.from({ length: N }, (_, i) => i).sort((a, b) => kt[a] - kt[b] || T[a].y - T[b].y);
    const o = how.origin;
    let far = 1;
    if (o) for (const p of T) far = Math.max(far, Math.hypot(p.x - o.x, p.y - o.y));
    const k0 = kt[byT[0]];
    const kSpan = Math.max(1e-6, kt[byT[N - 1]] - k0);
    const spanX = Math.max(1, maxX - minX);
    for (let k = 0; k < N; k++) {
      const i = byP[k];
      const j = byT[k];
      const p = T[j];
      this.tx[i] = p.x;
      this.ty[i] = p.y;
      this.tcol[i] = Math.min(0.999, Math.max(0, p.t + (Math.random() - 0.5) * 0.06));
      const u = o ? Math.hypot(p.x - o.x, p.y - o.y) / far : nebula ? (p.x - minX) / spanX : (kt[j] - k0) / kSpan;
      this.wait[i] = sweep ? now + u * sweep + Math.random() * 130 : 0;
    }
    this.releaseUntil = sweep ? now + sweep + 140 : 0;
    this.markFree();
    if (how.from === "targets") {
      for (let i = 0; i < N; i++) {
        this.x[i] = this.tx[i];
        this.y[i] = this.ty[i];
        this.vx[i] = this.vy[i] = 0;
        this.wait[i] = 0;
      }
      this.releaseUntil = 0;
    }
    this.placed = true;
    this.upload();
    this.wake();
  }

  /** Finish a staged release now (any input interrupts the arrival). */
  hurry() {
    const now = performance.now();
    for (let i = 0; i < this.count; i++) this.wait[i] = Math.min(this.wait[i], now);
    this.releaseUntil = Math.min(this.releaseUntil, now);
    this.wake();
  }

  setPalette(p: Palette) {
    this.colTarget = p;
    this.wake();
  }
  setDark(dark: boolean) {
    this.o.dark = dark;
    this.wake();
  }
  /** The portrait: points flow around it (never the ones whose home is beside it). */
  setObstacle(r: Rect | null) {
    this.obstacle = r;
    this.markFree();
    this.wake();
  }
  setFade(v: number) {
    const a = 1 - v * 0.65;
    if (Math.abs(a - this.alpha) < 0.003) return;
    this.alpha = a;
    this.wake();
  }
  pointer(x: number, y: number, over: boolean) {
    const now = performance.now();
    const dt = Math.max(1, now - this.ptr.t);
    const moving = over && this.ptr.over;
    const vx = moving ? (x - this.ptr.x) * 16 / dt : 0;
    const vy = moving ? (y - this.ptr.y) * 16 / dt : 0;
    const limit = Math.min(1, 45 / Math.max(1, Math.hypot(vx, vy)));
    this.ptr.vx = vx * limit;
    this.ptr.vy = vy * limit;
    Object.assign(this.ptr, { x, y, over, t: now });
    this.wake();
  }
  /** Down / up. Let go of a held vortex and it flings outward — harder the longer it was held. */
  press(on: boolean, { fling = true } = {}) {
    const now = performance.now();
    if (!on && this.attract && fling) this.fling(now);
    this.ptr.down = on;
    if (!on) this.attract = false;
    else this.disturbedAt = now;
    this.wake();
  }
  holdAttract(on: boolean) {
    this.attract = on && this.ptr.down;
    if (this.attract) this.holdAt = this.disturbedAt = performance.now();
    this.wake();
  }
  /** Scatter: every point thrown outward from (x, y). */
  burst(x: number, y: number, power = 10) {
    for (let i = 0; i < this.count; i++) {
      const dx = this.x[i] - x;
      const dy = this.y[i] - y;
      const d = Math.sqrt(dx * dx + dy * dy) + 0.01;
      const f = power * (0.4 + Math.random() * 0.9);
      this.vx[i] += (dx / d) * f;
      this.vy[i] += (dy / d) * f;
    }
    this.disturbedAt = performance.now();
    this.wake();
  }
  /** A local shock (a click): points near (x, y) jump outward a little. */
  kick(x: number, y: number, radius = 150, power = 4) {
    for (let i = 0; i < this.count; i++) {
      const dx = this.x[i] - x;
      const dy = this.y[i] - y;
      const d = Math.sqrt(dx * dx + dy * dy) + 0.01;
      if (d > radius) continue;
      const f = power * (1 - d / radius) * (0.5 + Math.random() * 0.8);
      this.vx[i] += (dx / d) * f;
      this.vy[i] += (dy / d) * f;
    }
    this.wake();
  }
  /** Was the composition recently disturbed by the visitor (pressed, dragged, scattered)? */
  disturbedRecently(ms = 2600) {
    return performance.now() - this.disturbedAt < ms;
  }
  setVisible(v: boolean) {
    this.visible = v;
    if (v) this.wake();
    else {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
  }
  destroy() {
    this.dead = true; // nothing may wake a destroyed model (fast refresh, strict-mode remounts)
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    document.removeEventListener("visibilitychange", this.onVisibility);
    // Free the GPU objects but keep the context: once lost, a canvas's context stays lost.
    if ("g" in this.renderer) {
      const { g, posBuf, tBuf, dynBuf, prog } = this.renderer;
      g.deleteBuffer(posBuf);
      g.deleteBuffer(tBuf);
      g.deleteBuffer(dynBuf);
      g.deleteProgram(prog);
    }
  }

  /* ----------------------------------------------------------- internals */

  private onVisibility = () => {
    if (!document.hidden) this.wake();
  };

  private radius() {
    return Math.min(130, Math.max(64, this.W * 0.075));
  }

  private markFree() {
    const ob = this.obstacle;
    const m = 22;
    for (let i = 0; i < this.count; i++) {
      const x = this.tx[i];
      const y = this.ty[i];
      this.free[i] = ob && x > ob.x0 - m && x < ob.x1 + m && y > ob.y0 - m && y < ob.y1 + m ? 1 : 0;
    }
  }

  private fling(now: number) {
    const held = Math.min(1, (now - this.holdAt) / 1400);
    if (held < 0.06) return;
    const { x: px, y: py } = this.ptr;
    const AR = this.radius() * 2.3;
    const power = 2.5 + held * 9;
    for (let i = 0; i < this.count; i++) {
      const dx = this.x[i] - px;
      const dy = this.y[i] - py;
      const d = Math.sqrt(dx * dx + dy * dy) + 0.01;
      if (d > AR) continue;
      const f = power * (1 - d / AR) * (0.6 + Math.random() * 0.8);
      // Outward, with some of the vortex's spin still in it.
      this.vx[i] += (dx / d) * f - (dy / d) * f * 0.35;
      this.vy[i] += (dy / d) * f + (dx / d) * f * 0.35;
    }
    this.disturbedAt = now;
  }

  private measure() {
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.W = Math.max(1, this.c.clientWidth);
    this.H = Math.max(1, this.c.clientHeight);
    this.c.width = Math.round(this.W * this.dpr);
    this.c.height = Math.round(this.H * this.dpr);
  }

  private upload() {
    if (!("g" in this.renderer)) return;
    const { g, posBuf, tBuf, dynBuf } = this.renderer;
    g.bindBuffer(g.ARRAY_BUFFER, tBuf);
    g.bufferData(g.ARRAY_BUFFER, this.tcol, g.STATIC_DRAW);
    g.bindBuffer(g.ARRAY_BUFFER, posBuf);
    g.bufferData(g.ARRAY_BUFFER, this.pos, g.DYNAMIC_DRAW);
    g.bindBuffer(g.ARRAY_BUFFER, dynBuf);
    g.bufferData(g.ARRAY_BUFFER, this.dyn, g.DYNAMIC_DRAW);
  }

  private wake() {
    this.restAt = 0;
    if (this.dead || this.raf || !this.visible || document.hidden) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  private frame = (now: number) => {
    this.raf = 0;
    if (this.dead) return;
    const dt = Math.min(2.4, Math.max(0.25, (now - this.last) / 16.667));
    this.last = now;
    const loss = this.step(now, dt);
    const k = 1 - Math.pow(0.9, dt);
    this.col = this.col.map((c, i) => c.map((v, j) => v + (this.colTarget[i][j] - v) * k) as RGB) as Palette;
    const target = Math.min(1, Math.sqrt(loss) / 36);
    this.energy += (target - this.energy) * (1 - Math.pow(0.92, dt));
    // Errors glow while it's training; a resting pointer's wake only warms them a little.
    this.heat += (Math.max(0.32, Math.min(1, this.energy * 4)) - this.heat) * (1 - Math.pow(0.9, dt));
    this.draw();
    const settled = loss < 0.03;
    this.o.onStats?.({ loss, energy: this.energy, settled, disturbed: this.disturbedRecently(), disturbedAt: this.disturbedAt });
    const colorsMoving = Math.abs(this.col[1][0] - this.colTarget[1][0]) + Math.abs(this.col[1][2] - this.colTarget[1][2]) > 0.002;
    const busy = !settled || this.ptr.down || this.attract || colorsMoving || this.kin > 2e-4 || now - this.ptr.t < 250 || now < this.swirlUntil || now < this.releaseUntil;
    if (busy) this.restAt = 0;
    else if (!this.restAt) this.restAt = now;
    if (this.visible && !document.hidden && (!this.restAt || now - this.restAt < 400)) this.raf = requestAnimationFrame(this.frame);
  };

  private step(now: number, dt: number) {
    const { x: px, y: py, over, down } = this.ptr;
    // A pointer that has stopped has no velocity (the last move's speed must not linger).
    const decay = Math.exp(-(now - this.ptr.t) / 80);
    const pvx = this.ptr.vx * decay;
    const pvy = this.ptr.vy * decay;
    // The whole word leans subtly toward the cursor. The stronger brush acts only on nearby dots.
    const leanX = over ? (px / this.W - 0.5) * 14 : 0;
    const leanY = over ? (py / this.H - 0.5) * 10 : 0;
    const speed = Math.hypot(pvx, pvy);
    const R = this.radius();
    const R2 = R * R;
    const AR = R * 2;
    const AR2 = AR * AR;
    const eye = AR * 0.22;
    const damp = Math.pow(this.mu, dt);
    const smear = down && speed > 0.6 ? 0.32 : !down && over && speed > 0.25 ? 0.23 : 0; // dragged: smear; brushed past: a wake
    const spin = 1.9 + (this.attract ? Math.min(1, (now - this.holdAt) / 1400) : 0) * 1.5; // the longer it's held, the faster it turns
    const ob = this.obstacle;
    const swirl = now < this.swirlUntil ? (this.swirlUntil - now) / this.swirlSpan : 0;
    const { x, y, vx, vy, tx, ty, pos, dyn } = this;
    let sum = 0;
    let cnt = 0;
    let kin = 0;
    for (let i = 0; i < this.count; i++) {
      let k = now < this.wait[i] ? 0 : this.eta;
      let ax = 0;
      let ay = 0;
      const dx = x[i] - px;
      const dy = y[i] - py;
      const d2 = dx * dx + dy * dy;
      if (this.attract && d2 < AR2) {
        const d = Math.sqrt(d2) + 0.001;
        const f = 1 - d / AR;
        const pull = Math.max(-1, Math.min(1, (d - eye) / (AR * 0.35)));
        k *= 1 - f * 0.92;
        ax += (-dx / d) * pull * 1.6 * (0.35 + f) + (-dy / d) * f * spin;
        ay += (-dy / d) * pull * 1.6 * (0.35 + f) + (dx / d) * f * spin;
      } else if (over && d2 < R2) {
        const d = Math.sqrt(d2) + 0.001;
        const f = (1 - d / R) * (1 - d / R);
        ax += (dx / d) * f * 5.0;
        ay += (dy / d) * f * 5.0;
      }
      if (smear && d2 < R2 * 1.6) {
        const f = 1 - d2 / (R2 * 1.6);
        ax += pvx * f * smear;
        ay += pvy * f * smear;
      }
      if (ob && !this.free[i]) {
        const m = 22;
        if (x[i] > ob.x0 - m && x[i] < ob.x1 + m && y[i] > ob.y0 - m && y[i] < ob.y1 + m) {
          // Flow around the portrait: out through the nearest side.
          const l = x[i] - (ob.x0 - m);
          const r = ob.x1 + m - x[i];
          const t = y[i] - (ob.y0 - m);
          const b = ob.y1 + m - y[i];
          const mn = Math.min(l, r, t, b);
          const push = 0.08 * mn;
          if (mn === l) ax -= push;
          else if (mn === r) ax += push;
          else if (mn === t) ay -= push;
          else ay += push;
        }
      }
      const depth = 0.35 + this.tcol[i] * 0.65;
      const homeX = tx[i] + leanX * depth;
      const homeY = ty[i] + leanY * depth;
      ax += (homeX - x[i]) * k;
      ay += (homeY - y[i]) * k;
      if (swirl > 0) {
        const rx = x[i] - this.cx;
        const ry = y[i] - this.cy;
        const rr = Math.sqrt(rx * rx + ry * ry) + 1;
        const f = swirl * swirl * 0.8 * Math.min(1, rr / 260);
        ax += (-ry / rr) * f;
        ay += (rx / rr) * f;
      }
      vx[i] = (vx[i] + ax * dt) * damp;
      vy[i] = (vy[i] + ay * dt) * damp;
      x[i] += vx[i] * dt;
      y[i] += vy[i] * dt;
      pos[i * 2] = x[i];
      pos[i * 2 + 1] = y[i];
      const ex = x[i] - homeX;
      const ey = y[i] - homeY;
      const e2 = ex * ex + ey * ey;
      dyn[i * 2] = Math.min(1, Math.sqrt(e2) / 46);
      dyn[i * 2 + 1] = Math.min(1, (Math.abs(vx[i]) + Math.abs(vy[i])) / 9);
      kin += vx[i] * vx[i] + vy[i] * vy[i];
      // The loss is the name's own error — the hole a resting pointer makes is not counted.
      if (!(over && !down && d2 < R2 * 1.5)) {
        sum += e2;
        cnt++;
      }
    }
    this.kin = kin / this.count;
    // Disturbed = pressed or dragged (or scattered) — not merely hovered.
    if (down) this.disturbedAt = now;
    return cnt ? sum / cnt : 0;
  }

  private drawCanvas(ctx: CanvasRenderingContext2D) {
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.W, this.H);
    const colors = Array.from({ length: 16 }, (_, i) => {
      const t = i * 2 / 15;
      const start = t < 1 ? 0 : 1;
      const rgb = this.col[start].map((v, k) => Math.round(255 * (v + (this.col[start + 1][k] - v) * (t - start))));
      return `rgb(${rgb.join(",")})`;
    });
    ctx.globalAlpha = this.alpha;
    for (let i = 0; i < this.count; i++) {
      const speed = this.dyn[i * 2 + 1];
      ctx.fillStyle = speed > 0.35 ? colors[15] : colors[Math.round(this.tcol[i] * 15)];
      const size = this.o.size * (0.82 + speed * 0.3);
      ctx.fillRect(this.x[i] - size / 2, this.y[i] - size / 2, size, size);
    }
  }

  private draw() {
    if (!("g" in this.renderer)) {
      this.drawCanvas(this.renderer);
      return;
    }
    const { g, prog, a, u, posBuf, tBuf, dynBuf } = this.renderer;
    g.viewport(0, 0, this.c.width, this.c.height);
    g.clearColor(0, 0, 0, 0);
    g.clear(g.COLOR_BUFFER_BIT);
    g.useProgram(prog);
    g.enable(g.BLEND);
    if (this.o.dark) g.blendFunc(g.ONE, g.ONE);
    else g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    const bind = (buf: WebGLBuffer | null, loc: number, size: number, data?: Float32Array) => {
      g.bindBuffer(g.ARRAY_BUFFER, buf);
      if (data) g.bufferSubData(g.ARRAY_BUFFER, 0, data);
      g.enableVertexAttribArray(loc);
      g.vertexAttribPointer(loc, size, g.FLOAT, false, 0, 0);
    };
    bind(posBuf, a.pos, 2, this.pos);
    bind(tBuf, a.t, 1);
    bind(dynBuf, a.dyn, 2, this.dyn);
    g.uniform2f(u.res, this.W, this.H);
    g.uniform1f(u.size, this.o.size * this.dpr * (this.o.dark ? 1.12 : 1));
    g.uniform2f(u.mouse, this.ptr.x, this.ptr.y);
    g.uniform1f(u.over, this.ptr.over ? 1 : 0);
    g.uniform1f(u.alpha, this.alpha);
    g.uniform1f(u.ink, this.o.dark ? 0 : 1);
    g.uniform1f(u.heat, this.heat);
    // Night: points of light add up, so give them the energy to read as light rather than grey.
    g.uniform1f(u.gain, this.o.dark ? 1.85 : 1);
    g.uniform3fv(u.A, this.col[0]);
    g.uniform3fv(u.B, this.col[1]);
    g.uniform3fv(u.C, this.col[2]);
    g.uniform3fv(u.hot, this.o.dark ? HOT_DARK : HOT_LIGHT);
    g.drawArrays(g.POINTS, 0, this.count);
  }
}
