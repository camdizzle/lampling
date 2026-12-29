/** What World 3 says on the title, on the cards after its levels and on its board (docs/world3/plan.md 4.9). */
import { count, unlit, type BoardText, type Tale } from '../../board/tell';
import { WORLDS } from '../../level';
import { ended } from '../../save';

/** One cup is left over in the morning, for a hand that nobody here has. Said until World 4 is open; from then on `onward` speaks. */
const CUP = 'One cup is left over. Nobody here has a hand that size.';
const asleep = (n: number) => (n === 1 ? 'One house still has its lamp on.' : `${count(n)[0].toUpperCase()}${count(n).slice(1)} houses still have their lamps on.`);
/** The same, short enough for one line over the board on an upright phone. */
const awake = (n: number) => (n === 1 ? 'One lamp is still on.' : `${count(n)[0].toUpperCase()}${count(n).slice(1)} lamps are still on.`);
export const TALE: Tale = {
  greeting(d) { if (!WORLDS[2] || !ended(d, 2)) return null; const left = unlit(d, 2).length; return left ? asleep(left) : 'Good morning. She is sitting where she always sat.'; },
  card(d, i, left, news) { return { head: i.last ? 'Good morning' : 'Somebody is up here', line: i.last ? 'The sea knew the way. It only needed a light left on.' : i.first && !left ? 'That was the last house. Now everybody is home, and so is the sea.' : i.first && ended(d, 2) ? asleep(left) : news }; },
};
export const TEXT: BoardText = {
  squares: { X: 'Stones and beds', Y: 'Where the roads part', W: 'The corner by the laundry', Z: 'The foot of the stairs', /* two long names, where a way leads to them */ D: 'Too Many Front Doors', M: 'The Cloakroom' },
  crossing: { X: 'At low sea there are stones. At high sea there are beds.', Y: 'One road is full. One road is empty.', W: 'It smells of soap here, and of wet wool.', Z: 'You can hear it on the stairs.' },
  after: {
    1: 'Here it comes. It is only looking for a bed.', 2: 'One of them was empty. It has been waiting for you.', 3: 'She is late. She thinks you are the harbour.', D: 'He has made a great many doors. This is the bell to all of them.', 4: 'It has found the way down. Nobody up there minds.', 5: 'They still ring a little, when you go by.',
    6: 'All of it is posted. Somebody will read it in the morning.', 7: 'Every cup is on its hook again. Nearly every cup.', 8: 'She has found something to lie against.', M: 'He has buttoned them all together. He had the hands for it.', 9: 'Something has gone by, and left a road.', K: 'The sea knew the way. It only needed a light left on.', T: 'Your steps are on it. It would sail.', P: 'Somebody will be missing this.',
  },
  // In the morning it is said differently where it all began. Until something has gone by, nobody knows who used to sit there. And whoever chose the market has not seen the gorge.
  aside: (p, stop) => (stop === 'start' && p.done.has('K') ? 'It is morning, and everybody is holding it.' : stop === 'K' && p.done.has('9') && !p.done.has('K') ? 'She went to look for the sea. The sea went to look for her.' : stop === 'P' && p.done.has('K') && p.done.has('P') ? CUP : stop === '8' && p.done.has('K') && !p.done.has('8') ? 'She found it without you. She would still like to show you.' : ''),
  heard: p => (p.sea ? 'The sea is high.' : 'The sea is low.'),
  tally: (left, won) => (won ? (left ? awake(left) : 'Good morning.') : left ? `${left + 1} places still asleep` : '1 place still asleep'),
  strip: true, own: true, go: { 8: 'Go down', K: 'Follow her' }, again: { K: 'Play' }, beyond: CUP, onward: 'The cup that was left over has drifted ashore. It is very green over there.',
};
