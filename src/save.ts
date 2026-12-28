/** Progress, kept in this browser. Works, without remembering, where storage is refused. */
import type { LevelRecord, SaveData } from './contracts';
import { CHESTS } from './levels/house-chest';
import { ROWS, rowFrom } from './levels/house-row';
import { WORLDS, indexOfLevel, levels, worldOf } from './level';
import { played, type Progress, type Web } from './board/web';
import { ONE } from './boards/one/web';
import { webOf } from './boards/webs';
import type { State } from './sim';

const KEY = 'lampling.world1', /** records that an older page, still open in another tab, would drop */ MORE = 'lampling.world1.more', /** the same for the bonus houses and what was given there */ HOUSES = 'lampling.world1.houses', /** and for where he stands on the boards of later worlds */ BOARDS = 'lampling.boards';
/** 3: World 1 is a board with side roads. 2: The Rolling Hours stands between the reef and the flats. Saves without a number are in the first order.
 * From 3 on the hero's place is kept by name (`place`, `spot`), so levels can be added anywhere without moving him. */
const ORDER = 3, FIRST_ORDER = ['orchard', 'glasshouse', 'harbor', 'nest', 'reef', 'flats', 'legs'], SECOND_ORDER = ['orchard', 'glasshouse', 'harbor', 'nest', 'reef', 'hours', 'flats', 'legs'];
const blank = (): SaveData => ({ records: {}, at: 0, v: ORDER, open: [], walked: [], spot: 'start' });
const words = (a: unknown): string[] => (Array.isArray(a) ? [...new Set(a.filter((x): x is string => typeof x === 'string'))] : []), num = (n: unknown) => { const v = Number(n); return Number.isFinite(v) && v > 0 ? v : 0; };
/** `house:<stop>`: visited. `shadow:<creature>`: found in the Shadow House. Stops of later worlds are kept with their board's name before them, `house:two.A`, and so is what else those boards remember: `mark:two.over`, `known:two.R`, `gate:two.corner`. */
const ofHouse = (o: string) => /^(house:([ABC]|\w+\.\w+)|(shadow|hook|used):[a-z]+|(mark|known|gate):\w+\.\w+)$/.test(o);
/** Where he stands on the boards of later worlds, and the roads he knows there. Boards this page does not know are kept as they are. */
type Boards = Record<string, Board>;
/** `sea`: how the sea of that board lies, if it has one (`WebData.tide`), 0 low, 1 high. Missing in what an older page has written: then it is worked out (`Web.seaOf`). */
interface Board { spot: string; walked: string[]; sea?: 0 | 1 }
const boardOf = (d: SaveData, web: Web) => d.boards?.[web.id] as Board | undefined;
function readBoards(d: unknown): Boards {
  const out: Boards = {}; if (!d || typeof d !== 'object' || Array.isArray(d)) return out;
  for (const [id, b] of Object.entries(d as Record<string, { spot?: unknown; walked?: unknown; sea?: unknown } | null>)) if (b && typeof b === 'object') out[id] = { spot: String(b.spot), walked: words(b.walked), ...(b.sea === 0 || b.sea === 1 ? { sea: b.sea } : {}) };
  return out;
}
/** Records of levels this page does not know are kept as they are. */
function readRecords(d: unknown) {
  const out: Record<string, LevelRecord> = {}; if (!d || typeof d !== 'object') return out;
  for (const [id, r] of Object.entries(d as Record<string, Partial<LevelRecord> | null>)) { if (!r || typeof r !== 'object') continue; const l = levels[indexOfLevel(id)], had: unknown[] = Array.isArray(r.relics) ? r.relics : []; out[id] = { done: !!r.done, time: num(r.time), blooms: num(r.blooms), motes: num(r.motes), relics: (l ? l.relics : had).map((_, i) => !!had[i]) }; }
  return out;
}
export function loadSave(): SaveData {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (!d || typeof d !== 'object') return blank();
    const out = blank(), v = Number(d.v) || 0, old = v < ORDER; out.records = readRecords(d.records); out.open = v >= 2 ? words(d.open) : [];
    try { const more = readRecords(JSON.parse(localStorage.getItem(MORE) ?? 'null')); for (const id in more) out.records[id] = join(more[id], out.records[id]); } catch { /* only a spare copy */ }
    try { out.open = [...new Set([...out.open, ...words(JSON.parse(localStorage.getItem(HOUSES) ?? 'null')).filter(ofHouse)])]; } catch { /* only a spare copy */ }
    out.boards = readBoards(d.boards); try { out.boards = { ...readBoards(JSON.parse(localStorage.getItem(BOARDS) ?? 'null')), ...out.boards }; } catch { /* only a spare copy */ }
    if (old) move(out, v >= 2 ? SECOND_ORDER : FIRST_ORDER, Math.trunc(Number(d.at)) || 0);
    else { out.walked = words(d.walked).filter(w => ONE.roadBy(w) >= 0); out.at = indexOfLevel(String(d.place)); if (out.at < 0) out.at = Math.max(0, Math.min(levels.length - 1, Math.trunc(Number(d.at)) || 0)); out.spot = String(d.spot); }
    settle(out); return out;
  } catch { return blank(); }
}
/** A save from before World 1 was a board. Whatever was open stays open, except a Glasshouse in which nobody has ever set foot. */
function move(d: SaveData, list: string[], at: number) {
  const done = (id?: string) => !!id && !!d.records[id]?.done, any = (id: string) => !!d.records[id], open = new Set(d.open);
  list.forEach((id, i) => { if (i >= list.indexOf('reef') && (done(list[i - 1]) || done(id))) open.add(id); });
  if (['glasshouse', 'harbor', 'nest'].some(any)) open.add('bridge');
  if (done('harbor') || any('nest')) { open.add('nest'); open.add('pass:3'); }
  d.open = [...open]; d.at = indexOfLevel(list[Math.max(0, Math.min(list.length - 1, at))]); d.spot = worldOf(d.at) ? ONE.last : ONE.stopOf(levels[d.at].id);
  d.walked = known(d, 0, ONE);
}
/** The roads to every place he has finished are roads he knows. */
function known(d: SaveData, w: number, web: Web) { const p = progressOf(d, w); for (const id of p.done) for (const w of web.route(p, 'start', id) ?? []) p.walked.add(w.road); return [...p.walked].map(web.roadName); }
/** The first time that a later world he has already been to is a board: whatever was open there stays open, and he stands where he was. Until then a place was open once the one before it was done, in the order of then.
 * On a board with `islands` he begins at its start like anybody else, and the places he had lie about without a road (`known`). Whoever had finished that world has seen its end: every dark place lets him pass, and he may stand where he was. */
function unfold(d: SaveData, w: number, web: Web) {
  const mine = levels.filter((_, i) => worldOf(i) === w).map(l => l.id), done = (id: string) => !!d.records[id]?.done; if (d.boards?.[web.id] || (worldOf(d.at) !== w && !mine.some(id => d.records[id] || (web.islands && d.open?.includes(id))))) return;
  const open = new Set(d.open), before = SECOND_ORDER.filter(id => mine.includes(id)), can = mine.filter(id => open.has(id) || d.records[id] || (before.indexOf(id) > 0 && done(before[before.indexOf(id) - 1])));
  const lit = web.nodes.filter(n => n.level && done(n.level)), all = lit.some(n => n.id === web.last), now = () => progressOf({ ...d, open: [...open] }, w);
  if (web.islands && !all) { const seen = web.reached(now()); for (const id of can) { const stop = web.stopOf(id); if (stop && !seen.has(stop)) open.add(`known:${web.kept(stop)}`); } d.open = [...open]; (d.boards ??= {})[web.id] = { spot: 'start', walked: [] }; return; }
  if (web.islands) { open.add(`mark:${web.kept('over')}`); for (const k of web.played) if (!lit.some(n => n.id === k)) open.add(`pass:${web.kept(k)}`); }
  for (const id of can) { const stop = web.stopOf(id); if (!stop) continue; const way = web.inTheWay(now(), stop); for (const k of way.stops) open.add(`pass:${web.kept(k)}`); for (const g of way.gates) open.add(gateKey(web, g)); }
  d.open = [...open]; (d.boards ??= {})[web.id] = { spot: worldOf(d.at) === w ? web.stopOf(levels[d.at].id) || 'start' : lit.at(-1)?.id ?? 'start', walked: known(d, w, web) };
}
/** A damaged save, or a level added since, may leave him somewhere that is shut: then he waits at the last finished place he can reach. */
function settle(d: SaveData) {
  WORLDS.forEach((_, w) => { const web = webOf(w); if (!web) return; if (w) unfold(d, w, web); const spot = spotOf(d, w), p = progressOf(d, w), seen = web.reached(p); if (seen.has(spot) || (w && !d.boards?.[web.id])) return; setSpot(d, w, web.nodes.filter(n => p.done.has(n.id) && seen.has(n.id)).at(-1)?.id ?? 'start'); });
  let w = worldOf(d.at); while (w && !worldOpen(d, w)) w--; d.at = levelAt(d, w);
}
/** The stop where he stands on a world's board, or stood last. */
export const spotOf = (d: SaveData, w = 0) => (w ? d.boards?.[webOf(w)!.id]?.spot : d.spot) ?? 'start';
export function setSpot(d: SaveData, w: number, spot: string, walked?: string[]) { if (!w) { d.spot = spot; if (walked) d.walked = walked; return; } const b = ((d.boards ??= {})[webOf(w)!.id] ??= { spot, walked: [] }); b.spot = spot; if (walked) b.walked = walked; }
/** The sea of a world's board has begun to turn. It is kept at once, so that whoever goes away in the middle finds it as it was going to be. */
export function keepSea(d: SaveData, w: number, sea: 0 | 1) { const web = webOf(w)!; if (!web.tide) return; const b = boardOf(d, web); if (b) b.sea = sea; else (d.boards ??= {})[web.id] = { spot: 'start', walked: [], sea } as Board; }
/** The level behind the stop where he stands on a world's board, or the first one of that world if there is none. */
export const levelAt = (d: SaveData, w = 0) => { const i = indexOfLevel(webOf(w)!.node(spotOf(d, w))?.level ?? ''); return i < 0 ? WORLDS[w][0] : i; };
/** What the save calls a gate that has opened: World 1's by its bare name, later ones with their board's name before it. */
const gateKey = (web: Web, g: string) => (web.prefix ? `gate:${web.kept(g)}` : g);
/** What a board has to know. A stop he has walked through before never blocks him, even when its level is made only later. */
export function progressOf(d: SaveData, w = 0): Progress {
  const web = webOf(w)!, { nodes, roads } = web, open = d.open ?? [], walked = new Set(((w ? d.boards?.[web.id]?.walked : d.walked) ?? []).map(web.roadBy).filter(i => i >= 0)), through = nodes.filter(n => played(n) && roads.filter((r, i) => walked.has(i) && (r.a === n.id || r.b === n.id)).length > 1).map(n => n.id);
  const done = new Set(nodes.filter(n => (n.level ? d.records[n.level]?.done : open.includes(`house:${web.kept(n.id)}`))).map(n => n.id)), sea = web.seaOf(done, spotOf(d, w), boardOf(d, web)?.sea);
  return { done, ...(sea === undefined ? {} : { sea }), walked, lenient: true, gates: new Set(Object.keys(web.gates).filter(g => open.includes(gateKey(web, g)))), pass: new Set([...through, ...nodes.filter(n => open.includes(`pass:${web.kept(n.id)}`)).map(n => n.id)]),
    known: new Set(nodes.filter(n => open.includes(`known:${web.kept(n.id)}`)).map(n => n.id)), marks: new Set((web.marks ?? []).filter(k => open.includes(`mark:${web.kept(k)}`))) };
}
/** Something of a board's own has happened, and gates have opened by it. */
export function keepMarks(d: SaveData, w: number, marks: string[], gates: string[] = []) { const web = webOf(w)!, open = (d.open ??= []); for (const o of [...marks.map(k => `mark:${web.kept(k)}`), ...gates.map(g => gateKey(web, g))]) if (!open.includes(o)) open.push(o); }
/** No time (0) when a level was only finished in gentle mode. */
const faster = (a: number, b: number) => (a > 0 && b > 0 ? Math.min(a, b) : Math.max(a, b));
const join = (a: LevelRecord, b?: LevelRecord): LevelRecord => !b ? a : {
  done: a.done || b.done, time: faster(a.time, b.time),
  blooms: Math.max(a.blooms, b.blooms), motes: Math.max(a.motes, b.motes), relics: a.relics.map((r, i) => r || !!b.relics[i]),
};
/** Another tab may have saved since this one loaded, so keep the best of both. */
export function store(d: SaveData) {
  try {
    const was = loadSave(), kept = was.records, both = (a?: string[], b?: string[]) => [...new Set([...(a ?? []), ...(b ?? [])])]; for (const id in kept) d.records[id] = join(kept[id], d.records[id]);
    d.v = ORDER; d.open = both(was.open, d.open); d.walked = both(was.walked, d.walked); d.place = levels[d.at].id;
    for (const [id, b] of Object.entries((was.boards ?? {}) as Boards)) { const now = (d.boards ??= {})[id] as Board | undefined, sea = now?.sea ?? b.sea; d.boards[id] = now ? { spot: now.spot, walked: both(b.walked, now.walked), ...(sea === undefined ? {} : { sea }) } : b; }
    // Whoever has had a later world keeps it, whatever is asked for it later.
    WORLDS.forEach(([first], w) => { const id = levels[first].id; if (w && worldOpen(d, w) && !d.open!.includes(id)) d.open!.push(id); });
    localStorage.setItem(KEY, JSON.stringify(d)); const more = Object.entries(d.records).filter(([id]) => !SECOND_ORDER.includes(id)); if (more.length) localStorage.setItem(MORE, JSON.stringify(Object.fromEntries(more)));
    if (Object.keys(d.boards ?? {}).length) localStorage.setItem(BOARDS, JSON.stringify(d.boards));
    const homes = d.open.filter(ofHouse); if (homes.length) localStorage.setItem(HOUSES, JSON.stringify(homes));
  } catch { /* storage refused: play on */ }
}
/** The last place of a world is finished. */
export const ended = (d: SaveData, w: number) => { const web = webOf(w); return !!web && !!d.records[web.node(web.last).level!]?.done; };
/** Every world after the first opens with the end of the one before it, and stays open for whoever has ever been there. One without a board is not in the game yet. */
export const worldOpen = (d: SaveData, w: number): boolean => !w || (!!webOf(w) && (ended(d, w - 1) || levels.some((l, i) => worldOf(i) === w && (d.open?.includes(l.id) || d.records[l.id]?.done))));
export function isOpen(d: SaveData, i: number) {
  const w = worldOf(i), web = webOf(w); if (!web || !worldOpen(d, w)) return false; const stop = web.stopOf(levels[i].id), p = progressOf(d, w); return web.reached(p).has(stop) || !!p.known?.has(stop);
}
/** An Old Flame is kept the moment it is touched. */
export function keepRelic(d: SaveData, i: number, k: number) {
  const id = levels[i].id, r = (d.records[id] ??= { done: false, time: 0, blooms: 0, motes: 0, relics: levels[i].relics.map(() => false) }); r.relics[k] = true; store(d);
}
/** Keeps the best of each number. `opened` lists the levels that were shut until now. */
export function record(d: SaveData, i: number, s: State): { newBest: boolean; best: number; first: boolean; /** gates of its board that open now, such as World 1's bridge */ gates: string[]; opened: number[] } {
  const id = levels[i].id, old: LevelRecord | undefined = d.records[id], n = (a: boolean[]) => a.filter(Boolean).length, newBest = !s.untimed && (!old?.time || s.playTime < old.time);
  const w = worldOf(i), web = webOf(w), across = () => { const p = web && progressOf(d, w); return p ? Object.keys(web.gates).filter(g => web.gateOpen(p, { a: '', b: '', via: [], gate: g })) : []; }, had = across(), lay = web?.tide && !old?.done ? progressOf(d, w).sea : undefined;
  const shut = levels.map((_, k) => k).filter(k => !isOpen(d, k)), best = newBest ? s.playTime : old?.time ?? 0;
  d.records[id] = { done: true, time: best, blooms: Math.max(old?.blooms ?? 0, n(s.blooms)), motes: Math.max(old?.motes ?? 0, n(s.motes)), relics: s.relics.map((r, k) => r || !!old?.relics[k]) };
  // The lamp and the sea it turns are kept together; the board shows it afterwards.
  if (lay !== undefined) keepSea(d, w, web!.seaAfter(web!.stopOf(id), lay));
  store(d); return { gates: across().filter(g => !had.includes(g)), newBest: newBest && !!old?.time, best, first: !old?.done, opened: shut.filter(k => isOpen(d, k)) };
}
/** A bonus house has given its gift; `stop` is its stop as the save calls it (`Web.kept`), `found` is the creature of the Shadow House. True if it was his first visit. */
export function visit(d: SaveData, stop: string, found = ''): boolean {
  const open = (d.open ??= []), first = !open.includes(`house:${stop}`); for (const o of [`house:${stop}`, ...(found ? [`shadow:${found}`] : [])]) if (!open.includes(o)) open.push(o); store(d); return first;
}
/** The places that a lamplighter's hook came from: the three chests, and one more that version 1.2.0 had. In the save each that he has found is `hook:<place>`, and once it has carried him `used:<place>` as well; so an empty chest stays empty. */
export const HOOKS = [...CHESTS, 'downs'];
export const hasHook = (d: SaveData, id: string) => !!d.open?.includes(`hook:${id}`);
const unused = (d: SaveData) => HOOKS.filter(id => hasHook(d, id) && !d.open!.includes(`used:${id}`));
/** How many he has left. */
export const hooks = (d: SaveData) => unused(d).length;
export function keepHook(d: SaveData, id: string) { if (!hasHook(d, id)) (d.open ??= []).push(`hook:${id}`); store(d); }
/** Whether anything hangs on the line for somebody who comes from this world: the row may be of worlds that are not in the game yet. */
export const lineOpen = (w: number) => ROWS[rowFrom(w)].some(k => !!webOf(k) && !!WORLDS[k]);
/** Through the lantern of a world, which uses up a hook: it is open from now on, whatever comes before it, and he stands where he last stood there, or at its beginning. Inside a world the levels keep their order. */
export function warp(d: SaveData, w: number) { const id = levels[WORLDS[w][0]].id, open = (d.open ??= []), [used] = unused(d); if (used) open.push(`used:${used}`); if (w && !open.includes(id)) open.push(id); setSpot(d, w, spotOf(d, w)); d.at = levelAt(d, w); store(d); }
/** The world that the way back leads to: the one before, or, for somebody who came by a lantern, the nearest before it that he has been let into. */
export function before(d: SaveData, w: number) { let b = w - 1; while (b > 0 && !worldOpen(d, b)) b--; return b; }
export const visited = (d: SaveData, stop: string) => !!d.open?.includes(`house:${stop}`);
/** Whether this page may keep anything at all. */
export function canStore() { try { const k = 'lampling.try'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return true; } catch { return false; } }
export function eraseData(): SaveData { try { localStorage.removeItem(KEY); localStorage.removeItem(MORE); localStorage.removeItem(HOUSES); localStorage.removeItem(BOARDS); } catch { /* nothing kept */ } return blank(); }
const OPT = 'lampling.gentle';
export function loadGentle() { try { return localStorage.getItem(OPT) === '1'; } catch { return false; } }
export function storeGentle(on: boolean) { try { localStorage.setItem(OPT, on ? '1' : '0'); } catch { /* not kept */ } }
