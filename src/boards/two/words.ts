/** What World 2 says on the title, on the cards after its levels and on its board (docs/world2-board.md 4.8). */
import { count, unlit, type BoardText, type Tale } from '../../board/tell';
import { ended, progressOf, visited } from '../../save';
import { following, waiting } from './story';
import { TWO } from './web';

const many = (n: number) => `${count(n)[0].toUpperCase()}${count(n).slice(1)}`;
/** Places left out, once everything else is done. */
const awake = (n: number) => (n > 1 ? `${many(n)} places are still wide awake.` : 'One place is still in daylight.');

export const TALE: Tale = {
  greeting(d) {
    if (!ended(d, 1)) return null; if (!ended(d, 0)) return 'Old Vigil is asleep, but a ship still tows the dusk.'; const left = unlit(d, 1).length; if (left) return `Old Vigil is asleep, but ${left > 1 ? `${count(left)} places are still wide awake` : 'one place is still in daylight'}.`;
    return unlit(d, 0).length ? null : ended(d, 2) ? 'The lamps are lit and Old Vigil is asleep. Come in quietly.' : 'The lamps are lit and Old Vigil is asleep. Somewhere below, the sea is not.';
  },
  card(d, i, left, news) {
    let line = news; if (i.last) line = 'Old Vigil has closed both eyes. When morning comes, it will come by itself.';
    else if (i.first && !left) line = 'That was the last bright place. Now the whole land is asleep.';
    else if (i.first && ended(d, 1)) line = awake(left);
    else if (i.first && i.level === 'folds') line = `Every night she had saved is out of its drawer. ${news}`.trim();
    // Where both roads of the fork have met again stands a house, and a house is no level.
    else if (i.first && (i.level === 'flats' || i.level === 'toes') && !visited(d, 'two.B') && TWO.reached(progressOf(d, 1)).has('B')) line = `${news} Where the roads meet, a small door stands open.`.trim();
    return { head: i.last && !left ? 'Good night' : 'Night falls', line };
  },
};

const others = (p: { done: Set<string> }) => ['1', '2', 'N', '3', 'H', '4', '5', 'R'].filter(k => !p.done.has(k)).length;
export const TEXT: BoardText = {
  squares: { X: 'The fork', Y: 'Where the roads meet' }, crossing: { X: 'One road looks into the water. One road looks behind you. The water comes first.' },
  after: {
    1: 'They have all turned round. They like the small light better.', 2: 'Counted, every one of them. Almost.', N: 'She lets go of the nights. One of them would like to be a road.', 3: 'They remember now. Look up.', H: 'Night goes round, and the land lies flat under it.',
    4: 'The lights down there were only waiting for him.', 5: 'The shadows have gone out to stretch.', R: 'Somewhere above, somebody lets down a rope.', K: 'He has shut both eyes. She has tucked him in.', A: 'Everything in here is asleep. Even the house.', B: 'One of them has found somebody to follow.', C: 'One drawing in the sky is yours.',
  },
  marks: { stone: 'He is holding the corner down. He would love to yawn.', sheep: '\u201cI was first. May I lie down yet?\u201d', asleep: 'And one more.' },
  aside(p, stop) {
    const over = p.marks?.has('over');
    // Miss Folderol comes to see him asleep in every ending. Whoever skipped her house on the old map finds her at home again.
    if (stop === 'N' && p.done.has('K') && !p.done.has('N')) return 'She went to see him asleep. Then she came home and shut all her drawers again.';
    // Lit from afar, before the road and the rope are there.
    if (stop === 'R' && p.done.has('R') && !p.done.has('N') && !over) return 'The sea came back as light. Nobody has let down a rope yet.';
    if (stop === 'K' && p.done.has('K')) { if (!over) return 'He nods, but he keeps one eye on the road. Come and see him on foot.'; if (others(p)) return `${awake(others(p))} ${others(p) > 1 ? 'His toes are sticking out of them' : 'His toe is sticking out of it'}.`; if (waiting(p) || following(p)) return 'An old sheep is still looking for her number.'; }
    if (following(p) && /^[2-9]$/.test(stop) && p.done.has(stop)) return 'She looks at the number. It is not hers.';
    return '';
  },
  heard: p => (following(p) ? 'Number One is with you. She is looking for her number.' : ''),
  tally: (left, won, p) => (won && p.marks?.has('over') ? (left ? awake(left) : 'Good night.') : left ? `${left} place${left > 1 ? 's' : ''} still wide awake` : 'Only he is awake now.'),
  go: { R: 'Go in', K: 'Climb' }, part: 'One side', left: 'You walked past. It is still noon in there.', beyond: 'It starts under his foot. He would have to lie down first.', onward: 'The hole his foot stood in goes a long way down. It is dark enough now.',
};
