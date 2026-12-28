/**
 * "The Falling Wood": an original piece written for this game. D flat major, 32 bars of 4/4, 3.5 seconds a bar.
 * Leaves in a column hang 3.5 units apart and nearly all of them sink 2 units a second, so one passes every 1.75 seconds, and in the column beside it half way between. That is the pulse: two leaves to a bar, one from the left, one from the right, on the level's own clock (`State.t`).
 * Each is a little run of the harp from high to low, and every run begins one chord note lower than the last on its side. As one sinks out of hearing at the bottom another has come in at the top, so it falls and falls and never gets any lower. Under it somebody walks, one step to a beat.
 *   A  (0-15)   the game's rising fifth that leans back a step, and then keeps on leaning, down and down; each line starts lower than the one before
 *   B  (16-23)  the wind takes it up, wide and golden
 *   A  (24-31)
 * On the great leaf the harp stops, for he is falling as fast as everything else. One chord is held like a breath, and low wood goes down with him, a note for every few units. On the ground the tune comes home.
 * The level's own small sounds, and what only its leaves can tell, are at the end.
 */
import { chord, line, penta, spread, tune, type Chord } from './audio-score';
import { layerLevels, type Score } from './audio-pieces';
import { along } from './audio-downs';
import type { Kit } from './audio-noon-fx';
import type { Want } from './audio-synth';
import type { Ear } from './audio';
import { level } from './level';

const rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.009), clamp = (x: number) => Math.max(0, Math.min(1, x));

const HF: Record<string, Chord> = {
  Db: chord('Db2', 'Db F Ab Eb'), 'Db/F': chord('F1', 'Db F Ab C'), Bbm: chord('Bb1', 'Bb Db F Ab'), Gb: chord('Gb1', 'Gb Bb Db F'), Ab: chord('Ab1', 'Ab C Eb Bb'), As: chord('Ab1', 'Ab Db Eb Gb'), Fm: chord('F1', 'F Ab C Eb'), Ebm: chord('Eb2', 'Eb Gb Bb Db'), 'Ab/C': chord('C2', 'Ab C Eb Gb'),
};
/** Held all the way down the hollow trunk: it wants to come home. */
const HELD = chord('Ab1', 'Gb Bb Db Eb');
const T1 = `Db5:4 Ab5:6 Gb5:2 Eb5:4 | F5:4 Db5:4 Bb4:8 | Bb4:4 F5:6 Eb5:2 Bb4:4 | C5:4 Eb5:4 Ab4:8`;
export const fallTune = tune(`${T1} | Ab4:4 Eb5:6 Db5:2 Bb4:4 | Db5:4 F5:4 Ab5:8 | Gb5:4 Eb5:4 F5:4 Db5:4 | Eb5:12 -:4
  | ${T1} | Ab4:4 Eb5:6 F5:2 Ab5:4 | Bb5:6 Ab5:2 F5:8 | Gb5:4 Eb5:6 Db5:2 Bb4:4 | -:4 C5:4 Db5:8
  | Db6:8 Bb5:4 Ab5:4 | Ab5:6 C6:2 Ab5:8 | Bb5:8 Gb5:4 F5:4 | Ab5:4 F5:12 | F5:4 Db6:8 Bb5:4 | C6:6 Bb5:2 Ab5:8 | F5:4 C6:6 Bb5:2 Ab5:4 | Eb5:12 -:4
  | ${T1} | Ab4:4 Eb5:6 F5:2 Ab5:4 | Gb5:4 Db5:4 Bb4:8 | Eb5:4 Bb4:6 Db5:2 C5:4 | Db5:12 -:4`, 16);
const fallUnder = tune(`F4:16 | Db4:16 | Db4:8 Gb4:8 | Eb4:16 | C4:16 | F4:8 Db4:8 | Bb4:8 Gb4:8 | C4:16
  | F4:16 | Db4:16 | Db4:8 Gb4:8 | Eb4:16 | C4:16 | Db4:16 | Bb3:8 Gb4:8 | Eb4:8 F4:8
  | F4:16 | F4:16 | Gb4:8 Db4:8 | Db4:16 | Bb4:8 F4:8 | C4:16 | Ab4:8 F4:8 | Db4:8 C4:8
  | F4:16 | Db4:16 | Db4:8 Gb4:8 | Eb4:16 | C4:16 | Bb4:8 F4:8 | Gb4:8 Eb4:8 | F4:16`, 16);

/** How far the band is ahead of the flowers, how much of it plays, and how hard the wind blows. The forks are places to breathe; on the rim before the great leaf the breath is drawn. */
const LIFT = [[46, 0], [52, 0.25], [68, 0.3], [82, 0.25], [104, 0.3], [116, 0.35], [148, 0.42], [168, 0.1]] as const, SOUNDS = [[69, 1], [72, 0.5], [79, 0.5], [83, 1], [104, 1], [107, 0.5], [112, 0.5], [116, 1], [149, 1], [152, 0.12], [166, 0.12], [168, 1]] as const, WINDY = [[40, 0.4], [50, 1], [68, 1], [72, 0.4], [80, 0.6], [104, 0.9], [110, 0.6], [118, 1.2], [148, 1.2], [152, 0.3], [166, 0.2], [172, 0.35]] as const;
/** How far down the hollow trunk he is, 0 at the rim to 1 on the forest floor; -1 anywhere else. */
export const trunk = (x: number, y: number) => (x > 154.7 && x < 166.1 && y < 24.7 ? clamp((24.7 - y) / 24.2) : -1);
/** A leaf is faint where it comes in and faint where it goes. */
const seen = (m: number) => { const u = clamp((m - 50) / 41); return Math.sin(Math.PI * u) ** 1.3; };

export const fall: Score = {
  bars: 32, steps: 16, step: 3.5 / 16, beat: 4, key: -1, trim: 0.87, land: true, round: 7, melody: fallTune, counter: fallUnder,
  dusk: line('Db Bbm Gb Ab Fm Bbm Ebm As  Db Bbm Gb Ab Fm Gb Ebm Bbm  Gb Db/F Ebm Bbm Gb Ab Fm As  Db Bbm Gb Ab Fm Gb As Db', HF),
  dawn: line('Db Bbm Gb Ab Ab/C Db/F Ebm As  Db Bbm Gb Ab Ab/C Gb Ebm Db  Gb Db/F Ebm Db Gb Ab Db/F As  Db Bbm Gb Ab Ab/C Gb As Db', HF),
  mix: { pad: [0.52, 0.8], pluck: [0.56, 0.6], echo: [0.4, 0.8], bass: [0.5, 0], melody: [0.7, 0.15], perc: [0.6, 0.5], counter: [0.38, 0.3], sparkle: [0.34, 0.75] },
  pad: { low: 54, count: 4, attack: 1, release: 1.6, level: 0.11 },
  live: { room: () => 1, moods: [{}, { x: 160, y: 12 }] },
  held: ({ x = 0, y = 0, dawn }) => (dawn < 0.5 && trunk(x, y) >= 0 && trunk(x, y) < 0.97 ? HELD : null), home: 24,
  levels({ progress, dawn, x = 0, y = 24 }) {
    const l = layerLevels(clamp(progress + along(LIFT, x) * clamp(progress * 3)), dawn), down = trunk(x, y), k = Math.max(dawn, down >= 0.985 ? 1 : along(SOUNDS, x));
    for (const n of ['pluck', 'bass', 'melody', 'counter', 'sparkle'] as const) l[n] *= k; l.perc = Math.max(l.perc * k, 0.5 * along(WINDY, x)); l.echo = 0.8; l.pad *= 0.6 + 0.4 * k;
    // Falling as fast as the leaves, he hears none of them.
    if (down >= 0 && down < 0.985 && dawn < 0.5) { l.pad = 0.8; l.bass = 1; l.counter = 0.8; l.pluck = l.melody = l.sparkle = l.perc = 0; } return l;
  },
  play(h, s, t, { bar, pass, chord, bright, progress, step, on, x = 0, y = 24 }) {
    const down = bright ? -1 : trunk(x, y), wide = bar >= 16 && bar < 24, beat = bar * 4 + (s >> 2), windy = along(WINDY, x);
    if (down >= 0 && down < 0.985) {
      // Low wood, going down with him; a warm voice that leans once in a while; now and then the trunk gives.
      const at = 61 - 22 * down, near = spread(chord, 36, 12).reduce((a, m) => (Math.abs(m - at) < Math.abs(a - at) ? m : a), 99);
      if (s % 4 === 0) h.tine('bass', 1, 'wood', near, late(t), (s ? 0.66 : 0.9) * rnd(0.92, 1.06)); if (s % 8 === 6) h.tine('bass', 1, 'wood', near + 12, late(t), 0.24);
      if (s % 8 === 0) h.wind('counter', s ? 2 : 0, 'alto', spread(chord, s ? 58 : 61, 1)[0], t, step * 7.6, 0.8); if (s === 0) h.wind('counter', 1, 'horn', spread(chord, 49, 1)[0], t, step * 15, 0.5); return;
    }
    // Two columns of leaves, one on each side. `turn`: how many have come by on this side.
    const side = beat % 2, turn = beat >> 1, ladder = spread(chord, 51, 12), k = s % 4, i = 11 - ((turn + 2 * side) % 4) - 4 * k;
    if (k < 3 && i >= 0) { const v = seen(ladder[i]) * (progress < 0.1 && !bright && k === 0 ? 0.5 : 1); if (v > 0.03) h.tine('pluck', side ? 2 : 0, 'harp', ladder[i], late(t), 0.66 * v * rnd(0.9, 1.08)); }
    if (k === 3 && progress > 0.2 && !(bar % 2 && side)) h.tine('pluck', 1, 'harp', ladder[4 + (turn + side) % 3], late(t), 0.2 * rnd(0.85, 1.1));
    if (on.bass > 0.01 && k === 0) {
      // Somebody walking: heel on the root, up through the chord, and down again.
      const low = chord.bass < 33 ? chord.bass + 12 : chord.bass, w = spread(chord, low + 3, 3), m = [low, w[1], w[2] > low + 12 ? low + 12 : w[2], w[(bar + 1) % 2]][s >> 2]; h.tine('bass', 1, 'bass', m, t, (s === 0 ? 0.62 : 0.44) * rnd(0.95, 1.04), step * 3.7); h.tine('bass', 1, 'wood', m + 12, t, s === 0 ? 0.2 : 0.13);
    }
    if (on.melody > 0.01) for (const [at, m, len] of fallTune[bar]) if (at === s) {
      const v = rnd(0.94, 1.05), when = t + rnd(0, 0.006), dur = len * step, low = (bar >> 3) % 2 === (pass + 1) % 2 && !wide;
      h.wind('melody', 1, low ? 'horn' : 'alto', low ? m - 12 : m, when, dur * 0.95, (low ? 0.95 : 1) * v); h.tine('melody', low ? 2 : 0, 'harp', m, when, (low ? 0.5 : 0.3) * v); if (wide || bright) h.wind('melody', 2, 'strings', m - 12, when, dur, 0.62 * v);
      if (len >= 6) h.tine('melody', 2, 'glass', m, when, 0.16 * v);
    }
    if (on.counter > 0.01) for (const [at, m, len] of fallUnder[bar]) if (at === s) h.wind('counter', 0, 'strings', m, t, len * step * 0.98, 0.95);
    if (on.perc > 0.01) {
      // Wind in the crown, leaves underfoot, a hand on a hollow bough.
      if (s === 0 && bar % 2 === 0) h.air('perc', bar % 4 ? 2 : 0, 'surf', t, 0.62 * windy * rnd(0.85, 1.1), rnd(0.62, 0.72)); if (s === 8 && bar % 2 && windy > 0.8) h.air('perc', bar % 4 === 1 ? 2 : 0, 'surf', t, 0.42 * windy, 0.95);
      if (progress > 0.12 && x > -1) { if (k === 0) h.air('perc', s % 8 ? 2 : 0, 'brush', t + 0.006, (s % 8 ? 0.4 : 0.3) * rnd(0.88, 1.1), s % 8 ? 0.95 : 0.78); if (s === 0) h.hit('perc', 1, 45, t, 0.5 * rnd(0.92, 1.05)); if (s === 8 || s === 14 && bar % 2) h.hit('perc', 1, 50, t, (s === 8 ? 0.32 : 0.2) * rnd(0.9, 1.08)); }
      if (progress > 0.35 && s % 2 === 0 && k) h.air('perc', 2, 'shaker', t + rnd(0, 0.007), 0.26 * rnd(0.85, 1.12), 0.9);
    }
    // Small owls, a long way off: one asks, and later one answers from the other side.
    if (on.echo > 0.02) { const far = (bar + pass * 3) % 8, hoo = (at: number, m: number, len: number, pan: 0 | 2) => { if (s === at) h.wind('echo', pan, 'owl', m, late(t), len * step, 0.5); }, a = spread(chord, 72, 2); if (far === 3) { hoo(5, a[1], 1.4, 0); hoo(9, a[1], 0.8, 0); hoo(11, a[0], 2.4, 0); } else if (far === 6) { hoo(6, a[0], 1.2, 2); hoo(9, a[0], 2.6, 2); } }
    if (on.echo > 0.02 && on.melody < 0.3 && bar % 4 < 2) for (const [at, m, len] of fallTune[bar]) if (at === s) h.tine('echo', 1, 'felt', m, late(t), len > 4 ? 0.55 : 0.4);
    if (on.sparkle > 0.01 && s % 2 === 1 && s < 8 + 4 * (bar % 2)) h.tine('sparkle', s % 4 === 1 ? 0 : 2, 'glass', spread(chord, 80, 7)[6 - (s >> 1)], late(t), 0.24 * rnd(0.7, 1));
  },
};

/** Sounds to have ready before they are asked for, already in the piece's key. */
export const FALL_SOUNDS: readonly Want[] = [['soft'], ['brush'], ['tick'], ['drum', 45], ['drum', 38], ['drum', 57], ...[58, 61, 65, 68, 70, 73, 77].map(m => ['harp', m] as const), ...[37, 40, 43, 46, 49, 52, 55].map(m => ['wood', m] as const), ['glass', 85], ['glass', 88]];

/** The level's own sounds, over or instead of the common ones: true if nothing else should sound. `row`: for a leaf, how high it is when he lands, 0 low to 1 high. `far`: 0 where he stands, 1 as far off as anything can be heard. */
export function fallEffect(k: Kit, type: string, t: number, row: number, _far: number): boolean {
  switch (type) {
    case 'raft': // A broad dry leaf takes him: it gives, rustles, and rings the note of its height.
      k.drum(45, t, 0.2, 0.82, 0.35); k.air('brush', t, 0.3, 0.7); k.air('brush', t + 0.05, 0.14, 1.15); k.whoosh(420, 900, 300, t, 0.3, 0.2, 0.7); k.note('harp', k.tone4(58, Math.round(6 * clamp(row))), t + 0.01, 0.34, 1.2); return true;
    case 'great': // The same, for a leaf as big as a boat.
      k.drum(38, t, 0.3, 1, 0.5); k.air('brush', t, 0.32, 0.5); k.whoosh(260, 640, 200, t, 0.45, 0.26, 0.7); k.note('wood', k.tone4(46, 0), t, 0.4, 1.4); return true;
    case 'setoff': {
      // Its stalk lets go of the rim, old wood groans, its lamps knock together, and the air comes up to meet them.
      k.hush(0.6, 1.4, t); k.drum(57, t, 0.42, 1.5, 0.2); k.air('tick', t, 0.34, 0.55); k.air('tick', t + 0.06, 0.2, 0.42); creak(k, t + 0.1, 1.2, 1); k.whoosh(140, 520, 260, t + 0.15, 1.8, 0.34, 0.6); k.tone(50, 45, t + 0.1, 0.5, 2.2, 0.13, 'triangle', 700); k.tone(57, 57, t + 0.2, 0.6, 2.1, 0.08, 'triangle', 900);
      for (let j = 0; j < 6; j++) k.note('glass', penta([5, 7, 6, 4, 5, 2][j]), t + 0.12 + j * 0.13 + rnd(0, 0.03), 0.15 * 0.88 ** j, 0.9); return true;
    }
    case 'touch': // The great leaf lies down among the others.
      k.drum(38, t, 0.42, 0.95, 0.7); for (let j = 0; j < 6; j++) k.air('brush', t + j * 0.06 + rnd(0, 0.02), 0.26 * 0.82 ** j, rnd(0.5, 0.9)); k.whoosh(300, 520, 160, t, 0.9, 0.28, 0.6); [38, 45, 50, 57].forEach((m, j) => k.note('wood', m, t + 0.04 + j * 0.09, 0.34 - 0.04 * j)); return true;
    case 'creak': creak(k, t, 0.9, clamp(row)); return true;
  }
  return false;
}
/** Wood that carries weight: a low note that catches and slips, slower and slower. */
function creak(k: Kit, t: number, len: number, v: number) {
  const m = 43 + rnd(0, 3); k.tone(m, m - 3, t, len * 0.35, len, 0.12 * v, 'sawtooth', 380); k.tone(m + 7.1, m + 3.8, t + 0.05, len * 0.4, len, 0.05 * v, 'sawtooth', 620); for (let j = 0, at = t; j < 7; j++) { k.air('tick', at, 0.13 * v * (1 - j * 0.1), 0.34 + 0.02 * (j % 3)); at += 0.05 + 0.017 * j; }
}
/** The sigh of a leaf that bears him: air let out from under it and a note that sinks as it does. Returns how to end it, for he seldom stays. */
export function sigh(k: Kit, t: number, high: number, /** the great leaf: how far down it is, and seconds left; -1 for any other */ down: number, left = 0) {
  if (down >= 0) return k.held(62 - 12 * down, 50, t, Math.min(1.4, left / 3), left, 0.055, 'triangle', 520, [520, 190, 0.16]);
  const m = k.tone4(50, Math.round(3 * clamp(high))); return k.held(m, m - 5, t + 0.12, 0.45, 2.6, 0.12, 'triangle', 700, [760, 240, 0.2]);
}

/** Watches the leaves: which he stands on, when the great one sets off and lies down, and the boughs that take his weight after a crossing. */
export function fallEar(): Ear {
  const great = level.solids.findIndex(o => o.sways !== undefined), all = level.solids[great]; let ride = -1, sunk = 0, creaked = 0, flown = false;
  return (s, t, _x, y, to) => {
    const now = s.ride >= 0 && level.solids[s.ride].kind === 'drift' ? s.ride : -1, k = s.sunk[great], down = k / all.period!;
    if (k > 0 && !sunk) { to.sound('setoff', 1); creaked = 0; } if (sunk < all.period! && k >= all.period! && k - sunk < 1) to.sound('touch', 1); sunk = k;
    // On its way down the trunk gives with it, four times, less each time.
    const part = k > 0 && down < 1 ? Math.floor(down * 5) : 0; if (part > creaked) { creaked = part; to.sound('creak', 1 - part * 0.15); }
    if (now !== ride) { to.hold(now < 0 || now === great && down >= 0.95 ? null : (kit, at) => sigh(kit, at, (y - 19) / 12, now === great ? down : -1, all.period! - k)); if (now >= 0) flown = true; ride = now; }
    if (now < 0 && s.grounded) { if (flown && y > 15) to.sound('creak', 0.55); flown = false; }
  };
}
