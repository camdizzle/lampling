/** What a place of World 2 brings along for the ears, in one object per file (audio-stare.ts and the others), and a plain tune for places whose own is not written yet. The registries have them all already: BOOK (audio-noon.ts), OWN (audio-engine.ts), EARS (audio.ts), and for the houses audio-house.ts. */
import type { Ear } from './audio';
import type { Kit } from './audio-noon-fx';
import type { Levels, Score } from './audio-pieces';
import { chord, spread } from './audio-score';
import type { Want } from './audio-synth';

export interface Land {
  /** With `live` in it, as World 2's other pieces have, layers follow the night he stands in. */ score: Score;
  /** Sounds to have ready before they are asked for, in the piece's own key. World 2's common ones are added by themselves. */ sounds: readonly Want[];
  /** Plays an event and returns true, or false to leave it to World 2's common sounds, and those to World 1's. Asked first, so it may also replace a common one. `i`: the event's `i`; `n`: its `n`; `far`: how far off it is, 0 near to 1. Notes are written in D and moved to the key of the piece. */ effect(k: Kit, type: string, t: number, n: number, far: number, i: number): boolean;
  /** Each frame, with the level itself: `sound` for what has no event, `hold` for what lasts, `cue` for a number that the score gets as `Mood.cue`. */ ear?: () => Ear;
}
const none: Levels = { pad: 0, pluck: 0, echo: 0, bass: 0, melody: 0, perc: 0, counter: 0, sparkle: 0 };
/** Four bars of chords, softly plucked. */
export function plain(names: [bass: string, notes: string][], key = 0): Score {
  return {
    bars: names.length, steps: 6, step: 0.3, beat: 2, key, trim: 1, melody: names.map(() => []), counter: names.map(() => []), dusk: names.map(([b, n]) => chord(b, n)),
    mix: { pad: [0.5, 0.8], pluck: [0.56, 0.5], echo: [0.4, 0.4], bass: [0.44, 0], melody: [0.7, 0.2], perc: [0.5, 0.4], counter: [0.36, 0.3], sparkle: [0.36, 0.7] },
    pad: { low: 54, count: 4, attack: 0.7, release: 1.1, level: 0.1 }, live: { room: p => 0.4 + 0.5 * p.progress, moods: [{}] },
    levels: () => ({ ...none, pad: 0.8, pluck: 0.8, bass: 0.8 }),
    play(h, s, t, { chord: c, step }) { if (s === 0) h.tine('bass', 1, 'bass', c.bass, t, 0.4, step * 5); if (s === 2 || s === 4) h.tine('pluck', s === 2 ? 0 : 2, 'pizz', spread(c, 54, 4)[s === 2 ? 1 : 2], t, 0.36); },
  };
}
