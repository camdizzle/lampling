/** A tiny board that belongs to no world of the game: the worked example of docs/boards.md. The tests and the preview page put it behind the last world; the game itself never loads it. Pure: its scene is in scene.ts. */
import { createWeb } from '../../board/web';
import { stillDark } from '../../board/tell';
import { orchard } from '../../levels/orchard';
import { WORLDS, addLevels, type LevelData } from '../../level';
import { LANDS } from '..';
import { WEBS } from '../webs';

export const SAMPLE = createWeb({
  id: 'sample', cols: 9, rows: 6,
  nodes: [
    { id: 'start', kind: 'start', x: 0, y: 4, name: 'The Jetty', line: 'Everything here is made up.' },
    { id: '1', kind: 'level', x: 2, y: 4, level: 'sample-pond', name: 'The Small Pond', line: 'It is only a sample of water.' },
    { id: 'X', kind: 'square', x: 4, y: 4, name: 'Where to?', line: '' },
    { id: '2', kind: 'fortress', x: 4, y: 2, level: 'sample-mill', name: 'The Mill', line: 'It grinds nothing at all.' },
    { id: 'H', kind: 'house', house: 'drums', x: 6, y: 4, name: 'The Hut', line: 'Somebody is humming.' },
    { id: 'K', kind: 'castle', x: 8, y: 1, level: 'sample-tower', name: 'The Tower', line: 'The last lamp of a very small land.' },
  ],
  roads: [
    { a: 'start', b: '1', via: [[1, 4]] },
    { a: '1', b: 'X', via: [[3, 4]] },
    { a: 'X', b: '2', via: [[4, 3]] },
    { a: 'X', b: 'H', via: [[5, 4]] },
    { a: 'H', b: 'K', via: [[7, 4], [8, 4], [8, 3], [8, 2]], gate: 'sluice' },
  ],
  played: ['1', '2', 'K'],
  gates: { sluice: { needs: ['2'], why: () => 'The sluice is shut. The mill has to turn first.' } },
  shut: 'The road goes on when this lamp is lit.', passed: {}, back: { stop: 'start', dir: 'left' },
});

/** Puts the board behind the last world and gives the number of its world, from 0. Three levels stand in for its places. */
export function enlist(): number {
  const had = WEBS.indexOf(SAMPLE); if (had >= 0) return had; const w = WORLDS.length;
  addLevels(SAMPLE.nodes.filter(n => n.level).map((n): LevelData => ({ ...orchard, id: n.level!, name: n.name, line: n.line, world: w + 1 })));
  WEBS[w] = SAMPLE;
  LANDS[w] = {
    name: 'The Sample', music: 'map', tale: { greeting: () => null, card: (_, _i, left, opened) => ({ head: 'A lamp is lit', line: opened || (left ? stillDark(left) : 'That was all of them.') }) },
    text: { squares: { X: 'The middle' }, after: { 1: 'The pond is awake.', 2: 'The wheel turns.', K: 'The day has come.', H: 'The hut hums along.' }, tally: (left, won) => (won ? 'All lamps burn.' : `${left} still dark, and the tower`), beyond: 'There is nothing behind the sample.', strip: true },
  };
  return w;
}
