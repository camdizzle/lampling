/** What the game knows of each world besides its levels: name, music and words. Pure; the boards' rules are in webs.ts, and what is drawn is in scenes.ts. */
import type { BoardText, Tale } from '../board/tell';
import * as eight from './eight/words';
import * as five from './five/words';
import * as four from './four/words';
import * as six from './six/words';
import * as seven from './seven/words';
import * as one from './one/words';
import * as three from './three/words';
import * as two from './two/words';

export interface World {
  /** What the signpost to it says aloud. */ name?: string; /** the piece its board plays (audio-noon.ts, BOOK) */ music: string; tale: Tale; /** what its board says */ text: BoardText;
  /** The level whose closing scene may be watched again from the board. */ ending?: string;
}
export const LANDS: World[] = [
  { music: 'map', tale: one.TALE, text: one.TEXT },
  { name: 'The Long Noon', music: 'paper', tale: two.TALE, text: two.TEXT, ending: 'legs' },
  { name: 'The Homing Sea', music: 'swell', tale: three.TALE, text: three.TEXT, ending: 'fathom' },
  { name: 'The Tall Morning', music: 'garden', tale: four.TALE, text: four.TEXT, ending: 'tobias' },
  { name: 'The Drying Sky', music: 'line', tale: five.TALE, text: five.TEXT, ending: 'flatiron' },
  { name: 'The Kept Winter', music: 'frost', tale: six.TALE, text: six.TEXT, ending: 'sledge' },
  { name: 'The Unplayed Organ', music: 'organ', tale: seven.TALE, text: seven.TEXT, ending: 'bellows' },
  { name: 'The Lampless Land', music: 'dusk', tale: eight.TALE, text: eight.TEXT, ending: 'darkhouse' },
];
