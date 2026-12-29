/** What a board's tune and its small sounds need besides its score (audio-noon.ts, BOOK): one entry for each board, by the name of the piece it plays (`music` in boards/index.ts). */
import { BOARD_SOUNDS, PLACES, boardEffect } from './audio-map';
import type { BoardSound } from './board/def';
import { PAPER_BOARD } from './audio-paper';
import { GARDEN_BOARD } from './audio-garden';
import { LINE_BOARD } from './audio-line';
import { FROST_BOARD } from './audio-frost';
import { ORGAN_BOARD } from './audio-organ';
import { LAMPLESS_BOARD } from './audio-lampless';
import { SWELL_BOARD } from './audio-swell';
import type { Kit } from './audio-noon-fx';
import type { Want } from './audio-synth';

export interface BoardMusic {
  /** Every stop that has a part in the tune. The score's `play` gets the lit ones as `places` and where he stands as `spot`. */ places: readonly string[];
  /** Sounds to have ready before they are asked for. */ sounds: readonly Want[];
  /** Plays one of the board's sounds, `n`: which one of a row. Hand on to `boardEffect` whatever is not the world's own. */ effect(k: Kit, kind: BoardSound, t: number, n: number): void;
  /** At this sound the tune begins again, with everybody in it. */ again?: BoardSound;
}
export const BOARD_MUSIC: Record<string, BoardMusic> = {
  map: { places: PLACES, sounds: BOARD_SOUNDS, effect: boardEffect, again: 'dawn' },
  paper: PAPER_BOARD,
  swell: SWELL_BOARD,
  garden: GARDEN_BOARD,
  line: LINE_BOARD,
  frost: FROST_BOARD,
  organ: ORGAN_BOARD,
  dusk: LAMPLESS_BOARD,
};
/** Closing scenes with music of their own, by level: a piece that keeps to the scene's clock and then leads into the board's (`then` in its score). */
export const CLOSING: Record<string, string> = { hauler: 'hats' };
