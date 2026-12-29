/** What World 8 says on the title, on the cards after its levels and on its board. It is the last world, so its words are also the last words of the game. */
import type { SaveData } from '../../contracts';
import { count, stillDark, unlit, type BoardText, type Tale } from '../../board/tell';
import { WORLDS } from '../../level';
import type { SaveData } from '../../contracts';
import { ended } from '../../save';

/** Whoever came by a lantern may have left lamps dark in the worlds before this one, and is not told that all of them burn. */
const all = (d: SaveData) => WORLDS.every((_, w) => !unlit(d, w).length);
/** Is every place of every world lit? Whoever came here by a lamphook has left some of them dark. */
const whole = (d: SaveData) => WORLDS.every((_, w) => !unlit(d, w).length);
export const TALE: Tale = {
  greeting(d) { if (!WORLDS[7] || !ended(d, 7)) return null; const left = unlit(d, 7).length; return left ? stillDark(left, ' on the last road') : 'Good night. Father Douse is asleep, and you are the night light.'; },
  card(d, i, left, news) { return { head: i.last ? 'You are the night light' : 'Another lamp on the last road', line: i.last ? `Father Douse is asleep. ${all(d) ? 'Every lamp in all eight worlds is lit, and one small one stands' : 'One small lamp stands'} beside his bed and stays on. That was the last level. Good night.` : i.first && !left ? (all(d) ? (whole(d) ? 'That was the last dark lamp there was.' : 'That was the last dark lamp on the last road.') : 'That was the last dark lamp on this road.') : i.first && ended(d, 7) ? stillDark(left, ' on the last road') : news }; },
};
export const TEXT: BoardText = {
  squares: {}, crossing: {},
  after: {
    T: 'They have stopped ticking. A bird is looking into a chimney.', N: 'They lie at the quay with a lamp each. The river has turned out to be blue.', H: 'It lies open. It is warm, if you want to sit down.', I: 'It waved. It has not had much practice.', J: 'It has let go. It is rather proud of that.',
    A: 'They have been let out, and filled with ordinary air.', 1: 'All the posts are lit. Somebody has already leaned a bicycle on one.', 2: 'Something green is coming up through it.', F: 'The two halves have agreed on one front door.', S: 'It stands on the hill with its wheels off. It is very good at being a hill.', K: 'He is asleep. Go in quietly, if you must.',
  },
  aside: (p, stop) => (stop === 'K' && p.done.has('S') && !p.done.has('K') ? 'There is somebody at the window. He is looking at your light.' : stop === 'start' && p.done.has('K') ? 'From here you can see all eight worlds, if you count this one.' : ''),
  tally: (left, won) => (won ? (left ? stillDark(left) : 'Every lamp here is lit. Good night.') : !left ? 'Only the Dark House is left' : `${count(left)[0].toUpperCase()}${count(left).slice(1)} lamp${left > 1 ? 's' : ''} before the Dark House`),
  own: true, go: { K: 'Go in' }, again: { K: 'Tiptoe in' }, beyond: 'There is no road on from here, and none is needed. This is the last world, and you are its night light.',
};
