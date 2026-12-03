"use client";

/**
 * Small sounds for the house, synthesised on the spot (Web Audio) — no recordings, nothing to license, and
 * nothing at all unless the visitor turns sound on. A brass bell, a steel lid, a door, oil, a page, a pour; a crisp
 * shell giving way, steel on steel, a bubble, a leaf or cloth moving, glass bangles.
 */

let ctx: AudioContext | null = null;
const audio = () => {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
};

function noise(c: AudioContext, seconds: number) {
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * seconds), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  return src;
}

function env(c: AudioContext, peak: number, attack: number, decay: number) {
  const g = c.createGain();
  const t = c.currentTime;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  return g;
}

export type Sound = "bell" | "lid" | "door" | "sizzle" | "page" | "pour" | "crunch" | "clink" | "bubble" | "rustle" | "bangle";

export function chime(kind: Sound) {
  const c = audio();
  if (!c) return;
  const out = c.createGain();
  out.gain.value = 0.32;
  out.connect(c.destination);
  const t = c.currentTime;
  if (kind === "bell") {
    // A brass bell: inharmonic partials, the higher ones dying first.
    [
      [1, 0.5, 3.2],
      [2.76, 0.25, 2.1],
      [5.4, 0.12, 1.2],
      [8.93, 0.06, 0.7],
    ].forEach(([m, a, d]) => {
      const o = c.createOscillator();
      o.type = "sine";
      o.frequency.value = 523 * m;
      const g = env(c, a, 0.004, d);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + d + 0.1);
    });
  } else if (kind === "lid") {
    [1, 3.1, 5.3].forEach((m, i) => {
      const o = c.createOscillator();
      o.frequency.value = 1450 * m;
      const g = env(c, 0.12 / (i + 1), 0.002, 0.35 / (i + 1));
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + 0.5);
    });
  } else if (kind === "door") {
    // A low wooden groan: a filtered saw, its pitch wandering.
    const o = c.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(70, t);
    o.frequency.linearRampToValueAtTime(92, t + 0.9);
    o.frequency.linearRampToValueAtTime(64, t + 1.6);
    const f = c.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 420;
    f.Q.value = 4;
    const g = env(c, 0.07, 0.25, 1.5);
    o.connect(f).connect(g).connect(out);
    o.start(t);
    o.stop(t + 1.9);
  } else if (kind === "clink" || kind === "bangle") {
    // Steel on steel (a tumbler set in its davara), or glass bangles: a few bright, short partials.
    const base = kind === "clink" ? 2100 : 3300;
    [1, 1.47, 2.31, 3.6].forEach((m, i) => {
      const o = c.createOscillator();
      o.frequency.value = base * m * (kind === "bangle" ? 1 + i * 0.013 : 1);
      const g = env(c, (kind === "clink" ? 0.09 : 0.05) / (i + 1), 0.002, (kind === "clink" ? 0.5 : 0.8) / (i + 1));
      o.connect(g).connect(out);
      o.start(t + (kind === "bangle" ? i * 0.03 : 0));
      o.stop(t + 1);
    });
  } else if (kind === "bubble") {
    // One bubble breaking the surface: a sine that rises quickly and dies.
    const o = c.createOscillator();
    o.frequency.setValueAtTime(380, t);
    o.frequency.exponentialRampToValueAtTime(900, t + 0.06);
    const g = env(c, 0.07, 0.005, 0.07);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.12);
  } else if (kind === "crunch") {
    // A crisp shell giving way: three quick bursts of bright noise.
    [0, 0.035, 0.08].forEach((d, i) => {
      const n = noise(c, 0.06);
      const f = c.createBiquadFilter();
      f.type = "bandpass";
      f.frequency.value = 2400 + i * 900;
      f.Q.value = 1.2;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.exponentialRampToValueAtTime(0.16 / (i + 1), t + d + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.05);
      n.connect(f).connect(g).connect(out);
      n.start(t + d);
      n.stop(t + d + 0.06);
    });
  } else {
    // Oil, a page, a pour, a rustle: shaped noise.
    const dur = kind === "sizzle" ? 1.6 : kind === "pour" ? 1.4 : kind === "rustle" ? 0.5 : 0.22;
    const n = noise(c, dur);
    const f = c.createBiquadFilter();
    f.type = kind === "sizzle" ? "highpass" : "bandpass";
    f.frequency.value = kind === "sizzle" ? 2600 : kind === "pour" ? 900 : kind === "rustle" ? 3800 : 1800;
    if (kind === "pour") f.frequency.linearRampToValueAtTime(1500, t + dur);
    const g = env(c, kind === "page" ? 0.18 : 0.08, kind === "page" ? 0.01 : 0.12, dur - 0.1);
    n.connect(f).connect(g).connect(out);
    n.start(t);
    n.stop(t + dur);
  }
}

/* The monsoon window's rain: one looping bed of pink noise, lowpassed, its level following the weather. Level 0
   lets it die away and stops it; nothing is created until sound is on and there is rain to hear. */
let rainBed: { src: AudioBufferSourceNode; filter: BiquadFilterNode; gain: GainNode; stop: number } | null = null;

export function rain(level: 0 | 1 | 2) {
  if (level === 0) {
    const bed = rainBed;
    if (!bed || !ctx) return;
    const t = ctx.currentTime;
    bed.gain.gain.cancelScheduledValues(t);
    bed.gain.gain.setTargetAtTime(0.0001, t, 0.3);
    window.clearTimeout(bed.stop);
    bed.stop = window.setTimeout(() => {
      try {
        bed.src.stop();
      } catch {}
      bed.src.disconnect();
      if (rainBed === bed) rainBed = null;
    }, 1600);
    return;
  }
  const c = audio();
  if (!c) return;
  if (!rainBed) {
    // Three seconds of pink noise (Paul Kellet's filter), looped: soft enough at the top end to read as rain.
    const len = Math.ceil(c.sampleRate * 3);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856;
      b4 = 0.55 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.016898;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
      b6 = w * 0.115926;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 180;
    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1400;
    const gain = c.createGain();
    gain.gain.value = 0.0001;
    src.connect(hp).connect(filter).connect(gain).connect(c.destination);
    src.start();
    rainBed = { src, filter, gain, stop: 0 };
  }
  const bed = rainBed;
  const t = c.currentTime;
  window.clearTimeout(bed.stop);
  bed.gain.gain.cancelScheduledValues(t);
  bed.gain.gain.setTargetAtTime(level === 1 ? 0.05 : 0.11, t, 0.6);
  bed.filter.frequency.setTargetAtTime(level === 1 ? 1500 : 2600, t, 0.6);
}
