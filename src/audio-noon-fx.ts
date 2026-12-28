/** World 2's own sounds. Notes are written in D and moved to the key of whatever is playing. Anything not listed here sounds as it does in world 1. */
import { midi, penta } from './audio-score';
import { NODS } from './audio-noon';
import type { GameEvent } from './sim';
import type { NoiseName, TineName, Want } from './audio-synth';

export interface Kit {
  note(name: TineName, m: number, t: number, level: number, len?: number): void;
  tone(from: number, to: number, t: number, attack: number, len: number, level: number, type?: OscillatorType, cutoff?: number): void;
  whoosh(a: number, b: number, z: number, t: number, len: number, level: number, q?: number): void;
  drum(m: number, t: number, level: number, rate?: number, len?: number): void;
  air(kind: NoiseName, t: number, level: number, rate?: number): void;
  drop(m: number, t: number, level: number): void;
  /** A great soft voice. Each point: [seconds, note, first and second formant in Hz, level]. */
  sing(points: readonly (readonly [number, number, number, number, number])[], t: number, breath: number, level: number): void;
  /** One long soft tone, and air that darkens from one frequency to another, that can be let go early: call what it returns with the moment. */ held(from: number, to: number, t: number, attack: number, len: number, level: number, type: OscillatorType, cutoff: number, air: readonly [from: number, to: number, level: number]): (t: number) => void;
  /** Lowers the music to `level` for `hold` seconds. */ hush(level: number, hold: number, t: number): void;
  /** What is playing, the hero's side, touches in this fight, and when the lullaby next begins. */ place(): { piece: string; side: number; touches: number; home: number; /** how deep in night he stands */ night: number };
  /** The next moment that falls on the music's step, or on every `every`th. */ grid(t: number, every?: number): number;
  /** The nth note of the chord now playing, from this pitch up, as `note` wants it. */ tone4(from: number, n: number): number;
  /** The rolling night's drum, rubbed from one note to another and back, in semitones above the bass. */ rub(from: number, to: number, t: number, len: number, level: number): void;
}
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
/** Fans: last one opened, when, and how far up the run it was. */
let fanAt = -9, fan = 0, wakes = 0, naps = 0;
let hitAt = -9;
/** Trestles: how many have knelt, or got up, in this row, and when the last did. */
let nod = 0, nodAt = -9, up = 0, upAt = -9;
const inRow = (t: number, last: number) => t >= last && t - last < 1.7;

/** Sounds to have ready before they are asked for. */
export const NOON_SOUNDS: readonly Want[] = [
  ...[45, 48, 57, 60, 69].map(m => ['bell', m] as const), ...[54, 57, 60, 63, 66, 69, 72, 75, 78].flatMap(m => [['block', m], ['bowl', m]] as const), ...[66, 69, 72, 75].map(m => ['box', m] as const),
];

/** Only for The Rolling Hours, already in its key. */
export const HOURS_SOUNDS: readonly Want[] = [...NODS.flatMap(m => [['marimba', m + 3], ['bowl', m + 3], ['bowl', m - 9], ['kalimba', m - 9]] as const), ['block', 48], ['block', 54], ['tick'], ['soft']];

/** Plays it and returns true, or returns false to leave it to world 1's. */
export function noonEffect(k: Kit, type: GameEvent['type'], t: number, index: number, row = 0): boolean {
  switch (type) {
    case 'open': {
      // One wooden step of a run for each fan. Two that open together are rolled, never struck at once.
      if (t < fanAt - 1) fanAt = -9;
      const again = t - fanAt < 1.3, at = again ? Math.max(t, fanAt + 0.075) : t; fan = again ? fan + 1 : [0, 2, 1][index % 3]; fanAt = at;
      const m = penta((fan < 9 ? fan : 6 + fan % 3) - 4);
      k.note('block', m, at, 0.44, 0.8); k.note('kalimba', m, at + 0.004, 0.2, 0.9); k.note('glass', m + 12, at + 0.03, 0.09, 0.9); k.whoosh(500, 2100, 1300, at, 0.24, 0.15); k.air('brush', at + 0.02, 0.1, 1.35); return true;
    }
    case 'wake': {
      // The flower knows him by now: a small breath in, three notes up.
      const s = [[62, 69, 74], [59, 66, 74], [57, 69, 76]][wakes++ % 3]; k.hush(0.75, 0.7, t); k.whoosh(500, 2200, 1300, t, 0.6, 0.12, 0.6);
      for (const m of s) k.tone(m, m, t + 0.02, 0.2, 1.3, 0.075, 'triangle', 1500); s.forEach((m, n) => { k.note('kalimba', m, t + 0.03 + n * 0.07, 0.3); k.note('glass', m + 12, t + 0.05 + n * 0.07, 0.13); }); return true;
    }
    case 'fade':
      if (Math.abs(t - hitAt) < 0.1) return true; // they all close when he folds a ring; that has its own sound
      [1, -1, -2].forEach((n, j) => k.note('bowl', penta(n), t + j * 0.13, 0.3 - j * 0.04, 1.4)); k.tone(69, 64, t, 0.05, 0.7, 0.07, 'sine', 1200); k.whoosh(1700, 800, 260, t, 0.6, 0.15, 0.6); return true;
    case 'cross': {
      // The tune's first three notes: as written on the way up to day, upside down on the way into night.
      const night = k.place().side === 1, s = night ? [81, 74, 76] : [71, 78, 76];
      k.whoosh(night ? 1500 : 420, night ? 420 : 1700, 900, t, 0.42, 0.3, 0.6); k.drum(45, t, 0.2, 0.9, 0.3); k.drop(s[0], t, 0.26); k.drop(s[1], t + 0.09, 0.2);
      s.forEach((m, j) => { k.note(night ? 'glass' : 'zither', m, t + j * 0.08, night ? 0.26 : 0.36, 1.3); if (night) k.note('bowl', m, t + j * 0.08, 0.1, 1.3); }); return true;
    }
    case 'stomp': {
      // Asleep: a parasol pulled down, one breath in and out, and two notes of a lullaby.
      k.drum(45, t, 0.16, 0.8, 0.3); k.air('brush', t, 0.14, 0.6);
      if (row) {
        // Landed on: each in a row a step further up the motes' scale, over the same low hum. The third shakes the petals down.
        const m = penta(Math.min(row, 3)); k.whoosh(340, 620, 420, t + 0.05, 0.42, 0.16, 0.7);
        k.note('bowl', m, t + 0.02, 0.4, 1.3); k.note('box', m, t + 0.02, 0.2, 1.1); k.note('kalimba', m, t + 0.02, 0.16, 0.9); k.tone(62, 62, t + 0.05, 0.12, 0.7, 0.07, 'triangle', 900);
        if (row === 3) { [8, 6, 7, 4, 5].forEach((n, j) => k.note('glass', penta(n), t + 0.17 + j * 0.085 + rnd(0, 0.02), 0.2 - j * 0.02, 1.1)); k.whoosh(2600, 1500, 600, t + 0.12, 0.8, 0.1, 0.6); }
        return true;
      }
      const [a, b] = [[78, 74], [76, 71], [74, 69]][naps++ % 3];
      k.whoosh(340, 620, 420, t + 0.05, 0.42, 0.16, 0.7); k.whoosh(480, 420, 200, t + 0.45, 0.65, 0.2, 0.7);
      k.note('bowl', a, t + 0.03, 0.34, 1.2); k.note('bowl', b, t + 0.25, 0.38); k.note('box', a, t + 0.03, 0.12); k.note('box', b, t + 0.25, 0.13); k.tone(b - 12, b - 12, t + 0.2, 0.18, 0.9, 0.09, 'triangle', 900); return true;
    }
    case 'stir':
      // A sleepwalker starts up: cloth shaken out, and two dull knocks of a wooden foot.
      k.air('brush', t, 0.2, 0.8); k.note('block', penta(-5), t + 0.03, 0.3, 0.5); k.note('block', penta(-4), t + 0.17, 0.36, 0.5); k.whoosh(300, 900, 500, t, 0.3, 0.12, 0.7); return true;
    // ---- The Rolling Hours ----
    case 'kneel': {
      // Old wood gives, a note, and a long breath let go. Each in a row has the next note of one falling phrase; only six bring it home.
      nod = inRow(t, nodAt) ? nod + 1 : 0; nodAt = t; const m = NODS[nod % 6], at = k.grid(t), v = 0.4 + 0.4 * Math.min(1, k.place().night * 1.6), last = nod % 6 === 5;
      for (let j = 0; j < 6; j++) k.air('tick', t + j * 0.034 + 0.006 * j * j, (0.26 - 0.03 * j) * v, 0.42 + 0.045 * j + rnd(0, 0.03)); k.tone(45 - nod % 6, 40 - nod % 6, t, 0.06, 0.32, 0.09 * v, 'sawtooth', 620); k.note('block', m - 24, at, 0.3 * v, 0.6);
      k.note('marimba', m, at, 0.6 * v); k.note('bowl', m, at, 0.4 * v, 1.7); k.note('kalimba', m - 12, at, 0.34 * v, 1.5);
      k.sing([[0, m - 22, 420, 950, 0], [0.16, m - 21, 620, 1150, 1], [0.42, m - 24, 480, 900, 0.6], [0.95, m - 29, 300, 720, 0]], at + 0.06, 1.5, 0.17 * v);
      if (last) { k.note('bowl', m - 12, at, 0.36 * v); k.tone(m - 24, m - 24, at, 0.12, 1.6, 0.1 * v, 'triangle', 900); } return true;
    }
    case 'rise': {
      // The same phrase from its end, an octave down and half asleep: a yawn that goes up and forgets why.
      up = inRow(t, upAt) ? up + 1 : 0; upAt = t; const m = NODS[5 - up % 6] - 12, at = k.grid(t), v = 0.6 + 0.4 * Math.min(1, k.place().night * 1.6);
      k.note('bowl', m, at, 0.3 * v, 1.8); k.note('kalimba', m, at + 0.02, 0.13 * v, 1.2); for (let j = 0; j < 3; j++) k.air('tick', t + j * 0.09, 0.1 * v, 0.62 - 0.07 * j);
      k.sing([[0, m - 14, 320, 800, 0], [0.35, m - 10, 560, 1100, 0.7], [0.62, m - 7, 700, 1200, 1], [0.95, m - 9, 420, 850, 0.5], [1.25, m - 14, 300, 720, 0]], at, 1.3, 0.1 * v); return true;
    }
    case 'roll': {
      // It leans, and goes: the drum from its lowest note, air drawn after it, and the spring of the tune on wood.
      const at = k.grid(t); k.rub(-2, 7, t, 1.5, 1.15); k.whoosh(130, 620, 240, t, 1.3, 0.34, 0.6); k.drum(38, t, 0.4, 0.85);
      [69, 62, 64, 69].forEach((m, j) => { k.note('marimba', m, at + j * 0.155, 0.3 + 0.06 * j, 1); k.note('glass', m + 12, at + j * 0.155, 0.05 + 0.03 * j, 1.2); }); return true;
    }
    case 'rest':
      // It comes up against the flower, leans past it, and back.
      k.rub(5, -2, t, 1.2, 0.8); k.whoosh(420, 260, 120, t, 0.9, 0.26, 0.6); k.drum(38, t + 0.04, 0.34, 0.8); k.drum(38, t + 0.5, 0.18, 0.8);
      [[64, 0.02, 0.34], [57, 0.24, 0.3], [62, 0.58, 0.34]].forEach(([m, at, v]) => { k.note('bowl', m, t + at, v, 2); k.note('kalimba', m, t + at, v * 0.5, 1.6); }); return true;
    // ---- Old Vigil ----
    case 'boss-wake':
      // An eyelid as heavy as a door, a hoarse call, and far too much light.
      k.hush(0.35, 1.5, t); k.whoosh(90, 300, 520, t, 1.3, 0.6, 0.6); k.whoosh(900, 3400, 2200, t + 0.7, 1.2, 0.2, 0.6); k.drum(38, t, 0.6, 0.8); k.drum(38, t + 0.62, 0.5, 0.8);
      k.sing([[0, 50, 340, 900, 0], [0.18, 57, 520, 1000, 0.8], [0.42, 59, 640, 1100, 1], [0.6, 57, 480, 950, 0.55], [0.8, 62, 700, 1150, 1], [1.25, 61, 560, 1000, 0.7], [1.6, 54, 340, 850, 0]], t + 0.25, 0.5, 0.42);
      for (const m of [38, 50, 57, 64]) k.tone(m, m, t + 0.7, 0.4, 1.6, 0.09, 'triangle', 1500); [74, 78, 81, 86, 88].forEach((m, j) => k.note('box', m, t + 0.78 + j * 0.06, 0.24)); return true;
    case 'boss-aim':
      // The tell, always the same: two knocks and a question.
      k.hush(0.6, 0.6, t); k.note('block', 69, t, 0.62); k.note('block', 57, t, 0.4); k.note('block', 76, t + 0.13, 0.66); k.note('block', 64, t + 0.13, 0.4);
      k.tone(64, 74, t + 0.24, 0.1, 0.5, 0.2, 'triangle', 1700); k.whoosh(420, 900, 2200, t + 0.2, 0.55, 0.24, 0.9); return true;
    case 'boss-swoop':
      // Beak into the floor, and stuck there.
      k.whoosh(2600, 1200, 320, t, 0.2, 0.6, 0.7); k.drum(38, t + 0.02, 0.62, 0.95); k.note('block', 50, t + 0.02, 0.7); k.note('block', 57, t + 0.03, 0.4); k.air('tick', t + 0.02, 0.5, 0.6);
      for (let j = 0; j < 4; j++) k.note('pizz', 45, t + 0.17 + j * 0.105, 0.36 * 0.72 ** j, 0.25); return true;
    case 'boss-land':
      // He yawns: in, wide open, and all the way down until his chin meets the floor. Then two small notes: now.
      k.hush(0.4, 1.7, t); k.drum(38, t, 0.42, 0.7); k.whoosh(300, 900, 500, t, 0.55, 0.2, 0.6);
      k.sing([[0, 45, 330, 800, 0], [0.34, 52, 420, 1000, 0.35], [0.62, 59, 760, 1250, 1], [0.95, 58, 820, 1200, 0.95], [1.5, 48, 600, 980, 0.7], [1.9, 40, 380, 780, 0.35], [2.2, 38, 300, 700, 0]], t, 0.9, 0.85);
      k.note('box', 74, t + 1.25, 0.24); k.note('box', 78, t + 1.45, 0.22); return true;
    case 'boss-hit': {
      // One ring of the sun folds: quills closing one over another, slower and slower, and a chord that sets instead of rising.
      hitAt = t; const { touches } = k.place(); k.hush(0.4, 1, t); let at = t + 0.05;
      for (let j = 0; j < 11; j++) { k.air('brush', at, 0.17 * 0.95 ** j, 1.5 - j * 0.07); if (j % 2 === 0) k.note('kalimba', [81, 78, 76, 74, 71, 69][j / 2], at, 0.24 - j * 0.008, 1.2); at += 0.04 + j * 0.011; }
      k.whoosh(2400, 900, 220, t, 1.2, 0.16, 0.5); k.drum(38, t, 0.26, 0.8); k.note('bell', [57, 57, 50, 45][touches], t + 0.02, 0.34);
      // The last touch leaves the harmony to what follows.
      if (touches < 3) { for (const m of [47, 54, 62]) k.tone(m, m - (m === 47 ? 2 : 0), t + 0.03, 0.12, 1.5, 0.095, 'triangle', 1300); k.note('bowl', 64, t + 0.72, 0.36); k.note('box', 64, t + 0.72, 0.16); k.note('bowl', 62, t + 0.94, 0.34); k.note('box', 62, t + 0.94, 0.16); }
      return true;
    }
    case 'boss-calm': {
      // A held fourth that gives way, the end of the tune, and home just as the lullaby begins again at its own pace.
      const now = k.place().home, home = now > t + 0.6 ? now : t + 2; k.hush(0.3, home - t - 0.2, t); const d = home - t;
      for (const m of [45, 52, 57, 67]) k.tone(m, m, t + 0.2, 0.35, d + 0.1, 0.07, 'triangle', 1100); k.tone(62, 62, t + 0.2, 0.3, d * 0.55, 0.075, 'triangle', 1200); k.tone(61, 61, t + d * 0.55, 0.25, d * 0.5, 0.075, 'triangle', 1200);
      ([[66, 0.42], [64, 0.62], [61, 0.84]] as const).forEach(([m, at]) => { k.note('box', m, t + d * at, 0.3); k.note('bowl', m, t + d * at, 0.3); });
      for (const m of [38, 50, 57, 62, 66]) k.tone(m, m, home, 0.4, 3, 0.06, 'triangle', 1300); k.note('bell', 50, home, 0.4); k.note('box', 62, home, 0.24); k.note('bowl', 62, home, 0.26);
      // And every star comes out.
      [90, 85, 88, 81, 93, 86].forEach((m, j) => k.note('glass', m, home + 0.35 + j * 0.27, 0.15 - j * 0.012)); k.whoosh(1400, 700, 240, home - 0.5, 2.4, 0.14, 0.5); return true;
    }
    case 'win': {
      // The Night Bell: struck once, and then twice more by itself, further off. The night rolls out under it.
      const { piece } = k.place(); k.hush(piece === 'vigil' ? 0.45 : 0.16, 4, t);
      ([[0, 1], [1.9, 0.55], [3.6, 0.3]] as const).forEach(([at, v]) => { k.note('bell', 50, t + at, 0.8 * v); k.note('bell', 62, t + at, 0.3 * v); k.note('bell', 69, t + at + 0.01, 0.14 * v); k.drum(38, t + at, 0.5 * v, 0.8); });
      for (const m of [38, 50, 57, 62, 66]) k.tone(m, m, t + 0.1, 0.7, 4.6, 0.075, 'triangle', 1300); k.whoosh(260, 1300, 420, t + 0.1, 1.9, 0.26, 0.5); k.whoosh(420, 700, 240, t + 2, 1.9, 0.14, 0.5);
      // The Flats' tune and its reflection together at last. Elsewhere, stars, falling into place.
      if (piece === 'flats') ([[71, 0.5], [78, 0.95], [76, 1.4], [74, 1.9], [76, 2.5], [78, 2.8], [78, 3.3]] as const).forEach(([m, at]) => { k.note('zither', m - 12, t + at, 0.42); k.note('glass', 152 - m, t + at, 0.34); k.note('bowl', 152 - m, t + at, 0.2); });
      // The trestles' phrase, whole and slow, with the drum rocking under it.
      else if (piece === 'hours') { NODS.forEach((m, j) => { k.note('bowl', m, t + 0.6 + j * 0.42, 0.36); k.note('box', m, t + 0.6 + j * 0.42, 0.18); k.note('marimba', m - 12, t + 0.6 + j * 0.42, 0.2); }); ['A6', 'F#6', 'B6', 'E6', 'A6', 'D6'].forEach((n, j) => k.note('glass', midi(n), t + 3.3 + j * 0.24, 0.15 - j * 0.012)); }
      else { ['A5', 'D5', 'E5', 'B5', 'A5'].forEach((n, j) => { k.note('bowl', midi(n), t + 0.6 + j * 0.42, 0.34); k.note('box', midi(n), t + 0.6 + j * 0.42, 0.16); }); ['A6', 'F#6', 'B6', 'E6', 'D7', 'A6', 'F#6'].forEach((n, j) => k.note('glass', midi(n), t + 2 + j * 0.24 + rnd(0, 0.03), 0.17 - j * 0.012)); }
      return true;
    }
  }
  return false;
}
