/** Everything World 3 has for the ears, in one register: each place, each encounter and the board brings one `Land` in a file of its own. The houses are in audio-house.ts. And the sounds that all its places share. */
import { TOWN } from './audio-town';
import { BEDS } from './audio-beds';
import { FERRY } from './audio-ferry';
import { DOORS } from './audio-doors';
import { UPSTAIRS } from './audio-upstairs';
import { PEARS } from './audio-pears';
import { LETTERS } from './audio-letters';
import { MARKET } from './audio-market';
import { GORGE } from './audio-gorge';
import { CLOAKS } from './audio-cloaks';
import { STAIRS } from './audio-stairs';
import { FATHOM } from './audio-fathom';
import { BUTTONBY } from './audio-buttonby';
import { SHELL } from './audio-shell';
import { SWELL } from './audio-swell';
import { WEND } from './audio-wend';
import { CUPBOARD_SOUNDS, cupboardEffect } from './audio-cupboard';
import type { Kit } from './audio-noon-fx';
import type { Land } from './audio-land';
import type { Want } from './audio-synth';

export const LANDS_THREE: Record<string, Land> = { town: TOWN, beds: BEDS, ferry: FERRY, doors: DOORS, upstairs: UPSTAIRS, pears: PEARS, letters: LETTERS, market: MARKET, gorge: GORGE, cloaks: CLOAKS, stairs: STAIRS, fathom: FATHOM, wend: WEND, buttonby: BUTTONBY, shell: SHELL, swell: SWELL };
/** To have ready before they are asked for. */
export const NIGHT_SOUNDS: readonly Want[] = [['soft'], ['brush'], ['tick'], ...[62, 66, 69, 74, 78, 81].flatMap(m => [['glass', m], ['bowl', m]] as const), ...[57, 62, 66, 69, 74].map(m => ['kalimba', m] as const), ...CUPBOARD_SOUNDS];
/** How high the sea lies: from it one hears whether it comes or goes. */
let lies = -99;
export const seaIs = (h: number) => { lies = h; };
/** Encounters that follow their own events. The place's own number (`Mood.cue`) is not for them. */
export const OWN_STATE: ReadonlySet<string> = new Set(['wend', 'buttonby', 'shell']);
/** The sea, and the common things of its shores. Plays an event and returns true, or false to leave it to World 1's. `n` and `i` as the events have them. Notes are written in D. */
export function nightEffect(k: Kit, type: string, t: number, n: number, i: number): boolean {
  switch (type) {
    case 'tide': {
      // It comes with a long breath and five glass notes upwards, and goes with the same ones down.
      if (Math.abs(n - lies) < 0.05) return nightEffect(k, 'tide-step', t, n, i); const up = n > lies; lies = n; k.whoosh(up ? 180 : 700, up ? 900 : 240, up ? 420 : 150, t, 2.4, 0.34, 0.5); k.whoosh(300, 520, 260, t + 0.5, 2.6, 0.16, 0.7); const row = [62, 69, 74, 78, 81]; (up ? row : row.slice().reverse()).forEach((m, j) => { k.note('glass', m, t + 0.05 + j * 0.13, 0.2 - j * 0.02, 1.6); if (j < 2) k.note('bowl', m, t + j * 0.13, 0.2, 2); }); return true;
    }
    case 'tide-step': k.whoosh(260, 480, 220, t, 0.7, 0.13, 0.7); k.note('bowl', 69, t, 0.1, 1.4); return true;
    case 'draw': k.whoosh(140, 620, 380, t, 1.1, 0.3, 0.8); [57, 62, 66].forEach((m, j) => k.note('kalimba', m, t + 0.1 + j * 0.09, 0.26)); return true;
    case 'chimney': k.whoosh(260, 1900, 600, t, 0.55, 0.42, 0.8); k.note('glass', 81, t + 0.06, 0.2); return true;
    case 'door': if (n) { k.note('kalimba', 62, t, 0.24, 0.6); k.air('brush', t, 0.2, 0.8); k.note('glass', 74, t + 0.07, 0.1); } else { k.drum(43, t, 0.3, 1, 0.3); k.air('tick', t + 0.05, 0.12, 0.7); } return true;
  }
  return cupboardEffect(k, type, t, n, i);
}
