/** Everything World 4 has for the ears, in one register: its nine places, its three encounters and the sounds they share. The board's tune is in audio-garden.ts. Notes of effects are written in D and moved to the key of the piece. */
import type { Ear } from './audio';
import { BEES, BOUT_SCORES, CELLS, NOSE } from './audio-tall-bouts';
import { TALL_SCORES } from './audio-tall';
import { GARDEN } from './audio-garden';
import type { Land } from './audio-land';
import type { Kit } from './audio-noon-fx';
import type { TineName, Want } from './audio-synth';
import { level } from './level';
import { raining } from './sim-dew';

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
/** Something wooden and wet that grows, or remembers how big it was. */
const stalk = (k: Kit, t: number, up: boolean, v: number) => { const row = up ? [50, 57, 62, 66, 69] : [74, 69, 66, 62, 57]; row.forEach((m, j) => k.note('marimba', m, t + j * 0.055, (0.3 - 0.02 * j) * v, 0.6)); k.tone(up ? 45 : 57, up ? 57 : 45, t, 0.06, 0.42, 0.12 * v, 'triangle', 700); k.whoosh(up ? 240 : 900, up ? 900 : 260, 300, t, 0.45, 0.2 * v, 0.8); k.air('brush', t + 0.05, 0.14 * v, up ? 0.8 : 1.2); };
/** So many wings. */
const swarm = (k: Kit, t: number, len: number, v: number) => { for (const [d, a] of [[0, 0.06], [0.17, 0.05], [7.1, 0.025]] as const) k.tone(50 + d, 52 + d, t, len * 0.4, len, a * v, 'sawtooth', 900); k.whoosh(500, 1300, 500, t, len, 0.16 * v, 1); };
/** What World 4 plays for an event that every one of its places may have. `v`: how near it is. */
export function tallEffect(k: Kit, type: string, t: number, n: number, i: number, far: number): boolean {
  const v = 1 - 0.7 * Math.min(1, far);
  switch (type) {
    // ---- the pots: two pans on one rope
    case 'pan': k.note('wood', n > 0 ? 57 : 50, t, 0.26 * v, 0.4); for (let j = 0; j < 5; j++) k.air('tick', t + 0.06 + j * 0.07, 0.14 * v * (1 - j * 0.14), 0.5 + 0.05 * j); k.tone(n > 0 ? 50 : 57, n > 0 ? 57 : 50, t, 0.08, 0.5, 0.05 * v, 'sawtooth', 460); k.note('desk', n > 0 ? 78 : 74, t + 0.03, 0.05 * v, 0.4); return true;
    // ---- the clocks: a seed lets go, and goes on without him
    case 'seed-off': [69, 74, 78, 81].forEach((m, j) => k.note('harp', m, t + j * 0.06, 0.26 * v, 1.4)); k.whoosh(600, 1900, 1200, t, 0.7, 0.16 * v, 0.6); k.air('tick', t, 0.12 * v, 1.4); return true;
    case 'seed-gone': k.note('glass', 86, t, 0.12 * v, 1); k.note('glass', 81, t + 0.1, 0.08 * v, 1); k.whoosh(1500, 700, 300, t, 0.6, 0.07 * v, 0.6); return true;
    // ---- the right size
    case 'shrink': stalk(k, t, false, v); return true;
    case 'sprout': stalk(k, t, true, v); return true;
    // ---- the Honey House
    case 'dance-wake': k.hush(0.3, 1.2, t); swarm(k, t, 1.1, 1.3); [62, 66, 69, 74].forEach((m, j) => k.note('box', m, t + 0.2 + j * 0.09, 0.34)); return true;
    case 'dance-cell': { const m = CELLS[i] ?? 62; k.note('box', m, t, 0.62, 1.4); k.note('kalimba', m, t, 0.36, 1.2); k.note('glass', m + 12, t + 0.01, 0.12, 1); swarm(k, t, 0.24, 0.6); return true; }
    case 'dance-step': { const m = CELLS[i] ?? 62; k.note('kalimba', m, t, 0.56, 1.6); k.note('bowl', m, t, 0.3, 1.6); k.note('glass', m + 12, t + 0.02, 0.16, 1.2); k.drum(45, t, 0.18, 1, 0.2); return true; }
    case 'dance-wrong': k.hush(0.4, 0.8, t); k.note('pizz', 56, t, 0.4, 0.5); k.note('pizz', 50, t + 0.12, 0.44, 0.5); swarm(k, t + 0.05, 0.9, 1.6); return true;
    case 'dance-round': k.hush(0.55, 1, t); [62, 66, 69, 74, 78, 81].forEach((m, j) => { k.note('box', m, t + 0.12 + j * 0.07, 0.34); k.note('kalimba', m, t + 0.12 + j * 0.07, 0.24); }); swarm(k, t + 0.1, 0.8, 0.7); return true;
    case 'dance-done': k.hush(0.25, 2.2, t); [[62, 0], [66, 0.14], [69, 0.28], [74, 0.42], [78, 0.7], [81, 0.84], [86, 0.98]].forEach(([m, at]) => { k.note('box', m, t + at, 0.4, 2); k.note('harp', m, t + at, 0.3, 2); }); for (const m of [50, 57, 62, 66, 69]) k.tone(m, m, t + 0.5, 0.3, 2.2, 0.075, 'triangle', 1200); k.whoosh(260, 900, 300, t + 0.3, 1.6, 0.24, 0.7); return true;
    case 'swarm': swarm(k, t, 1.1, 1.9 * v); k.tone(57, 62, t, 0.7, 1, 0.07, 'sawtooth', 1200); return true;
    // ---- the Weather House
    case 'weather-wake': k.hush(0.3, 1.4, t); for (const [m, at] of [[81, 0], [77, 0.22], [81, 0.62], [77, 0.84]] as const) { k.tone(m, m - 0.3, t + at, 0.03, 0.17, 0.16, 'triangle', 1800); k.whoosh(1300, 1500, 900, t + at, 0.16, 0.07, 1); } k.note('wood', 50, t, 0.3, 0.5); k.note('wood', 54, t + 0.62, 0.3, 0.5); return true;
    case 'rain': k.note('wood', 50, t, 0.34, 0.5); k.drum(38, t + 0.05, 0.3, 0.9, 0.4); [74, 71, 66, 62].forEach((m, j) => k.note('felt', m, t + 0.06 + j * 0.08, 0.32, 1.2)); for (let j = 0; j < 8; j++) k.air('drop', t + 0.12 + j * 0.055 + rnd(0, 0.03), 0.16, rnd(0.8, 1.5)); return true;
    case 'sun': k.note('wood', 54, t, 0.34, 0.5); [62, 66, 69, 74, 78].forEach((m, j) => k.note('zither', m, t + 0.05 + j * 0.06, 0.24, 1.2)); k.whoosh(700, 2600, 1400, t, 0.8, 0.14, 0.6); k.note('desk', 81, t + 0.34, 0.12, 1); return true;
    case 'omen': if (n) { k.tone(74, 78, t, 0.4, 0.8, 0.1, 'triangle', 2200); k.note('glass', 81, t + 0.1, 0.22, 0.8); } else { k.drop(74, t, 0.3); k.drop(69, t + 0.22, 0.27); k.drop(66, t + 0.44, 0.24); } return true;
    case 'strike': if (n) { k.whoosh(1800, 3000, 900, t, 0.5, 0.26, 0.8); [74, 78, 81].forEach((m, j) => k.note('glass', m, t + j * 0.02, 0.14, 0.7)); k.tone(62, 62, t, 0.02, 0.4, 0.12, 'triangle', 1600); } else { k.drop(57, t, 0.5); k.drum(38, t, 0.4, 0.8, 0.35); k.whoosh(420, 1500, 300, t, 0.5, 0.4, 0.6); } return true;
    case 'bud-wet': [57, 62, 66].forEach((m, j) => k.note('bowl', m, t + j * 0.12, 0.34, 1.6)); k.drop(74, t + 0.3, 0.24); return true;
    case 'bud-open': k.hush(0.5, 1.1, t); stalk(k, t, true, 1); [66, 69, 74, 78, 81, 86].forEach((m, j) => { k.note('harp', m, t + 0.2 + j * 0.06, 0.3, 1.8); k.note('glass', m, t + 0.24 + j * 0.06, 0.13, 1.6); }); for (const m of [50, 57, 62, 66]) k.tone(m, m, t + 0.15, 0.25, 1.6, 0.07, 'triangle', 1300); return true;
    case 'weather-done': k.hush(0.2, 2.6, t); for (const [m, at] of [[81, 0], [78, 0.24], [81, 0.6], [78, 0.84], [74, 1.2]] as const) { k.tone(m, m - 0.2, t + at, 0.03, 0.2, 0.13, 'triangle', 1900); k.note('zither', m, t + at, 0.24); k.note('felt', m - 12, t + at, 0.3); } for (const m of [50, 57, 62, 66, 69]) k.tone(m, m, t + 1.2, 0.3, 2, 0.07, 'triangle', 1300); return true;
    // ---- Tall Tobias
    // The hill snores once, in and out, so that he is heard before he is a danger. Quieter than the breath before a sneeze.
    case 'tobias-near': k.hush(0.4, 2.2, t); k.whoosh(140, 420, 240, t, 1.1, 0.4, 0.8); k.sing([[0, 38, 340, 700, 0], [0.5, 40, 380, 760, 0.5], [1, 39, 360, 720, 0], [1.3, 45, 420, 850, 0.4], [2.1, 38, 320, 680, 0]], t + 0.05, 0.6, 0.6); k.tone(38, 40, t, 0.4, 1, 0.16, 'triangle', 500); k.whoosh(420, 260, 110, t + 1.25, 0.9, 0.34, 0.7); return true;
    case 'tickle': [81, 83, 81, 86, 83, 88].forEach((m, j) => k.note('glass', m, t + j * 0.045, 0.2, 0.5)); k.air('brush', t, 0.2, 1.6); return true;
    case 'inhale-nose': k.hush(0.6, 1.8, t); k.whoosh(130, 900, 420, t, 2, 0.5, 0.7); k.sing([[0, 45, 420, 900, 0], [0.7, 50, 520, 1050, 0.4], [1.5, 55, 640, 1200, 0.7], [1.9, 57, 700, 1250, 0.3]], t + 0.1, 0.8, 0.5); k.tone(45, 57, t + 0.1, 0.5, 1.9, 0.09, 'triangle', 700); return true;
    case 'sneeze': k.hush(0.1, 1.5, t); k.drum(38, t, 0.95, 0.7, 0.8); k.drum(45, t + 0.02, 0.5, 0.8, 0.5); k.whoosh(2200, 700, 120, t, 1.3, 0.95, 0.5); k.whoosh(300, 160, 80, t, 1.1, 0.7, 0.7); k.sing([[0, 62, 700, 1300, 1], [0.16, 50, 420, 850, 0.8], [0.6, 40, 300, 700, 0]], t, 0.9, 0.42); for (let j = 0; j < 9; j++) k.air('tick', t + 0.2 + j * 0.07, 0.16 * (1 - j / 10), 0.5 + 0.1 * (j % 3)); return true;
    case 'sniff': k.whoosh(500, 1500, 700, t, 0.24, 0.36, 0.9); k.whoosh(600, 1700, 800, t + 0.36, 0.2, 0.26, 0.9); return true;
    case 'tobias-wakes': k.hush(0.12, 3.6, t); k.sing([[0, 43, 420, 800, 0], [0.4, 50, 560, 950, 0.6], [1.1, 47, 480, 850, 0.6], [1.5, 52, 520, 950, 0.7], [2.4, 50, 440, 820, 0]], t + 0.1, 0.5, 0.4); [50, 57, 62, 66, 69, 74, 78, 81, 86].forEach((m, j) => { k.note('harp', m, t + 1 + j * 0.13, 0.34, 2.4); if (m > 60) k.note('glass', m, t + 1.03 + j * 0.13, 0.13, 2); }); for (const m of [38, 50, 57, 62, 66, 69]) k.tone(m, m, t + 1, 0.6, 3, 0.075, 'triangle', 1200); return true;
    // ---- who lives here
    case 'spoon': k.tone(45, 52, t, 0.02, 0.18, 0.2 * v, 'triangle', 900); k.note('marimba', 57, t, 0.3 * v, 0.4); k.whoosh(400, 1100, 400, t, 0.3, 0.24 * v, 0.8); return true;
    // a minnow leaves one puddle for the next; a mouse throws, an acorn bursts
    case 'leap': k.drop(66, t, 0.24 * v); k.whoosh(500, 1500, 600, t, 0.26, 0.16 * v, 0.8); return true;
    case 'leap-back': k.drop(74, t, 0.2 * v); return true;
    case 'toss': k.note('wood', 57, t, 0.2 * v, 0.3); k.tone(74, 78, t, 0.02, 0.09, 0.06 * v, 'triangle', 2400); k.whoosh(700, 1700, 800, t, 0.24, 0.16 * v, 0.8); return true;
    case 'soap-pop': k.note('wood', 54, t, 0.24 * v, 0.3); for (let j = 0; j < 3; j++) k.air('tick', t + j * 0.04, 0.16 * v, 1.2 + 0.2 * j); return true;
    // a crane fly lets go of a burr, somebody treads on it; a snapdragon spits
    case 'burr-drop': k.whoosh(1200, 600, 400, t, 0.24, 0.12 * v, 1); k.note('marimba', 62, t + 0.06, 0.2 * v, 0.4); return true;
    case 'burr-out': case 'reel-out': k.air('brush', t, 0.26 * v, 1.3); k.note('marimba', 66, t, 0.26 * v, 0.4); return true;
    case 'reel': k.tone(45, 57, t, 0.02, 0.16, 0.18 * v, 'triangle', 900); k.note('marimba', 50, t, 0.34 * v, 0.4); k.whoosh(300, 1200, 500, t, 0.24, 0.24 * v, 0.8); return true;
    // a block of wax: it creaks, slides, strikes
    case 'slab-shake': for (let j = 0; j < 5; j++) k.air('tick', t + j * 0.07, 0.24 * v, 0.5 + 0.06 * j); k.tone(45, 47, t, 0.05, 0.4, 0.1 * v, 'sawtooth', 380); return true;
    case 'slab-off': k.whoosh(160, 420, 300, t, 0.6, 0.4 * v, 0.7); k.tone(38, 45, t, 0.08, 0.5, 0.14 * v, 'triangle', 420); return true;
    case 'slab-hit': k.drum(38, t, 0.75 * v, 0.7, 0.5); k.drum(45, t + 0.03, 0.4 * v, 0.8, 0.3); k.air('soft', t, 0.2 * v, 0.6); return true;
    // a flower comes out of its pot; a taper takes a step
    case 'reed-up': k.tone(57, 66, t, 0.03, 0.22, 0.1 * v, 'triangle', 1100); k.note('marimba', 62, t, 0.24 * v, 0.4); k.note('marimba', 69, t + 0.08, 0.2 * v, 0.4); k.air('brush', t, 0.14 * v, 1); return true;
    case 'hotfoot-step': k.air('soft', t, 0.09 * v, 1.4); k.air('tick', t + 0.02, 0.07 * v, 1.6); return true;
    // a hornet sets out, and is done with
    case 'rocket-off': k.tone(57, 69, t, 0.08, 0.7, 0.1 * v, 'sawtooth', 1300); k.tone(57.3, 69.4, t, 0.08, 0.7, 0.08 * v, 'sawtooth', 1300); k.whoosh(600, 1500, 900, t, 0.5, 0.16 * v, 1); return true;
    case 'rocket-pop': k.tone(69, 57, t, 0.01, 0.16, 0.12 * v, 'sawtooth', 1400); k.note('marimba', 57, t, 0.26 * v, 0.4); k.air('brush', t, 0.2 * v, 1.2); return true;
    // a wooden man goes over, and up again
    case 'roly-down': [57, 54, 50].forEach((m, j) => k.note('wood', m, t + j * 0.05, (0.42 - 0.08 * j) * v, 0.4)); k.drum(45, t + 0.06, 0.3 * v, 0.9, 0.2); return true;
    case 'roly-up': [50, 54, 57].forEach((m, j) => k.note('wood', m, t + j * 0.07, 0.24 * v, 0.4)); k.note('marimba', 69, t + 0.2, 0.18 * v, 0.4); return true;
    // the beetles set out with him, and are there
    case 'sweep': k.hush(0.4, 1.4, t); k.whoosh(200, 700, 500, t, 1.4, 0.3, 0.6); [50, 57, 62, 66, 69].forEach((m, j) => k.note('marimba', m, t + 0.1 + j * 0.1, 0.36, 0.6)); for (let j = 0; j < 8; j++) k.air('tick', t + j * 0.09, 0.2, 0.6 + 0.1 * (j % 2)); return true;
    case 'sweep-end': [69, 66, 62, 57].forEach((m, j) => k.note('marimba', m, t + j * 0.09, 0.3, 0.6)); k.whoosh(700, 400, 160, t, 1, 0.2, 0.6); return true;
    case 'plip': k.drop(69, t, 0.3 * v); k.drop(76, t + 0.09, 0.18 * v); return true;
  }
  return false;
}
/** Sounds to have ready. */
const at = (name: TineName, ...ms: number[]): Want[] => ms.map(m => [name, m] as const);
export const TALL_SOUNDS: readonly Want[] = [['soft'], ['brush'], ['tick'], ['drop'], ['drum', 38], ['drum', 45], ...at('marimba', 50, 57, 62, 66, 69, 74), ...at('harp', 62, 66, 69, 74, 78, 81, 86), ...at('glass', 74, 78, 81, 86), ...at('wood', 50, 54, 57)];
const own = (...w: (readonly Want[])[]): readonly Want[] => w.flat(), land = (score: Land['score'], sounds: readonly Want[] = [], ear?: () => Ear): Land => ({ score, sounds, effect: (k, type, t, n, far, i) => tallEffect(k, type, t, n, i, far), ...(ear ? { ear } : {}) });

/** Whether he is inside a drop. */
const inDrop = (): Ear => { let wet = 0, last = 0, cue = -1; return (s, t, _x, _y, to) => { wet += ((s.wet ? 1 : 0) - wet) * (1 - Math.exp(-Math.max(0, t - last) * 7)); last = t; const now = wet > (cue ? 0.35 : 0.65) ? 1 : 0; if (now !== cue) to.cue(cue = now); }; };
/** Rain on leaves, for as long as it rains; and the piece hears of it too. */
const shower = (): Ear => {
  let cue = -1, on = false; const sky = level.solids.find(o => o.skin === 'leaf' && o.kind === 'shutter'); return (s, t, _x, _y, to) => {
    const w = s.noon?.weather, wet = w && w.mode === 'on' ? !w.sun : w?.mode === 'done' ? false : (sky ? raining([sky.period!, sky.on!, 0.5], t) : false), now = wet ? 1 : 0; if (now !== cue) to.cue(cue = now);
    if (wet !== on) { on = wet; to.hold(wet ? (k, t) => k.held(45, 45, t, 0.8, 30, 0.012, 'triangle', 300, [2600, 1800, 0.17]) : null); }
  };
};
const dance = (): Ear => { let cue = -1; return (s, _t, _x, _y, to) => { const m = s.noon?.dance?.mode, now = m === 'show' ? BEES.show : m === 'turn' ? BEES.turn : m === 'cheer' ? BEES.cheer : 0; if (now !== cue) to.cue(cue = now); }; };
const breath = (): Ear => { let cue = -1; return (s, _t, _x, _y, to) => { const m = s.noon?.sneeze?.mode, now = m === 'in' ? NOSE.in : m === 'out' ? NOSE.out : m === 'sniff' ? NOSE.sniff : m === 'wait' ? NOSE.wait : 0; if (now !== cue) to.cue(cue = now); }; };

const { grass, dew, pots, comb, roots, clocks, weather, sizes, tobias } = TALL_SCORES, { bees, foulfair, nose } = BOUT_SCORES;
const BOX = at('box', ...CELLS, 78, 81), HOUSE = own(at('zither', 62, 66, 69, 74, 78, 81), at('felt', 62, 66, 69, 71, 74), at('bowl', 57, 62, 66)), NOSES = at('glass', 83, 88);
export const LANDS_FOUR: Record<string, Land> = {
  grass: land(grass), dew: land(dew, [], inDrop), pots: land(pots, at('desk', 74, 78)), comb: land(comb, own(BOX, at('kalimba', ...CELLS)), dance), roots: land(roots), clocks: land(clocks), weather: land(weather, HOUSE, shower), sizes: land(sizes), tobias: land(tobias, NOSES, breath),
  garden: GARDEN, bees: land(bees, own(BOX, at('kalimba', ...CELLS), at('bowl', ...CELLS), at('pizz', 50, 56))), foulfair: land(foulfair, HOUSE), nose: land(nose, NOSES),
};
