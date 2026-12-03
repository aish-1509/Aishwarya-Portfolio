/**
 * The intelligence map's constellation — a hand-built 3D graph on canvas 2D.
 *
 * Seven domain hubs on a sphere, each domain's skills in a small cloud around
 * it, the case studies at the core; an edge is a verified "used in" (domain →
 * skill, skill → case study). The camera turns (drag, with restrained inertia),
 * zooms toward the pointer (pinch, ⌘/Ctrl-scroll, the buttons, double-click),
 * pans (Shift-drag, two fingers), eases onto whatever is selected and turns to
 * face a filtered domain.
 *
 * Light carries the meaning. Every node is a crisp core, an inner glow and a
 * halo; a hovered or selected neighbourhood brightens while the rest recedes
 * (still recognisable); a selection sends a ripple out along its real edges,
 * and Trace replays it as a path, domain → skill → case study; a soft light
 * follows the pointer. Labels are placed by priority and never collide. The
 * loop runs only while the map is on screen.
 */

type V3 = { x: number; y: number; z: number };
export type Kind = "domain" | "skill" | "project";
export type GNode = { id: string; kind: Kind; label: string; color: string; p: V3; from: V3; domain?: string; group: number; phase: number; rate: number };
export type GEdge = { a: number; b: number; kind: "ds" | "sp" };
export type Graph = { nodes: GNode[]; edges: GEdge[]; index: Map<string, number>; nbr: Set<number>[]; inc: number[][] };

type Hooks = {
  onHover: (id: string | null) => void;
  onSelect: (id: string | null) => void;
  /** The first real interaction (drag, zoom, select) — the hint can go. */
  onInteract: () => void;
};
type Pulse = { e: number; from: number; t0: number; dur: number; k: number };

const CAM = 3.6;
const ZMIN = 0.7;
const ZMAX = 3.2;
const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Helvetica, Arial, sans-serif';
const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const;
};
const rgba = (hex: string, a: number) => {
  const [r, g, b] = rgb(hex);
  return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
};
const mix = (hex: string, to: string, k: number) => {
  const [r1, g1, b1] = rgb(hex);
  const [r2, g2, b2] = rgb(to);
  const h = (v: number) => Math.round(v).toString(16).padStart(2, "0");
  return `#${h(r1 + (r2 - r1) * k)}${h(g1 + (g2 - g1) * k)}${h(b1 + (b2 - b1) * k)}`;
};
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const ease = (u: number) => 1 - Math.pow(1 - clamp(u, 0, 1), 3);
const rotate = (p: V3, yaw: number, pitch: number): V3 => {
  const cy = Math.cos(yaw),
    sy = Math.sin(yaw);
  const x = p.x * cy + p.z * sy;
  const z1 = -p.x * sy + p.z * cy;
  const cp = Math.cos(pitch),
    sp = Math.sin(pitch);
  return { x, y: p.y * cp - z1 * sp, z: p.y * sp + z1 * cp };
};
/** Yaw and pitch that bring p to the front, centred. */
const facing = (p: V3) => ({ yaw: Math.atan2(-p.x, p.z), pitch: Math.atan2(p.y, Math.hypot(p.x, p.z)) });

export class Constellation {
  private g: CanvasRenderingContext2D;
  private W = 1;
  private H = 1;
  private dpr = 1;
  private base = 1;
  /** Room taken on the right (the floating console, when expanded): the composition centres in what's left. */
  private inset = 0;
  private cam = { yaw: 0.7, pitch: 0.3, zoom: 1, panX: 0, panY: 0 };
  private tgt: { yaw: number | null; pitch: number | null; zoom: number; panX: number; panY: number } = { yaw: null, pitch: null, zoom: 1, panX: 0, panY: 0 };
  private vel = { yaw: 0, pitch: 0 };
  private par = { x: 0, y: 0 };
  private ptr = { x: -1e4, y: -1e4, on: false };
  private drag = { down: false, moved: false, mode: "turn" as "turn" | "pan", sx: 0, sy: 0, x: 0, y: 0, t: 0, vx: 0, vy: 0, touch: false };
  private touches = new Map<number, { x: number; y: number }>();
  private pinch: { d: number; mx: number; my: number } | null = null;
  private proj: Float32Array;
  private emph: Float32Array;
  private emphT: Float32Array;
  private lit: Float32Array;
  private litT: Float32Array;
  private flash: Float32Array;
  private pulses: Pulse[] = [];
  private hover = -1;
  private sel = -1;
  /** A double-click's deeper focus, kept until its selection arrives from React (which comes after). */
  private diving = -1;
  private filter: string | null = null;
  private filterSet = new Set<number>();
  private introAt = -1;
  private introPlays = false;
  private raf = 0;
  private visible = false;
  private dead = false;
  private last = 0;
  private lastInput = 0;
  private interacted = false;
  private sprites = new Map<string, HTMLCanvasElement>();
  private widths = new Map<string, number>();
  private dust: V3[];
  private tip: HTMLElement | null = null;
  private tipSize = { w: 0, h: 0 };
  private tipRO: ResizeObserver | null = null;
  private ro: ResizeObserver;
  private io: IntersectionObserver;

  constructor(
    private canvas: HTMLCanvasElement,
    private graph: Graph,
    private hooks: Hooks,
    opts: { intro: boolean },
  ) {
    const g = canvas.getContext("2d");
    if (!g) throw new Error("no 2d context");
    this.g = g;
    const n = graph.nodes.length;
    this.proj = new Float32Array(n * 4);
    this.emph = new Float32Array(n).fill(1);
    this.emphT = new Float32Array(n).fill(1);
    this.lit = new Float32Array(graph.edges.length);
    this.litT = new Float32Array(graph.edges.length);
    this.flash = new Float32Array(n);
    this.introPlays = opts.intro;
    // A far field of faint dust that turns with the camera — the depth the graph sits in.
    this.dust = Array.from({ length: 140 }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / 140;
      const r = Math.sqrt(1 - y * y);
      const t = i * 2.399963;
      const R = 2.6 + ((i * 7919) % 100) / 100;
      return { x: Math.cos(t) * r * R, y: y * R, z: Math.sin(t) * r * R };
    });
    this.measure();
    this.ro = new ResizeObserver(() => {
      this.measure();
      this.wake();
    });
    this.ro.observe(canvas);
    this.io = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      if (this.visible && this.introPlays && this.introAt < 0) this.introAt = performance.now();
      if (this.visible) this.wake();
      else this.sleep();
    });
    this.io.observe(canvas);
    canvas.addEventListener("pointerdown", this.onDown);
    canvas.addEventListener("pointermove", this.onMove);
    canvas.addEventListener("pointerup", this.onUp);
    canvas.addEventListener("pointercancel", this.onCancel);
    canvas.addEventListener("pointerleave", this.onLeave);
    canvas.addEventListener("wheel", this.onWheel, { passive: false });
    canvas.addEventListener("dblclick", this.onDbl);
    canvas.addEventListener("keydown", this.onKey);
    document.addEventListener("visibilitychange", this.onVis);
  }

  /* ------------------------------------------------------------ public */

  /** Selection comes from React (the graph, the panel, the list, ⌘K) — one path for all of them. */
  select(id: string | null, { ripple = true, focus = true }: { ripple?: boolean; focus?: boolean } = {}) {
    const i = id ? (this.graph.index.get(id) ?? -1) : -1;
    if (i === this.sel) return;
    this.sel = i;
    if (i >= 0) {
      if (focus) this.focusOn(i, this.diving === i ? 1.35 : 1);
      if (ripple) this.ripple(i);
    }
    this.diving = -1;
    this.wake();
  }
  setFilter(domain: string | null) {
    if (domain === this.filter) return;
    this.filter = domain;
    // The domain's network: its hub, its skills and the case studies they reach.
    const { nodes, nbr } = this.graph;
    this.filterSet = new Set(
      domain ? nodes.map((n, i) => (n.id === `d:${domain}` || n.domain === domain || (n.kind === "project" && [...nbr[i]].some((j) => nodes[j].domain === domain)) ? i : -1)).filter((i) => i >= 0) : [],
    );
    const hub = domain ? this.graph.index.get(`d:${domain}`) : undefined;
    if (hub !== undefined && this.sel < 0) {
      const f = facing(this.graph.nodes[hub].p);
      Object.assign(this.tgt, { yaw: f.yaw, pitch: f.pitch * 0.6, zoom: 1.15, panX: 0, panY: 0 });
    } else if (!domain && this.sel < 0) this.overview();
    this.wake();
  }
  /** Replay the current selection's links as a path: domain → skill → case study (or back). */
  trace() {
    const s = this.sel;
    if (s < 0) return;
    const { nodes, edges, inc } = this.graph;
    const now = performance.now();
    this.pulses = [];
    const n = nodes[s];
    const out = (from: number, to: (j: number) => boolean, t: number, stagger: number, dur = 700) => {
      let k = 0;
      const reached: number[] = [];
      for (const e of inc[from]) {
        const j = edges[e].a === from ? edges[e].b : edges[e].a;
        if (!to(j)) continue;
        this.pulses.push({ e, from, t0: now + t + k * stagger, dur, k: 1 });
        reached.push(j);
        k++;
      }
      return reached;
    };
    this.flash[s] = 1;
    if (n.kind === "skill") {
      const hub = this.graph.index.get(`d:${n.domain}`)!;
      const e = inc[hub].find((x) => edges[x].a === s || edges[x].b === s)!;
      this.pulses.push({ e, from: hub, t0: now, dur: 600, k: 1 });
      this.flash[hub] = 0.8;
      out(s, (j) => nodes[j].kind === "project", 560, 160);
    } else if (n.kind === "domain") {
      const sk = out(s, (j) => nodes[j].kind === "skill", 0, 26);
      sk.forEach((j, q) => out(j, (m) => nodes[m].kind === "project", 640 + q * 26, 30));
    } else {
      const sk = out(s, (j) => nodes[j].kind === "skill", 0, 34);
      sk.forEach((j, q) => out(j, (m) => nodes[m].kind === "domain", 640 + q * 34, 0));
    }
    this.lastInput = now;
    this.wake();
  }
  zoomBy(f: number, at?: { x: number; y: number }) {
    const z = clamp(this.tgt.zoom * f, ZMIN, ZMAX);
    const k = z / this.tgt.zoom;
    if (at) {
      // Keep the point under the pointer where it is.
      const ox = at.x - (this.W - this.inset) / 2;
      const oy = at.y - this.H / 2;
      this.tgt.panX = ox - k * (ox - this.tgt.panX);
      this.tgt.panY = oy - k * (oy - this.tgt.panY);
    }
    this.tgt.zoom = z;
    this.input();
  }
  /** The composed overview: everything in frame, centred. */
  overview() {
    Object.assign(this.tgt, { yaw: null, pitch: 0.3, zoom: 1, panX: 0, panY: 0 });
    this.vel.yaw = 0.012;
    this.wake();
  }
  /** Fly into a node's neighbourhood (double-click). */
  dive(id: string) {
    const i = this.graph.index.get(id);
    if (i === undefined) return;
    this.focusOn(i, 1.35);
  }
  /** The camera and the selection, as numbers — for tests. */
  state() {
    return { zoom: this.tgt.zoom, sel: this.sel >= 0 ? this.graph.nodes[this.sel].id : null, hover: this.hover >= 0 ? this.graph.nodes[this.hover].id : null };
  }
  /** Where a node is on screen (canvas px), or null — for the tooltip, tests and the inspector. */
  point(id: string) {
    const i = this.graph.index.get(id);
    if (i === undefined) return null;
    return { x: this.proj[i * 4], y: this.proj[i * 4 + 1] };
  }
  setInset(right: number) {
    if (right === this.inset) return;
    this.inset = right;
    this.measure();
    this.wake();
  }
  setTip(el: HTMLElement | null) {
    this.tipRO?.disconnect();
    this.tip = el;
    if (el) {
      this.tipRO = new ResizeObserver(() => (this.tipSize = { w: el.offsetWidth, h: el.offsetHeight }));
      this.tipRO.observe(el);
    }
  }
  destroy() {
    this.dead = true;
    this.sleep();
    this.ro.disconnect();
    this.io.disconnect();
    this.tipRO?.disconnect();
    const c = this.canvas;
    c.removeEventListener("pointerdown", this.onDown);
    c.removeEventListener("pointermove", this.onMove);
    c.removeEventListener("pointerup", this.onUp);
    c.removeEventListener("pointercancel", this.onCancel);
    c.removeEventListener("pointerleave", this.onLeave);
    c.removeEventListener("wheel", this.onWheel);
    c.removeEventListener("dblclick", this.onDbl);
    c.removeEventListener("keydown", this.onKey);
    document.removeEventListener("visibilitychange", this.onVis);
  }

  /* ----------------------------------------------------------- internals */

  private input() {
    this.lastInput = performance.now();
    if (!this.interacted) {
      this.interacted = true;
      this.hooks.onInteract();
    }
    this.wake();
  }

  private focusOn(i: number, deeper = 1) {
    const n = this.graph.nodes[i];
    const f = facing(n.p);
    const z = (n.kind === "domain" ? 1.3 : n.kind === "skill" ? 1.55 : 1.25) * deeper;
    Object.assign(this.tgt, { yaw: f.yaw, pitch: f.pitch, zoom: clamp(z, ZMIN, ZMAX), panX: 0, panY: 0 });
    this.vel.yaw = this.vel.pitch = 0;
  }

  /** The signature: light runs out along the selection's real edges — first its neighbours, then theirs, softer. */
  private ripple(s: number) {
    const { edges, inc } = this.graph;
    const now = performance.now();
    this.pulses = [];
    this.flash[s] = 1;
    const first = new Set<number>();
    for (const e of inc[s]) {
      const j = edges[e].a === s ? edges[e].b : edges[e].a;
      first.add(j);
      this.pulses.push({ e, from: s, t0: now, dur: 520, k: 1 });
    }
    for (const j of first)
      for (const e of inc[j]) {
        const m = edges[e].a === j ? edges[e].b : edges[e].a;
        if (m === s || first.has(m)) continue;
        this.pulses.push({ e, from: j, t0: now + 400, dur: 560, k: 0.5 });
      }
  }

  private measure() {
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.W = Math.max(1, this.canvas.clientWidth);
    this.H = Math.max(1, this.canvas.clientHeight);
    this.canvas.width = Math.round(this.W * this.dpr);
    this.canvas.height = Math.round(this.H * this.dpr);
    // The constellation spans about ±1.6 units: fill the stage, leave room for labels.
    const w = this.W - this.inset;
    this.base = Math.max(60, Math.min(w / 2 - Math.min(56, w * 0.07), this.H / 2 - Math.min(34, this.H * 0.06)) / 1.5);
  }

  private wake() {
    if (this.dead || this.raf || !this.visible || document.hidden) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }
  private sleep() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }
  private onVis = () => (document.hidden ? this.sleep() : this.wake());

  private frame = (now: number) => {
    this.raf = 0;
    if (this.dead) return;
    const dt = Math.min(2.4, Math.max(0.25, (now - this.last) / 16.667));
    this.last = now;
    this.step(now, dt);
    this.draw(now);
    this.placeTip();
    if (this.visible && !document.hidden) this.raf = requestAnimationFrame(this.frame);
  };

  private step(now: number, dt: number) {
    const c = this.cam;
    const t = this.tgt;
    const k = (r: number) => 1 - Math.pow(r, dt);
    if (!this.drag.down || !this.drag.moved) {
      if (t.yaw !== null) {
        c.yaw += wrap(t.yaw - c.yaw) * k(0.88);
        if (Math.abs(wrap(t.yaw - c.yaw)) < 0.001) t.yaw = null;
      } else {
        c.yaw += this.vel.yaw * dt;
        // Calm drift when nothing is chosen and nobody is looking closely.
        if (this.sel < 0 && !this.filter && !this.ptr.on && now - this.lastInput > 3500) c.yaw += 0.0006 * dt;
      }
      if (t.pitch !== null) {
        c.pitch += (t.pitch - c.pitch) * k(0.9);
        if (Math.abs(t.pitch - c.pitch) < 0.001) t.pitch = null;
      } else c.pitch = clamp(c.pitch + this.vel.pitch * dt, -1.3, 1.3);
      this.vel.yaw *= Math.pow(0.9, dt);
      this.vel.pitch *= Math.pow(0.88, dt);
    }
    c.zoom += (t.zoom - c.zoom) * k(0.84);
    c.panX += (t.panX - c.panX) * k(0.84);
    c.panY += (t.panY - c.panY) * k(0.84);
    // A whisper of parallax toward the pointer: depth, never disorientation.
    const px = this.ptr.on && !this.drag.down ? (this.ptr.x / this.W - 0.5) * 0.07 : 0;
    const py = this.ptr.on && !this.drag.down ? (this.ptr.y / this.H - 0.5) * 0.045 : 0;
    this.par.x += (px - this.par.x) * k(0.94);
    this.par.y += (py - this.par.y) * k(0.94);
    // Emphasis: the focused neighbourhood (selection, hover) or the filtered domain; the rest recedes.
    const { nodes, edges, nbr } = this.graph;
    const S = this.sel;
    const Hv = this.hover;
    const fil = this.filter;
    const inFilter = (i: number) => this.filterSet.has(i);
    const second = new Set<number>();
    if (S >= 0) for (const j of nbr[S]) for (const m of nbr[j]) second.add(m);
    for (let i = 0; i < nodes.length; i++) {
      let e = 1;
      if (S >= 0) e = i === S || nbr[S].has(i) ? 1 : second.has(i) ? 0.42 : 0.14;
      else if (fil) e = inFilter(i) ? 1 : 0.14;
      if (Hv >= 0 && (i === Hv || nbr[Hv].has(i))) e = Math.max(e, 0.95);
      else if (Hv >= 0 && S < 0 && !fil) e = 0.32;
      this.emphT[i] = e;
      this.emph[i] += (e - this.emph[i]) * k(0.8);
      this.flash[i] *= Math.pow(0.93, dt);
    }
    for (let e = 0; e < edges.length; e++) {
      const { a, b } = edges[e];
      let l = 0;
      if (S >= 0 && (a === S || b === S)) l = 1;
      else if (S >= 0 && (nbr[S].has(a) || nbr[S].has(b)) && second.has(a) && second.has(b)) l = 0.22;
      if (Hv >= 0 && (a === Hv || b === Hv)) l = Math.max(l, 0.85);
      if (S < 0 && fil && inFilter(a) && inFilter(b)) l = Math.max(l, 0.5);
      this.litT[e] = l;
      this.lit[e] += (l - this.lit[e]) * k(0.82);
    }
    this.pulses = this.pulses.filter((p) => now < p.t0 + p.dur + 40);
  }

  private sprite(color: string) {
    let s = this.sprites.get(color);
    if (s) return s;
    s = document.createElement("canvas");
    s.width = s.height = 128;
    const x = s.getContext("2d")!;
    const grd = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, rgba(color, 1));
    grd.addColorStop(0.1, rgba(color, 0.78));
    grd.addColorStop(0.28, rgba(color, 0.3));
    grd.addColorStop(0.55, rgba(color, 0.08));
    grd.addColorStop(1, rgba(color, 0));
    x.fillStyle = grd;
    x.fillRect(0, 0, 128, 128);
    this.sprites.set(color, s);
    return s;
  }

  private draw(now: number) {
    const g = this.g;
    const { nodes, edges } = this.graph;
    const { W, H, cam, par } = this;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const cx = (W - this.inset) / 2 + cam.panX;
    const cy = H / 2 + cam.panY;
    const scale = this.base * cam.zoom;
    const yaw = cam.yaw + par.x;
    const pitch = cam.pitch + par.y;
    const intro = this.introAt < 0 ? (this.introPlays ? 0 : 1e9) : now - this.introAt;
    const into = (d: number, len: number) => ease((intro - d) / len);

    // The far field.
    g.fillStyle = "#ffffff";
    for (const d of this.dust) {
      const q = rotate(d, yaw * 0.6, pitch * 0.6);
      const k = CAM / (CAM + 2.2 - q.z);
      const x = (W - this.inset) / 2 + cam.panX * 0.4 + q.x * k * this.base * (0.85 + cam.zoom * 0.15);
      const y = H / 2 + cam.panY * 0.4 - q.y * k * this.base * (0.85 + cam.zoom * 0.15);
      g.globalAlpha = (0.05 + 0.12 * clamp((q.z + 3) / 6, 0, 1)) * into(0, 900);
      g.fillRect(x, y, 1.1, 1.1);
    }

    // Project every node (the intro brings skills out of their hub and the case studies out of the centre).
    const P = this.proj;
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      let p = n.p;
      if (intro < 1600) {
        const u = n.kind === "domain" ? into(0, 600) : n.kind === "skill" ? into(220 + n.group * 50, 820) : into(360, 900);
        p = { x: n.from.x + (n.p.x - n.from.x) * u, y: n.from.y + (n.p.y - n.from.y) * u, z: n.from.z + (n.p.z - n.from.z) * u };
      }
      const q = rotate(p, yaw, pitch);
      const k = CAM / (CAM - q.z);
      P[i * 4] = cx + q.x * k * scale;
      P[i * 4 + 1] = cy - q.y * k * scale;
      P[i * 4 + 2] = q.z;
      P[i * 4 + 3] = k;
    }
    const depth = (z: number) => 0.3 + 0.7 * clamp((z + 1.7) / 3.4, 0, 1);
    const near = (i: number) => {
      if (!this.ptr.on || this.drag.down) return 0;
      const d = Math.hypot(P[i * 4] - this.ptr.x, P[i * 4 + 1] - this.ptr.y);
      const f = Math.max(0, 1 - d / 170);
      return f * f;
    };
    const edgesIn = into(480, 700);
    const focus = this.sel >= 0 || this.hover >= 0 || !!this.filter;

    // Pathways: hairlines at rest, light where the focus is.
    g.lineCap = "round";
    for (let e = 0; e < edges.length; e++) {
      const { a, b, kind } = edges[e];
      const ax = P[a * 4],
        ay = P[a * 4 + 1],
        bx = P[b * 4],
        by = P[b * 4 + 1];
      const dz = depth((P[a * 4 + 2] + P[b * 4 + 2]) / 2);
      const l = this.lit[e];
      const prox = Math.max(near(a), near(b));
      const rest = (kind === "ds" ? 0.3 : 0.2) * (focus ? 0.3 : 1);
      const alpha = (rest + l * 0.75 + prox * 0.16) * dz * edgesIn;
      if (alpha < 0.01) continue;
      // Domain → skill in the domain's colour; skill → case study from the skill's colour into silver.
      const ca = nodes[a].color;
      const cb = kind === "ds" ? mix(nodes[b].color, "#ffffff", 0.15) : "#e9ecf5";
      const grd = g.createLinearGradient(ax, ay, bx, by);
      grd.addColorStop(0, rgba(ca, alpha));
      grd.addColorStop(1, rgba(cb, alpha * 0.85));
      if (l > 0.05) {
        g.globalCompositeOperation = "lighter";
        g.globalAlpha = l * 0.22 * dz;
        g.strokeStyle = ca;
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo(ax, ay);
        g.lineTo(bx, by);
        g.stroke();
        g.globalCompositeOperation = "source-over";
      }
      g.globalAlpha = 1;
      g.strokeStyle = grd;
      g.lineWidth = 0.9 + l * 0.9;
      g.beginPath();
      g.moveTo(ax, ay);
      g.lineTo(bx, by);
      g.stroke();
      // The selection's pathways breathe: a soft light travels them, now and then.
      if (l > 0.6 && this.sel >= 0) {
        const from = a === this.sel ? a : b;
        const to = from === a ? b : a;
        const u = ((now / 2600 + e * 0.137) % 1) * 1.6;
        if (u <= 1) this.spark(P[from * 4], P[from * 4 + 1], P[to * 4], P[to * 4 + 1], u, nodes[this.sel].kind === "project" ? nodes[to].color : nodes[this.sel].color, 0.45 * l * dz);
      }
    }
    // Ripples and traces: light running along real edges.
    for (const pu of this.pulses) {
      const u = (now - pu.t0) / pu.dur;
      if (u < 0 || u > 1) continue;
      const { a, b } = edges[pu.e];
      const to = pu.from === a ? b : a;
      this.spark(P[pu.from * 4], P[pu.from * 4 + 1], P[to * 4], P[to * 4 + 1], ease(u), nodes[pu.from].kind === "project" ? nodes[to].color : nodes[pu.from].color, pu.k);
      if (u > 0.92) this.flash[to] = Math.max(this.flash[to], pu.k * 0.9);
    }

    // Nodes, far to near.
    const order = nodes.map((_, i) => i).sort((i, j) => P[i * 4 + 2] - P[j * 4 + 2]);
    for (const i of order) {
      const n = nodes[i];
      const x = P[i * 4],
        y = P[i * 4 + 1],
        z = P[i * 4 + 2],
        k = P[i * 4 + 3];
      const show = n.kind === "domain" ? into(0, 600) : n.kind === "skill" ? into(220 + n.group * 50, 820) : into(360, 900);
      if (show <= 0.001) continue;
      const shimmer = 0.92 + 0.08 * Math.sin(now * 0.001 * n.rate + n.phase);
      const a = this.emph[i] * depth(z) * show * shimmer;
      const boost = near(i) + this.flash[i];
      const sel = i === this.sel;
      const hov = i === this.hover;
      const r = (n.kind === "domain" ? 8.6 : n.kind === "project" ? 6 : 3.9) * k * (sel ? 1.3 : hov ? 1.18 : 1) * (0.6 + 0.4 * show);
      const color = n.kind === "project" ? "#e9ecf5" : n.color;
      g.globalCompositeOperation = "lighter";
      const halo = r * (n.kind === "domain" ? 11 : n.kind === "project" ? 8 : 8.5);
      g.globalAlpha = clamp(a * (n.kind === "domain" ? 0.4 : n.kind === "project" ? 0.24 : 0.34) * (1 + boost * 0.9), 0, 1);
      g.drawImage(this.sprite(color), x - halo / 2, y - halo / 2, halo, halo);
      const inner = r * 3.4;
      g.globalAlpha = clamp(a * 0.85 * (1 + boost * 0.5), 0, 1);
      g.drawImage(this.sprite(color), x - inner / 2, y - inner / 2, inner, inner);
      g.globalCompositeOperation = "source-over";
      // The core: brilliant at the centre, the colour at its rim.
      g.globalAlpha = clamp(a * 1.05, 0, 1);
      const core = g.createRadialGradient(x - r * 0.18, y - r * 0.22, 0, x, y, r * 0.72);
      core.addColorStop(0, "#ffffff");
      core.addColorStop(0.55, n.kind === "project" ? "#f4f6fb" : mix(n.color, "#ffffff", 0.45));
      core.addColorStop(1, n.kind === "project" ? "#b9c0d0" : n.color);
      g.fillStyle = core;
      g.beginPath();
      g.arc(x, y, r * 0.72, 0, Math.PI * 2);
      g.fill();
      if (n.kind === "project") {
        // A case study is an instrument, not a dot: a fine silver ring around a bright core.
        g.strokeStyle = `rgba(233,236,245,${(0.6 * a).toFixed(3)})`;
        g.lineWidth = 1;
        g.beginPath();
        g.arc(x, y, r * 1.45, 0, Math.PI * 2);
        g.stroke();
        g.strokeStyle = `rgba(233,236,245,${(0.16 * a).toFixed(3)})`;
        g.beginPath();
        g.arc(x, y, r * 2.15, 0, Math.PI * 2);
        g.stroke();
      }
      if (sel || hov) {
        g.strokeStyle = rgba(color, sel ? 0.95 : 0.55);
        g.lineWidth = sel ? 1.4 : 1;
        g.beginPath();
        g.arc(x, y, r * (n.kind === "project" ? 2.7 : 2.3), 0, Math.PI * 2);
        g.stroke();
        if (sel) {
          // A short arc that turns slowly around the selection — the instrument is "on".
          const a0 = now * 0.0012;
          g.lineWidth = 2;
          g.strokeStyle = rgba(color, 0.9);
          g.beginPath();
          g.arc(x, y, r * (n.kind === "project" ? 3.2 : 2.8), a0, a0 + 0.9);
          g.stroke();
        }
      }
    }
    g.globalAlpha = 1;
    this.labels(order);
  }

  /** A point of light travelling from (x1,y1) toward (x2,y2), u ∈ [0,1], with a short tail. */
  private spark(x1: number, y1: number, x2: number, y2: number, u: number, color: string, k: number) {
    const g = this.g;
    const hx = x1 + (x2 - x1) * u;
    const hy = y1 + (y2 - y1) * u;
    const t = Math.max(0, u - 0.22);
    const tx = x1 + (x2 - x1) * t;
    const ty = y1 + (y2 - y1) * t;
    const fade = u < 0.08 ? u / 0.08 : u > 0.9 ? (1 - u) / 0.1 : 1;
    g.globalCompositeOperation = "lighter";
    const grd = g.createLinearGradient(tx, ty, hx, hy);
    grd.addColorStop(0, rgba(color, 0));
    grd.addColorStop(1, rgba(color, 0.9 * k * fade));
    g.strokeStyle = grd;
    g.lineWidth = 2;
    g.globalAlpha = 1;
    g.beginPath();
    g.moveTo(tx, ty);
    g.lineTo(hx, hy);
    g.stroke();
    const s = 22;
    g.globalAlpha = clamp(k * fade, 0, 1);
    g.drawImage(this.sprite(mix(color, "#ffffff", 0.35)), hx - s / 2, hy - s / 2, s, s);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
  }

  /** Labels by priority — the selection, the hover, hubs, case studies, then skills as you come closer — never colliding. */
  private labels(order: number[]) {
    const g = this.g;
    const { nodes, nbr } = this.graph;
    const P = this.proj;
    const z = this.cam.zoom;
    const placed: [number, number, number, number][] = [];
    const cand: { i: number; pr: number }[] = [];
    for (const i of order) {
      const n = nodes[i];
      const e = this.emph[i];
      if (e < 0.3 && i !== this.sel) continue;
      const front = P[i * 4 + 2];
      let pr = -1;
      if (i === this.sel) pr = 1000;
      else if (i === this.hover) pr = 950;
      else if (n.kind === "domain") pr = 800 + front;
      else if (n.kind === "project") pr = 700 + front;
      else if ((this.sel >= 0 && nbr[this.sel].has(i)) || (this.hover >= 0 && nbr[this.hover].has(i))) pr = 600 + front;
      else if (this.filter && n.domain === this.filter) pr = 500 + front;
      else if ((z > 1.35 && front > 0.25) || z > 1.9) pr = 300 + front;
      if (pr >= 0) cand.push({ i, pr });
    }
    cand.sort((a, b) => b.pr - a.pr);
    const W = this.W - this.inset,
      H = this.H;
    // Nodes are obstacles too: a label never sits on a point of light (other than its own).
    const dots: [number, number, number, number, number][] = [];
    for (let i = 0; i < nodes.length; i++) {
      if (this.emph[i] < 0.3) continue;
      const rr = (nodes[i].kind === "domain" ? 8.6 : nodes[i].kind === "project" ? 9 : 4.5) * P[i * 4 + 3];
      dots.push([P[i * 4] - rr, P[i * 4 + 1] - rr, P[i * 4] + rr, P[i * 4 + 1] + rr, i]);
    }
    g.textBaseline = "middle";
    g.lineJoin = "round";
    for (const { i, pr } of cand) {
      const n = nodes[i];
      const x = P[i * 4],
        y = P[i * 4 + 1],
        k = P[i * 4 + 3];
      const big = pr >= 950;
      const size = n.kind === "domain" ? 13.5 : n.kind === "project" ? 12.5 : 12;
      const weight = n.kind === "skill" && !big ? 500 : 650;
      const font = `${weight} ${big ? size + 1 : size}px ${FONT}`;
      const key = font + n.label;
      g.font = font;
      let w = this.widths.get(key);
      if (w === undefined) this.widths.set(key, (w = g.measureText(n.label).width));
      const h = size + 4;
      const r = (n.kind === "domain" ? 8.6 : n.kind === "project" ? 6 : 3.9) * k;
      // Preferred spots: hubs above, case studies below, skills to the right (else left, else above).
      const spots: [number, number, CanvasTextAlign][] =
        n.kind === "domain"
          ? [[x, y - r * 2.6 - 9, "center"], [x, y + r * 2.6 + 10, "center"]]
          : n.kind === "project"
            ? [[x, y + r * 2.4 + 11, "center"], [x, y - r * 2.4 - 11, "center"]]
            : [[x + r * 2.2 + 6, y, "left"], [x - r * 2.2 - 6, y, "right"], [x, y - r * 2.4 - 9, "center"]];
      for (const [lx, ly, align] of spots) {
        const x0 = align === "center" ? lx - w / 2 : align === "left" ? lx : lx - w;
        const box: [number, number, number, number] = [x0 - 3, ly - h / 2, x0 + w + 3, ly + h / 2];
        if (box[0] < 4 || box[2] > W - 4 || box[1] < 4 || box[3] > H - 4) continue;
        if (placed.some((p) => box[0] < p[2] && box[2] > p[0] && box[1] < p[3] && box[3] > p[1])) continue;
        if (pr < 950 && dots.some((p) => p[4] !== i && box[0] < p[2] && box[2] > p[0] && box[1] < p[3] && box[3] > p[1])) continue;
        placed.push(box);
        const a = clamp(Math.max(this.emph[i], i === this.sel ? 1 : 0) * (0.45 + 0.55 * clamp((P[i * 4 + 2] + 1.7) / 3.4, 0, 1)), 0, 1);
        g.globalAlpha = a;
        g.textAlign = align;
        g.strokeStyle = "rgba(4,6,14,0.82)";
        g.lineWidth = 3.2;
        g.strokeText(n.label, lx, ly);
        g.fillStyle = n.kind === "domain" ? mix(n.color, "#ffffff", 0.3) : big ? "#ffffff" : "rgba(236,239,247,0.9)";
        g.fillText(n.label, lx, ly);
        break;
      }
    }
    g.globalAlpha = 1;
  }

  private placeTip() {
    const tip = this.tip;
    if (!tip) return;
    const i = this.hover;
    if (i < 0 || this.drag.moved) {
      if ("show" in tip.dataset) delete tip.dataset.show;
      return;
    }
    const x = this.proj[i * 4];
    const y = this.proj[i * 4 + 1];
    const { w, h } = this.tipSize;
    let left = x + 18;
    let top = y - h - 16;
    if (left + w > this.W - this.inset - 10) left = x - w - 18;
    if (left < 10) left = 10;
    if (top < 10) top = y + 20;
    tip.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0)`;
    tip.dataset.show = "";
  }

  /* ---------------------------------------------------------------- input */

  private local(e: { clientX: number; clientY: number }) {
    const r = this.canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  private hit(x: number, y: number) {
    const { nodes } = this.graph;
    let best = -1;
    let bestScore = Infinity;
    for (let i = 0; i < nodes.length; i++) {
      if (this.emph[i] < 0.2 && i !== this.sel) continue;
      const k = this.proj[i * 4 + 3];
      const R = (nodes[i].kind === "domain" ? 22 : nodes[i].kind === "project" ? 18 : 13) * Math.sqrt(k);
      const d = Math.hypot(this.proj[i * 4] - x, this.proj[i * 4 + 1] - y);
      if (d > R) continue;
      const score = d / R - this.proj[i * 4 + 2] * 0.05;
      if (score < bestScore) {
        bestScore = score;
        best = i;
      }
    }
    return best;
  }
  private setHover(i: number) {
    if (i === this.hover) return;
    this.hover = i;
    this.canvas.style.cursor = this.drag.down && this.drag.moved ? "grabbing" : i >= 0 ? "pointer" : "grab";
    this.hooks.onHover(i >= 0 ? this.graph.nodes[i].id : null);
    this.wake();
  }

  private onDown = (e: PointerEvent) => {
    const p = this.local(e);
    if (e.pointerType === "touch") this.touches.set(e.pointerId, p);
    if (this.touches.size >= 2) {
      const [a, b] = [...this.touches.values()];
      this.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
      this.drag.down = false;
      return;
    }
    Object.assign(this.drag, { down: true, moved: false, mode: e.shiftKey ? "pan" : "turn", sx: p.x, sy: p.y, x: p.x, y: p.y, t: performance.now(), vx: 0, vy: 0, touch: e.pointerType === "touch" });
    this.canvas.setPointerCapture?.(e.pointerId);
    this.tgt.yaw = this.tgt.pitch = null;
    this.vel.yaw = this.vel.pitch = 0;
  };
  private onMove = (e: PointerEvent) => {
    const p = this.local(e);
    if (e.pointerType === "touch" && this.touches.has(e.pointerId)) this.touches.set(e.pointerId, p);
    if (this.pinch && this.touches.size >= 2) {
      const [a, b] = [...this.touches.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      this.zoomBy(d / Math.max(1, this.pinch.d), { x: mx, y: my });
      this.tgt.panX += mx - this.pinch.mx;
      this.tgt.panY += my - this.pinch.my;
      this.cam.zoom = this.tgt.zoom;
      this.cam.panX = this.tgt.panX;
      this.cam.panY = this.tgt.panY;
      this.pinch = { d, mx, my };
      return;
    }
    if (e.pointerType === "mouse") Object.assign(this.ptr, { x: p.x, y: p.y, on: true });
    const d = this.drag;
    if (d.down) {
      const dx = p.x - d.x;
      const dy = p.y - d.y;
      if (!d.moved && Math.hypot(p.x - d.sx, p.y - d.sy) > 5) {
        d.moved = true;
        this.canvas.style.cursor = "grabbing";
        this.setHover(-1);
        this.input();
      }
      if (d.moved) {
        const now = performance.now();
        const ms = Math.max(1, now - d.t);
        if (d.mode === "pan") {
          this.tgt.panX += dx;
          this.tgt.panY += dy;
          this.cam.panX = this.tgt.panX;
          this.cam.panY = this.tgt.panY;
        } else {
          // The constellation follows the hand exactly; only the release carries momentum.
          this.cam.yaw += dx * 0.0058;
          if (!d.touch) this.cam.pitch = clamp(this.cam.pitch + dy * 0.0046, -1.3, 1.3);
          d.vx = d.vx * 0.6 + ((dx * 0.0058) / ms) * 16.7 * 0.4;
          d.vy = d.touch ? 0 : d.vy * 0.6 + ((dy * 0.0046) / ms) * 16.7 * 0.4;
        }
        d.t = now;
        this.lastInput = now;
        this.wake();
      }
      d.x = p.x;
      d.y = p.y;
    } else if (e.pointerType === "mouse") {
      this.setHover(this.hit(p.x, p.y));
      this.wake();
    }
  };
  private onUp = (e: PointerEvent) => {
    this.touches.delete(e.pointerId);
    if (this.pinch) {
      if (this.touches.size < 2) this.pinch = null;
      return;
    }
    const d = this.drag;
    if (!d.down) return;
    d.down = false;
    if (!d.moved) {
      const p = this.local(e);
      const h = this.hit(p.x, p.y);
      this.input();
      this.hooks.onSelect(h >= 0 ? this.graph.nodes[h].id : null);
    } else {
      // Restrained inertia — it glides a little, then rests.
      const fresh = performance.now() - d.t < 90;
      this.vel.yaw = fresh ? clamp(d.vx, -0.08, 0.08) : 0;
      this.vel.pitch = fresh ? clamp(d.vy, -0.06, 0.06) : 0;
    }
    d.moved = false;
    this.canvas.style.cursor = this.hover >= 0 ? "pointer" : "grab";
  };
  private onCancel = (e: PointerEvent) => {
    this.touches.delete(e.pointerId);
    if (this.touches.size < 2) this.pinch = null;
    this.drag.down = false;
    this.drag.moved = false;
  };
  private onLeave = () => {
    this.ptr.on = false;
    this.setHover(-1);
  };
  private onWheel = (e: WheelEvent) => {
    // A plain wheel scrolls the page; a pinch (or ⌘/Ctrl + wheel) zooms the map toward the pointer.
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    // Trackpad pinches arrive as many small deltas; a mouse notch as one big one — cap each step.
    this.zoomBy(Math.exp(-clamp(e.deltaY, -40, 40) * 0.012), this.local(e));
  };
  private onDbl = (e: MouseEvent) => {
    const p = this.local(e);
    const h = this.hit(p.x, p.y);
    this.input();
    if (h >= 0) {
      this.diving = h;
      this.focusOn(h, 1.35);
      this.hooks.onSelect(this.graph.nodes[h].id);
    } else this.zoomBy(1.45, p);
  };
  private onKey = (e: KeyboardEvent) => {
    const k = e.key;
    if (k === "ArrowLeft" || k === "ArrowRight") this.vel.yaw = (k === "ArrowLeft" ? -1 : 1) * 0.05;
    else if (k === "ArrowUp" || k === "ArrowDown") this.vel.pitch = (k === "ArrowUp" ? -1 : 1) * 0.04;
    else if (k === "+" || k === "=") this.zoomBy(1.2);
    else if (k === "-" || k === "_") this.zoomBy(1 / 1.2);
    else if (k === "0") this.overview();
    else if (k === "Escape") this.hooks.onSelect(null);
    else return;
    this.tgt.yaw = this.tgt.pitch = null;
    this.input();
    e.preventDefault();
  };
}
