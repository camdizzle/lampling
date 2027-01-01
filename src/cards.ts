/** The Lamplighter's Table: eighteen paper cards, face down. He turns over two at a time; two that are alike are his, and after the second miss the table is cleared away. It is laid again just as he left it for every 80,000 points. Pure rules, nothing drawn. */
import type { Pack } from './kit';
import type { Prize } from './level';
import { KIT } from './sim-kit';

export const TABLE = { points: 80000, misses: 2, most: 9 };
/** s, m, b: something for his pocket, two pairs of each. w: a wick. t, y: ten motes, twenty. */
const DECK = 'ssssmmmmbbbbwwttyy';
export type Face = 's' | 'm' | 'b' | 'w' | 't' | 'y';
/** `open`: one bit for each card that is his already. `pick`: the one lying open alone, or -1. */
export interface Table { deck: string; open: number; pick: number; misses: number }
export const ALL = 2 ** DECK.length - 1;
export const FACES: Record<Face, { name: string; gives: Prize | null }> = { s: { name: 'Spark Shade', gives: 'spark' }, m: { name: 'Moth Shade', gives: 'moth' }, b: { name: 'Bright Wick', gives: 'bright' }, w: { name: 'A wick', gives: null }, t: { name: 'Ten motes', gives: null }, y: { name: 'Twenty motes', gives: null } };
export function lay(random = Math.random): Table { const a = [...DECK]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return { deck: a.join(''), open: 0, pick: -1, misses: 0 }; }
/** What an older or a broken save has of it. */
export function readTable(d: unknown): Table | null {
  const t = d as Partial<Table> | null; if (!t || typeof t !== 'object' || typeof t.deck !== 'string' || [...t.deck].sort().join('') !== [...DECK].sort().join('')) return null; const n = (v: unknown, lo: number, hi: number, or: number) => (Number.isInteger(v) && (v as number) >= lo && (v as number) <= hi ? (v as number) : or);
  return { deck: t.deck, open: n(t.open, 0, ALL - 1, 0), pick: n(t.pick, -1, DECK.length - 1, -1), misses: n(t.misses, 0, TABLE.misses - 1, 0) };
}
/** More points for him: every 80,000 a table is laid. */
export function addPoints(p: Pack, score: number) { const was = Math.floor(p.score / TABLE.points); p.score = Math.min(99999999, Math.max(p.score, Math.floor(score))); p.tables = Math.min(TABLE.most, p.tables + Math.floor(p.score / TABLE.points) - was); }
export interface Turned { face: Face; /** the other card, where this was the second */ other?: number; pair?: boolean; /** the table is cleared away: after the last miss, or because nothing is left on it */ over?: 'missed' | 'cleared'; /** his pocket had no room */ full?: boolean }
/** He turns over card `i`. Null: it cannot be turned. */
export function flip(p: Pack, i: number, random = Math.random): Turned | null {
  if (p.tables <= 0) return null; const t = (p.table ??= lay(random)), face = t.deck[i] as Face | undefined; if (!face || t.open & (1 << i) || t.pick === i) return null;
  if (t.pick < 0) { t.pick = i; return { face }; } const other = t.pick; t.pick = -1;
  if (t.deck[other] !== face) { if (++t.misses < TABLE.misses) return { face, other, pair: false }; t.misses = 0; p.tables--; return { face, other, pair: false, over: 'missed' }; }
  t.open |= (1 << i) | (1 << other); const gives = FACES[face].gives; let full = false; if (gives) { if (p.pocket.length < 28) p.pocket.push(gives); else full = true; } else if (face === 'w') p.wicks = Math.min(KIT.most, p.wicks + 1); else { p.purse += face === 't' ? 10 : 20; if (p.purse >= KIT.motes) { p.purse -= KIT.motes; p.wicks = Math.min(KIT.most, p.wicks + 1); } }
  const out: Turned = { face, other, pair: true }; if (full) out.full = true; if (t.open === ALL) { p.table = null; p.tables--; out.over = 'cleared'; } return out;
}
