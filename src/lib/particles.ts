/**
 * Lumen — the site's particle engine. One system behind the particle names,
 * the career lens, the leadership compositions and the finale.
 *
 * A composition is a set of points (sampled text, shapes, networks). Particles
 * spring to their points and answer the visitor:
 *   hover   → a soft force field pushes nearby particles aside
 *   press   → nearby particles are drawn in and swirl around the pointer
 *   release → everything springs back into the composition
 *   morph   → particles fly to a new composition, sweeping left to right
 *   burst   → an impulse outward from a point
 * Spare particles become faint dust. Canvas 2D + typed arrays; additive light
 * on dark backgrounds, normal blending on light ones. The loop sleeps when the
 * field is at rest and nothing is interacting, and pauses offscreen.
 */

export type Pt = { x: number; y: number };
/** "light" = additive glow (dark backgrounds); "ink" = normal blending (light backgrounds). */
export type Blend = "light" | "ink";

export type FieldOptions = {
  palette: string[];
  /** Colours to use on light backgrounds instead of auto-deepened `palette`. */
  inkPalette?: string[];
  capacity: number;
  size?: number;
  dustSize?: number;
  dust?: boolean;
  blend?: Blend;
  /** Share of the previous frame erased each frame: 1 = no trails, 0.3 = long light trails. */
  fade?: number;
  spring?: number;
  damping?: number;
  repelRadius?: number;
  repelForce?: number;
  attractRadius?: number;
  colorBy?: "x" | "y" | "random";
  /** Element that receives pointer input (default: the canvas). */
  input?: HTMLElement | null;
  onTap?: (x: number, y: number) => void;
  /** Called when the pointer press state changes (for cursor / UI feedback). */
  onPress?: (pressed: boolean) => void;
};

export type MorphOptions = {
  /** Where particles start the first time (or when recruited): scattered, from the centre, or where they are. */
  from?: "scatter" | "center" | "keep";
  /** Delay spread (ms) of the left-to-right sweep. 0 = everyone at once. */
  sweep?: number;
};

const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Helvetica, Arial, sans-serif';

const hexToRgb = (hex: string) => {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.replace(/./g, (c) => c + c) : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
/** Colours drawn on a light background are deepened so they read as ink. */
const inkOf = (hex: string) => {
  const [r, g, b] = hexToRgb(hex);
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  const k = lum > 0.7 ? 0.42 : lum > 0.5 ? 0.62 : 0.8;
  return `rgb(${Math.round(r * k)}, ${Math.round(g * k)}, ${Math.round(b * k)})`;
};

export class ParticleField {
  readonly canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private o: Required<Omit<FieldOptions, "input" | "onTap" | "onPress" | "inkPalette">> & Pick<FieldOptions, "input" | "onTap" | "onPress" | "inkPalette">;
  private W = 1;
  private H = 1;
  private dpr = 1;
  private n: number;
  private x: Float32Array;
  private y: Float32Array;
  private vx: Float32Array;
  private vy: Float32Array;
  private tx: Float32Array;
  private ty: Float32Array;
  private wait: Float64Array;
  /** 0 hidden · 1 composition · 2 dust */
  private role: Uint8Array;
  private col: Uint8Array;
  private colors: string[] = [];
  private make: ((W: number, H: number) => Pt[]) | null = null;
  private placed = false;
  private ptr = { x: -1e5, y: -1e5, over: false, down: false, attract: false, downAt: 0, dx: 0, dy: 0, moved: false };
  private raf = 0;
  private last = 0;
  private visible = true;
  private quietSince = 0;
  private holdTimer = 0;
  private cleanups: (() => void)[] = [];

  constructor(canvas: HTMLCanvasElement, options: FieldOptions) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("2D canvas unavailable");
    this.ctx = ctx;
    this.o = {
      size: 1.9,
      dustSize: 1.3,
      dust: true,
      blend: "light",
      fade: 0.34,
      spring: 0.05,
      damping: 0.82,
      repelRadius: 96,
      repelForce: 3.4,
      attractRadius: 210,
      colorBy: "x",
      input: null,
      onTap: undefined,
      onPress: undefined,
      ...options,
    };
    this.n = Math.max(1, Math.floor(options.capacity));
    const N = this.n;
    this.x = new Float32Array(N);
    this.y = new Float32Array(N);
    this.vx = new Float32Array(N);
    this.vy = new Float32Array(N);
    this.tx = new Float32Array(N);
    this.ty = new Float32Array(N);
    this.wait = new Float64Array(N);
    this.role = new Uint8Array(N);
    this.col = new Uint8Array(N);
    this.setPalette(this.o.palette, false);
    this.measure();
    for (let i = 0; i < N; i++) {
      this.x[i] = Math.random() * this.W;
      this.y[i] = Math.random() * this.H;
      this.tx[i] = this.x[i];
      this.ty[i] = this.y[i];
      this.role[i] = this.o.dust ? 2 : 0;
      this.col[i] = i % this.colors.length;
    }
    this.bind();
  }

  /* ----------------------------------------------------------- public */

  /** Set (or replace) the composition. `make` is re-run on resize. */
  compose(make: (W: number, H: number) => Pt[], how: MorphOptions = {}) {
    this.make = make;
    this.apply(make(this.W, this.H), how);
  }

  burst(x = this.W / 2, y = this.H / 2, power = 10) {
    for (let i = 0; i < this.n; i++) {
      if (!this.role[i]) continue;
      const dx = this.x[i] - x;
      const dy = this.y[i] - y;
      const d = Math.sqrt(dx * dx + dy * dy) + 0.01;
      const f = power * (0.4 + Math.random() * 0.8);
      this.vx[i] += (dx / d) * f;
      this.vy[i] += (dy / d) * f;
    }
    this.wake();
  }

  setPalette(palette: string[], wake = true, ink = this.o.inkPalette) {
    this.o.palette = palette;
    this.o.inkPalette = ink;
    this.colors = this.o.blend === "ink" ? (ink ?? palette.map(inkOf)) : palette;
    if (wake) {
      this.recolor();
      this.wake();
    }
  }

  setBlend(blend: Blend) {
    if (blend === this.o.blend) return;
    this.o.blend = blend;
    this.setPalette(this.o.palette);
  }

  /** Programmatic pointer — e.g. keyboard-driven "press". */
  press(on: boolean, x = this.W / 2, y = this.H / 2) {
    this.ptr.x = x;
    this.ptr.y = y;
    this.ptr.down = on;
    this.ptr.attract = on;
    this.ptr.over = on;
    this.wake();
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    clearTimeout(this.holdTimer);
    this.cleanups.forEach((f) => f());
    this.cleanups = [];
  }

  /* ----------------------------------------------------------- layout */

  private measure() {
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.W = Math.max(1, this.canvas.clientWidth);
    this.H = Math.max(1, this.canvas.clientHeight);
    this.canvas.width = Math.round(this.W * this.dpr);
    this.canvas.height = Math.round(this.H * this.dpr);
  }

  private apply(points: Pt[], how: MorphOptions) {
    const N = this.n;
    let pts = points;
    if (pts.length > N) {
      const stride = pts.length / N;
      pts = Array.from({ length: N }, (_, k) => points[Math.floor(k * stride)]);
    }
    const m = pts.length;
    const from = how.from ?? (this.placed ? "keep" : "scatter");
    const sweep = how.sweep ?? 520;
    const now = performance.now();

    // Pair particles and targets by horizontal rank so a morph sweeps instead of
    // tangling. With m ≤ N the spread index is strictly increasing — no collisions.
    const byX = Array.from({ length: N }, (_, i) => i).sort((a, b) => this.x[a] - this.x[b]);
    const targets = pts.map((p, k) => k).sort((a, b) => pts[a].x - pts[b].x || pts[a].y - pts[b].y);
    const used = new Uint8Array(N);
    for (let k = 0; k < m; k++) {
      const pick = byX[Math.min(N - 1, Math.floor(((k + 0.5) * N) / m))];
      used[pick] = 1;
      const p = pts[targets[k]];
      this.tx[pick] = p.x;
      this.ty[pick] = p.y;
      this.role[pick] = 1;
      this.wait[pick] = now + (sweep ? (p.x / this.W) * sweep + Math.random() * 120 : 0);
      if (from === "scatter") {
        this.x[pick] = Math.random() * this.W;
        this.y[pick] = Math.random() * this.H;
      } else if (from === "center") {
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * Math.min(this.W, this.H) * 0.08;
        this.x[pick] = this.W / 2 + Math.cos(a) * r;
        this.y[pick] = this.H / 2 + Math.sin(a) * r;
      }
    }
    for (let i = 0; i < N; i++) {
      if (used[i]) continue;
      this.role[i] = this.o.dust ? 2 : 0;
      this.tx[i] = Math.random() * this.W;
      this.ty[i] = Math.random() * this.H;
      this.wait[i] = 0;
    }
    this.placed = true;
    this.recolor();
    this.wake();
  }

  private recolor() {
    const C = this.colors.length;
    for (let i = 0; i < this.n; i++) {
      let t: number;
      if (this.role[i] !== 1 || this.o.colorBy === "random") t = (i * 0.618034) % 1;
      else if (this.o.colorBy === "y") t = this.ty[i] / this.H;
      else t = this.tx[i] / this.W;
      // A little dither so colour bands blend into a gradient.
      t = Math.min(0.9999, Math.max(0, t + (Math.random() - 0.5) * (0.9 / C)));
      this.col[i] = Math.floor(t * C);
    }
  }

  /* ------------------------------------------------------------ input */

  private bind() {
    const el = this.o.input ?? this.canvas;
    const local = (e: PointerEvent) => {
      const r = this.canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const move = (e: PointerEvent) => {
      const p = local(e);
      this.ptr.x = p.x;
      this.ptr.y = p.y;
      this.ptr.over = true;
      if (this.ptr.down && Math.hypot(p.x - this.ptr.dx, p.y - this.ptr.dy) > 8) this.ptr.moved = true;
      this.wake();
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const p = local(e);
      Object.assign(this.ptr, { x: p.x, y: p.y, dx: p.x, dy: p.y, over: true, down: true, moved: false, downAt: performance.now() });
      clearTimeout(this.holdTimer);
      // A press becomes "attract" once held — a quick click stays a tap.
      this.holdTimer = window.setTimeout(() => {
        if (this.ptr.down) {
          this.ptr.attract = true;
          this.o.onPress?.(true);
          this.wake();
        }
      }, 140);
      this.wake();
    };
    const up = (e: PointerEvent) => {
      if (!this.ptr.down) return;
      clearTimeout(this.holdTimer);
      const tap = !this.ptr.moved && performance.now() - this.ptr.downAt < 280;
      const wasAttract = this.ptr.attract;
      this.ptr.down = false;
      this.ptr.attract = false;
      if (wasAttract) this.o.onPress?.(false);
      if (tap && e.type === "pointerup") {
        const p = local(e);
        this.o.onTap?.(p.x, p.y);
      }
      if (e.pointerType !== "mouse") this.ptr.over = false;
      this.wake();
    };
    const leave = () => {
      if (this.ptr.down) return;
      this.ptr.over = false;
      this.ptr.x = this.ptr.y = -1e5;
      this.wake();
    };
    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", leave);

    const ro = new ResizeObserver(() => {
      const W = this.canvas.clientWidth;
      const H = this.canvas.clientHeight;
      if (Math.abs(W - this.W) < 1 && Math.abs(H - this.H) < 1) return;
      this.measure();
      if (this.make) this.apply(this.make(this.W, this.H), { from: "keep", sweep: 0 });
    });
    ro.observe(this.canvas);
    const io = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      if (this.visible) this.wake();
      else this.sleep();
    });
    io.observe(this.canvas);
    const vis = () => (document.hidden ? this.sleep() : this.wake());
    document.addEventListener("visibilitychange", vis);

    this.cleanups.push(() => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      el.removeEventListener("pointerleave", leave);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
    });
  }

  /* ------------------------------------------------------------- loop */

  private wake() {
    this.quietSince = 0;
    if (this.raf || !this.visible || document.hidden) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  private sleep() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private frame = (now: number) => {
    this.raf = 0;
    const dt = Math.min(2.4, Math.max(0.25, (now - this.last) / 16.667));
    this.last = now;
    const energy = this.step(now, dt);
    const interacting = this.ptr.over || this.ptr.down;
    if (energy < 0.035 && !interacting) {
      if (!this.quietSince) this.quietSince = now;
      if (now - this.quietSince > 260) {
        this.draw(true); // clean final frame, then rest
        return;
      }
    } else this.quietSince = 0;
    this.draw(false);
    if (this.visible && !document.hidden) this.raf = requestAnimationFrame(this.frame);
  };

  private step(now: number, dt: number) {
    const { spring, damping, repelRadius: R, repelForce, attractRadius: AR } = this.o;
    const damp = Math.pow(damping, dt);
    const { x: px, y: py, over, attract } = this.ptr;
    const R2 = R * R;
    const AR2 = AR * AR;
    const eye = AR * 0.22; // radius of the vortex
    let energy = 0;
    let active = 0;
    for (let i = 0; i < this.n; i++) {
      const role = this.role[i];
      if (!role) continue;
      active++;
      let ax = 0;
      let ay = 0;
      let k = role === 1 ? (now < this.wait[i] ? 0 : spring) : 0.0035;
      const dx = this.x[i] - px;
      const dy = this.y[i] - py;
      const d2 = dx * dx + dy * dy;
      if (attract && d2 < AR2) {
        // Drawn toward a ring around the pointer (not into a point), and turned
        // around it — a vortex that holds its shape while the press lasts.
        const d = Math.sqrt(d2) + 0.001;
        const f = 1 - d / AR;
        const pull = Math.max(-1, Math.min(1, (d - eye) / (AR * 0.35)));
        k *= 1 - f * 0.92; // let go of the composition while held
        ax += (-dx / d) * pull * 1.6 * (0.35 + f) + (-dy / d) * f * 1.9;
        ay += (-dy / d) * pull * 1.6 * (0.35 + f) + (dx / d) * f * 1.9;
      } else if (over && d2 < R2) {
        const d = Math.sqrt(d2) + 0.001;
        const f = (1 - d / R) * (1 - d / R);
        ax += (dx / d) * f * repelForce;
        ay += (dy / d) * f * repelForce;
      }
      ax += (this.tx[i] - this.x[i]) * k;
      ay += (this.ty[i] - this.y[i]) * k;
      if (role === 2) {
        // Dust drifts on a slow, per-particle current.
        ax += Math.sin(now * 0.0004 + i) * 0.006;
        ay += Math.cos(now * 0.0005 + i * 1.3) * 0.006;
      }
      this.vx[i] = (this.vx[i] + ax * dt) * damp;
      this.vy[i] = (this.vy[i] + ay * dt) * damp;
      this.x[i] += this.vx[i] * dt;
      this.y[i] += this.vy[i] * dt;
      if (role === 1) energy += Math.abs(this.vx[i]) + Math.abs(this.vy[i]) + (now < this.wait[i] ? 1 : 0);
    }
    return active ? energy / active : 0;
  }

  private draw(clean: boolean) {
    const { ctx, W, H } = this;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    if (clean || this.o.fade >= 1) {
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, W, H);
    } else {
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = `rgba(0,0,0,${this.o.fade})`;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.globalCompositeOperation = this.o.blend === "light" ? "lighter" : "source-over";
    const s = this.o.size;
    const ds = this.o.dustSize;
    const h = s / 2;
    for (let c = 0; c < this.colors.length; c++) {
      ctx.fillStyle = this.colors[c];
      ctx.globalAlpha = this.o.blend === "light" ? 0.26 : 0.22;
      for (let i = 0; i < this.n; i++) if (this.role[i] === 2 && this.col[i] === c) ctx.fillRect(this.x[i], this.y[i], ds, ds);
      ctx.globalAlpha = this.o.blend === "light" ? 0.92 : 0.86;
      for (let i = 0; i < this.n; i++) if (this.role[i] === 1 && this.col[i] === c) ctx.fillRect(this.x[i] - h, this.y[i] - h, s, s);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }
}

/* --------------------------------------------------------- compositions */

type TextOptions = {
  /** Target number of points (density adapts to the text's ink). */
  count: number;
  weight?: number;
  maxSize?: number;
  lineHeight?: number;
  align?: "center" | "left";
  /** Fraction of the box the text may use. */
  fill?: number;
  /** Letter-spacing in em, to match the DOM text it stands in for. */
  tracking?: number;
};

/** Points sampled from text ("\n" for line breaks), fitted into a W×H box. */
export function textPoints(text: string, W: number, H: number, o: TextOptions): Pt[] {
  const lines = text.split("\n");
  const off = document.createElement("canvas");
  off.width = Math.max(1, Math.round(W));
  off.height = Math.max(1, Math.round(H));
  const g = off.getContext("2d", { willReadFrequently: true });
  if (!g) return [];
  const weight = o.weight ?? 700;
  const lh = o.lineHeight ?? 0.98;
  const fill = o.fill ?? 0.94;
  let size = o.maxSize ?? H;
  const track = (px: number) => {
    if (o.tracking && "letterSpacing" in g) g.letterSpacing = `${(o.tracking * px).toFixed(2)}px`;
  };
  g.font = `${weight} ${size}px ${FONT}`;
  track(size);
  const widest = Math.max(...lines.map((l) => g.measureText(l).width), 1);
  size = Math.min(size, (size * W * fill) / widest, (H * fill) / (lines.length * lh));
  g.font = `${weight} ${size}px ${FONT}`;
  track(size);
  g.textBaseline = "middle";
  g.textAlign = o.align === "left" ? "left" : "center";
  g.fillStyle = "#fff";
  const x0 = o.align === "left" ? W * ((1 - fill) / 2) : W / 2;
  lines.forEach((l, i) => g.fillText(l, x0, H / 2 + (i - (lines.length - 1) / 2) * size * lh));
  const { data } = g.getImageData(0, 0, off.width, off.height);
  // Estimate ink, then pick the grid step that yields ~count points.
  let ink = 0;
  for (let i = 3; i < data.length; i += 16) if (data[i] > 128) ink++;
  const inkPx = ink * 4;
  const step = Math.max(2, Math.sqrt(inkPx / Math.max(1, o.count)));
  const pts: Pt[] = [];
  for (let y = step / 2; y < off.height; y += step) {
    for (let x = step / 2; x < off.width; x += step) {
      const jx = x + (Math.random() - 0.5) * step * 0.5;
      const jy = y + (Math.random() - 0.5) * step * 0.5;
      const ix = Math.min(off.width - 1, Math.max(0, Math.round(jx)));
      const iy = Math.min(off.height - 1, Math.max(0, Math.round(jy)));
      if (data[(iy * off.width + ix) * 4 + 3] > 128) pts.push({ x: jx, y: jy });
    }
  }
  return pts;
}

export const ring = (cx: number, cy: number, r: number, gap = 5): Pt[] => {
  const n = Math.max(6, Math.round((Math.PI * 2 * r) / gap));
  return Array.from({ length: n }, (_, i) => ({ x: cx + Math.cos((i / n) * Math.PI * 2) * r, y: cy + Math.sin((i / n) * Math.PI * 2) * r }));
};

export const disc = (cx: number, cy: number, r: number, gap = 4): Pt[] => {
  const out: Pt[] = [];
  for (let rr = gap / 2; rr <= r; rr += gap) out.push(...ring(cx, cy, rr, gap));
  return out;
};

export const segment = (x1: number, y1: number, x2: number, y2: number, gap = 6): Pt[] => {
  const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / gap));
  return Array.from({ length: n + 1 }, (_, i) => ({ x: x1 + ((x2 - x1) * i) / n, y: y1 + ((y2 - y1) * i) / n }));
};

/** Sunflower (phyllotaxis) spiral of n points — an even crowd. */
export const sunflower = (n: number, cx: number, cy: number, r: number): Pt[] =>
  Array.from({ length: n }, (_, i) => {
    const t = Math.sqrt((i + 0.5) / n) * r;
    const a = i * 2.39996323;
    return { x: cx + Math.cos(a) * t, y: cy + Math.sin(a) * t };
  });
