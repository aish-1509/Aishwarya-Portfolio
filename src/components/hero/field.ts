/**
 * The opening's field — a lattice of points, the computational half of the
 * composition. At rest it is barely there: an ordered grid, like the sampling
 * of a function, kept clear of the name, the copy and the portrait. Near the
 * pointer it bends away (a lens) and brightens; dragged, it smears and springs
 * back; scrolled, every row folds down into one of the river's lanes, so the
 * points become the lines of the career timeline below.
 *
 * Canvas 2D, typed arrays, points batched by brightness into a few paths per
 * frame. The loop sleeps as soon as nothing moves and pauses offscreen; there
 * is no motion that isn't the visitor's.
 */

export type ClearRect = { x0: number; y0: number; x1: number; y1: number; pad: number };

type Rgb = [number, number, number];
const LEVELS = 14;

export class Field {
  private g: CanvasRenderingContext2D;
  private W = 1;
  private H = 1;
  private dpr = 1;
  private n = 0;
  private bx = new Float32Array(0);
  private by = new Float32Array(0);
  private dx = new Float32Array(0);
  private dy = new Float32Array(0);
  private vx = new Float32Array(0);
  private vy = new Float32Array(0);
  private glow = new Float32Array(0);
  private mask = new Float32Array(0);
  private maskT = new Float32Array(0);
  private lane = new Uint8Array(0);
  private ptr = { x: -1e5, y: -1e5, on: false, vx: 0, vy: 0, t: 0, down: false };
  private clear: ClearRect[] = [];
  private fold = 0;
  private intro = 0;
  private raf = 0;
  private visible = true;
  private last = 0;
  private wakeUntil = 0;
  private dark: boolean;
  private spacing: number;
  private originX = 0;
  private lanesY: number[] = [];

  constructor(
    private c: HTMLCanvasElement,
    opts: { dark: boolean; spacing: number },
  ) {
    const g = c.getContext("2d", { alpha: true });
    if (!g) throw new Error("no 2d context");
    this.g = g;
    this.dark = opts.dark;
    this.spacing = opts.spacing;
    this.resize();
  }

  /** Re-measure and rebuild the lattice (aligned so a column falls on `originX`). */
  resize(originX = this.originX) {
    this.originX = originX;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.W = Math.max(1, this.c.clientWidth);
    this.H = Math.max(1, this.c.clientHeight);
    this.c.width = Math.round(this.W * this.dpr);
    this.c.height = Math.round(this.H * this.dpr);
    const s = this.spacing;
    const x0 = ((originX % s) + s) % s;
    const cols = Math.floor((this.W - x0) / s) + 1;
    const rows = Math.floor(this.H / s) + 1;
    this.n = cols * rows;
    const N = this.n;
    this.bx = new Float32Array(N);
    this.by = new Float32Array(N);
    this.dx = new Float32Array(N);
    this.dy = new Float32Array(N);
    this.vx = new Float32Array(N);
    this.vy = new Float32Array(N);
    this.glow = new Float32Array(N);
    this.mask = new Float32Array(N).fill(1);
    this.maskT = new Float32Array(N).fill(1);
    this.lane = new Uint8Array(N);
    // Six lanes near the bottom edge: where the river begins.
    this.lanesY = Array.from({ length: 6 }, (_, k) => this.H - 30 - k * 7);
    let i = 0;
    for (let r = 0; r < rows; r++)
      for (let q = 0; q < cols; q++, i++) {
        this.bx[i] = x0 + q * s;
        this.by[i] = r * s + s * 0.5;
        this.lane[i] = (rows - 1 - r) % 6;
      }
    this.applyClear(true);
    this.wake(400);
  }

  setDark(dark: boolean) {
    this.dark = dark;
    this.wake(60);
  }

  /** Regions the points stay out of (the letters, the copy, the portrait) — soft-edged by `pad`; a change eases in. */
  setClear(rects: ClearRect[]) {
    this.clear = rects;
    this.applyClear();
    this.wake(700);
  }

  private applyClear(now = false) {
    for (let i = 0; i < this.n; i++) {
      const x = this.bx[i];
      const y = this.by[i];
      let m = 1;
      for (const r of this.clear) {
        const ddx = Math.max(r.x0 - x, 0, x - r.x1);
        const ddy = Math.max(r.y0 - y, 0, y - r.y1);
        const d = Math.hypot(ddx, ddy);
        m = Math.min(m, d >= r.pad ? 1 : d / r.pad);
      }
      // Fade toward the top (under the navigation) and in from the sides.
      const top = Math.min(1, y / 110);
      const side = Math.min(1, x / 60, (this.W - x) / 60);
      this.maskT[i] = m * top * side;
    }
    if (now) this.mask.set(this.maskT);
  }

  /** 0 → 1 as the opening scrolls away: rows fold down into the river's lanes. */
  setFold(p: number) {
    if (Math.abs(p - this.fold) < 0.0005) return;
    this.fold = p;
    this.wake(60);
  }

  /** Arrive (0 → 1), once. */
  arrive(ms = 1200) {
    const t0 = performance.now();
    const step = () => {
      this.intro = Math.min(1, (performance.now() - t0) / ms);
      this.wake(30);
      if (this.intro < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  showNow() {
    this.intro = 1;
    this.wake(30);
  }

  pointer(x: number, y: number, on: boolean) {
    const now = performance.now();
    const p = this.ptr;
    if (on && p.on) {
      const dt = Math.max(1, now - p.t);
      p.vx = ((x - p.x) / dt) * 16.7;
      p.vy = ((y - p.y) / dt) * 16.7;
    } else {
      p.vx = 0;
      p.vy = 0;
    }
    p.x = x;
    p.y = y;
    p.on = on;
    p.t = now;
    this.wake(900);
  }
  press(down: boolean) {
    this.ptr.down = down;
    this.wake(900);
  }

  /** A ring of energy from a point (the "signal" easter egg). */
  ripple(x: number, y: number, strength = 9) {
    for (let i = 0; i < this.n; i++) {
      const ddx = this.bx[i] - x;
      const ddy = this.by[i] - y;
      const d = Math.hypot(ddx, ddy) || 1;
      const f = strength * Math.exp(-d / 260);
      this.vx[i] += (ddx / d) * f;
      this.vy[i] += (ddy / d) * f;
      this.glow[i] = Math.min(1, this.glow[i] + f * 0.08);
    }
    this.wake(2000);
  }

  setVisible(v: boolean) {
    this.visible = v;
    if (v) this.wake(60);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private wake(ms: number) {
    this.wakeUntil = Math.max(this.wakeUntil, performance.now() + ms);
    if (!this.raf && this.visible && !document.hidden) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.frame);
    }
  }

  private frame = (now: number) => {
    this.raf = 0;
    const dt = Math.min(2.2, (now - this.last) / 16.667);
    this.last = now;
    const p = this.ptr;
    const R = 170;
    const A = 15;
    let energy = 0;
    // Pointer velocity expires quickly, so a pointer at rest doesn't keep smearing.
    if (now - p.t > 60) {
      p.vx *= 0.6;
      p.vy *= 0.6;
    }
    const damp = Math.pow(0.8, dt);
    for (let i = 0; i < this.n; i++) {
      let tx = 0;
      let ty = 0;
      let tg = 0;
      if (p.on) {
        const ddx = this.bx[i] - p.x;
        const ddy = this.by[i] - p.y;
        const d2 = ddx * ddx + ddy * ddy;
        if (d2 < R * R) {
          const d = Math.sqrt(d2) || 1;
          const f = 1 - d / R;
          const push = f * f * A * (p.down ? 1.7 : 1);
          tx = (ddx / d) * push;
          ty = (ddy / d) * push;
          tg = f;
          // Dragging smears the field along the motion.
          if (p.down) {
            this.vx[i] += p.vx * 0.07 * f * dt;
            this.vy[i] += p.vy * 0.07 * f * dt;
          }
        }
      }
      this.vx[i] = (this.vx[i] + (tx - this.dx[i]) * 0.11 * dt) * damp;
      this.vy[i] = (this.vy[i] + (ty - this.dy[i]) * 0.11 * dt) * damp;
      this.dx[i] += this.vx[i] * dt;
      this.dy[i] += this.vy[i] * dt;
      this.glow[i] += (tg - this.glow[i]) * Math.min(1, 0.14 * dt);
      const dm = this.maskT[i] - this.mask[i];
      this.mask[i] += dm * Math.min(1, 0.1 * dt);
      energy += Math.abs(this.vx[i]) + Math.abs(this.vy[i]) + Math.abs(tg - this.glow[i]) + Math.abs(dm);
    }
    this.draw();
    const busy = energy / Math.max(1, this.n) > 0.0025 || now < this.wakeUntil;
    if (busy && this.visible && !document.hidden) this.raf = requestAnimationFrame(this.frame);
  };

  private draw() {
    const g = this.g;
    const { dpr, W, H } = this;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    if (this.intro <= 0) return;
    const fold = this.fold;
    const e = fold * fold * (3 - 2 * fold); // smoothstep
    const base: Rgb = this.dark ? [196, 204, 226] : [34, 34, 40];
    const hot: Rgb = this.dark ? [140, 176, 255] : [36, 76, 214];
    const baseA = (this.dark ? 0.12 : 0.13) * this.intro;
    const sizeBase = 1.25;
    // Paths per brightness level, so a frame is a handful of fills.
    const basePaths: Path2D[] = Array.from({ length: LEVELS }, () => new Path2D());
    const hotPaths: Path2D[] = Array.from({ length: LEVELS }, () => new Path2D());
    const dashW = sizeBase + e * (this.spacing * 0.96);
    for (let i = 0; i < this.n; i++) {
      const m = this.mask[i] + (1 - this.mask[i]) * e; // the folded lines are no longer held off the text
      if (m <= 0.01) continue;
      const gl = this.glow[i];
      let x = this.bx[i] + this.dx[i];
      let y = this.by[i] + this.dy[i];
      if (e > 0) {
        y += (this.lanesY[this.lane[i]] - y) * e;
        x -= (dashW - sizeBase) / 2;
      }
      // Folding, each row thins into a faint line: the lanes, not a band.
      const a = Math.min(1, (baseA * (1 - e * 0.55) + e * 0.05) * m);
      const s = (sizeBase + gl * 1.3) * (1 - e * 0.35);
      const w = e > 0 ? dashW : s;
      if (gl > 0.04) {
        const ha = Math.min(1, (a + gl * 0.65) * m);
        const lvl = Math.min(LEVELS - 1, Math.floor(ha * LEVELS));
        hotPaths[lvl].rect(x - s / 2, y - s / 2, w, s);
      } else {
        const lvl = Math.min(LEVELS - 1, Math.floor(a * LEVELS));
        basePaths[lvl].rect(x - s / 2, y - s / 2, w, s);
      }
    }
    for (let l = 0; l < LEVELS; l++) {
      const alpha = (l + 0.5) / LEVELS;
      g.fillStyle = `rgba(${base[0]},${base[1]},${base[2]},${alpha.toFixed(3)})`;
      g.fill(basePaths[l]);
      g.fillStyle = `rgba(${hot[0]},${hot[1]},${hot[2]},${alpha.toFixed(3)})`;
      g.fill(hotPaths[l]);
    }
  }
}
