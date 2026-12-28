/** What World 1 says: on its board, on the title and on the cards after its levels. */
import type { BoardText, Tale } from '../../board/tell';
import { count, done, stillDark, unlit } from '../../board/tell';
import { levels, worldOf } from '../../level';
import { HOOKS, ended, hasHook, visited } from '../../save';

export const TEXT: BoardText = {
  squares: { X: 'The fork', Y: 'The northern crossing', Z: 'The far bank', W: 'The last crossing' },
  after: {
    1: 'The orchard is awake, and every lantern in it is lit.', 2: 'The hills still snore. Now they do it in colour.', 3: 'Every letter is on its way at last.', 4: 'The tree let go of everything but its light.', N: 'She let go of the great wheel, and the bridge has turned.',
    5: 'The water stayed. Now it glows all night.', 6: 'Every kite is up, and the harbor can see them all.', K: 'Captain Tallow is back on his stand. His crew have hung up their hats.', A: 'The screen remembers every one of you.', B: 'All in bed. Well, four of them.', C: 'The whole map hums it now.',
  },
  tally: (left, won) => (won ? (left ? stillDark(left) : 'Eight Great Lamps, all burning.') : !left ? 'No tow ropes left. One lamp to go.' : `${left} tow rope${left > 1 ? 's' : ''} still tight`),
  go: { K: 'Sail' }, beyond: 'It starts behind Tallow Keep, once the ship has let go of the dusk.',
};

export const TALE: Tale = {
  greeting(d) {
    if (!ended(d, 0)) return null; const dark = unlit(d, 0).length; return dark ? `The ship is home. ${stillDark(dark, ' you walked past')}` : 'Eight Great Lamps are burning. Behind the Keep it is still noon.';
  },
  /** For somebody who had the way to World 2 before there was a ship. It counts only places he has never been to. */
  news: { mark: 'told:dusk', line(d) {
    if (!levels.some((l, i) => worldOf(i) === 1 && d.open?.includes(l.id)) || ended(d, 0) || /* he came by a lantern, and missed nothing */ HOOKS.some(id => hasHook(d, id))) return null;
    const n = unlit(d, 0).filter(l => !d.records[l.id]).length; return n ? `The dusk has crept back over ${n === 1 ? 'a place' : `${count(n)} places`} you have never seen.` : null;
  } },
  card(d, i, left, news) {
    if (i.last) return { head: left ? 'The long dusk is over' : 'Every lamp is lit', line: 'The eighth lamp burns again, and the dusk is rolled up and tied with a bow.' };
    const lit = ['glasshouse', 'harbor'].filter(id => done(d, id)).length; let line = news;
    if (i.level === 'nest' && i.first) line = i.gates.includes('bridge') ? 'Mother Hush was never angry, only cold. She lets go of the great wheel, and down below a bridge begins to turn.' : `Mother Hush was never angry, only cold. ${lit === 2 ? 'Now the Keep is open, and the Dusk Hauler is waiting.' : news}`.trim();
    else if (i.first && (i.level === 'glasshouse' || i.level === 'harbor')) line = lit < 2 ? 'One of the two lanterns at Tallow Keep is burning now.' : `Both lanterns burn at Tallow Keep. ${done(d, 'nest') ? 'The Dusk Hauler is waiting.' : 'But somebody is still curled round the great wheel.'}`;
    else if (i.first && !left) line = 'That was the last dark place. Eight Great Lamps, all burning.';
    else if (i.first && ended(d, 0)) line = stillDark(left);
    // The road to a house opens too, though a house is no level. From 3 he could have been to the first one already.
    else if (i.first && i.level === 'downs' && !done(d, 'sorting') && !visited(d, 'A')) line = `${news} Beyond the hills, a small house has its lamp on.`.trim();
    else if (i.first && i.level === 'fall' && !visited(d, 'B')) line = `${news} Behind the tree, somebody has left a door open.`.trim();
    return { head: 'Dawn breaks', line };
  },
};
