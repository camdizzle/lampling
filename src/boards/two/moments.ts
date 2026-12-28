/** Moments of World 2's story for the preview page (`preview/board.html?board=two&state=<name>`) and the tests. Pure. */
import type { Preset } from '../../board/presets';
import { TWO } from './web';

/** The roads he takes when he goes from one of these stops to the next. */
function walk(...stops: string[]) {
  const out = new Set<string>(); for (let i = 1; i < stops.length; i++) { const k = TWO.roads.findIndex(r => (r.a === stops[i - 1] && r.b === stops[i]) || (r.b === stops[i - 1] && r.a === stops[i])); if (k < 0) throw new Error(`no road from ${stops[i - 1]} to ${stops[i]}`); out.add(TWO.roadName(k)); } return [...out];
}
const make = (name: string, done: string, at: string, way: string, more: Partial<Preset> = {}): Preset => { const lit = done.split(' ').filter(Boolean); return { name, done: lit, at, walked: way ? walk(...way.split(' ')) : [], relics: Object.fromEntries(lit.filter(k => TWO.played.includes(k)).map((k, i) => [k, 1 + (i % 3)])), marks: [], ...more }; };
const TO3 = 'start 1 2 N 3', TOX = `${TO3} H X`, LEFT = `${TOX} 4 Y 5 Y R`, ALL = `${LEFT} K R Y B Y 5 X`;
export const MOMENTS: Record<string, Preset> = {
  new: make('New', '', 'start', ''),
  first: make('First', '1', '1', 'start 1', { marks: ['stone'] }),
  two: make('Two', '1 2', '2', 'start 1 2', { marks: ['stone'] }),
  door: make('At the fortress', '1 2', 'N', 'start 1 2 N', { marks: ['stone'] }),
  carpet: make('Carpet', '1 2 N', 'N', 'start 1 2 N', { marks: ['stone'] }),
  three: make('Three', '1 2 N 3 A', '3', `${TO3} N A start`, { marks: ['stone'] }),
  led: make('Number One', '1 2 N 3 H A', 'H', `${TO3} H`, { marks: ['stone', 'sheep'] }),
  bed: make('At the bed', '1 2 N 3 H A', 'start', `${TO3} H 3 N A start`, { marks: ['stone', 'sheep'] }),
  corner: make('Corner', '1 2 N 3 H A', '1', `${TO3} H 3 N A start`, { marks: ['stone', 'sheep', 'asleep'], gates: ['corner'] }),
  fork: make('The fork', '1 2 N 3 H A C', 'X', `${TOX} H 3 N A start 1 C`, { marks: ['stone', 'sheep', 'asleep'], gates: ['corner'] }),
  garden: make('The garden next', '1 2 N 3 H 4 A C B', 'Y', `${TOX} 4 Y B Y`, { marks: ['stone', 'sheep', 'asleep'], gates: ['corner'] }),
  mouth: make('At the shell', '1 2 N 3 H 4 5 A C B', 'R', `${TOX} 4 Y 5 Y B Y R`, { marks: ['stone', 'sheep', 'asleep'], gates: ['corner'] }),
  rope: make('The rope', '1 2 N 3 H 4 5 R A C B', 'R', LEFT, { marks: ['stone', 'inside', 'sheep', 'asleep'], gates: ['corner'] }),
  last: make('Last', '1 2 N 3 H 4 5 R A C B', 'K', ALL, { marks: ['stone', 'inside', 'sheep', 'asleep'], gates: ['corner'] }),
  // From before the levels opened in their order.
  left: make('One left out', '1 2 N 3 H 4 R K A', 'K', `${TOX} 4 Y R K`, { marks: ['stone', 'inside', 'climbed', 'over'] }),
  done: make('Done', '1 2 N 3 H 4 5 R K A B C', 'K', `${ALL} H 3 N A start 1 C`, { marks: ['stone', 'inside', 'sheep', 'asleep', 'climbed', 'over'], gates: ['corner'] }),
  // Somebody from before there was a board: places without a road, one of them lit; all of them lit but the world not yet at its end; and the end long ago.
  isles: make('Old places', 'R', 'start', '', { known: ['R', 'H'] }),
  asleep: make('Legs from afar', 'R H 4 K', 'start', '', { known: ['R', 'H', '4', 'K'] }),
};
