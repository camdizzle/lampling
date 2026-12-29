/** What World 7 says on the title, on the cards after its levels and on its board. */
import { count, stillDark, unlit, type BoardText, type Tale } from '../../board/tell';
import { WORLDS } from '../../level';
import { ended } from '../../save';

export const TALE: Tale = {
  greeting(d) { if (!WORLDS[6] || !ended(d, 6)) return null; const left = unlit(d, 6).length; return left ? stillDark(left, ' in the organ') : 'The organ is playing. Some of it is even right.'; },
  card(d, i, left, news) { return { head: i.last ? 'He has played a wrong note' : 'Another pipe can breathe', line: i.last ? 'It was the last one of the tune, and it was a little too high. Nothing fell down. He played it again.' : i.first && !left ? 'That was the last dark lamp in the organ.' : i.first && ended(d, 6) ? stillDark(left, ' in the organ') : news }; },
};
export const TEXT: BoardText = {
  squares: {}, crossing: {},
  after: {
    1: 'It hums a little now. It stops before the end.', 2: 'You can hear yourself walking down there. You are not.', A: 'The light has gone home by itself.', 3: 'It is still warm, wherever you have been.', 4: 'Somebody has pulled out the plug. It is only damp now.', 5: 'They have written new labels. These are wrong as well.',
    P: 'They have stopped biting. They sway.', W: 'Something in there has breathed in.', 6: 'It has made up its mind. It goes down.', B: 'Somebody is playing your tune. They have changed a bit in the middle.', 7: 'One of them has a flower. It is not saying anything about it.', 8: 'They are singing. One of them has the wrong page.',
    9: 'One key sticks. Everybody likes it best.', F: 'That was not thunder. That was the lowest one, turning over.', Q: 'They hold the last note but one, and wait.', K: 'The ship lies at the jetty. Its bag is empty, and he is mending the squeak.',
  },
  aside: (p, stop) => (stop === 'K' && p.done.has('Q') && !p.done.has('K') ? 'The bag goes in and out, very slowly. It is only ever in.' : stop === 'W' && !p.done.has('W') ? 'If you hold your ear to it, there is nothing.' : stop === 'start' && p.done.has('K') ? 'The boatman is whistling. He has the end of it wrong.' : ''),
  tally: (left, won) => (won ? (left ? stillDark(left) : 'The organ is playing.') : !left ? 'Only the Bellows Ship is left' : `${count(left)[0].toUpperCase()}${count(left).slice(1)} lamp${left > 1 ? 's' : ''} before the Bellows Ship`),
  own: true, go: { K: 'Climb on' }, again: { K: 'Play' }, beyond: 'The tune goes on over the water, and somebody out there has answered it.',
};
