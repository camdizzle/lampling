/** What the bonus houses have given him, and what he has with him of it: a creature on his scarf, Crumb, a nightcap, a dream, a drawing of seven stars, the sail of his bed, and a small painted cup. main.ts keeps this up to date, the drawing looks at it. */
import type { SaveData } from './contracts';
import { CREATURES } from './house-creatures';
import { ONE } from './boards/one/web';
import { TWO } from './boards/two/web';
import { THREE } from './boards/three/web';
import { visited } from './save';
import { SAILS, type Mark } from './sim-sail';
import { STARS, nameOf, type Star } from './sky-names';

const SCARF = 'lampling.scarf', CRUMB = 'lampling.crumb', CAP = 'lampling.cap', DREAM = 'lampling.dream', /** seven pairs, the places of his stars */ SKY = 'lampling.sky', /** at most 160 marks, six numbers each */ SAIL = 'lampling.sail', ALL = [SCARF, CRUMB, CAP, DREAM, SKY, SAIL];
const stop = (web: typeof ONE, house: string) => web.kept(web.nodes.find(n => n.house === house)!.id), /** where Crumb lives */ NURSERY = stop(ONE, 'moths'), DROWSY = stop(TWO, 'drowsy'), WAITING = stop(TWO, 'dreams'), SPARE = stop(TWO, 'spare'), LOFT = stop(THREE, 'sail'), CUP = stop(THREE, 'cup');
/** The dreams of the Waiting Room, in the order in which they get up. */
export const DREAMS = ['bath', 'house', 'whale'] as const;
export type DreamId = (typeof DREAMS)[number];
/** What he has with him now. `scarf`: a creature's id, or '' for the plain one. `cap`: he wears the nightcap. `dream`: the one that follows him, or ''. `sky`: the stars he drew last, in their order, or none. `sail`: the marks of his feet on it, or none. `cup`: he has seen the other one. */
export const gifts: { scarf: string; crumb: boolean; cap: boolean; dream: DreamId | ''; sky: Star[]; sail: Mark[]; cup: boolean } = { scarf: '', crumb: false, cap: false, dream: '', sky: [], sail: [], cup: false };

const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
/** Choices of this visit, for pages that may not keep anything. */
const now: Record<string, string> = {};
const write = (k: string, v: string) => { now[k] = v; try { localStorage.setItem(k, v); } catch { /* lasts until the page is closed */ } };
const choice = (k: string) => now[k] ?? read(k);

/** The creatures he has found, in the order of the house. */
export const found = (d: SaveData) => CREATURES.map(c => c.id).filter(id => d.open?.includes(`shadow:${id}`));
/** The creature that hangs in the Shadow House when he goes in: the first one he has not found, and after that the one behind the one he wears. */
export function nextShadow(d: SaveData) {
  const had = found(d), fresh = CREATURES.findIndex(c => !had.includes(c.id)); return fresh >= 0 ? fresh : (CREATURES.findIndex(c => c.id === gifts.scarf) + 1) % CREATURES.length;
}
/** Seven places inside the box, or nothing at all. */
function stars(text: string | null): Star[] {
  try { const a: unknown = JSON.parse(text ?? 'null'); if (!Array.isArray(a) || a.length !== STARS) return []; const out = a.map(p => ({ x: Number(p?.[0]), y: Number(p?.[1]) })); return out.every(p => p.x >= 0 && p.x <= 14 && p.y >= 0 && p.y <= 9) ? out : []; } catch { return []; }
}
/** The marks on his sail, or nothing at all. */
function marks(text: string | null): Mark[] {
  try {
    const a: unknown = JSON.parse(text ?? 'null'); if (!Array.isArray(a) || !a.length || a.length > SAILS.most) return [];
    const out = a.map((p): Mark => { const [x, z, tint, kind, to, wet] = Array.isArray(p) ? p.map(v => (typeof v === 'number' ? v : NaN)) : []; return { x, z, tint, kind: kind as Mark['kind'], to, wet }; });
    return out.every(m => m.x >= 0 && m.x <= 16 && m.z >= -1 && m.z <= SAILS.long + 1 && [0, 1, 2].includes(m.tint) && [0, 1, 2].includes(m.kind) && Math.abs(m.to) <= 16 && m.wet >= 0 && m.wet <= 1) ? out : [];
  } catch { return []; }
}
/** Reads what he owns and has chosen. Whatever is damaged or not his falls back to: the first creature he found, Crumb with him, the nightcap on, the last dream he can have ridden, no drawing, no sail. */
export function readGifts(d: SaveData) {
  const had = found(d), worn = choice(SCARF), dream = choice(DREAM); gifts.scarf = worn === 'plain' ? '' : worn && had.includes(worn) ? worn : had[0] ?? ''; gifts.crumb = visited(d, NURSERY) && choice(CRUMB) !== 'home';
  gifts.cap = visited(d, DROWSY) && choice(CAP) !== 'off'; gifts.dream = !visited(d, WAITING) || dream === 'none' ? '' : DREAMS.find(k => k === dream) ?? DREAMS[DREAMS.length - 1]; gifts.sky = visited(d, SPARE) ? stars(choice(SKY)) : [];
  gifts.sail = visited(d, LOFT) ? marks(choice(SAIL)) : []; gifts.cup = visited(d, CUP);
}
export function wear(d: SaveData, id: string) { write(SCARF, id || 'plain'); readGifts(d); }
export function bringCrumb(d: SaveData, along: boolean) { write(CRUMB, along ? 'along' : 'home'); readGifts(d); }
export function wearCap(d: SaveData, on: boolean) { write(CAP, on ? 'on' : 'off'); readGifts(d); }
export function follow(d: SaveData, dream: DreamId | '') { write(DREAM, dream || 'none'); readGifts(d); }
export function keepSky(d: SaveData, sky: Star[]) { write(SKY, JSON.stringify(sky.map(p => [Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100]))); readGifts(d); }
export function keepSail(d: SaveData, sail: Mark[]) { const r = (v: number) => Math.round(v * 100) / 100; write(SAIL, JSON.stringify(sail.slice(0, SAILS.most).map(m => [r(m.x), r(m.z), m.tint, m.kind, r(m.to), r(m.wet)]))); readGifts(d); }
/** What his drawing is called, or ''. */
export const skyName = () => nameOf(gifts.sky);
export function forgetGifts() { for (const k of ALL) { delete now[k]; try { localStorage.removeItem(k); } catch { /* nothing kept */ } } Object.assign(gifts, { scarf: '', crumb: false, cap: false, dream: '', sky: [], sail: [], cup: false }); }
