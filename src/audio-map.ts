/** World 1's board: its small sounds, and the quiet part each lit place adds to the map's tune. All original; notes for effects are written in D like the others and moved to the map's B flat. */
import type { BoardSound } from './board/def';
import { penta, spread, type Chord } from './audio-score';
import type { Hands, Mood, Pan } from './audio-pieces';
import type { Kit } from './audio-noon-fx';
import type { TineName, Want } from './audio-synth';

const rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.009);

/** The Drum House's tune, over two bars of eight: [step, which of its five drums, from the lowest]. */
export const HOUSE_TUNE = [[0, 0], [3, 2], [4, 3], [6, 1], [8, 4], [11, 3], [12, 1], [14, 0]] as const;
/** Those five drums as notes, in the map's key, and the skin each is made from. */
export const HOUSE_DRUMS = [46, 50, 53, 55, 58] as const;
/** How well the drum behind the river is heard from where he stands. */
const HEARD: Record<string, number> = { X: 0.16, Y: 0.14, N: 0.1, Z: 0.42, '6': 0.24, '5': 0.24, C: 0.6 };
/** Every place that has a part. */
export const PLACES = ['1', '2', 'A', '3', '4', 'B', 'N', 'C', '5', '6', 'K'];
export const mapParts = ({ places = [], spot = '' }: Pick<Mood, 'places' | 'spot'>) => (places.length || HEARD[spot] ? 1 : 0);

/** One step of whatever is awake. `tune`: this bar's notes and the last one's, for the shadow. Every part keeps to its own corner of the bar, and well under the tune. */
export function playParts(h: Hands, s: number, t: number, p: Pick<Mood, 'places' | 'spot'> & { bar: number; chord: Chord; step: number }, tune: readonly (readonly [number, number, number])[]) {
  const { bar, chord, step, places = [], spot = '' } = p, on = (id: string) => places.indexOf(id) >= 0, v = rnd(0.9, 1.08), c = (from: number, n: number) => spread(chord, from, n + 1)[n], put = (pan: Pan, name: Parameters<Hands['tine']>[2], m: number, level: number, len?: number) => h.tine('echo', pan, name, m, late(t), level * v, len);
  // 1, the orchard: where the tune rests, a rising answer.
  if (on('1') && bar % 4 === 3 && s >= 4 && s < 7) put(2, 'kalimba', c(65, s - 4), 0.36);
  // 2, the downs: a breath in, two bars long, and out.
  if (on('2') && s === 0) { if (bar % 4 === 0) h.wind('echo', 0, 'horn', c(53, 0), t, step * 7, 0.42); if (bar % 4 === 1) h.wind('echo', 0, 'horn', c(50, 0), t, step * 5, 0.3); }
  // A, the Shadow House: the tune's long notes again, an octave down and a moment late.
  if (on('A')) for (const [at, m, len] of tune) if (len >= 3 && at + 1 === s) put(0, 'pizz', m - 12, 0.5);
  // 3, the Sorting House: letters stamped.
  if (on('3') && (s === 2 || s === 5 || s === 6 && bar % 2)) { put(2, 'block', c(62, s === 6 ? 2 : 1), s === 2 ? 0.3 : 0.2, 0.4); if (s === 2) h.air('echo', 2, 'tick', t, 0.12, 0.8); }
  // 4, the Falling Wood: leaves.
  if (on('4') && bar % 4 === 1 && s >= 3) put(s % 2 ? 2 : 0, 'box', c(76, 7 - s), 0.2 + 0.015 * (7 - s));
  // B, the Moth Nursery: small wings.
  if (on('B') && s === 7 && bar % 2 === 0) for (let k = 0; k < 3; k++) h.tine('echo', 2, 'glass', c(82, k % 2), t + k * 0.09, 0.13 * v, 0.5);
  // N, the Nest: the clock goes.
  if (on('N')) h.air('echo', s % 2 ? 2 : 0, 'tick', t, (s % 4 ? 0.13 : 0.22) * v, s % 2 ? 0.74 : 1);
  // 5, the Glasshouse: drops, and a wet rim.
  if (on('5')) { if (s === (bar * 5 + 2) % 8) h.air('echo', 0, 'drop', t, 0.22 * v, 2 ** ((c(79, bar % 3) - 84) / 12)); if (s === 4 && bar % 2) put(0, 'bowl', c(65, 1), 0.3); }
  // 6, the Harbor: a lute on deck.
  if (on('6') && s === 4 && bar % 2 === 0) for (let k = 0; k < 3; k++) h.tine('echo', 2, 'lute', c(58, k), t + k * 0.02, 0.24 * v, step * 2.4);
  // K, the Keep: its great lamp, a bell every fourth bar, and strings under everyone.
  if (on('K') && s === 0) { if (bar % 4 === 0) put(1, 'bell', c(46, 0), 0.34); h.wind('echo', 0, 'strings', c(57, bar % 2), t, step * 7.6, 0.5); }
  // C, the Drum House: first only its drum, from far away; once he has played it, its tune.
  const k = on('C') ? 0.62 : HEARD[spot] ?? 0; if (k) for (const [at, d] of HOUSE_TUNE) if (at === s + 8 * (bar % 2)) { h.hit('echo', on('C') ? 0 : 2, HOUSE_DRUMS[d], t, k * v * (at % 8 ? 0.8 : 1)); if (on('C')) put(0, 'marimba', HOUSE_DRUMS[d] + 12, 0.26); }
}

/** Sounds to have ready before they are asked for, already in the map's key. */
export const BOARD_SOUNDS: readonly Want[] = [['tick'], ['brush'], ['soft'], ...[58, 62, 65, 70, 74, 77].map(m => ['block', m] as const), ...[-5, -3, -1, 1, 3, 5].flatMap(n => [['pluck', penta(n) - 4], ['kalimba', penta(n) - 4]] as const), ['bell', 86], ['bell', 58], ['drum', 38], ['drum', 45]];

/** What opens in each place, in the order the places are counted: its own instrument. */
export const VOICES: readonly TineName[] = ['kalimba', 'felt', 'marimba', 'box', 'box', 'bowl', 'lute', 'bell'];
let cracked = 0;
/** `n`: which one of a row, from 0. The first six kinds are asked for by every board; another world may give other `voices` for its places. */
export function boardEffect(k: Kit, kind: BoardSound, t: number, n: number, voices = VOICES) {
  switch (kind) {
    case 'step': // Soft wood, a chord note higher with each square.
      k.note('block', k.tone4(62, Math.max(0, Math.min(n - 1, 7))), t, 0.24, 0.6); k.air('tick', t, 0.07, 0.6); return;
    case 'arrive': // A tap on paper.
      k.air('brush', t, 0.24, 1.5); k.drum(57, t, 0.16, 1.1, 0.1); k.note('block', k.tone4(58, 0), t, 0.16, 0.4); return;
    case 'refuse': // His cap rattles.
      for (let j = 0; j < 4; j++) { const at = t + j * 0.055; k.air('tick', at, 0.24 * 0.8 ** j, 1.5 + 0.12 * (j % 2)); k.note('bell', j % 2 ? 97 : 98, at, 0.05 * 0.8 ** j, 0.12); } k.note('pizz', penta(-6), t + 0.02, 0.24, 0.4); return;
    case 'rope': // The whip of a rope let go, then old timber leaning the other way.
      k.whoosh(500, 2600, 500, t, 0.3, 0.3, 0.9); k.air('brush', t + 0.1, 0.24, 1.2); for (let j = 0; j < 7; j++) k.air('tick', t + 0.3 + j * 0.07 + 0.012 * j * j, 0.15 * (1 - j * 0.1), 0.4 + 0.03 * j);
      k.tone(44, 39, t + 0.3, 0.35, 1.5, 0.15, 'sawtooth', 420); k.tone(51.2, 46.4, t + 0.42, 0.4, 1.4, 0.07, 'sawtooth', 560); k.whoosh(160, 260, 120, t + 0.3, 1.5, 0.2, 0.8); return;
    case 'flood': { // Air let in, and the place's own voice.
      const name = voices[n] ?? 'kalimba', s = [50, 57, 62, 66, 69]; k.hush(0.7, 1, t); k.whoosh(260, 2400, 1100, t, 1.6, 0.26, 0.5); s.forEach((m, j) => k.tone(m, m, t + j * 0.05, 0.5, 2.1, j ? 0.06 : 0.09, 'triangle', 800 + 200 * j));
      [62, 69, 74, 78, 81].forEach((m, j) => k.note(name, name === 'bell' ? m - 12 : m, t + 0.18 + j * 0.11, 0.24 + 0.02 * j)); k.note('glass', 90, t + 0.8, 0.09); return;
    }
    case 'square': k.note('pluck', penta(Math.min(n, 8) - 1), t, 0.32, 1); k.note('kalimba', penta(Math.min(n, 8) - 1), t, 0.14, 0.9); return;
    case 'cap': k.note('bell', 90, t, 0.17, 1.4); k.note('glass', 90, t, 0.13, 1.2); k.note('bell', 97, t + 0.07, 0.07, 1); return;
    case 'clack': // The bridge, tooth by tooth: high and low by turns, a little heavier each time.
      k.note('block', n % 2 ? 45 : 50, t, 0.26 + 0.02 * n, 0.5); k.drum(45, t, 0.18 + 0.02 * n, n % 2 ? 0.9 : 1, 0.25); k.air('tick', t, 0.24, 0.5); k.air('tick', t + 0.05, 0.1, 0.62); return;
    case 'lock': k.drum(38, t, 0.56, 0.9); k.note('block', 38, t, 0.4); k.note('bell', 50, t + 0.02, 0.24, 2.4); k.whoosh(300, 160, 90, t, 0.6, 0.24, 0.7); k.air('brush', t + 0.03, 0.2, 0.5); return;
    case 'door': { // A match, then the lantern takes it. The second one is a third higher.
      const up = n ? 4 : 0; for (let j = 0; j < 4; j++) k.air('brush', t + j * 0.02, 0.2, 1.8 - j * 0.12); k.whoosh(2200, 3400, 900, t + 0.04, 0.5, 0.2, 0.7);
      [62, 69, 74].forEach((m, j) => { k.note('kalimba', m + (n && m % 12 === 9 ? 0 : up), t + 0.22 + j * 0.1, 0.32); k.note('glass', m + 12 + (n && m % 12 === 9 ? 0 : up), t + 0.24 + j * 0.1, 0.11); }); k.tone(50, 50, t + 0.2, 0.2, 1.2, 0.09, 'triangle', 900); return;
    }
    case 'sails': // Canvas rolled up, one after another.
      if (!n) cracked = 0; k.whoosh(200 + 60 * n, 520, 180, t, 0.7, 0.3, 0.7); for (let j = 0; j < 6; j++) k.air('brush', t + j * 0.07, 0.2 * 0.9 ** j, 0.55 + 0.05 * j + 0.05 * cracked); cracked++; k.drum(45, t + 0.5, 0.2, 0.9, 0.3); return;
    case 'dawn': // The last rope is gone. The tune begins again with everybody in it; this only opens the door for it.
      k.hush(0.75, 0.8, t); k.whoosh(300, 2800, 900, t, 2.6, 0.2, 0.5); for (const m of [38, 50, 57, 62, 66, 69]) k.tone(m, m, t, 0.5, 2.8, 0.075, 'triangle', 1500);
      [74, 78, 81, 86, 90, 93].forEach((m, j) => k.note('glass', m, t + 0.3 + j * 0.16, 0.18 - 0.012 * j)); k.note('bell', 50, t, 0.4); k.note('bell', 62, t + 0.02, 0.2); return;
  }
}
