/** What World 5 says on the title, on the cards after its levels and on its board. */
import { count, stillDark, unlit, type BoardText, type Tale } from '../../board/tell';
import { WORLDS } from '../../level';
import { ended } from '../../save';

export const TALE: Tale = {
  greeting(d) { if (!WORLDS[4] || !ended(d, 4)) return null; const left = unlit(d, 4).length; return left ? stillDark(left, ' in the sky') : 'The sky is dry. It has been put back.'; },
  card(d, i, left, news) { return { head: i.last ? 'The sky is back up' : 'Another peg comes loose', line: i.last ? 'She folded her hands. It was a little creased, she said. Then she looked up for a long time.' : i.first && !left ? 'That was the last dark corner of the sky.' : i.first && ended(d, 4) ? stillDark(left, ' in the sky') : news }; },
};
export const TEXT: BoardText = {
  squares: { X: 'A corner of the quilt' }, crossing: { X: 'Four fields are sewn together here. Somebody did it by hand.' },
  after: {
    1: 'It is dry. It smells of the whole afternoon.', 2: 'You came out clean. So did the scarf.', 3: 'Not one of them is pointing at you any more.', D: 'He has sat down. He says it was the starch.', A: 'It was yours all along, he says. He is not sure what it was.', T: 'It holds. One can go up now, and down again.',
    4: 'They have all stopped at the same time. They are listening.', 5: 'There is one left. It is not going to burst. It has promised.', 6: 'They have waited after all. One of them says it was only resting.', 7: 'It is unfolded. It was a very large tablecloth.', C: 'It has gone off the boil. He has shrunk a little.', B: 'Now and then all three agree.',
    8: 'She has found the other sock.', 9: 'You can see where it ends. There is somebody at the other end.', K: 'The sky is where it belongs. There is one crease in it, and she has left it.',
  },
  aside: (p, stop) => (stop === 'K' && p.done.has('9') && !p.done.has('K') ? 'It is getting warm here, and very flat.' : stop === 'T' && !p.done.has('T') ? 'The thread goes up from here, and up, and up.' : stop === 'start' && p.done.has('K') ? 'His hand is still there. He has nodded off with it open.' : ''),
  tally: (left, won) => (won ? (left ? stillDark(left) : 'The sky is back up.') : !left ? 'Only the Flatiron is left' : `${count(left)[0].toUpperCase()}${count(left).slice(1)} lamp${left > 1 ? 's' : ''} before the Flatiron`),
  own: true, go: { K: 'Go aboard' }, again: { K: 'Play' }, beyond: 'The line goes on over the edge. Something cold is hanging on the far end.',
};
