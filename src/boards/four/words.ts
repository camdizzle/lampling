/** What World 4 says on the title, on the cards after its levels and on its board. */
import { count, stillDark, unlit, type BoardText, type Tale } from '../../board/tell';
import { WORLDS } from '../../level';
import { ended } from '../../save';

export const TALE: Tale = {
  greeting(d) { if (!WORLDS[3] || !ended(d, 3)) return null; const left = unlit(d, 3).length; return left ? stillDark(left, ' in the garden') : 'Good morning. He is watching where he puts his feet.'; },
  card(d, i, left, news) { return { head: i.last ? 'Good morning, Tobias' : 'The grass lets you through', line: i.last ? 'He looked under his foot. There was nobody there. So he took a step.' : i.first && !left ? 'That was the last dark corner of the garden.' : i.first && ended(d, 3) ? stillDark(left, ' in the garden') : news }; },
};
export const TEXT: BoardText = {
  squares: { X: 'The middle of the leaf' }, crossing: { X: 'All the veins meet here. You can feel it drinking.' },
  after: {
    1: 'It parts for you now. It thinks you are the gardener.', 2: 'The big drop has fallen. The pond has said thank you.', 3: 'Everything is in balance again, more or less.', D: 'You danced it right. They have told the whole hive about you.', A: 'You have not grown. Somebody wrote it down all the same.',
    4: 'It is this year down there now.', B: 'One of them came up exactly as tall as it said on the packet.', 5: 'It is morning. They all agree on it at last.', M: 'They have met. The weather does not know what to do.', 6: 'You are the right size. You always were.', K: 'He is awake. He is watching where he puts his feet.',
  },
  aside: (p, stop) => (stop === 'K' && p.done.has('6') && !p.done.has('K') ? 'That hill is breathing.' : stop === 'start' && p.done.has('K') ? 'The cup is gone. It was just his size.' : ''),
  tally: (left, won) => (won ? (left ? stillDark(left) : 'Good morning.') : !left ? 'Only the hill is left' : `${count(left)[0].toUpperCase()}${count(left).slice(1)} lamp${left > 1 ? 's' : ''} before the hill`),
  own: true, go: { K: 'Climb' }, again: { K: 'Play' }, beyond: 'He can reach what is up there. Nobody has asked him yet.',
};
