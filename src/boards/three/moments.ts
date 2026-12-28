/** Moments of World 3's story for the preview page (`preview/board.html?board=three&state=<name>`) and the tests. Pure. */
import type { Preset } from '../../board/presets';
import { THREE } from './web';

/** The roads he takes when he goes from one of these stops to the next. */
function walk(...stops: string[]) {
  const out = new Set<string>(); for (let i = 1; i < stops.length; i++) { const k = THREE.roads.findIndex(r => (r.a === stops[i - 1] && r.b === stops[i]) || (r.b === stops[i - 1] && r.a === stops[i])); if (k < 0) throw new Error(`no road from ${stops[i - 1]} to ${stops[i]}`); out.add(THREE.roadName(k)); } return [...out];
}
/** `done` in the order in which he has lit them: that is what the sea has gone by, unless `sea` says that he has rung for it since. */
const make = (name: string, done: string, at: string, way: string, more: Partial<Preset> = {}): Preset => {
  const lit = done.split(' ').filter(Boolean), stops = lit.filter(k => THREE.played.includes(k)), sea = stops.reduce<0 | 1>((s, k) => THREE.seaAfter(k, s), 0);
  return { name, done: lit, at, walked: way ? walk(...way.split(' ')) : [], relics: Object.fromEntries(stops.map((k, i) => [k, 1 + (i % 3)])), marks: [], sea, ...more };
};
const TOD = 'start 1 2 3 D', TOX = `${TOD} X`, ON = `${TOX} 4 X 5 6 Y`, FAR = `${ON} 7 Y 8`, ISLES = '2 T P', RUNG = { marks: ['rung'] }, DEEP = { marks: ['rung', 'deep'] }, ALL = ['rung', 'deep', 'followed'];
const joined = (...ways: string[]) => [...new Set(ways.flatMap(w => walk(...w.split(' '))))];
export const MOMENTS: Record<string, Preset> = {
  new: make('New', '', 'start', ''),
  town: make('At the town', '', '1', 'start 1'),
  first: make('First', '1', '1', 'start 1'),
  beds: make('Two', '1 2', '2', 'start 1 2'),
  loft: make('On the islet', '1 2', 'T', 'start 1 2 T'),
  cup: make('The hill', '1 2 T', 'P', `start 1 ${ISLES}`),
  aground: make('Aground', '1 2 3 T', '3', 'start 1 2 3 2 T'),
  bell: make('The bell', '1 2 3 D T', 'D', `${TOD} 3 2 T`),
  fork: make('Stones and beds', '1 2 3 D T', 'X', `${TOX} D 3 2 T`),
  low: make('Rung away', '1 2 3 D T', 'X', `${TOX} D 3 2 T`, { ...RUNG, sea: 0 }),
  over: make('Over the beds next', '1 2 3 D T 4', 'X', `${TOX} 4 X D 3 2 T`, { ...RUNG, sea: 1 }),
  letters: make('Letters', '1 2 3 D T 4 5 6', '6', `${TOX} 4 X 5 6 5 X D T`, RUNG),
  halfway: make('Halfway', '1 2 3 D T 4 5 6 7', 'W', `${ON} 7 W`, RUNG),
  coats: make('The coats', '1 2 3 D T 4 5 6 7 8 M', 'M', `${FAR} Z W M`, DEEP),
  deep: make('The Deep End', '1 2 3 D 4 5 6 7 8', '8', FAR, DEEP),
  trail: make('The trail', '1 2 3 D T 4 5 6 7 8 9', '9', `${FAR} Z 9`, DEEP),
  last: make('Last', '1 2 3 D 4 5 6 7 8 M 9 T P', 'K', '', { marks: ALL, walked: joined(`${ON} 7 W M`, `${FAR} Z 9 K`, `W Z T P`, '2 T D') }),
  // From before the levels opened in their order.
  left: make('Some left out', '1 2 3 D 4 6 7 9 K', 'K', `${TOX} 4 6 Y 7 W Z 9 K`, { marks: ['rung', 'followed'] }),
  done: make('Done', '1 2 3 D 4 5 6 7 8 M 9 K T P', 'K', '', { marks: ALL, walked: joined(`${ON} 7 W M start`, `${FAR} Z 9 K`, `W Z T P`, '2 T D') }),
};
