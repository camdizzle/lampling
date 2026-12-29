/** What World 6 says on the title, on the cards after its levels and on its board. */
import { count, stillDark, unlit, type BoardText, type Tale } from '../../board/tell';
import { WORLDS } from '../../level';
import { ended } from '../../save';

export const TALE: Tale = {
  greeting(d) { if (!WORLDS[5] || !ended(d, 5)) return null; const left = unlit(d, 5).length; return left ? stillDark(left, ' in the snow') : 'It is Wednesday. The snow has been let go.'; },
  card(d, i, left, news) { return { head: i.last ? 'He has gone in for supper' : 'Another window lights up', line: i.last ? 'He had only wanted to keep the best day. They told him it would snow again. He had not known that.' : i.first && !left ? 'That was the last dark window in the snow.' : i.first && ended(d, 5) ? stillDark(left, ' in the snow') : news }; },
};
export const TEXT: BoardText = {
  squares: {}, crossing: {},
  after: {
    1: 'Somebody has written your name in the ice. It is spelled wrong.', 2: 'It has stopped. It says it was going here.', 3: 'You can see through them now. There is a cat behind the third one.', D: 'He has thawed a little. He asks if it is still Tuesday.', A: 'The pot is still on.', 4: 'The arms are resting. One of them waves.',
    5: 'They have hung their lamps by the door, in case you come back.', 6: 'One of them has noticed now.', 7: 'It is much longer from down here.', C: 'It has let its breath out. You can see it.', B: 'He is shaking all of them again.', 8: 'The snow is folded back, like a blanket.',
    9: 'It is still blue. It was never anything else.', 10: 'It was: "Look, it is snowing."', W: 'They have gone home. It can fall by itself after all.', K: 'The sledge is standing by the door. There is light in all its windows.',
  },
  aside: (p, stop) => (stop === 'K' && p.done.has('W') && !p.done.has('K') ? 'Somebody is calling from a house, far off. Somebody up there is pretending not to hear.' : stop === 'C' && !p.done.has('C') ? 'It has gone very quiet, all at once.' : stop === 'start' && p.done.has('K') ? 'The sock is dripping. It will be dry by tomorrow.' : ''),
  tally: (left, won) => (won ? (left ? stillDark(left) : 'The winter has been let go.') : !left ? 'Only the Great Sledge is left' : `${count(left)[0].toUpperCase()}${count(left).slice(1)} lamp${left > 1 ? 's' : ''} before the Great Sledge`),
  own: true, go: { K: 'Climb on' }, again: { K: 'Play' }, beyond: 'The ice is open, and a boat has come. It smells of soot where it has been.',
};
