/**
 * The tune of World 8's board, `dusk`: "Nobody Said Good Night" (audio-dusk.ts), sixteen bars in three.
 * Before the first lamp it is a music box that has nearly run down, over a muffled drum. Every lit place adds a little of what is heard in it (`play`), but as long as he is awake the tune breaks off two bars before its end, and everybody waits.
 * When all the lamps come on (`dawn`), it begins anew with everybody, in major, and for the first time somebody sings it to its end.
 * Whatever is not the board's own goes on to `boardEffect`.
 */
import type { BoardMusic } from './audio-boards';
import { DARK, LIGHT } from './audio-dusk';
import type { Land } from './audio-land';
import { boardEffect } from './audio-map';
import type { Kit } from './audio-noon-fx';
import type { Mood, Pan, Score } from './audio-pieces';
import { spread } from './audio-score';
import type { TineName, Want } from './audio-synth';
import { fifth, late, rnd, root } from './audio-tall';
import type { BoardSound } from './board/def';

const PLACES = ['T', 'N', 'H', 'I', 'J', 'A', '1', '2', 'F', 'S', 'K'], KEY = -2;
const has = (p: Pick<Mood, 'places'>, id: string) => !!p.places && p.places.indexOf(id) >= 0, count = (p: Pick<Mood, 'places'>) => PLACES.reduce((n, id) => n + (has(p, id) ? 1 : 0), 0), told = (p: Pick<Mood, 'places'>) => (has(p, 'K') ? LIGHT : DARK);
/** The three hands: a finger each, one after another. */
const FINGERS: readonly [string, number, Pan][] = [['H', 1, 0], ['I', 3, 1], ['J', 5, 2]];

const score: Score = {
  bars: 16, steps: 6, step: 0.29, beat: 2, key: KEY, trim: 1.1, melody: DARK.tune, counter: DARK.under, dusk: DARK.chords, dawn: LIGHT.chords, harmony: p => (p.dawn > 0.5 ? LIGHT : told(p)).chords,
  mix: { pad: [0.5, 0.95], pluck: [0.5, 0.65], echo: [0.44, 0.8], bass: [0.54, 0], melody: [0.74, 0.3], perc: [0.42, 0.55], counter: [0.42, 0.6], sparkle: [0.36, 0.9] }, pad: { low: 48, count: 4, attack: 1, release: 1.6, level: 0.09 },
  live: { room: () => 1, moods: [{ places: [] }, { places: PLACES.slice(0, 6) }, { places: PLACES.slice(0, 10) }, { places: PLACES }], slow: 0.8 },
  levels(p) { const n = count(p), k = n / PLACES.length; return { pad: 0.55 + 0.45 * k, pluck: 0.9, echo: 0.95, bass: 0.7 + 0.3 * k, melody: 1.25 - 0.35 * Math.sqrt(k), perc: 0.6 + 0.2 * k, counter: 0.35 + 0.55 * k, sparkle: 0.5 + 0.4 * k }; },
  play(h, s, t, p) {
    const { bar, chord: c, step } = p, n = count(p), all = has(p, 'K'), song = told(p), r = root(c), v = rnd(0.94, 1.05);
    // Nobody has ever got any further than this. A drum, a long way off.
    if (!all && bar === 15) { if (s === 0) h.hit('perc', 1, 38, t, 0.3, 0.8); if (s === 3) h.air('perc', 1, 'soft', t, 0.12, 0.6); return; }
    if (s === 0) { h.tine('bass', 1, 'bass', r, t, 0.42, step * 5); h.hit('perc', 1, 38, t, 0.32 * v, 0.8); } if (s === 3 && bar % 2) h.hit('perc', 1, 38, t, 0.18 * v, 0.8); if (s === 3 && n > 1) h.tine('bass', 1, 'pizz', fifth(c, r) + (r < 33 ? 12 : 0), t, 0.26);
    for (const [at, m, len] of song.tune[bar]) if (at === s) {
      // Without lamps the box drags, a little more with every bar.
      const when = late(t) + (n ? 0 : 0.012 * (bar % 8)), d = len * step * 0.95; h.tine('melody', 1, 'box', m + (all ? 0 : 12), when, 0.32 * v); if (n > 0 || all) h.tine('melody', 1, 'felt', m, when, 0.32 * v); if (n > 1) h.wind('melody', 1, all ? 'strings' : 'clarinet', all ? m : m - 12, when, d, 0.46 * v);
      if (all) { h.wind('melody', 0, 'alto', m, when, d, 0.4 * v); h.wind('melody', 2, 'horn', m - 12, when, d, 0.36 * v); }
    }
    for (const [at, m, len] of song.under[bar]) if (at === s && n > 2) h.wind('counter', at ? 2 : 0, n > 6 ? 'horn' : 'clarinet', m, t, len * step * 0.97, 0.5);
    if (s === 2 || s === 4) h.tine('pluck', s === 2 ? 0 : 2, 'felt', spread(c, 52, 4)[s / 2], late(t), 0.22 * v, step * 1.6);
    if (has(p, 'T') && s % 3 === 0) h.tine('perc', s ? 2 : 0, 'wood', s ? 45 : 50, t, 0.15 * v, 0.3); if (has(p, 'N') && s === 0 && bar % 4 === 0) h.air('perc', 0, 'surf', t, 0.09, 0.7);
    for (const [id, when, pan] of FINGERS) if (s === when && bar % 4 === 2 && has(p, id)) h.tine('echo', pan, 'pizz', spread(c, 69, 3)[(when - 1) / 2], late(t), 0.24 * v);
    if (has(p, 'A') && bar % 4 === 3) h.tine('echo', (s % 3) as Pan, 'harp', spread(c, 62, 6)[s], late(t), 0.15 * v); if (has(p, '1') && s % 2 === 1) h.tine('pluck', s === 3 ? 2 : 0, 'marimba', spread(c, 57, 3)[(s - 1) / 2], late(t), 0.13 * v);
    if (has(p, '2') && bar % 4 === 1 && s % 2 === 0) h.tine('echo', 2, 'glass', spread(c, 74, 3)[2 - s / 2], late(t), 0.13 * v); if (has(p, 'F') && bar % 2 === 1 && (s === 1 || s === 4)) h.tine('echo', s === 1 ? 0 : 2, 'kalimba', spread(c, 69, 4)[s === 1 ? 1 : 3], late(t), 0.15 * v);
    if (has(p, 'S') && s === 0 && bar % 4 === 0) h.tine('perc', 1, 'bell', 48, t, 0.16 * v); if (all) h.tine('pluck', (s % 3) as Pan, 'harp', spread(c, 50, 7)[bar % 2 ? 6 - s : s], late(t), 0.13 * v);
    if ((s * 5 + bar * 3) % 11 === 0 && n > 0) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, 79, 3)[bar % 3], late(t), 0.12 * v);
  },
};

const VOICES: readonly TineName[] = ['wood', 'harp', 'pizz', 'marimba', 'desk', 'kalimba', 'felt', 'glass', 'box', 'bell', 'box'];
const hum = (k: Kit, ms: readonly number[], t: number, len: number, v: number) => ms.forEach((m, j) => k.tone(m, m, t + 0.05 * j, 0.5, len, 0.06 * v, 'triangle', 1300));
function effect(k: Kit, kind: BoardSound, t: number, n: number) {
  switch (kind) {
    case 'engine': // Somewhere behind the hill it starts to turn, or it stops: `n` 1.
      for (let j = 0; j < 6; j++) { const at = t + j * (n ? 0.16 + 0.05 * j : 0.4 - 0.045 * j); k.drum(38, at, 0.34 * (n ? 1 - j * 0.14 : 0.5 + j * 0.1), 0.8, 0.3); k.air('brush', at + 0.06, 0.14, 0.7); } return;
    case 'hand': // Three fingers on the road, and the whole hand.
      for (let j = 0; j < 3; j++) k.note('wood', 50 - 2 * j, t + j * 0.16, 0.34, 0.3); k.drum(33, t + 0.55, 0.6, 0.8, 0.6); k.whoosh(700, 260, 120, t + 0.5, 0.6, 0.34, 0.6); return;
    case 'grab': k.drum(38, t, 0.6, 0.8, 0.5); k.whoosh(1100, 360, 120, t, 0.6, 0.4, 0.6); k.tone(62, 43, t, 0.02, 0.5, 0.12, 'triangle', 800); return;
    case 'letgo': [57, 62, 69].forEach((m, j) => k.note('pizz', m, t + j * 0.1, 0.3, 0.4)); k.whoosh(300, 900, 400, t, 0.4, 0.2, 0.7); return;
    case 'balloon': k.whoosh(260, 1500, 700, t, 1.1, 0.3, 0.6); k.tone(50, 57, t, 0.3, 1, 0.06, 'triangle', 700); return;
    case 'boat': case 'barge': for (let j = 0; j < 4; j++) { k.note('wood', 45 + (j % 2) * 3, t + j * 0.34, 0.22, 0.4); k.whoosh(260, 600, 220, t + j * 0.34 + 0.05, 0.36, 0.18, 0.6); } return;
    case 'snuff': k.whoosh(1700, 600, 200, t, 0.5, 0.32, 0.8); k.note('box', 74 - 2 * (n % 5), t, 0.2, 0.5); return;
    case 'fall': k.tone(62, 38, t, 0.03, 0.8, 0.13, 'triangle', 900); for (let j = 0; j < 5; j++) k.air('tick', t + j * 0.05, 0.24, 0.6); k.drum(33, t + 0.7, 0.6, 0.8, 0.7); return;
    case 'bed': [50, 57, 54, 57].forEach((m, j) => k.note('pizz', m, t + j * 0.11, 0.3, 0.3)); k.air('soft', t, 0.3, 0.6); return;
    case 'sleep': k.whoosh(260, 640, 300, t, 1.3, 0.2, 0.6); k.whoosh(500, 260, 140, t + 1.5, 1.5, 0.22, 0.6); return;
    case 'lamp': case 'lamps': { const m = [62, 66, 69, 74, 76, 78, 81, 86][n % 8]; k.whoosh(1800, 3000, 1100, t, 0.24, 0.12, 0.7); k.note('kalimba', m, t + 0.03, 0.34, 1.6); k.note('glass', m + 12 > 93 ? m : m + 12, t + 0.05, 0.12, 1.6); return; }
    case 'world': case 'worlds': { const m = [50, 57, 62, 66, 69, 74, 78][n % 7]; k.note('bell', m, t, 0.24, 2.4); hum(k, [m], t, 2.2, 0.9); return; }
    case 'dawn': k.hush(0.6, 0.8, t); hum(k, [38, 50, 57, 62, 66, 69], t, 3.6, 1.1); [62, 66, 69, 74, 78, 81, 86, 90].forEach((m, j) => k.note(j < 5 ? 'harp' : 'glass', m, t + 0.2 + j * 0.11, 0.24, 2)); return;
    case 'last': [81, 78, 74].forEach((m, j) => k.note('box', m, t + [0, 0.45, 0.6][j], 0.32, 2)); hum(k, [38, 50, 57, 62, 66], t + 0.6, 3, 1); k.note('bell', 62, t + 0.6, 0.3, 3); return;
    default: boardEffect(k, kind, t, n, VOICES);
  }
}
const at = (name: TineName, ...ms: number[]): Want[] => ms.map(m => [name, m + KEY] as const);
const SOUNDS: readonly Want[] = [['tick'], ['brush'], ['soft'], ['drum', 33], ['drum', 38], ['drum', 45], ['drum', 57], ...[...new Set(VOICES)].flatMap(v => at(v, ...(v === 'bell' ? [50, 57, 62, 66, 69, 74, 78, 90, 97] : [62, 66, 69, 74, 76, 78, 81]))), ...at('harp', 86), ...at('glass', 86, 88, 90), ...at('kalimba', 86), ...at('wood', 45, 46, 48, 50), ...at('pizz', 50, 54, 57), ...at('box', 66, 68, 70, 72)];
export const LAMPLESS: Land = { score, sounds: SOUNDS, effect: () => false };
export const LAMPLESS_BOARD: BoardMusic = { places: PLACES, sounds: SOUNDS, effect, again: 'dawn' };
