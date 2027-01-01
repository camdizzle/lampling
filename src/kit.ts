/** What he owns beyond the lamps he has lit: wicks, a purse of motes, the shade on his head and a pocket of things to use on the map. Kept in this browser under a name of its own, so that no older page and no older save ever trips over it. */
import type { Prize } from './level';
import { addPoints, readTable, type Table } from './cards';
import { PICTURES, type Picture } from './sim-trove';
import { KIT, SHADES, moreWicks, type KitStart, type KitState, type Shade } from './sim-kit';

/** Everything that fits into the pocket, in the order it is shown. */
export const ITEMS: Record<Prize, { name: string; line: string }> = {
  spark: { name: 'Spark Shade', line: 'Throws sparks that hop along the ground.' },
  moth: { name: 'Moth Shade', line: 'Glides, and flies after a good run.' },
  carp: { name: 'Carp Shade', line: 'At home in water. Slow on land.' },
  stone: { name: 'Stone Moth', line: 'A Moth Shade that can also turn to stone.' },
  tinker: { name: 'Tinker\u2019s Hat', line: 'Throws hammers. Thrown things bounce off it.' },
  bright: { name: 'Bright Wick', line: 'Nothing can touch you at the start of the next level.' },
  wind: { name: 'Everwind', line: 'Fly as long as you like, for one level.' },
  kite: { name: 'Paper Kite', line: 'Carries you past the place where you stand.' },
  lullaby: { name: 'Music Box', line: 'Whoever walks these roads falls asleep.' },
};
export const isShade = (p: Prize): p is Shade => (SHADES as readonly string[]).includes(p);
/** How many things the pocket holds. */
export const ROOM = 28;
export interface Pack { shade: Shade | null; wicks: number; purse: number; pocket: Prize[]; /** for the next level: he comes in shining, the everwind blows */ bright: boolean; wind: boolean; /** pictures from the ends of levels, two at most */ cards: Picture[]; /** points; how often the Lamplighter's Table waits for him (cards.ts), and how it was left */ score: number; tables: number; table: Table | null }
/** Somebody who walks the roads of a board and guards something. `naps`: so many moves he sleeps yet. */
export interface Foe { at: string; prize: Prize; naps: number; /** nobody to fear: a visitor who has come once, because of what he did, and stays where he is */ gift?: 'pale' | 'barge' }
export interface Kits { packs: [Pack, Pack]; /** two players, taking turns; whose turn it is */ two: boolean; turn: 0 | 1; /** by the board's id */ foes: Record<string, Foe[]>; /** what has been given once and is not given again: `house:<stop>`, `end:<world>`, `level:<id>` */ given: string[] }

const KEY = 'lampling.kit';
const pack = (): Pack => ({ shade: null, wicks: KIT.wicks, purse: 0, pocket: [], bright: false, wind: false, cards: [], score: 0, tables: 0, table: null }), blank = (): Kits => ({ packs: [pack(), pack()], two: false, turn: 0, foes: {}, given: [] });
const whole = (v: unknown, most: number, or: number) => { const n = Math.trunc(Number(v)); return Number.isFinite(n) && n >= 0 ? Math.min(most, n) : or; }, prizes = (a: unknown): Prize[] => (Array.isArray(a) ? a.filter((x): x is Prize => typeof x === 'string' && Object.hasOwn(ITEMS, x)) : []);
const readPack = (d: Partial<Record<keyof Pack, unknown>> | null | undefined): Pack => (d && typeof d === 'object' ? { shade: prizes([d.shade]).filter(isShade)[0] ?? null, wicks: whole(d.wicks, KIT.most, KIT.wicks), purse: whole(d.purse, KIT.motes - 1, 0), pocket: prizes(d.pocket).slice(0, ROOM), bright: d.bright === true, wind: d.wind === true, cards: (Array.isArray(d.cards) ? d.cards : []).filter((c): c is Picture => PICTURES.includes(c)).slice(0, 2), score: whole(d.score, 99999999, 0), tables: whole(d.tables, 9, 0), table: readTable(d.table) } : pack());
export function loadKits(): Kits {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (!d || typeof d !== 'object') return blank(); const foes: Kits['foes'] = {};
    if (d.foes && typeof d.foes === 'object') for (const [id, a] of Object.entries(d.foes as Record<string, unknown>)) if (Array.isArray(a)) foes[id] = a.flatMap((f: Partial<Foe> | null) => { const [prize] = prizes([f?.prize]); return prize && typeof f?.at === 'string' ? [{ at: f.at, prize, naps: whole(f.naps, 9, 0), ...(f.gift === 'pale' || f.gift === 'barge' ? { gift: f.gift } : {}) }] : []; });
    return { packs: [readPack(d.packs?.[0]), readPack(d.packs?.[1])], two: d.two === true, turn: d.two === true && d.turn === 1 ? 1 : 0, foes, given: Array.isArray(d.given) ? d.given.filter((x: unknown): x is string => typeof x === 'string') : [] };
  } catch { return blank(); }
}
export function storeKits(k: Kits) { try { localStorage.setItem(KEY, JSON.stringify(k)); } catch { /* storage refused: play on */ } }
export function forgetKits(): Kits { try { localStorage.removeItem(KEY); } catch { /* nothing kept */ } return blank(); }

export const mine = (k: Kits) => k.packs[k.turn];
/** What he goes into a level with. What was meant for one level is used up by it, even if he leaves; a room along the way uses up nothing. */
export function setOut(k: Kits, room = false): KitStart { const p = mine(k), start = { shade: p.shade, wicks: p.wicks, purse: p.purse, score: p.score, bright: !room && p.bright, wind: !room && p.wind }; if (!room) p.bright = p.wind = false; return start; }
/** What he has now, wherever he is. */
export function bringHome(k: Kits, s: KitState) { const p = mine(k); p.shade = s.shade; p.wicks = s.wicks; p.purse = s.purse; addPoints(p, s.score); }
/** The last wick is out: a new handful, an empty purse. Lamps that burn go on burning. */
export function startAgain(k: Kits) { const p = mine(k); p.wicks = KIT.wicks; p.purse = 0; p.score = 0; p.shade = null; p.bright = p.wind = false; }
/** Into the pocket, if there is room. */
export function pocket(k: Kits, what: Prize): boolean { const p = mine(k); if (p.pocket.length >= ROOM) return false; p.pocket.push(what); return true; }
/** Something that is given only once. */
export function giveOnce(k: Kits, why: string, what: Prize): boolean { if (k.given.includes(why)) return false; k.given.push(why); return pocket(k, what); }
export function swap(k: Kits) { if (k.two) k.turn = k.turn ? 0 : 1; }
/** He uses something on the map. False if it would do nothing now, and then he keeps it. The kite and the music box need the board: `ok` says whether they found something to do. */
export function use(k: Kits, what: Prize, ok = true): boolean {
  const p = mine(k), i = p.pocket.indexOf(what); if (i < 0 || !ok || what === 'bright' && p.bright || what === 'wind' && p.wind || isShade(what) && p.shade === what) return false; p.pocket.splice(i, 1);
  if (isShade(what)) p.shade = what; else if (what === 'bright') p.bright = true; else if (what === 'wind') p.wind = true; return true;
}
export { moreWicks };

/** What a bonus house gives on the first visit besides its own gift, by its kind. Three wear out sooner than the others and are found more often. */
export const HOUSE_GIVES: Record<string, Prize> = { shadow: 'spark', moths: 'moth', drums: 'bright', drowsy: 'lullaby', dreams: 'moth', spare: 'kite', sail: 'carp', cup: 'spark', post: 'tinker', drawers: 'spark', lost: 'moth', odd: 'bright', stove: 'spark', globes: 'stone', tangle: 'carp', practice: 'tinker' };
/** What waits at the end of a world, by its number from 0; there is none after the last. */
export const END_GIVES: Prize[] = ['wind', 'kite', 'lullaby', 'wind', 'kite', 'wind', 'stone'];
/** World 7's two beds of reeds each have something in them. */
export const LEVEL_GIVES: Record<string, Prize> = { reeds: 'bright', windchest: 'tinker' };
