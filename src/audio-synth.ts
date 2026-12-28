/** Instruments, rendered once into short buffers so a note costs one buffer source and one gain. */
export const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);

/** [frequency ratio, level, seconds to fall 60 dB] */
type Partial3 = readonly [number, number, number];
interface Tine { parts: readonly Partial3[]; attack: number; len: number; knock: number; /** level lost per octave above A4 */ tilt: number }
const TINES = {
  kalimba: { parts: [[1, 1, 2.6], [2.003, 0.24, 1.3], [3.01, 0.12, 0.8], [5.42, 0.2, 0.3], [8.9, 0.08, 0.12]], attack: 0.003, len: 2.2, knock: 0.05, tilt: 0.8 },
  pluck: { parts: [[1, 1, 2.4], [2, 0.6, 1.7], [3, 0.42, 1.2], [4, 0.28, 0.9], [5, 0.19, 0.65], [6, 0.13, 0.5], [7, 0.09, 0.38], [9, 0.05, 0.25]], attack: 0.004, len: 1.9, knock: 0.025, tilt: 0.75 },
  glass: { parts: [[1, 1, 3.6], [1.004, 0.35, 3.2], [2.0, 0.28, 2.4], [2.76, 0.24, 1.6], [5.4, 0.12, 0.7]], attack: 0.006, len: 3, knock: 0, tilt: 0.72 },
  bass: { parts: [[1, 1, 3.2], [2, 0.42, 1.8], [3, 0.16, 1], [4, 0.06, 0.6]], attack: 0.009, len: 2.4, knock: 0, tilt: 1 },
  marimba: { parts: [[1, 1, 1.5], [3.93, 0.26, 0.4], [9.4, 0.07, 0.1]], attack: 0.003, len: 1.3, knock: 0.06, tilt: 0.85 },
  /** A wet finger on the rim of a glass of water. */
  bowl: { parts: [[1, 1, 3.4], [1.003, 0.5, 3], [2.01, 0.14, 2], [3.03, 0.05, 1.1]], attack: 0.045, len: 2.8, knock: 0, tilt: 0.75 },
  lute: { parts: [[1, 1, 2], [2, 0.7, 1.5], [3, 0.5, 1.1], [4, 0.36, 0.8], [5, 0.24, 0.6], [6, 0.18, 0.45], [8, 0.09, 0.3]], attack: 0.003, len: 1.5, knock: 0.04, tilt: 0.75 },
  box: { parts: [[1, 1, 2.4], [2, 0.08, 1.4], [3, 0.3, 1], [5.2, 0.16, 0.45], [6.3, 0.07, 0.2]], attack: 0.002, len: 2, knock: 0.03, tilt: 0.72 },
  pizz: { parts: [[1, 1, 0.65], [2, 0.5, 0.45], [3, 0.28, 0.3], [4, 0.17, 0.2], [5, 0.1, 0.14]], attack: 0.004, len: 0.6, knock: 0.07, tilt: 0.85 },
  /** Short bowed strings. */
  bow: { parts: [[1, 1, 0.75], [2, 0.6, 0.65], [3, 0.42, 0.5], [4, 0.28, 0.42], [5, 0.18, 0.34], [6, 0.11, 0.28], [7, 0.07, 0.2]], attack: 0.016, len: 0.5, knock: 0.04, tilt: 0.8 },
  // ---- world 2 ----
  /** One dry wooden bar. */
  block: { parts: [[1, 1, 1.15], [2.99, 0.3, 0.3], [5.95, 0.12, 0.12], [9.1, 0.05, 0.05]], attack: 0.002, len: 1.1, knock: 0.09, tilt: 0.82 },
  /** A low, round bell, tuned so its overtones never turn the harmony minor. */
  bell: { parts: [[0.5, 0.26, 4.4], [1, 1, 4], [2, 0.44, 2.6], [2.997, 0.2, 1.7], [4.07, 0.15, 0.9], [5.6, 0.07, 0.45]], attack: 0.004, len: 3.2, knock: 0.02, tilt: 0.78 },
  /** A thin, sun-dried plucked string. */
  zither: { parts: [[1, 1, 2.1], [2, 0.75, 1.4], [3, 0.34, 1], [4, 0.42, 0.7], [5, 0.25, 0.42], [7, 0.15, 0.28], [8, 0.09, 0.2]], attack: 0.003, len: 1.7, knock: 0.05, tilt: 0.76 },
  // ---- the snoring downs ----
  /** Strings struck with something soft. */
  felt: { parts: [[1, 1, 2.1], [2, 0.34, 1.3], [3, 0.13, 0.8], [4, 0.07, 0.5], [5, 0.035, 0.3]], attack: 0.007, len: 1.8, knock: 0.045, tilt: 0.78 },
  // ---- the old sorting house, the falling wood ----
  /** The little brass bell on a counter. */
  desk: { parts: [[1, 1, 1.9], [2.005, 0.3, 1.2], [2.99, 0.34, 0.8], [4.98, 0.16, 0.35], [7.1, 0.07, 0.15]], attack: 0.002, len: 1.7, knock: 0.05, tilt: 0.72 },
  harp: { parts: [[1, 1, 2.9], [2, 0.5, 1.9], [3, 0.2, 1.2], [4, 0.11, 0.75], [5, 0.06, 0.45], [6, 0.03, 0.3]], attack: 0.004, len: 2.4, knock: 0.02, tilt: 0.8 },
  /** A hollow trunk, knocked with a knuckle. */
  wood: { parts: [[1, 1, 1.7], [2.02, 0.22, 0.6], [3.98, 0.16, 0.22], [6.6, 0.05, 0.08]], attack: 0.004, len: 1.6, knock: 0.12, tilt: 0.85 },
} satisfies Record<string, Tine>;
export type TineName = keyof typeof TINES;
export type NoiseName = 'shaker' | 'brush' | 'soft' | 'tick' | 'drop' | 'surf';
/** Sustained voices: harmonic levels, then how each one speaks. */
export interface Wind { parts: readonly number[]; attack: number; release: number; cutoff: number; level: number; /** breath noise */ air?: number; /** two players, a little apart */ pair?: boolean; /** starts a tone low and slides in */ scoop?: boolean }
const wind = (w: Wind) => w;
export const WINDS = {
  /** A glass harmonica. */
  rim: wind({ parts: [1, 0.16, 0.06], attack: 0.3, release: 0.5, cutoff: 1800, level: 0.3 }),
  whistle: wind({ parts: [1, 0.13, 0.06, 0.02], attack: 0.04, release: 0.1, cutoff: 5000, level: 0.26, air: 0.16 }),
  pipe: wind({ parts: [1, 0.5, 0.5, 0.28, 0.26, 0.13, 0.1], attack: 0.07, release: 0.14, cutoff: 1900, level: 0.24 }),
  clarinet: wind({ parts: [1, 0.05, 0.5, 0.05, 0.28, 0.04, 0.13, 0.02, 0.06], attack: 0.035, release: 0.1, cutoff: 1100, level: 0.34 }),
  strings: wind({ parts: [1, 0.55, 0.38, 0.27, 0.18, 0.12, 0.08, 0.05], attack: 0.11, release: 0.28, cutoff: 1700, level: 0.17, pair: true }),
  /** World 2: the voice on the far side of the mirror. */
  glassy: wind({ parts: [1, 0.1, 0.2, 0.03, 0.05], attack: 0.06, release: 0.4, cutoff: 2800, level: 0.24 }),
  /** A soft brass horn, half asleep. */
  horn: wind({ parts: [1, 0.62, 0.44, 0.26, 0.15, 0.08, 0.04], attack: 0.09, release: 0.22, cutoff: 950, level: 0.27, scoop: true }),
  /** A wooden flute, low and wide. */
  alto: wind({ parts: [1, 0.3, 0.14, 0.05, 0.02], attack: 0.075, release: 0.2, cutoff: 2400, level: 0.3, air: 0.1 }),
  /** A small owl, far off. */
  owl: wind({ parts: [1, 0.06, 0.02], attack: 0.07, release: 0.16, cutoff: 1500, level: 0.3, scoop: true }),
};
export type WindName = keyof typeof WINDS;

const GRID = 3;
function tine(ctx: BaseAudioContext, t: Tine, m: number): AudioBuffer {
  const sr = ctx.sampleRate, n = Math.floor(t.len * sr), buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0), f0 = hz(m);
  let sum = 0;
  for (const [ratio, level, t60] of t.parts) {
    const f = f0 * ratio; if (f > Math.min(sr * 0.45, 15000)) continue;
    // A decaying rotation: two multiplies and two adds instead of a sine and an exponential.
    const w = 2 * Math.PI * f / sr, k = 10 ** (-3 / (t60 * (440 / Math.max(110, f0)) ** 0.25 * sr)), c = Math.cos(w) * k, s = Math.sin(w) * k;
    let x = level, y = 0; sum += level;
    // Stop once the partial has died away completely (120 dB down): most of the work is in those silent tails.
    const live = Math.min(n, Math.ceil(2 * t60 * (440 / Math.max(110, f0)) ** 0.25 * sr));
    for (let i = 0; i < live; i++) { const nx = x * c - y * s; y = x * s + y * c; x = nx; d[i] += y; }
  }
  const at = Math.floor(t.attack * sr), tail = Math.floor(0.12 * sr);
  let lp = 0;
  if (t.knock) for (let i = 0; i < 0.03 * sr; i++) { lp += 0.12 * (Math.random() * 2 - 1 - lp); d[i] += lp * t.knock * 6 * (1 - i / (0.03 * sr)) ** 2; }
  const g = t.tilt ** Math.max(0, (m - 69) / 12) / sum;
  for (let i = 0; i < n; i++) {
    let e = g; if (i < at) e *= 0.5 - 0.5 * Math.cos(Math.PI * i / at);
    if (i > n - tail) e *= (n - 1 - i) / tail;
    d[i] *= e;
  }
  return buf;
}

/** Tuned hand drum: a short downward bend into the note, one inharmonic skin mode, and a soft palm. */
function drum(ctx: BaseAudioContext, m: number): AudioBuffer {
  const sr = ctx.sampleRate, n = Math.floor(0.75 * sr), buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0), f = hz(m);
  let a = 0, b = 0, lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr, bend = 1 + 0.55 * Math.exp(-t * 38);
    a += 2 * Math.PI * f * bend / sr; b += 2 * Math.PI * f * 1.59 * bend / sr;
    lp += 0.16 * (Math.random() * 2 - 1 - lp);
    d[i] = (Math.sin(a) * 0.72 * Math.exp(-t * 7.5) + Math.sin(b) * 0.24 * Math.exp(-t * 17) + lp * 0.7 * Math.exp(-t * 75))
      * Math.min(1, t / 0.002) * Math.min(1, (n - 1 - i) / (0.08 * sr));
  }
  return buf;
}

/** A dry wooden clock tick, or a drop of water: a sine whose pitch leaps up as it closes. */
function blip(ctx: BaseAudioContext, kind: 'tick' | 'drop'): AudioBuffer {
  const sr = ctx.sampleRate, wet = kind === 'drop', len = wet ? 0.26 : 0.07, n = Math.floor(len * sr), buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0);
  let a = 0, b = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr, end = Math.min(1, (n - 1 - i) / (0.02 * sr));
    a += 2 * Math.PI * (wet ? hz(DROP) * (1 - 0.42 * Math.exp(-t * 34)) : 1650) / sr; b += 2 * Math.PI * 2790 / sr;
    d[i] = (wet ? Math.sin(a) * 0.8 * Math.min(1, t / 0.006) * Math.exp(-t * 19) : (Math.sin(a) * 0.6 * Math.exp(-t * 95) + Math.sin(b) * 0.3 * Math.exp(-t * 150)) * Math.min(1, t / 0.0012)) * end;
  }
  return buf;
}
/** The pitch a drop settles on; play it faster or slower to tune it. */
export const DROP = 84;

/** One long wave on a beach that isn't there: air that swells, darkens and draws back. */
function surf(ctx: BaseAudioContext): AudioBuffer {
  const sr = ctx.sampleRate, n = Math.floor(3.6 * sr), buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0); let lo = 0, hi = 0, e = 0;
  // The swell is slow, so it is worked out once in 64 samples and joined with straight lines.
  for (let i = 0; i < n; i += 64) {
    const to = Math.sin(Math.PI * Math.min(1, (i + 64) / n) ** 0.75) ** 2, by = (to - e) / 64, k = 0.05 + 0.16 * e;
    for (let j = i, z = Math.min(n, i + 64); j < z; j++) { hi += k * (Math.random() * 2 - 1 - hi); lo += 0.02 * (hi - lo); d[j] = (hi - lo) * e * 0.9; e += by; }
  }
  return buf;
}
/** Air: 'shaker' and 'brush' are bright and short, 'soft' is a two second bed to filter. */
function noise(ctx: BaseAudioContext, kind: NoiseName): AudioBuffer {
  if (kind === 'tick' || kind === 'drop') return blip(ctx, kind);
  if (kind === 'surf') return surf(ctx);
  const sr = ctx.sampleRate, len = { shaker: 0.11, brush: 0.32, soft: 2 }[kind], n = Math.floor(len * sr), buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0);
  let lo = 0, hi = 0;
  const kh = 1 - Math.exp(-2 * Math.PI * (kind === 'shaker' ? 9000 : 5200) / sr), kl = 1 - Math.exp(-2 * Math.PI * (kind === 'shaker' ? 3800 : 900) / sr);
  for (let i = 0; i < n; i++) {
    const u = i / n, w = Math.random() * 2 - 1;
    hi += kh * (w - hi); lo += kl * (hi - lo);
    const e = kind === 'soft' ? Math.min(1, i / 200, (n - 1 - i) / 200) : kind === 'shaker' ? Math.sin(Math.PI * u ** 0.55) ** 2 : Math.min(1, u / 0.06) * (1 - u) ** 2.4;
    d[i] = (kind === 'soft' ? hi * 0.8 : hi - lo) * e;
  }
  return buf;
}

/** Fills a buffer with a dim, wide room: decaying stereo noise that loses its highs as it fades. Pauses every `chunk` samples. */
export function* impulseIn(buf: AudioBuffer, chunk: number) {
  const sr = buf.sampleRate, n = buf.length;
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch); let lp = 0, hp = 0;
    for (let i = 0; i < n; i++) {
      if (i && i % chunk === 0) yield;
      const u = i / n, k = 0.55 * (1 - u) ** 2 + 0.05;
      lp += k * (Math.random() * 2 - 1 - lp); hp += 0.02 * (lp - hp);
      d[i] = (lp - hp) * Math.exp(-6 * u) * Math.min(1, i / (0.012 * sr)) * (1 - u);
    }
    yield;
  }
}

/** What the bank can be asked to have ready. */
export type Want = readonly [TineName, number] | readonly ['drum', number] | readonly [NoiseName];
const clock = () => performance.now();

/**
 * Buffers are made when first wanted and kept. With `lazy` on (live play) at most about `budget` ms are spent making them
 * in any one frame: a note whose own buffer is not ready borrows a neighbour's, or is left out.
 */
export class Bank {
  budget = 9;
  private store = new Map<string, AudioBuffer>(); private roots = new Map<TineName, number[]>();
  private spent = 0; private since = -1e9; private queue: Want[] = []; private general = false;
  /** Longest single buffer so far, ms. */
  slowest = 0;
  constructor(private ctx: BaseAudioContext, readonly lazy = false) {}
  private get(key: string, make: () => AudioBuffer): AudioBuffer {
    let b = this.store.get(key);
    if (!b) { const t = clock(); this.store.set(key, b = make()); const took = clock() - t; this.charge(took); this.slowest = Math.max(this.slowest, took); }
    return b;
  }
  /** Count work done elsewhere in this frame against the budget. */
  charge(ms: number) { this.room(); this.spent += ms; }
  room() { const t = clock(); if (t - this.since > 15) { this.since = t; this.spent = 0; } return !this.lazy || this.spent < this.budget; }

  tine(name: TineName, m: number): { buffer: AudioBuffer; rate: number } | null {
    let root = Math.round(m / GRID) * GRID;
    if (this.lazy && !this.store.has(name + root) && !this.room()) {
      let best = 99; for (const r of this.roots.get(name) ?? []) if (Math.abs(r - m) < Math.abs(best - m)) best = r;
      if (Math.abs(best - m) > 13) return null; root = best;
    }
    return { buffer: this.make(name, root), rate: 2 ** ((m - root) / 12) };
  }
  private make(name: TineName, root: number) {
    return this.get(name + root, () => { const have = this.roots.get(name); if (have) have.push(root); else this.roots.set(name, [root]); return tine(this.ctx, TINES[name], root); });
  }
  drum(m: number) { return this.store.has('drum' + m) || this.room() ? this.get('drum' + m, () => drum(this.ctx, m)) : null; }
  noise(kind: NoiseName) { return this.store.has(kind) || this.room() ? this.get(kind, () => noise(this.ctx, kind)) : null; }

  private key(w: Want) { return w[0] === 'drum' ? 'drum' + w[1] : w.length === 1 ? w[0] : w[0] + Math.round(w[1] / GRID) * GRID; }
  has(w: Want) { return this.store.has(this.key(w)); }
  /** Ask for buffers, most urgent first, ahead of anything already queued. */
  want(list: readonly Want[]) {
    const seen = new Set<string>(), all = [...list, ...this.queue]; this.queue = [];
    for (const w of all) { const k = this.key(w); if (!seen.has(k) && !this.store.has(k)) { seen.add(k); this.queue.push(w); } }
  }
  get waiting() { return this.queue.length; }
  /** Make queued buffers until this frame's budget is gone; call when idle. True while there is more to do. */
  warm(): boolean {
    if (!this.queue.length && !this.general) {
      this.general = true; const all: Want[] = [['soft'], ['brush'], ['drop']];
      for (const m of [45, 50, 38, 54, 57]) all.push(['drum', m]);
      for (let m = 60; m <= 90; m += GRID) for (const n of ['kalimba', 'glass', 'pluck'] as const) all.push([n, m]);
      this.want(all);
    }
    while (this.queue.length && this.room()) {
      const w = this.queue.shift()!;
      if (w[0] === 'drum') this.drum(w[1]); else if (w.length === 1) this.noise(w[0]); else this.make(w[0], Math.round(w[1] / GRID) * GRID);
    }
    return this.queue.length > 0;
  }
}
