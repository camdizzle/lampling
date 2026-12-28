/** The web of World 2's board: docs/world2-board.md 4.2, where every stop and square is drawn. Pure data. What happens on it by itself is in story.ts. */
import { createWeb } from '../../board/web';

const DAYLIGHT = 'The road goes on when it is night here.';

export const TWO = createWeb({
  id: 'two', cols: 17, rows: 9, islands: true,
  nodes: [
    { id: 'start', kind: 'start', x: 11, y: 8, name: 'The Last Step', line: 'The stair ends here. So does the evening.' },
    { id: '1', kind: 'level', x: 14, y: 8, level: 'stare', name: 'The Staring Field', line: 'They have looked at the sun for years. Be something better to look at.' },
    { id: '2', kind: 'level', x: 15, y: 4, level: 'sheep', name: 'Four Million Sheep', line: 'Everybody has been counting. Here they all are.' },
    { id: 'N', kind: 'fortress', x: 11, y: 1, level: 'folds', name: 'The House of Folded Nights', line: 'Washed, ironed, folded, and never once used.' },
    { id: 'A', kind: 'house', x: 11, y: 4, house: 'drowsy', name: 'The Drowsy House', line: 'Nobody in here is in a hurry. Not even the kettle.' },
    { id: '3', kind: 'level', x: 8, y: 3, level: 'stones', name: 'The Forgetful Stones', line: 'No sky to be in. So they came down, and forgot.' },
    { id: 'H', kind: 'level', x: 7, y: 8, level: 'hours', name: 'The Rolling Hours', line: 'Night is round. This land is flat.' },
    { id: 'X', kind: 'square', x: 3, y: 6, name: 'Where to?', line: 'One road looks into the water. One road looks behind you. The water comes first.' },
    { id: '4', kind: 'level', x: 6, y: 4, level: 'flats', name: 'The Still Flats', line: 'Look down. Somebody left the lights on.' },
    { id: '5', kind: 'level', x: 0, y: 4, level: 'toes', name: 'The Garden of Short Shadows', line: 'At noon a shadow is kept short. Mind the end of it.' },
    { id: 'Y', kind: 'square', x: 4, y: 2, name: 'Where to?', line: '' },
    { id: 'B', kind: 'house', x: 4, y: 0, house: 'dreams', name: 'The Waiting Room', line: 'They came to be dreamed. Nobody came to dream them.' },
    { id: 'R', kind: 'level', x: 4, y: 4, level: 'reef', leaves: 'inside', name: 'The Bare Reef', line: 'The sea left, and the day stayed.' },
    { id: 'K', kind: 'castle', x: 2, y: 4, level: 'legs', leaves: 'climbed', name: 'The Long Legs of Noon', line: 'Somebody up here is holding the day open.' },
    { id: 'C', kind: 'house', x: 16, y: 7, house: 'spare', hidden: true, touch: [15.5, 7.55], name: 'The House of Spare Stars', line: 'A few would not stay down. She keeps them in a box.' },
  ],
  roads: [
    { a: 'start', b: '1', via: [[12, 8], [13, 8]] },
    { a: '1', b: '2', via: [[14, 7], [14, 6], [14, 5], [14, 4]] },
    { a: '2', b: 'N', via: [[15, 3], [15, 2], [15, 1], [14, 1], [13, 1], [12, 1]] },
    { a: 'N', b: 'A', via: [[11, 2], [11, 3]], gate: 'carpet', bare: true },
    { a: 'A', b: 'start', via: [[11, 5], [11, 6], [11, 7]], gate: 'carpet', bare: true },
    { a: 'N', b: '3', via: [[10, 1], [9, 1], [8, 1], [8, 2]] },
    { a: '3', b: 'H', via: [[8, 4], [8, 5], [8, 6], [8, 7], [7, 7]] },
    { a: 'H', b: 'X', via: [[6, 8], [5, 8], [4, 8], [3, 8], [3, 7]] },
    { a: 'X', b: '4', via: [[4, 6], [5, 6], [6, 6], [6, 5]] },
    { a: 'X', b: '5', via: [[2, 6], [1, 6], [0, 6], [0, 5]], after: '4' },
    { a: '4', b: 'Y', via: [[6, 3], [6, 2], [5, 2]] },
    { a: '5', b: 'Y', via: [[0, 3], [0, 2], [1, 2], [2, 2], [3, 2]] },
    { a: 'Y', b: 'B', via: [[4, 1]] },
    { a: 'Y', b: 'R', via: [[4, 3]], after: '5' },
    { a: 'R', b: 'K', via: [[3, 4]], gate: 'ladder' },
    { a: '1', b: 'C', via: [[15, 8], [16, 8]], gate: 'corner', bare: true },
  ],
  played: ['1', '2', 'N', '3', 'H', '4', '5', 'R', 'K'],
  gates: {
    carpet: { needs: ['N'], head: 'Not this way yet', why: (_, from) => (from === 'N' ? DAYLIGHT : 'A brass peg. Something long was meant to be tied here.') },
    ladder: { needs: ['N', 'R'], why: () => 'It goes up and up. There is nothing to hold on to yet.' },
    corner: { needs: [], mark: true, head: 'The Paperweight', why: () => 'He has not blinked since the day began. He cannot yawn alone.' },
  },
  shut: DAYLIGHT, order: id => `This road opens when it is night at ${id}.`, marks: ['stone', 'inside', 'sheep', 'asleep', 'climbed', 'over'], passed: { '4': ['5', 'R'], '5': ['4', 'R'] },
  back: { stop: 'start', dir: 'down' }, onward: { stop: 'K', dir: 'up' },
});
