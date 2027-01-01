/** Mixer, music scheduler and effects. Works on a live or an offline context, so tools/audio-measure.cjs can render it. */
import { kitEffect } from './audio-kit';
import { HILL, hillPhase, hillRise, type GameEvent } from './sim';
import type { Solid } from './level';
import { midi, penta, type Chord } from './audio-score';
import { LAYERS, type Hands, type LayerName, type Levels, type Mood, type Score } from './audio-pieces';
import { LANDS_TWO, BOOK as SCORES } from './audio-noon';
import { LANDS_THREE, NIGHT_SOUNDS, nightEffect } from './audio-three';
import { AIRY_SOUNDS, LANDS_FIVE, airyEffect } from './audio-five';
import { COLD_SOUNDS, LANDS_SIX, coldEffect } from './audio-six';
import { LANDS_SEVEN, PIPED_SOUNDS, pipedEffect } from './audio-seven';
import { LANDS_EIGHT, duskEffect } from './audio-eight';
import { LANDS_FOUR, TALL_SOUNDS, tallEffect } from './audio-four';
import { BOARD_MUSIC } from './audio-boards';
import type { BoardSound } from './board/def';
import { DOWNS_SOUNDS, breathAt, downsEffect } from './audio-downs';
import { HOUSE_SCORES, HOUSE_SOUNDS, houseEffect, houseSounds } from './audio-house';
import { FALL_SOUNDS, fallEffect } from './audio-fall';
import { SORTING_SOUNDS, sortingEffect, stamperEffect } from './audio-sorting';
import { HAULER_SOUNDS, haulerEffect } from './audio-hauler';
import { cycle, fuse } from './audio-tallow';
import { GLINT_SOUNDS, glintEffect } from './audio-noon-more';
import { HOURS_SOUNDS, NOON_SOUNDS, noonEffect, type Kit } from './audio-noon-fx';
import { Bank, WINDS, hz, impulseIn, type NoiseName, type TineName, type Want, type WindName } from './audio-synth';
import { spread } from './audio-score';

interface Layer { gain: GainNode; pans: AudioNode[]; now: number }
interface Voice { start: number; end: number; gain: AudioParam; entry?: [number, number, boolean] }
/** `pegs`: he landed on a washing line. A Stamper's step, and that it has noticed him. `raft`, `great`: he landed on a leaf; `setoff`, `touch`: the great leaf leaves, and lies down; `creak`: old wood. `turn`: the great face gets up; `murmur`: a sheep that is nearly asleep; `puff`: night puts a shadow out; `patter`: they all run off. */
export type Effect = GameEvent['type'] | 'pegs' | 'tread' | 'cock' | 'raft' | 'great' | 'setoff' | 'touch' | 'creak' | 'turn' | 'murmur' | 'puff' | 'patter';
/** Places with sounds of their own. */
const SHIP = { sounds: [...HAULER_SOUNDS, ...GLINT_SOUNDS], effect: haulerEffect }, OWN: Record<string, { sounds: readonly Want[]; effect(k: Kit, type: string, t: number, row: number, far: number, i: number): boolean }> = { downs: { sounds: DOWNS_SOUNDS, effect: downsEffect }, sorting: { sounds: [...SORTING_SOUNDS, ...GLINT_SOUNDS], effect: sortingEffect }, fall: { sounds: [...FALL_SOUNDS, ...GLINT_SOUNDS], effect: fallEffect }, hauler: SHIP, tallow: SHIP, hats: SHIP, ...LANDS_TWO, ...LANDS_THREE, ...LANDS_FOUR, ...LANDS_FIVE, ...LANDS_SIX, ...LANDS_SEVEN, ...LANDS_EIGHT };
/** One piece as it is being played. Two overlap for a moment while they crossfade. */
interface Deck {
  name: string; score: Score; out: GainNode; layers: Record<LayerName, Layer>; on: Levels; hands: Hands;
  /** When it enters, and when it starts to leave. */ from: number; to: number; joined: boolean;
  step: number; bar: number; pass: number; next: number; len: number; barAt: number; bright: boolean; warm: boolean; heat: number; chord: Chord;
  /** World 2: bars of a flower's calm left, a bar to leap to at the next beat (or -1), and how to end the held chord early. */ slow: number; jump: number; cut: ((t: number) => void) | null;
  /** The Snoring Downs: only a held chord, until the hills' clock runs. */ hold: boolean; /** The Falling Wood: one chord is held. */ still: boolean;
  /** Captain Tallow: what he is about. */ act: Mood['act'];
}
/** The breath of one hill as it is being sounded. */
interface Sigh { hill: Solid; until: number; stop(t: number, len: number): void }

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const near = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));

/** Most effect voices at once; the oldest fade out beyond it. */
export const MAX_EFFECT_VOICES = 30;
/** Crossfade: the new piece enters quickly, the old one leaves over FADE seconds. */
const FADE = 0.6, ENTER = 0.3, ENTER_AT = 0.6, PARTS = 4;
/** The rolling night, 14 across: how far it goes in a twelfth of a turn. */
const TWELFTH = 2 * Math.PI * 7 / 12;
/** Every hill breathes in whole parts of so many seconds, and so does the music that follows them. Other clocks bring their own. */
const ROUND = 12, roundOf = (s: Score) => s.round ?? ROUND;

export class Engine {
  readonly bank: Bank;
  /** [start, end, isMusic] of every voice, kept only when a test asks. */
  log: [number, number, boolean][] | null = null;
  private master: GainNode; private music: GainNode; private duck: GainNode; private shade: BiquadFilterNode; private fx: GainNode;
  private musicSend: GainNode; private fxSend: GainNode; private vibrato: GainNode; private padWave: PeriodicWave;
  private waves = {} as Record<WindName, PeriodicWave>;
  private effects: Voice[] = []; private asked = 0;
  private lastAt: Partial<Record<Effect, number>> = {};
  private progress = 0; private dawn = 0;
  private decks: Deck[] = []; private piece: string; private calmAt = -9; private key = 0;
  private chain = 0; private chainAt = -9; private blooms = 0; private gasps = 0; private gaspAt = -9;
  private room: Generator | null = null; private ready: Want[] | null = null;
  // World 2: side of the mirror, how open the echo is, touches in this fight with Old Vigil, which line of the lullaby comes next.
  private side = 0; private echoes = 1; private touches = 0; private verse = 0;

  /** The wheel of night: its middle as last seen, whether it is there, flowers it has passed, where it set off, twelfths of a turn since, whether it rolls, bars at rest, and when the hero was last inside. */
  private wheel = { x: 0, on: false, leg: 0, from: 0, mark: 0, rolls: false, rest: 0, seen: 0 };

  /** The hills' clock: its last time, when that was, when its 0 was or would have been on ours, how fast it runs against ours and since when that is measured; then the hero's place, the hill nearest to him and how far off its edge is. `again`: it was set back. */
  private land: { t: number; now: number; zero: number; rate: number; from: [number, number]; again: boolean; synced: number; x: number; hill: Solid | null; gap: number } | null = null;
  private sigh: Sigh | null = null; private y = 0; private holding: ((t: number) => void) | null = null;
  // The board: stops that are lit, and where he stands.
  private places: readonly string[] = []; private spot = '';
  // The Dusk Hauler: sails rolled up, and how often its captain has been lit.
  private sails = 0; private lit = 0;

  /** `lazy`: make sounds a little at a time, for live play. Call `idle` often, and the music starts once its first bars are ready. */
  constructor(private ctx: BaseAudioContext, out: AudioNode = ctx.destination, piece = 'orchard', readonly lazy = false) {
    const c = ctx; this.bank = new Bank(c, lazy); this.piece = SCORES[piece] ? piece : 'orchard';
    const gain = (v: number) => { const g = c.createGain(); g.gain.value = v; return g; };
    this.master = gain(0); this.music = gain(0.8); this.duck = gain(1); this.fx = gain(0.8); this.musicSend = gain(0.9); this.fxSend = gain(1);
    this.shade = c.createBiquadFilter(); this.shade.type = 'lowpass'; this.shade.frequency.value = 18000; this.shade.Q.value = 0.3;

    const glue = c.createDynamicsCompressor(); glue.threshold.value = -20; glue.ratio.value = 2.5; glue.knee.value = 14; glue.attack.value = 0.012; glue.release.value = 0.28;
    const limit = c.createDynamicsCompressor(); limit.threshold.value = -5; limit.ratio.value = 20; limit.knee.value = 3; limit.attack.value = 0.002; limit.release.value = 0.12;
    // Last resort: straight up to 0.75, then bends so nothing can pass 0.95.
    const guard = c.createWaveShaper(), curve = new Float32Array(2049);
    for (let i = 0; i < curve.length; i++) { const x = i / 1024 - 1, a = Math.abs(x); curve[i] = Math.sign(x) * (a < 0.75 ? a : 0.75 + 0.2 * Math.tanh((a - 0.75) / 0.2)); }
    guard.curve = curve;
    const rumble = c.createBiquadFilter(); rumble.type = 'highpass'; rumble.frequency.value = 32; rumble.Q.value = 0.5;
    const room = gain(1), wet = gain(1);
    this.music.connect(this.duck).connect(this.shade).connect(this.master); this.shade.connect(this.musicSend).connect(room);
    this.fx.connect(this.master); this.fx.connect(this.fxSend).connect(room); this.echo(room, wet); wet.connect(this.master);
    const air = c.createBiquadFilter(); air.type = 'highshelf'; air.frequency.value = 2600; air.gain.value = 5;
    // Browsers add make-up gain to compressors; these two trims take it back so quiet stays quiet.
    this.master.connect(rumble).connect(air).connect(glue).connect(gain(0.52)).connect(limit).connect(gain(0.78)).connect(guard).connect(out);

    const lfo = c.createOscillator(); lfo.frequency.value = 4.7; this.vibrato = gain(6); lfo.connect(this.vibrato); lfo.start();
    this.padWave = c.createPeriodicWave(new Float32Array(9), new Float32Array([0, 1, 0.42, 0.3, 0.15, 0.12, 0.07, 0.05, 0.03]));
    for (const k of Object.keys(WINDS) as WindName[]) this.waves[k] = c.createPeriodicWave(new Float32Array(WINDS[k].parts.length + 1), new Float32Array([0, ...WINDS[k].parts]));
    const deck = this.deck(this.piece, c.currentTime + 0.1); deck.out.gain.setValueAtTime(1, 0); deck.joined = false;
    if (lazy) { this.ready = this.wants(deck, 4); this.bank.want(this.wants(deck)); this.bank.want(this.ready); }
  }

  /** The room, as PARTS shorter echoes one after another: handing a browser the whole of it at once takes too long for one frame. */
  private echo(from: AudioNode, to: AudioNode) {
    const c = this.ctx, sr = c.sampleRate, whole = c.createBuffer(2, Math.floor(2.6 * sr), sr), size = Math.ceil(whole.length / PARTS);
    const self = this;
    this.room = (function* () {
      yield* impulseIn(whole, self.lazy ? 16000 : 1e9);
      // The level a browser's own normalising would give the whole.
      let power = 0; for (let ch = 0; ch < 2; ch++) { const d = whole.getChannelData(ch); for (let i = 0; i < d.length; i++) power += d[i] * d[i]; }
      const level = 0.00125 * (44100 / sr) / Math.sqrt(power / (2 * whole.length)); yield;
      for (let k = 0; k < PARTS; k++) {
        const n = Math.min(size, whole.length - k * size), part = c.createBuffer(2, n, sr), room = c.createConvolver(), wait = c.createDelay(3);
        for (let ch = 0; ch < 2; ch++) { const d = part.getChannelData(ch); d.set(whole.getChannelData(ch).subarray(k * size, k * size + n)); for (let i = 0; i < n; i++) d[i] *= level; }
        room.normalize = false; room.buffer = part; wait.delayTime.value = k * size / sr; from.connect(wait).connect(room).connect(to); yield;
      }
    })();
    if (!this.lazy) { for (const _ of this.room); this.room = null; }
  }
  /** Use spare time to make sounds. True while there is more to make. */
  idle(): boolean {
    if (this.ready && this.ready.every(w => this.bank.has(w))) this.ready = null;
    if (!this.ready && this.room) { // the echo comes just after the first notes are ready
      while (this.bank.room()) { const t = performance.now(), { done } = this.room.next(); this.bank.charge(performance.now() - t); if (done) { this.room = null; break; } }
      return true;
    }
    return this.bank.warm();
  }

  private deck(name: string, from: number): Deck {
    const c = this.ctx, score = SCORES[name], out = c.createGain(), layers = {} as Record<LayerName, Layer>;
    out.gain.value = 0; out.connect(this.music);
    for (const l of LAYERS) {
      const [level, width] = score.mix[l], g = c.createGain(), trim = c.createGain(); g.gain.value = 0; trim.gain.value = level * score.trim; g.connect(trim).connect(out);
      const pans: AudioNode[] = [-width, 0, width].map(p => {
        if (!width || !c.createStereoPanner) return g;
        const n = c.createStereoPanner(); n.pan.value = p; n.connect(g); return n;
      });
      layers[l] = { gain: g, pans, now: 0 };
    }
    const on = Object.fromEntries(LAYERS.map(l => [l, 0])) as Levels, to = (l: LayerName, pan: number) => layers[l].pans[pan];
    const hands: Hands = {
      tine: (l, pan, n, m, t, level, len) => { this.tine(n, m, to(l, pan), t, level, true, len); },
      hit: (l, pan, m, t, level, rate) => { this.buffer(this.bank.drum(m), to(l, pan), t, level, true, rate); },
      air: (l, pan, kind, t, level, rate) => { this.air(kind, to(l, pan), t, level, true, rate); },
      wind: (l, pan, kind, m, t, len, level) => this.wind(kind, m, to(l, pan), t, len, level),
      reed: (m, t, len) => this.reed(m, to('counter', 0), t, len),
    };
    const d: Deck = { name, score, out, layers, on, hands, from, to: Infinity, joined: true, step: 0, bar: -1, pass: 0, next: from, len: score.step, barAt: from, bright: false, warm: false, heat: 0, chord: score.dusk[0], slow: -9, jump: -1, cut: null, hold: !!score.land && this.lazy, still: false, act: 'wait' }; if (name === 'tallow') d.heat = this.lit;
    if (score.live) this.settle(d, 0); this.decks.push(d); return d;
  }
  private mood(d: Deck): Mood { return { bar: Math.max(0, d.bar), pass: d.pass, progress: this.progress, dawn: this.dawn, heat: d.heat, side: this.side, slow: d.slow, x: this.land?.x ?? 0, y: this.y, places: this.places, spot: this.spot, sails: this.sails, act: d.act, cue: this.cue }; }
  /** World 2: moves every layer towards what the mood asks, `tau` seconds to get most of the way; 0 sets a new piece straight to it. */
  private settle(d: Deck, tau: number, now = this.ctx.currentTime) {
    const to = d.score.levels(this.mood(d));
    for (const name of LAYERS) {
      const l = d.layers[name], v = to[name], g = l.gain.gain; d.on[name] = v; if (tau && Math.abs(v - l.now) < (v && v < 1 ? 0.01 : 1e-6)) continue;
      if (tau) g.setTargetAtTime(v, now, name === 'melody' || name === 'echo' ? tau : Math.max(0.12, tau)); else g.setValueAtTime(v, now); l.now = v;
    }
  }
  /** Every buffer the piece uses, in order of first need: found by playing it through to nobody. */
  private wants(d: Deck, bars = d.score.bars): Want[] {
    const out: Want[] = [], seen = new Set<string>(), add = (w: Want) => { const k = w.join(); if (!seen.has(k)) { seen.add(k); out.push(w); } };
    const hands: Hands = {
      tine: (_l, _p, n, m) => add([n, m]), hit: (_l, _p, m) => add(['drum', m]), air: (_l, _p, kind) => add([kind]),
      wind: (_l, _p, kind) => { if (WINDS[kind].air) add(['soft']); }, reed: () => {},
    };
    // Only layers that sound now matter for the first bars; for the rest assume everything.
    const all = Object.fromEntries(LAYERS.map(l => [l, 1])) as Levels, mood = { ...this.mood(d), bar: 0, pass: 0 }, now = d.score.levels(mood), whole = bars >= d.score.bars;
    for (const m of whole && d.score.live?.moods || [{}]) for (let bar = 0; bar < bars; bar++) for (let s = 0; s < d.score.steps; s++) {
      const p: Mood = { ...mood, progress: whole ? 1 : this.progress, ...(whole ? { places: BOARD_MUSIC[d.name]?.places } : null), ...m, bar };
      d.score.play(hands, s, 0, { ...p, chord: this.chords(d, p)[bar], bright: d.bright, step: d.len, on: whole ? all : now });
    }
    if (whole && LANDS_TWO[d.name]) [...NOON_SOUNDS, ...GLINT_SOUNDS].forEach(add); if (whole && LANDS_THREE[d.name]) NIGHT_SOUNDS.forEach(add); if (whole && LANDS_FOUR[d.name]) TALL_SOUNDS.forEach(add); if (whole && LANDS_FIVE[d.name]) AIRY_SOUNDS.forEach(add); if (whole && LANDS_SIX[d.name]) COLD_SOUNDS.forEach(add); if (whole && LANDS_SEVEN[d.name]) PIPED_SOUNDS.forEach(add);
    if (whole && OWN[d.name]) OWN[d.name].sounds.forEach(add); else if (whole && BOARD_MUSIC[d.name]) BOARD_MUSIC[d.name].sounds.forEach(add); else if (whole && d.name in HOUSE_SCORES) [...HOUSE_SOUNDS, ...houseSounds(d.name)].forEach(add); else if (whole && d.score.live) { NOON_SOUNDS.forEach(add); if (d.name === 'hours') HOURS_SOUNDS.forEach(add); }
    return out;
  }

  setMood(progress: number, dawn: number) {
    const p = near(progress || 0, 0, 1), d = this.current;
    // The level began again, so the nest is cold again too.
    const n = near(dawn || 0, 0, 1), cold = (d.warm || d.name === 'hush') && (p < this.progress - 0.01 || n < this.dawn - 0.01);
    this.progress = p; this.dawn = n; if (cold) this.join('nest');
    // Only a level's beginning is ever exactly 0: the hero is on the day side, and Old Vigil is awake again.
    if (!p && !n) { this.side = this.verse = 0; if (this.piece === 'legs' && d.name === 'vigil') this.join('legs'); }
  }
  /** Where the middle of the rolling night is, how far it reaches (0 where there is none) and how many flowers it has passed. Call each frame. */
  setWheel(x: number, r: number, leg: number) {
    const w = this.wheel; if (r <= 0 || Math.abs(x - w.x) > 3) { w.rolls = false; w.rest = 0; } // it began again somewhere else
    w.x = x; w.on = r > 0; w.leg = leg;
  }
  /** Where the hills are in time (State.t), where he is, and the hill nearest to him. Call each frame while the level runs. */
  setLand(t: number, x: number, hill: Solid | null, gap: number, now = this.ctx.currentTime) {
    const l = this.land ??= { t: -1, now: -9, zero: now - t, rate: 1, from: [t, now], again: false, synced: -9, x, hill, gap }; l.x = x; l.hill = hill; l.gap = gap; if (t === l.t) return;
    if (t < l.t) l.again = true; const off = now - t - l.zero; if (t < l.t || Math.abs(off) > 0.25) l.zero += off; else l.zero += off * 0.1;
    // On a machine that can't keep up the hills are slow, and the music slows with them.
    const [t0, n0] = l.from; if (t < t0 || now - n0 > 1.5) l.from = [t, now]; else if (now - n0 > 0.5) { l.rate += (near((t - t0) / (now - n0), 0.5, 1.02) - l.rate) * 0.5; l.from = [t, now]; } l.t = t; l.now = now;
  }
  /** Where the hero is, for the pieces that go by place, and the clock of a level without hills. Call each frame while it runs. */
  setSpot(t: number, x: number, y: number, now = this.ctx.currentTime) { this.y = y; if (!this.current.score.land || this.current.score.round) this.setLand(t, x, null, 99, now); }
  /** The place's own ear has something to tell its score. */
  setCue(n: number) { this.cue = n; }
  private cue = 0;
  /** Starts a long sound that lasts until this is called again, or ends the last one. */
  hold(make: ((k: Kit, t: number) => (t: number) => void) | null, t = this.ctx.currentTime) { if (!make && !this.holding) return; this.holding?.(t); this.key = this.keyAt(t); this.asked = t; this.holding = make && make(this.kit, t); }
  /** Keeps a piece that follows the hills on their time: bar lines and strong beats fall on their whole seconds. Small slips are walked off; after a pause or a new start it joins again at the right beat. */
  private keep(d: Deck, now: number) {
    const l = this.land, { step, bars, steps } = d.score; if (!l || now - l.now > 0.3) return; const time = (at: number) => at - l.zero, wrap = (x: number, n: number) => x - n * Math.round(x / n), all = bars * steps, long = roundOf(d.score), round = Math.round(long / step), pulse = d.score.beat * step;
    // The next strong beat of theirs, for the hills a whole half second, and the place in the music that belongs there.
    const meet = (from: number) => { const at = Math.ceil(time(Math.max(from, now + 0.1)) / pulse - 1e-6) * pulse; return [l.zero + at, Math.round(at / step)]; };
    if (d.hold) { const [at, s] = meet(d.from); d.cut?.(at); d.hold = false; d.step = s % round; d.next = at; d.bar = -1; l.again = false; l.synced = now; return; }
    const off = wrap(time(d.next) - d.step * step, long);
    if ((Math.abs(off) > 0.24 || l.again) && now - l.synced > 0.4) {
      const [at, s] = meet(d.from), near = d.step + (at - d.next) / d.len, to = l.again ? s % round : s + round * Math.round((near - s) / round), n = this.follow(d, d.name, at); this.sigh?.stop(at, 0.5); this.sigh = null;
      n.hold = false; n.step = ((to % all) + all) % all; n.pass = l.again ? 0 : d.pass; l.again = false; l.synced = now; return;
    }
    const most = 0.05 + 0.5 * near(1 - l.rate - 0.02, 0, 0.3); d.len = step / near(l.rate, 0.5, 1) * (1 - near(off * 0.6, -most, most));
  }
  /** The breath in the bass: low bellows that follow the harmony and swell exactly as the nearest hill does, with a purr on the way up and air on the way down. Looked at on every strong beat. */
  private breathe(d: Deck, t: number) {
    const l = this.land, v = l?.hill ? breathAt(l.gap) : 0, hill = l?.hill; let old = this.sigh; if (old && old.until < t + 0.05) old = this.sigh = null;
    if (!hill || v < 0.05 || old?.hill === hill) { if (old && v < 0.05) { old.stop(t, 0.7); this.sigh = null; } return; }
    // The music's own place tells the hills' time, so nothing can lie between them.
    const { step, steps } = d.score, time = d.step * step, from = hillPhase(hill, time + 1e-6), T = hill.period!, up = hill.my!, slow = d.len / step, len = (HILL.out - from) * T * slow, c = this.ctx; if (len < 0.4) return; old?.stop(t, 0.35);
    const big = up > 3, pts = 64, swell = new Float32Array(pts), bright = new Float32Array(pts), g = c.createGain(), end = c.createGain(), f = c.createBiquadFilter(), top = t + Math.max(0, HILL.in - from) * T * slow, out = d.layers.pad.pans[1];
    for (let i = 0; i < pts; i++) { const r = hillRise(hill, time + (i / (pts - 1)) * (len / slow) * 0.999) / up; swell[i] = v * (0.04 + 0.96 * r ** 0.8) * Math.min(1, i / (from > 0.02 ? 6 : 2)) * Math.min(1, (pts - 1 - i) / 3); bright[i] = 210 + (big ? 560 : 400) * r; }
    g.gain.setValueCurveAtTime(swell, t, len); f.type = 'lowpass'; f.Q.value = 0.9; f.frequency.setValueCurveAtTime(bright, t, len); end.gain.value = big ? 0.66 : 0.44; f.connect(g).connect(end).connect(out);
    const purr = c.createGain(), lfo = c.createOscillator(), deep = c.createGain(); lfo.type = 'triangle'; lfo.frequency.value = big ? 15 : 19; deep.gain.setValueAtTime(top > t + 0.1 ? 0.3 : 0, t); if (top > t + 0.1) deep.gain.linearRampToValueAtTime(0, top); lfo.connect(deep).connect(purr.gain); purr.connect(f); lfo.start(t); lfo.stop(t + len + 0.05);
    // Its notes: the root and its octave, never two so close that they beat, and under the deep hill the chord above them too.
    const at = (ch: Chord): number[] => { let m = ch.bass; while (m < 40) m += 12; return big ? [m, m + 12, ...spread(ch, 57, 2)] : [m, m + 12]; }, song = this.chords(d), first = Math.floor(d.step / steps), voices = at(song[first % song.length]).map((_, k) => { const o = c.createOscillator(), a = c.createGain(); o.type = 'sawtooth'; o.detune.value = [0, 0, 5, -5][k]; a.gain.value = [0.62, 0.3, 0.36, 0.36][k]; o.connect(a).connect(purr); o.start(t); o.stop(t + len + 0.05); this.log?.push([t, t + len, true]); return o; });
    for (let b = first; ; b++) { const when = b === first ? t : t + (b * steps - d.step) * d.len; if (when >= t + len) break; at(song[b % song.length]).forEach((m, k) => { if (b === first) voices[k].frequency.setValueAtTime(hz(m), t); else voices[k].frequency.setTargetAtTime(hz(m), when, 0.05); }); }
    const soft = this.bank.noise('soft'); if (soft) { const n = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); n.buffer = soft; n.loop = true; b.type = 'bandpass'; b.Q.value = 0.8; b.frequency.setValueAtTime(420, t); if (top > t + 0.1) b.frequency.linearRampToValueAtTime(760, top); b.frequency.linearRampToValueAtTime(240, t + len); a.gain.setValueAtTime(0.1, t); a.gain.setValueAtTime(0.1, Math.max(t, top)); a.gain.linearRampToValueAtTime(0.5, Math.max(t, top) + 0.3); n.connect(b).connect(a).connect(g); n.start(t, rnd(0, 1)); n.stop(t + len + 0.05); this.log?.push([t, t + len, true]); }
    voices[0].onended = () => end.disconnect();
    this.sigh = { hill, until: t + len, stop: (when, fade) => { const w = Math.max(when, c.currentTime); if (w < t + len) { end.gain.setValueAtTime(end.gain.value, w); end.gain.linearRampToValueAtTime(0, w + fade); } } };
  }
  /** The Dusk Hauler: its clock and the hero's place, sails that are up, and how often the captain has been lit. Call each frame while it runs. */
  setShip(t: number, x: number, sails: number, lit: number, now = this.ctx.currentTime) { const l = this.land; if (l && now - l.now > 0.25) l.from = [t, now]; /* a pause says nothing about how fast the game runs */ this.sails = sails; this.lit = lit; if (!this.current.score.then) this.setLand(t, x, null, 99, now); }
  /** A closing scene with music of its own, `t` seconds in; below 0 once it is over or skipped. That piece (`scene`) begins at once, keeps to that clock, and hands over to the map's. */
  setScene(t: number, now = this.ctx.currentTime, scene = 'hats') {
    const d = this.current, then = SCORES[scene].then!; if (t < 0) { if (d.name === scene && d.step < (d.score.bars - 1) * d.score.steps) this.join(then, now); return; }
    if (this.piece !== then) { this.piece = then; this.land = null; if (this.ready) { this.join(scene, now); this.setLand(t, 0, null, 99, now); return; } const n = this.follow(d, scene, now + 0.06); n.hold = false; }
    if (this.current.name === scene) this.setLand(t, 0, null, 99, now);
  }
  /** His hat is up. From here the beats are counted back from the moment the bell lands, so that it lands on a one: the next one if that fits, else that of a new half of the tune. */
  private toss(d: Deck, t: number) {
    const { steps, bars } = d.score, all = steps * bars, slow = near(this.land && t - this.land.now < 0.3 ? this.land.rate : 1, 0.5, 1), len = cycle(d.heat) / steps / slow, land = t + fuse(d.heat) / slow, from = Math.max(d.next, d.from, t + 0.02), n = Math.max(1, Math.round((land - from) / len));
    let to = d.act === 'wait' ? 0 : Math.ceil(d.step / steps) * steps; if (d.act !== 'wait' && to - d.step !== n && to / steps % 4) to += steps * (4 - to / steps % 4);
    if (to - d.step !== n) d.cut?.(from); d.step = (to - n + all) % all; d.next = from; d.len = (land - from) / n; d.act = 'up';
  }
  /** What the board knows: the stops that are lit, and where he stands. */
  setPlaces(lit: readonly string[], spot: string) { this.places = lit; this.spot = spot; }
  /** The board's small sounds. */
  board(kind: BoardSound, n = 0, t = this.ctx.currentTime) {
    const last = this.boardAt[kind]; if (last !== undefined && t - last < 0.045 && t >= last) return; this.boardAt[kind] = this.asked = t; this.key = this.keyAt(t); const own = BOARD_MUSIC[this.current.name]; if (own?.again === kind) this.current.jump = 0; (own ?? BOARD_MUSIC[this.piece] ?? BOARD_MUSIC.map).effect(this.kit, kind, t, n);
  }
  private boardAt: Partial<Record<string, number>> = {};
  /** The wheel is the beat: twelve faint ticks to a turn, and once a turn the drum rolls. Each falls on the music's next step. */
  private turn(now: number) {
    const w = this.wheel; if (this.progress > 0.2) w.seen = now;
    if (!w.on || !w.rolls || this.current.name !== 'hours') return;
    const k = Math.floor(Math.abs(w.x - w.from) / TWELFTH); if (k === w.mark) return; w.mark = k; const { level, pan } = this.away(now);
    if (k % 12) this.air('tick', this.current.layers.melody.pans[1], this.grid(now), (k % 3 ? 0.17 : 0.27) * level, true, k % 3 ? 0.8 : 0.6); else { const t = this.grid(now, 2), m = this.skin(); this.rub(m, m + 5, t, this.current.len * 9, 1.15 * level, pan); }
  }
  /** Outside it, the drum goes on without the hero: fainter, and off to the right. */
  private away(now: number) { const k = near((now - this.wheel.seen) / 3, 0, 1); return { level: 1 - 0.6 * k, pan: 0.75 * k }; }
  /** The drum is tuned to the bass. */
  private skin() { let m = this.current.chord.bass; while (m < 38) m += 12; return m; }
  /** The next moment after t that falls on one of the music's steps, or on every second one. */
  private grid(t: number, every = 1) {
    const d = this.current; if (d.next < t || d.from > t) return t; let n = Math.floor((d.next - t) / d.len); if (every > 1) while (n > 0 && (d.step - n) % every) n--;
    return d.next - n * d.len;
  }
  /** Overall volume, always reached by a short fade. */
  fade(level: number, t = this.ctx.currentTime, tau = 0.06) { const g = this.master.gain; g.cancelScheduledValues(t); g.setTargetAtTime(level, t, tau); }
  setPaused(p: boolean, t = this.ctx.currentTime) {
    if (p) this.hold(null, t);
    this.music.gain.cancelScheduledValues(t); this.music.gain.setTargetAtTime(p ? 0.36 : 0.8, t, 0.15);
    this.shade.frequency.cancelScheduledValues(t); this.shade.frequency.setTargetAtTime(p ? 900 : 18000, t, 0.12);
  }

  // ---- changing piece ----
  private get current() { return this.decks[this.decks.length - 1]; }
  /** Move to another piece. The new one begins on its first bar at the old one's next bar line, or its next beat if that is over a second away. */
  setPiece(id: string, now = this.ctx.currentTime) {
    const name = SCORES[id] && !SCORES[id].then ? id : 'orchard';
    if (name === this.piece) return;
    if (this.land && (name === 'sorting' || name === 'fall')) { this.land.x = 0; this.y = 0; } // both begin at the left
    this.side = 0; if (this.piece === 'vigil' && name === 'legs' && this.current.heat > 2) { this.piece = name; return; } // he sleeps: the lullaby goes on
    const relief = this.piece === 'boss' && name === 'nest' && Math.abs(now - this.calmAt) < 2;
    this.piece = name; this.join(relief ? 'hush' : name, now, relief ? this.calmAt : undefined);
  }
  /** The moment, at least `least` seconds away, when the playing piece can best be left. */
  private leaveAt(d: Deck, now: number, least: number) {
    const soon = now + least, bar = d.len * d.score.steps, beat = d.len * d.score.beat;
    if (d.next < now) return soon; // the page stalled and it has fallen silent
    let t = d.barAt; while (t - bar >= soon) t -= bar; while (t < soon) t += bar;
    while (t - now > 1 && t - beat >= soon) t -= beat;
    return t;
  }
  private join(name: string, now = this.ctx.currentTime, at?: number) {
    let old = this.current;
    if (this.ready) { // nothing has sounded yet
      this.decks.pop(); old.out.disconnect(); const d = this.deck(name, now + 0.05); d.out.gain.setValueAtTime(1, now); this.ready = this.wants(d, 4); this.bank.want(this.wants(d)); this.bank.want(this.ready); return;
    }
    let t = 0;
    if (this.decks.length > 1 && old.from > now + 0.03) { // one was about to enter: it never does, and the same moment is used
      this.decks.pop(); t = old.from; old.out.disconnect(); old = this.current;
      if (old.name === name && !old.warm) { this.stay(old, now); return; }
      old.out.gain.cancelScheduledValues(now); old.out.gain.setValueAtTime(this.gainAt(old, now), now);
    }
    if (at !== undefined && at > now + 0.03) t = at;
    if (!t) t = this.leaveAt(old, now, 0.24);
    this.follow(old, name, t);
  }
  /** Fade `old` out from t and start `name` there. */
  private follow(old: Deck, name: string, t: number): Deck {
    const g = old.out.gain, v = this.gainAt(old, t); g.cancelScheduledValues(t); g.linearRampToValueAtTime(v, t); g.linearRampToValueAtTime(0, t + FADE); old.to = t;
    const d = this.deck(name, t), n = d.out.gain; n.setValueAtTime(0, t - 0.015); n.linearRampToValueAtTime(ENTER_AT, t - 0.002); n.linearRampToValueAtTime(1, t + ENTER);
    if (old.score.then === name && old.name === 'hush') { d.warm = d.bright = true; }
    if (this.lazy) { this.bank.want(this.wants(d)); this.bank.want(this.wants(d, 3)); }
    return d;
  }
  /** Changed its mind before leaving. */
  private stay(d: Deck, now: number) { const g = d.out.gain; g.cancelScheduledValues(now); g.setValueAtTime(this.gainAt(d, now), now); g.linearRampToValueAtTime(1, now + 0.2); d.to = Infinity; }
  private gainAt(d: Deck, t: number) {
    const v = d.joined ? (t < d.from ? 0 : near(ENTER_AT + (1 - ENTER_AT) * (t - d.from) / ENTER, 0, 1)) : 1;
    return t > d.to ? v * near(1 - (t - d.to) / FADE, 0, 1) : v;
  }

  /** Write music up to `until`. Call often with a little lookahead. */
  schedule(until: number, now = this.ctx.currentTime) {
    if (this.ready) { const d = this.current; d.next = d.from = d.barAt = now + 0.1; return; }
    if (this.decks.length > 1) this.decks = this.decks.filter(d => { const live = d.to + FADE + 0.05 > now; if (!live) d.out.disconnect(); return live; });
    if (this.current.score.land) this.keep(this.current, now);
    for (const d of this.decks) if (d.score.live) this.settle(d, d.score.live.slow ?? (d.score.land ? 0.4 : 0.16), now);
    const top = this.current, open = top.score.live ? top.score.live.room(this.mood(top)) : 1;
    if (Math.abs(open - this.echoes) > 0.01) { this.echoes = open; this.musicSend.gain.setTargetAtTime(0.9 * open, now, 0.2); }
    for (let i = 0; i < this.decks.length; i++) this.run(this.decks[i], until, now);
    this.turn(now);
  }
  private run(d: Deck, until: number, now: number) {
    const { steps } = d.score;
    if (d.next < now) { // the page stalled: pick up at the next bar rather than cramming in what was missed
      if (d.step % steps) d.step += steps - d.step % steps;
      d.next = now + 0.05;
    }
    while (d.next < until && d.next < d.to - 0.01) {
      if (d.hold) { this.startBar(d, d.next); d.next += steps * d.len; continue; }
      if (d.jump >= 0 && d.step % d.score.beat === 0) { d.cut?.(d.next); d.step = d.jump * steps; d.jump = -1; }
      if (d.step % steps === 0 || d.bar < 0) { if (d.score.then && d.step >= d.score.bars * steps) { this.follow(d, d.score.then, d.next); return; } this.startBar(d, d.next); }
      const p = d.score, s = d.step % steps; if (p.land && s % 6 === 0) this.breathe(d, d.next);
      p.play(d.hands, s, d.next, { ...this.mood(d), chord: d.chord, bright: d.bright, step: d.len, on: d.on });
      d.step++; d.next += d.len;
    }
  }
  private chords(d: Deck, p = this.mood(d)): Chord[] { return d.score.harmony?.(p) ?? (d.bright && d.score.dawn || d.score.dusk); }

  private startBar(d: Deck, t: number) {
    if (d.name === 'hours') d.heat = this.wheel.leg;
    const { score } = d, bright = !!score.dawn && (this.dawn > 0.5 || d.warm), first = d.bar < 0;
    if (bright !== d.bright) { d.bright = bright; d.step = score.land ? d.step % Math.round(roundOf(score) / score.step) : 0; d.pass = 0; }
    // Out of the held breath, home: to the like bar of the last strain, so that nothing leaves its beat.
    const held = score.held?.(this.mood(d)) ?? null; if (d.still && !held && score.home !== undefined) { const n = roundOf(score) / (score.step * score.steps); d.step = (score.home + Math.floor(d.step / score.steps) % n) * score.steps + d.step % score.steps; } d.still = !!held;
    if (d.step >= score.bars * score.steps) { d.step = 0; d.pass++; }
    if (d.act === 'up') d.act = 'go'; // the bell has landed
    d.bar = Math.floor(d.step / score.steps); d.barAt = t; d.len = score.step * (score.pace?.(this.mood(d)) ?? 1); d.chord = held ?? this.chords(d)[d.bar];
    if (d.slow > -9) d.slow--;
    const to = score.levels(this.mood(d)), bar = d.len * score.steps;
    if (!score.live) for (const name of LAYERS) {
      const l = d.layers[name]; if (l.now === to[name]) continue;
      if (first && d.joined) l.gain.gain.setValueAtTime(to[name], Math.max(0, t - 0.02));
      else { l.gain.gain.setValueAtTime(l.now, t); l.gain.gain.linearRampToValueAtTime(to[name], t + bar * 0.98); }
      l.now = d.on[name] = to[name];
    }
    this.pad(d, t, bar - (d.step % score.steps) * d.len);
    if (d.name === 'hours' && this.wheel.on && !this.wheel.rolls) { // at rest it rocks: to for a bar, fro for a bar, settling
      const n = this.wheel.rest++, { level, pan } = this.away(t), m = this.skin(), v = (0.75 + 0.4 * 0.75 ** n) * level; if (!n) { /* the last roll is still dying away */ } else if (n % 2) this.rub(m + 2, m, t, bar * 0.95, v * 0.8, pan); else this.rub(m, m + 3, t, bar * 0.95, v, pan);
    }
  }

  private pad(d: Deck, t: number, bar: number) {
    const c = this.ctx, { low, count, attack, release, level } = d.score.pad, out = c.createGain(), f = c.createBiquadFilter(), end = t + bar + release;
    f.type = 'lowpass'; f.Q.value = 0.4;
    const open = 620 + 500 * this.progress + 900 * this.dawn;
    f.frequency.setValueAtTime(open * 0.7, t); f.frequency.linearRampToValueAtTime(open * 1.15, t + bar * 0.6); f.frequency.linearRampToValueAtTime(open * 0.7, end);
    const g = out.gain; g.setValueAtTime(0, t); g.linearRampToValueAtTime(level, t + attack); g.setValueAtTime(level, t + bar); g.linearRampToValueAtTime(0, end);
    f.connect(out).connect(d.layers.pad.pans[1]);
    // One side of each detuned pair leans left and the other right.
    const lean = [-1, 1].map(p => { if (!c.createStereoPanner) return f as AudioNode; const n = c.createStereoPanner(); n.pan.value = p * 0.8; n.connect(f); return n; });
    // Each pitch class sits in the same octave every time, so voices move by the smallest step.
    const notes = spread(d.chord, low, count); if (this.dawn > 0.5) notes.push(notes[0] + 12);
    let last: OscillatorNode | null = null;
    for (const m of notes) for (const side of [-1, 1]) {
      const o = c.createOscillator(); o.setPeriodicWave(this.padWave); o.frequency.value = hz(m); o.detune.value = side * rnd(4, 7);
      o.connect(lean[side < 0 ? 0 : 1]); o.start(t); o.stop(end + 0.02); last = o; this.log?.push([t, end, true]);
    }
    if (last) last.onended = () => out.disconnect();
    // The straight line it is on at `at` is kept as far as that, so nothing jumps.
    if (d.score.live || BOARD_MUSIC[d.name]) d.cut = at => {
      if (at >= t + bar) return; d.cut = null; const v = level * near((at - t) / attack, 0, 1);
      g.cancelScheduledValues(Math.max(at, t)); if (at <= t) { g.setValueAtTime(0, t); return; }
      if (at < t + attack) g.linearRampToValueAtTime(v, at); else g.setValueAtTime(v, at); g.linearRampToValueAtTime(0, at + 0.5);
    };
  }

  /** Counter-melody: a breathy, reed-like sustained voice. */
  private reed(m: number, to: AudioNode, t: number, len: number) {
    const c = this.ctx, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(), end = t + len + 0.35;
    o.type = 'triangle'; o.frequency.value = hz(m); this.vibrato.connect(o.detune);
    f.type = 'lowpass'; f.frequency.value = 1500; f.Q.value = 0.3;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.34, t + 0.16); g.gain.setValueAtTime(0.34, t + len * 0.8); g.gain.linearRampToValueAtTime(0, end);
    o.connect(f).connect(g).connect(to); o.start(t); o.stop(end + 0.02);
    o.onended = () => { this.vibrato.disconnect(o.detune); g.disconnect(); };
    this.log?.push([t, end, true]);
  }
  /** The other sustained instruments. */
  private wind(kind: WindName, m: number, to: AudioNode, t: number, len: number, level = 1) {
    const c = this.ctx, w = WINDS[kind], f = c.createBiquadFilter(), g = c.createGain(), end = t + len + w.release, top = w.level * level, up = Math.min(w.attack, len * 0.6);
    f.type = 'lowpass'; f.frequency.value = w.cutoff; f.Q.value = 0.3;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(top, t + up); g.gain.linearRampToValueAtTime(top * 0.82, t + Math.max(up, len * 0.85) + 0.001); g.gain.linearRampToValueAtTime(0, end);
    f.connect(g).connect(to);
    const all = (w.pair ? [-7, 7] : [0]).map(d => {
      const o = c.createOscillator(); o.setPeriodicWave(this.waves[kind]); o.frequency.value = hz(m); o.detune.value = d; this.vibrato.connect(o.detune);
      if (w.scoop) { o.frequency.setValueAtTime(hz(m - 2), t); o.frequency.exponentialRampToValueAtTime(hz(m), t + Math.min(0.17, len * 0.4)); }
      if (w.air) { o.frequency.setValueAtTime(hz(m - 1), t); o.frequency.exponentialRampToValueAtTime(hz(m), t + 0.05); }
      o.connect(f); o.start(t); o.stop(end + 0.02); this.log?.push([t, end, true]); return o;
    });
    const soft = w.air ? this.bank.noise('soft') : null;
    if (soft && w.air) {
      const n = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); n.buffer = soft; b.type = 'bandpass'; b.frequency.value = hz(m) * 1.5; b.Q.value = 1.6; a.gain.value = w.air;
      n.connect(b).connect(a).connect(g); n.start(t, rnd(0, 0.8)); n.stop(Math.min(end, t + 1) + 0.01); this.log?.push([t, end, true]);
    }
    all[0].onended = () => { for (const o of all) this.vibrato.disconnect(o.detune); g.disconnect(); };
  }

  /** A hand dragged over the skin of a low drum: a note that sticks and slips, faster in the middle, with the breath of the palm on it. Part of the music, so it fades and dims with it. */
  private rub(from: number, to: number, t: number, len: number, level: number, pan = 0) {
    const c = this.ctx, o = c.createOscillator(), low = c.createOscillator(), body = c.createBiquadFilter(), slip = c.createGain(), lfo = c.createOscillator(), deep = c.createGain(), g = c.createGain(), mid = t + len * 0.45, end = t + len, air = this.bank.noise('soft');
    o.type = 'sawtooth'; for (const [k, up] of [[o, 0], [low, 12]] as const) { k.frequency.setValueAtTime(hz(from + up), t); k.frequency.exponentialRampToValueAtTime(hz(to + up), mid); k.frequency.exponentialRampToValueAtTime(hz(from + up), end); }
    body.type = 'bandpass'; body.Q.value = 0.8; body.frequency.setValueAtTime(150, t); body.frequency.linearRampToValueAtTime(330, mid); body.frequency.linearRampToValueAtTime(150, end);
    lfo.type = 'triangle'; lfo.frequency.setValueAtTime(8, t); lfo.frequency.linearRampToValueAtTime(17, mid); lfo.frequency.linearRampToValueAtTime(6, end); slip.gain.value = 0.6; deep.gain.value = 0.4; lfo.connect(deep).connect(slip.gain);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.42 * level, mid); g.gain.linearRampToValueAtTime(0, end);
    const soft = c.createGain(); soft.gain.value = 0.35; o.connect(body).connect(slip); low.connect(soft).connect(slip); slip.connect(g);
    let to2: AudioNode = this.music; if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; p.connect(this.music); to2 = p; } g.connect(to2);
    if (air) { const n = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain(); n.buffer = air; n.loop = true; f.type = 'bandpass'; f.Q.value = 0.7; f.frequency.value = 480; a.gain.value = 0.7; n.connect(f).connect(a).connect(slip); n.start(t, rnd(0, 1)); n.stop(end + 0.02); }
    for (const k of [o, low, lfo]) { k.start(t); k.stop(end + 0.02); } o.onended = () => { g.disconnect(); if (to2 !== this.music) to2.disconnect(); }; this.log?.push([t, end, true], [t, end, true]);
  }

  // ---- voices ----
  private buffer(buffer: AudioBuffer | null, to: AudioNode, t: number, level: number, music: boolean, rate = 1, len = 0) {
    if (!buffer) return;
    const c = this.ctx, src = c.createBufferSource(), g = c.createGain(), full = buffer.duration / rate, dur = len ? Math.min(len, full) : full;
    src.buffer = buffer; src.playbackRate.value = rate; g.gain.setValueAtTime(level, t);
    if (dur < full) { const r = Math.min(0.09, dur * 0.4); g.gain.setValueAtTime(level, t + dur - r); g.gain.linearRampToValueAtTime(0, t + dur); }
    src.connect(g).connect(to); src.start(t); src.stop(t + dur + 0.01); src.onended = () => g.disconnect();
    this.log?.push([t, t + dur, music]);
    if (!music) this.track(t, t + dur, g.gain);
  }
  private tine(name: TineName, m: number, to: AudioNode, t: number, level: number, music = false, len = 0) {
    const b = this.bank.tine(name, m); if (b) this.buffer(b.buffer, to, t, level, music, b.rate, len);
  }
  private air(kind: NoiseName, to: AudioNode, t: number, level: number, music: boolean, rate = 1) { this.buffer(this.bank.noise(kind), to, t, level, music, rate); }
  private track(start: number, end: number, gain: AudioParam) {
    const t = this.asked; // when the effect was asked for: a flourish also books notes further ahead
    this.effects = this.effects.filter(v => v.end > t); this.effects.push({ start, end, gain, entry: this.log?.[this.log.length - 1] });
    // Count what is sounding now, not notes a flourish has booked for later, so a long fanfare never cuts itself.
    let sounding = 0; for (const v of this.effects) if (v.start <= t + 0.05) sounding++;
    for (; sounding > MAX_EFFECT_VOICES; sounding--) {
      const old = this.effects.splice(this.effects.findIndex(v => v.start <= t + 0.05), 1)[0];
      if (old.gain.cancelAndHoldAtTime) old.gain.cancelAndHoldAtTime(t); else old.gain.cancelScheduledValues(t);
      old.gain.setTargetAtTime(0, t, 0.02); if (old.entry) old.entry[1] = Math.max(old.entry[0], t + 0.1);
    }
  }

  /** A note for effects. */
  private note(name: TineName, m: number, t: number, level: number, len = 0) { this.tine(name, m + this.key, this.bus ?? this.fx, t, level * rnd(0.92, 1.06), false, len); }
  /** Sustained effect tone with a smooth swell and an optional glide. */
  private tone(from: number, to: number, t: number, attack: number, len: number, level: number, type: OscillatorType = 'sine', cutoff = 2400) {
    from += this.key; to += this.key;
    const c = this.ctx, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(hz(from), t); if (to !== from) o.frequency.exponentialRampToValueAtTime(hz(to), t + len * 0.8);
    o.detune.value = rnd(-5, 5); f.type = 'lowpass'; f.frequency.value = cutoff; f.Q.value = 0.3;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level, t + attack); g.gain.setTargetAtTime(0, t + attack, (len - attack) / 5); g.gain.linearRampToValueAtTime(0, t + len + 0.05);
    o.connect(f).connect(g).connect(this.bus ?? this.fx); o.start(t); o.stop(t + len + 0.08); o.onended = () => g.disconnect();
    this.log?.push([t, t + len, false]); this.track(t, t + len, g.gain);
  }
  private held(from: number, to: number, t: number, attack: number, len: number, level: number, type: OscillatorType, cutoff: number, [a, z, v]: readonly [number, number, number]) {
    const c = this.ctx, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(), end = c.createGain(), air = this.bank.noise('soft'), stop = t + len; from += this.key; to += this.key;
    o.type = type; o.frequency.setValueAtTime(hz(from), t); o.frequency.exponentialRampToValueAtTime(hz(to), stop); f.type = 'lowpass'; f.frequency.value = cutoff; f.Q.value = 0.3; o.connect(f).connect(g);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level, t + attack); g.gain.linearRampToValueAtTime(level * 0.8, t + Math.max(attack, len * 0.6)); g.gain.linearRampToValueAtTime(0, stop); g.connect(end).connect(this.fx); const all: AudioScheduledSourceNode[] = [o];
    if (air) { const n = c.createBufferSource(), b = c.createBiquadFilter(), k = c.createGain(); n.buffer = air; n.loop = true; b.type = 'bandpass'; b.Q.value = 0.8; b.frequency.setValueAtTime(a, t); b.frequency.exponentialRampToValueAtTime(z, stop); k.gain.value = v / level; n.connect(b).connect(k).connect(g); all.push(n); }
    for (const n of all) { n.start(t); n.stop(stop + 0.02); } o.onended = () => end.disconnect(); this.log?.push([t, stop, false]); this.track(t, stop, g.gain);
    return (at: number) => { const w = Math.max(at, c.currentTime); if (w >= stop) return; end.gain.setValueAtTime(1, w); end.gain.linearRampToValueAtTime(0, w + 0.22); for (const n of all) n.stop(Math.max(t, w) + 0.25); };
  }
  /** Filtered air that sweeps between three centre frequencies. */
  private whoosh(a: number, b: number, z: number, t: number, len: number, level: number, q = 0.8) {
    const air = this.bank.noise('soft'); if (!air) return;
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), mid = t + len * 0.35;
    s.buffer = air; f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(a, t); f.frequency.exponentialRampToValueAtTime(b, mid); f.frequency.exponentialRampToValueAtTime(z, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level, mid); g.gain.linearRampToValueAtTime(0, t + len);
    s.connect(f).connect(g).connect(this.bus ?? this.fx); s.start(t, rnd(0, Math.max(0, 1.9 - len))); s.stop(t + len + 0.02); s.onended = () => g.disconnect();
    this.log?.push([t, t + len, false]); this.track(t, t + len, g.gain);
  }
  /** Where effects go when they come from one side; a few fixed places are enough. */
  private bus: AudioNode | null = null; private sides: Record<number, AudioNode> = {};
  private aside(x: number): AudioNode { const k = Math.round(near(x * 1.4, -0.75, 0.75) * 4) / 4; if (!k || !this.ctx.createStereoPanner) return this.fx; if (!this.sides[k]) { const p = this.ctx.createStereoPanner(); p.pan.value = k; p.connect(this.fx); this.sides[k] = p; } return this.sides[k]; }
  private hush(level: number, hold: number, t: number) {
    const g = this.duck.gain; g.cancelScheduledValues(t); g.setTargetAtTime(level, t, 0.06); g.setTargetAtTime(1, t + hold, 0.5);
  }

  /** Things the music must know even while muted. Call before `effect`. */
  tell(type: Effect, t = this.ctx.currentTime, index?: number) {
    const d = this.current;
    if (type === 'boss-hit' && d.name === 'boss') d.heat++;
    if (d.name === 'tallow') {
      if (type === 'boss-aim') this.toss(d, t); else if (type === 'hat') d.act = 'go';
      else if (type === 'boss-hit' && d.heat < 3) { // a breath, and on in the next key: alight he only hops, and the third time he walks
        this.lit = ++d.heat; d.cut?.(t + 0.05); d.next = Math.max(d.next, t + (d.heat < 3 ? 0.55 : 1.1)); d.barAt = d.next; d.act = d.heat < 3 ? 'lit' : 'go'; d.step = d.heat < 3 ? 8 * d.score.steps : 0; d.len = d.score.step * d.score.pace!(this.mood(d));
      }
    }
    if (type === 'boss-calm') this.calmAt = d.name === 'boss' && !this.ready ? this.leaveAt(d, t, 0.6) : d.name === 'vigil' ? d.next : t + 1;
    // World 2. Without an index a crossing simply changes sides; returning to a post is always by day.
    if (type === 'cross') { this.side = index ?? 1 - this.side; if (d.score.live) this.settle(d, 0.02, t); }
    if (type === 'respawn') this.side = 0;
    if (type === 'roll' || type === 'rest' || type === 'respawn') { const w = this.wheel; w.rolls = type === 'roll'; w.from = w.x; w.mark = w.rest = 0; }
    if ((type === 'bloom' || type === 'wake') && d.name === 'legs') { d.slow = 4; d.jump = this.verse++ % 4 * 4; }
    if (type === 'boss-wake') { this.touches = 0; for (const k of this.decks) if (k.name === 'vigil') k.heat = 0; }
    if (type === 'boss-hit' && d.name === 'vigil' && this.touches < 3) {
      // Everything stops for a breath, then the lullaby begins again, slower.
      d.heat = ++this.touches; d.cut?.(t + 0.05); d.next = Math.max(d.next, t + (d.heat < 3 ? 1.2 : 2.3)); d.barAt = d.next; d.step = d.pass = 0; d.jump = -1; d.len = d.score.step * d.score.pace!(this.mood(d));
    }
  }
  /** Which key effects should be in at `t`. */
  private keyAt(t: number) { const key = (d: Deck) => d.score.key + (d.score.lift?.(d.heat) ?? 0); let k = key(this.decks[0]); for (const d of this.decks) if (d.from <= t) k = key(d); return k; }

  /** `world` 2 has its own sounds for some events. `row`: which bounce in a row this is, from 1; 0 if it is none. */
  effect(type: Effect, t = this.ctx.currentTime, index = 0, world = 1, row = 0, x?: number) {
    const gap = type === 'open' || type === 'inhale' || type === 'exhale' ? 0 : type === 'mote' ? 0.02 : 0.045, last = this.lastAt[type];
    if (last !== undefined && t - last < gap && t >= last) return;
    this.lastAt[type] = this.asked = t; this.key = this.keyAt(t); if (type === 'win' && this.current.name === 'hauler') this.key = this.current.score.key; // the captain's last chord leads into this one
    if (kitEffect(this.kit, type, t, row)) return;
    if (OWN[this.current.name]) { const far = x === undefined ? 0 : (x - (this.land?.x ?? x)) / HILL.hear; if (far) this.bus = this.aside(far); const all = OWN[this.current.name].effect(this.kit, type, t, row, Math.abs(far), index); this.bus = null; if (all) return; }
    if (world === 2 && noonEffect(this.kit, type as GameEvent['type'], t, index, row)) return;
    if (world < 3 && glintEffect(this.kit, type, t, row, index, x === undefined ? 0 : Math.abs(x - (this.land?.x ?? x)) / HILL.hear)) return;
    if (world === 3 && nightEffect(this.kit, type, t, row, index)) return;
    if (world === 4 && tallEffect(this.kit, type, t, row, index, x === undefined ? 0 : Math.abs(x - (this.land?.x ?? x)) / HILL.hear)) return;
    if (world === 5 && airyEffect(this.kit, type, t, row, index, x === undefined ? 0 : Math.abs(x - (this.land?.x ?? x)) / HILL.hear)) return;
    if (world === 8 && duskEffect(this.kit, type, t, row, index, x === undefined ? 0 : Math.abs(x - (this.land?.x ?? x)) / HILL.hear)) return;
    if (world === 7 && pipedEffect(this.kit, type, t, row, index, x === undefined ? 0 : Math.abs(x - (this.land?.x ?? x)) / HILL.hear)) return;
    if (world === 6 && coldEffect(this.kit, type, t, row, index, x === undefined ? 0 : Math.abs(x - (this.land?.x ?? x)) / HILL.hear)) return;
    if (this.current.name in HOUSE_SCORES && houseEffect(this.kit, type, t, index, row)) return;
    const v = rnd(0.9, 1.08);
    switch (type) {
      case 'jump': {
        const m = penta([-3, -2, 0][Math.floor(Math.random() * 3)]);
        this.note('kalimba', m, t, 0.2, 0.5); this.tone(m - 12, m - 5, t, 0.012, 0.16, 0.13 * v, 'triangle', 1400); this.whoosh(700, 1500, 1100, t, 0.14, 0.12); break;
      }
      case 'land':
        this.buffer(this.bank.drum(45), this.fx, t, 0.24 * v, false, rnd(0.95, 1.05), 0.25); this.whoosh(500, 900, 400, t, 0.12, 0.16); break;
      case 'dash':
        this.whoosh(320, 1700, 420, t, 0.42, 0.62 * v, 0.9); this.whoosh(160, 420, 180, t, 0.5, 0.45, 0.7);
        this.tone(50, 62, t, 0.05, 0.4, 0.2, 'triangle', 900); this.note('kalimba', penta(-1 + Math.floor(rnd(0, 2))), t + 0.03, 0.18); break;
      case 'mote': {
        this.chain = t - this.chainAt < 0.75 ? this.chain + 1 : 0; this.chainAt = t;
        // Up the scale for a dozen, then a turning figure at the top.
        const n = this.chain < 12 ? this.chain : 9 + [0, 2, 1, 3][this.chain % 4], m = penta(n);
        this.note('glass', m, t, 0.42, 1.3); this.note('kalimba', m, t, 0.24, 0.8); this.note('glass', penta(n + 2), t + 0.055, 0.14, 0.9); break;
      }
      case 'bloom': {
        const shapes = [[50, 57, 62, 66, 69, 76], [47, 54, 62, 66, 69, 74], [50, 57, 64, 66, 71, 74], [54, 57, 62, 64, 69, 78]], s = shapes[this.blooms++ % shapes.length];
        this.hush(0.6, 1.3, t);
        s.forEach((m, k) => this.tone(m, m, t + k * 0.03, 0.34 + k * 0.03, 2.2, k ? 0.085 : 0.15, 'triangle', 900 + k * 260));
        s.slice(1).forEach((m, k) => this.note(k % 2 ? 'glass' : 'kalimba', m + 12, t + 0.07 + k * 0.075, 0.24 + k * 0.02));
        this.note('glass', s[5] + 24 > 100 ? s[5] + 12 : s[5] + 24, t + 0.5, 0.12); this.whoosh(500, 3200, 1500, t, 1.1, 0.12, 0.6); break;
      }
      case 'relic':
        this.hush(0.42, 1.6, t);
        // Two small turns upward, then a long open fifth.
        ([['F#5', 0], ['A5', 0.11], ['E5', 0.22], ['B5', 0.33], ['A5', 0.5], ['E6', 0.64]] as const).forEach(([n, at], k) => { this.note('kalimba', midi(n), t + at, 0.42 + k * 0.02); this.note('glass', midi(n) + (k > 3 ? 12 : 0), t + at, 0.18); });
        for (const m of [50, 57, 64, 69]) this.tone(m, m, t + 0.5, 0.25, 1.9, 0.09, 'triangle', 1300);
        break;
      case 'hook': // Brass on brass, and the line above it answers.
        this.hush(0.4, 1.8, t); this.note('kalimba', midi('D5'), t, 0.5); this.note('glass', midi('A6'), t + 0.02, 0.2);
        (['A4', 'D5', 'E5', 'A5', 'B5', 'E6', 'A6'] as const).forEach((n, k) => { this.note('kalimba', midi(n), t + 0.16 + k * 0.1, 0.4); this.note('glass', midi(n) + (k > 4 ? 0 : 12), t + 0.18 + k * 0.1, 0.15); });
        for (const m of [45, 57, 64, 71]) this.tone(m, m, t + 0.6, 0.3, 2.2, 0.08, 'triangle', 1200); break;
      case 'behind': // Through the paper, and everything is further off.
        this.hush(0.5, 1.2, t); this.whoosh(1500, 260, 180, t, 0.6, 0.34, 0.7); this.tone(62, 45, t, 0.01, 0.4, 0.2, 'triangle', 900); this.note('kalimba', midi('A4'), t + 0.3, 0.26); this.note('kalimba', midi('D5'), t + 0.42, 0.26); break;
      case 'front': this.whoosh(300, 1500, 700, t, 0.35, 0.2, 0.6); this.note('kalimba', midi('A4'), t + 0.05, 0.22); break;
      case 'secret': // A latch, and a room nobody has aired.
        this.hush(0.4, 1.2, t); this.note('block', midi('D4'), t, 0.4); this.whoosh(260, 900, 420, t + 0.06, 0.7, 0.26, 0.6); (['D5', 'E5', 'A5', 'B5'] as const).forEach((n, k) => this.note('kalimba', midi(n), t + 0.14 + k * 0.11, 0.34)); break;
      case 'post':
        this.hush(0.75, 0.6, t); this.whoosh(1800, 2800, 700, t, 0.3, 0.16, 0.7);
        this.note('kalimba', midi('A4'), t + 0.05, 0.4); this.note('glass', midi('E5'), t + 0.19, 0.38); this.note('kalimba', midi('F#5'), t + 0.33, 0.32);
        for (const m of [50, 57, 66]) this.tone(m, m, t + 0.05, 0.22, 1.3, 0.08, 'triangle', 1100); break;
      case 'stomp':
        this.buffer(this.bank.drum(50), this.fx, t, 0.6 * v, false, rnd(0.97, 1.03)); this.tone(57, 69, t, 0.01, 0.24, 0.24, 'triangle', 1500);
        this.note('kalimba', penta(Math.floor(rnd(1, 4))), t + 0.05, 0.3, 0.9); this.whoosh(900, 1500, 500, t, 0.22, 0.24); break;
      case 'burst':
        this.buffer(this.bank.drum(45), this.fx, t, 0.5 * v, false);
        for (let k = 0; k < 6; k++) this.air('brush', this.fx, t + k * 0.034 + rnd(0, 0.02), 0.34 * 0.82 ** k, false, rnd(0.6, 1.5));
        [0, 2, 4].forEach((n, k) => this.note('pluck', penta(n), t + 0.04 + k * 0.05, 0.26, 0.9)); break;
      case 'hurt':
        this.hush(0.55, 0.45, t); this.tone(66, 62, t, 0.015, 0.3, 0.26, 'triangle', 900); this.tone(59, 57, t + 0.13, 0.02, 0.45, 0.28, 'triangle', 800);
        this.buffer(this.bank.drum(38), this.fx, t, 0.5 * v, false); break;
      case 'fall':
        this.hush(0.55, 0.8, t); this.tone(69, 50, t, 0.05, 0.85, 0.22, 'sine', 1200);
        ['A4', 'F#4', 'E4', 'B3'].forEach((n, k) => this.note('pluck', midi(n), t + k * 0.12, 0.34 - k * 0.04)); this.whoosh(900, 500, 200, t, 0.8, 0.2, 0.6); break;
      case 'drum': {
        const m = [50, 54, 57][Math.abs(index) % 3];
        this.buffer(this.bank.drum(m), this.fx, t, 0.95 * v, false, 2 ** (this.key / 12)); this.buffer(this.bank.drum(38), this.fx, t, 0.4, false);
        this.tone(m, m + 12, t, 0.015, 0.36, 0.2, 'triangle', 1200); this.note('kalimba', m + 24, t + 0.07, 0.3); this.note('kalimba', m + 31 === 81 || m + 31 === 88 ? m + 31 : m + 36, t + 0.15, 0.22); break;
      }
      case 'spring': case 'topple': case 'upright': case 'cock': case 'tread': stamperEffect(this.kit, type, t, row, 0); break;
      case 'power': {
        this.hush(0.3, 2.3, t); this.whoosh(200, 1800, 500, t, 1.1, 0.34);
        const run = ['D4', 'A4', 'B4', 'F#5', 'E5', 'B5', 'A5'];
        run.forEach((n, k) => { this.note('kalimba', midi(n), t + 0.12 * k, 0.36 + k * 0.03); if (k % 2) this.note('pluck', midi(n) - 12, t + 0.12 * k, 0.24); });
        this.buffer(this.bank.drum(38), this.fx, t + 0.9, 0.7, false); this.buffer(this.bank.drum(50), this.fx, t + 0.9, 0.5, false);
        for (const m of [38, 50, 57, 62, 66, 76]) this.tone(m, m, t + 0.82, 0.12, 2, 0.095, 'triangle', 1800);
        this.note('glass', midi('F#6'), t + 0.9, 0.36); this.note('glass', midi('E6'), t + 1.14, 0.26); this.note('glass', midi('A6'), t + 1.38, 0.24); break;
      }
      case 'win': {
        this.hush(0.16, 4.2, t);
        // The opening tune, turned to major and finally allowed to rise home.
        ([['B4', 0], ['F#5', 0.42], ['E5', 0.7], ['A5', 1.12], ['B5', 1.54], ['F#5', 1.82], ['A5', 2.1], ['D6', 2.52]] as const).forEach(([n, at]) => {
          this.note('kalimba', midi(n), t + at, 0.5); this.note('glass', midi(n), t + at, 0.22); this.note('pluck', midi(n) - 12, t + at, 0.24);
        });
        for (const m of [43, 50, 59, 62, 69]) this.tone(m, m, t, 0.25, 1.35, 0.1, 'triangle', 1300);
        for (const m of [45, 52, 57, 61, 64]) this.tone(m, m, t + 1.12, 0.2, 1.6, 0.1, 'triangle', 1500);
        for (const m of [38, 50, 57, 62, 66, 69]) this.tone(m, m, t + 2.5, 0.2, 3, 0.11, 'triangle', 2000);
        for (const at of [0, 1.12, 2.52]) this.buffer(this.bank.drum(at > 2 ? 38 : 45), this.fx, t + at, 0.6, false);
        this.whoosh(400, 3600, 1200, t + 1.9, 1.7, 0.2, 0.6);
        ['F#6', 'A6', 'E6', 'B6', 'D7'].forEach((n, k) => this.note('glass', midi(n), t + 2.66 + k * 0.14, 0.2)); break;
      }
      case 'crumble':
        for (let k = 0; k < 5; k++) this.buffer(this.bank.drum(57), this.fx, t + k * 0.075 + rnd(0, 0.03), 0.3 * 0.85 ** k * v, false, rnd(1.5, 2.6), 0.12);
        this.whoosh(300, 700, 250, t, 0.45, 0.26); break;
      case 'respawn':
        this.whoosh(300, 1400, 900, t, 0.6, 0.12); this.note('glass', midi('D5'), t + 0.12, 0.26); this.note('glass', midi('A5'), t + 0.27, 0.24); this.note('kalimba', midi('E5'), t + 0.42, 0.2); break;
      // ---- water ----
      case 'splash':
        this.whoosh(700, 1900, 420, t, 0.5, 0.5 * v, 0.6); this.air('brush', this.fx, t, 0.3, false, rnd(0.6, 0.75)); this.buffer(this.bank.drum(45), this.fx, t, 0.22, false, 0.9, 0.3);
        [0, 2, 4].forEach((n, k) => this.drop(penta(n), t + 0.09 + k * 0.075 + rnd(0, 0.03), 0.3 - k * 0.06)); this.note('glass', penta(-1), t + 0.05, 0.13, 0.9); break;
      case 'stroke': {
        const n = Math.floor(rnd(-3, 1));
        this.whoosh(260, 760, 300, t, 0.34, 0.42 * v, 0.7); this.drop(penta(n), t + 0.05, 0.26); this.drop(penta(n + 2), t + 0.13 + rnd(0, 0.03), 0.17); this.note('marimba', penta(n - 5), t, 0.2, 0.5); break;
      }
      case 'gasp': {
        // Two soft heartbeats and a tone that climbs a step each time air runs lower.
        this.gasps = t - this.gaspAt < 1.6 ? Math.min(3, this.gasps + 1) : 0; this.gaspAt = t; const m = penta(-2 + this.gasps);
        for (const at of [0, 0.19]) { this.buffer(this.bank.drum(45), this.fx, t + at, (at ? 0.36 : 0.5) + 0.05 * this.gasps, false, 0.9, 0.4); this.note('bowl', m, t + at, (at ? 0.3 : 0.38) + 0.04 * this.gasps, 0.7); }
        this.drop(m + 12, t + 0.3, 0.16); this.drop(m + 12, t + 0.4, 0.12); break;
      }
      case 'breathe':
        this.gaspAt = -9; this.whoosh(420, 1700, 900, t, 0.55, 0.3, 0.6); [-1, 1, 3].forEach((n, k) => this.note(k ? 'glass' : 'marimba', penta(n), t + 0.04 + k * 0.085, 0.3));
        for (const m of [57, 62, 66]) this.tone(m, m, t + 0.05, 0.2, 1, 0.075, 'triangle', 1200); break;
      // ---- Mother Hush ----
      case 'boss-wake':
        this.hush(0.4, 1.2, t); this.whoosh(110, 420, 160, t, 1.5, 0.7, 0.6); this.whoosh(300, 900, 260, t + 0.45, 0.9, 0.34, 0.7);
        this.buffer(this.bank.drum(38), this.fx, t, 0.8, false, 0.85); this.buffer(this.bank.drum(38), this.fx, t + 0.5, 0.6, false, 0.85);
        // A great sad sigh over an opening fifth.
        this.tone(54, 47, t + 0.1, 0.3, 1.6, 0.2, 'triangle', 900); this.tone(66, 59, t + 0.12, 0.3, 1.5, 0.1, 'triangle', 1200);
        for (const m of [35, 47, 54, 62]) this.tone(m, m, t + 0.35, 0.4, 1.7, 0.1, 'triangle', 1100); break;
      case 'boss-aim':
        // The tell: three quick rising notes and an indrawn breath, always the same.
        this.hush(0.6, 0.4, t); [59, 66, 71].forEach((m, k) => { this.note('pluck', m, t + k * 0.09, 0.5 + 0.05 * k, 1); this.note('box', m + 12, t + k * 0.09, 0.3 + 0.05 * k, 1); });
        this.whoosh(400, 1500, 2600, t, 0.5, 0.3, 0.9); this.tone(59, 66, t + 0.02, 0.2, 0.55, 0.13, 'triangle', 1500); break;
      case 'boss-swoop':
        this.whoosh(240, 1050, 200, t, 1.25, 0.8 * v, 0.7); this.whoosh(120, 380, 110, t, 1.35, 0.6, 0.6); this.tone(59, 47, t, 0.18, 1, 0.16, 'triangle', 800); break;
      case 'boss-land':
        this.hush(0.65, 0.5, t); this.buffer(this.bank.drum(38), this.fx, t, 0.9 * v, false, 0.8); this.buffer(this.bank.drum(45), this.fx, t + 0.012, 0.5, false, 0.8);
        this.whoosh(260, 620, 180, t, 0.7, 0.45, 0.6); this.air('brush', this.fx, t + 0.03, 0.3, false, 0.55);
        // Worn out: a small falling sigh, then a hint that now is the moment.
        this.tone(62, 57, t + 0.18, 0.12, 0.8, 0.14, 'triangle', 1000); this.note('box', 78, t + 0.5, 0.22); this.note('box', 81, t + 0.66, 0.2); break;
      case 'boss-hit':
        this.hush(0.45, 0.8, t); this.buffer(this.bank.drum(50), this.fx, t, 0.6 * v, false); this.buffer(this.bank.drum(38), this.fx, t, 0.5, false);
        // A lamp catches: a warm chord with light running up it.
        for (const m of [47, 54, 62, 69]) this.tone(m, m, t + 0.02, 0.06, 1.4, 0.1, 'triangle', 1500);
        [62, 66, 69, 74, 78].forEach((m, k) => { this.note('kalimba', m, t + 0.03 + k * 0.05, 0.36); if (k > 1) this.note('glass', m + 12, t + 0.05 + k * 0.05, 0.16); }); this.whoosh(500, 2600, 1200, t, 0.7, 0.2, 0.6); break;
      case 'boss-calm': {
        // In the nest's C major whatever is playing: an open G chord, then the end of her lullaby, coming to rest just as the music does.
        this.key = 0; const home = this.calmAt > t ? this.calmAt : t + 1, gap = (home - t - 0.2) / 3;
        this.hush(0.22, home - t + 1.1, t);
        for (const m of [43, 50, 59, 65]) this.tone(m, m, t + 0.12, 0.2, home - t + 0.25, 0.065, 'triangle', 1100);
        [77, 76, 74].forEach((m, k) => { this.note('box', m, t + 0.2 + k * gap, 0.36); this.note('bowl', m - 12, t + 0.2 + k * gap, 0.22); });
        for (const m of [36, 48, 55, 60, 64]) this.tone(m, m, home, 0.35, 2.6, 0.06, 'triangle', 1300);
        this.note('box', 72, home, 0.34); this.note('bowl', 72, home, 0.22); this.note('kalimba', 72, home, 0.14);
        [79, 84, 88, 91].forEach((m, k) => this.note('glass', m, home + 0.32 + k * 0.17, 0.15 - k * 0.02)); this.whoosh(400, 1800, 700, home - 0.3, 1.6, 0.12, 0.5); break;
      }
      case 'dust':
        this.whoosh(520, 340, 180, t, 0.42, 0.24 * v, 0.7); this.buffer(this.bank.drum(45), this.fx, t, 0.16, false, rnd(0.75, 0.85), 0.25); this.note('pizz', penta(Math.floor(rnd(-8, -5))), t, 0.16); break;
    }
  }
  /** One great soft voice: a reedy tone and its breath through two moving vowels. Each point: [seconds, note, first and second formant in Hz, level]. */
  private sing(points: readonly (readonly [number, number, number, number, number])[], t: number, breath: number, level: number) {
    const c = this.ctx, o = c.createOscillator(), out = c.createGain(), end = t + points[points.length - 1][0], air = this.bank.noise('soft'), into: AudioNode[] = []; o.type = 'sawtooth'; out.gain.setValueAtTime(0, t);
    const vowels = [2, 3].map(k => { const f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.Q.value = k === 2 ? 3.2 : 5; g.gain.value = k === 2 ? 1 : 0.4; f.connect(g).connect(out); into.push(f); return f; });
    points.forEach(([at, m, a, b, v], k) => {
      const go = (p: AudioParam, x: number) => (k ? p.linearRampToValueAtTime(x, t + at) : p.setValueAtTime(x, t)); go(o.frequency, hz(m + this.key)); go(vowels[0].frequency, a); go(vowels[1].frequency, b); if (k) out.gain.linearRampToValueAtTime(v * level, t + at);
    });
    for (const f of into) o.connect(f); out.connect(this.fx); this.vibrato.connect(o.detune); o.start(t); o.stop(end + 0.02); o.onended = () => { this.vibrato.disconnect(o.detune); out.disconnect(); };
    if (air) { const n = c.createBufferSource(), g = c.createGain(); n.buffer = air; n.loop = true; g.gain.value = breath; n.connect(g); for (const f of into) g.connect(f); n.start(t); n.stop(end + 0.02); }
    this.log?.push([t, end, false]); this.track(t, end, out.gain);
  }
  /** What world 2's sounds are made with. */
  private kit: Kit = {
    note: (n, m, t, v, len) => this.note(n, m, t, v, len), tone: (a, b, t, up, len, v, type, cut) => this.tone(a, b, t, up, len, v, type, cut), whoosh: (a, b, z, t, len, v, q) => this.whoosh(a, b, z, t, len, v, q),
    drum: (m, t, v, rate, len) => this.buffer(this.bank.drum(m), this.fx, t, v, false, rate, len), air: (k, t, v, rate) => this.air(k, this.fx, t, v, false, rate), drop: (m, t, v) => this.drop(m, t, v),
    held: (...a) => this.held(...a), sing: (p, t, breath, v) => this.sing(p, t, breath, v), hush: (v, hold, t) => this.hush(v, hold, t),
    place: () => ({ piece: this.current.name, side: this.side, touches: this.touches, home: this.calmAt, night: this.progress }),
    tone4: (from, n) => spread(this.current.chord, from, n + 1)[n] - this.key, grid: (t, every) => this.grid(t, every), rub: (a, b, t, len, v) => { const m = this.skin(); this.rub(m + a, m + b, t, len, v * this.away(t).level, this.away(t).pan); },
  };
  /** A drop of water at a pitch. */
  private drop(m: number, t: number, level: number) { this.air('drop', this.fx, t, level * rnd(0.9, 1.1), false, 2 ** ((m + this.key - 84) / 12)); }
}
