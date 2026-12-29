/** World 8's board: a wide land in the dark. The road goes in along the south, past the engines and the barges and over a long bridge under which three hands lie; it comes back through the middle, over the soot, to the house with two halves; and along the north it follows the last engine to the hill with the Dark House. There is no way on from there: it is the last world. Pure data. */
import { createWeb } from '../../board/web';

export const EIGHT = createWeb({
  id: 'eight', cols: 17, rows: 11,
  nodes: [
    { id: 'start', kind: 'start', x: 0, y: 9, name: 'The Last Lit Step', line: 'Behind you it is evening. In front of you it is only dark.' },
    { id: 'T', kind: 'level', x: 3, y: 9, level: 'engines', name: 'The Snuffing Engines', line: 'They stand in a row and tick. They are cooling down, or warming up.' },
    { id: 'N', kind: 'level', x: 6, y: 9, level: 'barges', name: 'The Coal Barges', line: 'The river is black, and so is everything on it.' },
    { id: 'H', kind: 'level', x: 9, y: 9, level: 'grasp', name: 'The First Hand', line: 'It is very big. It is holding itself quite still.' },
    { id: 'I', kind: 'level', x: 11, y: 9, level: 'grope', name: 'The Second Hand', line: 'The first one must have told it.' },
    { id: 'J', kind: 'level', x: 13, y: 9, level: 'clutch', name: 'The Third Hand', line: 'Three hands. Do not ask whose the third one is.' },
    { id: 'A', kind: 'level', x: 15, y: 5, level: 'balloons', name: 'The Night Balloons', line: 'Somebody has tied them down. Somebody else is untying them.' },
    { id: '1', kind: 'level', x: 11, y: 5, level: 'ashes', name: 'The Lampless Mile', line: 'It used to be the brightest street there was.' },
    { id: '2', kind: 'level', x: 7, y: 5, level: 'quicksoot', name: 'The Soft Soot', line: 'It looks like a feather bed. That is how it gets you.' },
    { id: 'F', kind: 'fortress', x: 2, y: 5, level: 'halves', name: 'The House with Two Halves', line: 'One half says good evening. The other half says it back.' },
    { id: 'S', kind: 'level', x: 6, y: 1, level: 'greatengine', name: 'The Great Snuffer', line: 'What you took for a hill has wheels.' },
    { id: 'K', kind: 'castle', x: 13, y: 1, level: 'darkhouse', name: 'The Dark House', line: 'One window. Nobody has drawn the curtain.' },
  ],
  roads: [
    { a: 'start', b: 'T', via: [[1, 9], [2, 9]] },
    { a: 'T', b: 'N', via: [[4, 9], [5, 9]] },
    { a: 'N', b: 'H', via: [[7, 9], [8, 9]] },
    { a: 'H', b: 'I', via: [[10, 9]] },
    { a: 'I', b: 'J', via: [[12, 9]] },
    { a: 'J', b: 'A', via: [[14, 9], [15, 9], [15, 8], [15, 7], [15, 6]] },
    { a: 'A', b: '1', via: [[14, 5], [13, 5], [12, 5]] },
    { a: '1', b: '2', via: [[10, 5], [9, 5], [8, 5]] },
    { a: '2', b: 'F', via: [[6, 5], [5, 5], [4, 5], [3, 5]] },
    { a: 'F', b: 'S', via: [[2, 4], [2, 3], [2, 2], [2, 1], [3, 1], [4, 1], [5, 1]] },
    { a: 'S', b: 'K', via: [[7, 1], [8, 1], [9, 1], [10, 1], [11, 1], [12, 1]] },
  ],
  played: ['T', 'N', 'H', 'I', 'J', 'A', '1', '2', 'F', 'S', 'K'],
  gates: {},
  shut: 'You cannot see your own feet. This opens when this lamp is lit.', order: id => `You cannot see your own feet. This opens when lamp ${id} is lit.`,
  passed: {}, back: { stop: 'start', dir: 'left' },
});
