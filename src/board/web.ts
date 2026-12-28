/** The web of roads of one world's board, and which ways are open. Pure data and rules, nothing drawn. A world gives a `WebData`; everything the game asks about its board is worked out here. */
import { levels } from '../level';

export type Dir = 'up' | 'right' | 'down' | 'left';
export type Kind = 'start' | 'level' | 'square' | 'house' | 'fortress' | 'castle';
export interface Node { /** short; a number is also what his lantern shows */ id: string; kind: Kind; /** column, west to east */ x: number; /** row, north to south */ y: number; /** level id */ level?: string; /** houses: which one (levels/houses.ts) */ house?: string; name: string; line: string;
  /** Nothing of it is drawn and it cannot be picked until he can reach it. */ hidden?: true; /** A second place (column, row) where a tap means this stop. */ touch?: Cell;
  /** The mark that he has gone in here before: the first time, the scene may play something (`BoardScene.leave`). */ leaves?: string;
  /** where its lantern hangs, east and south of the stop; without it straight in front */ sign?: [number, number]; /** the lantern swings out of his way to the left, because a road leaves to the right */ left?: boolean }
export type Cell = readonly [number, number];
export interface Road { a: string; b: string; /** the squares between, from a to b */ via: readonly Cell[]; /** the name of what shuts it */ gate?: string; /** Levels open in their order: this road is shut until this stop is lit, or any that is counted later (saves from when he could go round it). */ after?: string; /** the world draws it itself, such as a bridge: no band and no squares are laid */ bare?: boolean;
  /** No arrow points along it and no words name it until he has gone it once. A `hidden` stop behind it stays undrawn until then, and only a tap from the near end finds it. */ quiet?: true;
  /** He does not walk here, something carries him: so many seconds from end to end. From `VOYAGE` seconds on, a key brings him there at once. */ takes?: number }
/** What carries him so long may be cut short (seconds). */
export const VOYAGE = 3;
/** Something across a road that opens for good once every stop in `needs` is lit. */
export interface Gate { /** Passable only while the board's sea is high (1) or low (0), see `Tide`. Whether a stop counts as reached does not ask it. */ sea?: 0 | 1; needs: string[]; /** It opens only by its name in the save, when something happens at a stop (`BoardScene.arrive`). `needs` is empty then. */ mark?: true;
  /** what he is told while it is shut; `from`: the stop where he stands */ why(p: Progress, from?: string): string; /** what stands over that, in place of the name of the stop behind it */ head?: string }
/** A board with a sea that comes and goes. It lies low before the first lamp. Every lamp turns it once, when it is first lit, and somewhere on the way he is given a bell to call it with. */
export interface Tide {
  /** what these lamps do to it; any other one turns it over */ lit: Record<string, 0 | 1>;
  /** the stop whose lamp gives him the bell */ bell: string; /** what its button says */ ring: string;
  /** Stops out on the water, reached only while it is high. There it stays high, and the bell only says why not. */ out: string[]; head: string; why: string;
}
/** A way off the board: from this stop, on this side. */
export interface Exit { stop: string; dir: Dir }
export interface WebData {
  /** also the name under which this board is kept in the save: never change it */ id: string; cols: number; rows: number;
  /** The first one is where he comes in, and is called 'start'. */ nodes: Node[]; roads: Road[];
  /** The stops that are played, in the order they are counted. Lighting the last one ends the world. */ played: string[];
  gates: Record<string, Gate>; /** what he is told where only a dark lamp is in the way */ shut: string; /** the same where that lamp hangs on another road (`Road.after`) */ order?(id: string): string;
  /** Stops that may be walked past: dark, although one of these is lit. While he is past them a small lamp waits there. */ passed: Record<string, string[]>;
  /** To the world after this one, once it is open, and back to the one before. */ onward?: Exit; back?: Exit;
  /** Places of this world that somebody had before it was a board stay open to him without a road: he sees them, chooses them and plays them from where he stands. The end of the world on its board waits until he has come to the last stop on foot. */ islands?: true;
  /** Everything of the board's own that the save remembers, in the order in which it happens (`Progress.marks`). With `islands`, the end of the world has the mark 'over'. */ marks?: string[];
  /** The sea of this board. `gates` say which roads ask for it. The mark 'rung' (in `marks`) says that he has used his bell. */ tide?: Tide;
  /** Put before the names of stops in the save. World 1 has none: its saves are older than other boards. */ prefix?: string;
}

/** How far the land has been woken. `done` holds the ids of finished stops and of houses that were visited. */
export interface Progress { done: Set<string>; /** roads he has walked, by index */ walked: Set<number>;
  /** a stop whose level is not made yet lets him through */ lenient?: boolean; /** stops that let him through although they are dark */ pass?: Set<string>; /** gates that have opened, whatever they need */ gates?: Set<string>;
  /** stops that are open to him without a road, see `islands` */ known?: Set<string>; /** what has happened on this board, by the bare names of its marks */ marks?: Set<string>; /** the sea of a board that has one (`WebData.tide`): 0 low, 1 high */ sea?: 0 | 1 }
export interface Way { dir: Dir; to: string; road: number; /** from b to a */ back: boolean }

/** Has the level behind this stop been made yet? */
export const built = (n: Node) => !!n.level && levels.some(l => l.id === n.level);
export const played = (n: Node) => n.kind === 'level' || n.kind === 'fortress' || n.kind === 'castle';
const heading = (p: Cell, q: Cell): Dir => (q[0] > p[0] ? 'right' : q[0] < p[0] ? 'left' : q[1] > p[1] ? 'down' : 'up');

export type Web = ReturnType<typeof createWeb>;
export function createWeb(d: WebData) {
  const { nodes, roads } = d, at = new Map(nodes.map((n, i) => [n.id, i])), prefix = d.prefix ?? `${d.id}.`, last = d.played[d.played.length - 1];
  const indexOf = (id: string) => at.get(id) ?? -1, node = (id: string) => nodes[indexOf(id)];
  const lets = (p: Progress, id: string) => { const n = node(id); return !played(n) || p.done.has(id) || !!p.pass?.has(id) || (!!p.lenient && !built(n)); };
  /** The level that has to be lit before this road, if it is still dark. */
  const due = (p: Progress, r: Road) => (r.after && !d.played.slice(d.played.indexOf(r.after)).some(k => p.done.has(k)) ? r.after : '');
  const gateOpen = (p: Progress, r: Road) => !due(p, r) && unlocked(p, r);
  const unlocked = (p: Progress, r: Road) => !r.gate || !!p.gates?.has(r.gate) || (!d.gates[r.gate].mark && d.gates[r.gate].needs.every(i => p.done.has(i)));
  /** Every stop he could stand on. */
  function reached(p: Progress) {
    const seen = new Set(['start']), todo = ['start'];
    while (todo.length) { const a = todo.pop()!; if (!lets(p, a)) continue; for (const r of roads) { const b = r.a === a ? r.b : r.b === a ? r.a : ''; if (b && !seen.has(b) && gateOpen(p, r)) { seen.add(b); todo.push(b); } } }
    return seen;
  }
  /** The sea lets him over: a road that asks for high or low water. */
  const dry = (p: Progress, r: Road) => !r.gate || d.gates[r.gate].sea === undefined || d.gates[r.gate].sea === (p.sea ?? 0);
  const seaAsked = (r: Road) => (r.gate ? d.gates[r.gate].sea : undefined);
  const roadOpen = (p: Progress, r: Road, seen = reached(p)) => gateOpen(p, r) && dry(p, r) && seen.has(r.a) && seen.has(r.b) && (lets(p, r.a) || lets(p, r.b));
  const cells = (r: Road): Cell[] => [[node(r.a).x, node(r.a).y], ...r.via, [node(r.b).x, node(r.b).y]];
  const leaving = new Map<string, readonly Way[]>();
  /** Every road that leaves a stop, open or not. The direction is the one in which the road leaves. Worked out once: the board asks in every frame. */
  function ways(id: string): readonly Way[] {
    const had = leaving.get(id); if (had) return had; const out: Way[] = [];
    roads.forEach((r, road) => { if (r.a !== id && r.b !== id) return; const back = r.b === id, c = cells(r); if (back) c.reverse(); out.push({ dir: heading(c[0], c[1]), to: back ? r.a : r.b, road, back }); });
    leaving.set(id, out); return out;
  }
  /** The way a key means: the road that leaves on that side, or the only open one that ends up there. */
  function choose(p: Progress, id: string, dir: Dir): Way | null {
    const all = ways(id), hit = all.find(w => w.dir === dir); if (hit) return hit;
    const n = node(id), side = (w: Way) => { const m = node(w.to); return dir === 'right' ? m.x > n.x : dir === 'left' ? m.x < n.x : dir === 'up' ? m.y < n.y : m.y > n.y; }, seen = reached(p), some = all.filter(w => roadOpen(p, roads[w.road], seen) && side(w));
    return some.length === 1 ? some[0] : null;
  }
  /** A road that nothing speaks of yet. */
  const hushed = (p: Progress, road: number) => !!roads[road].quiet && !p.walked.has(road);
  /** A hidden stop to which only such roads lead: it can be walked to, and nothing says so. */
  const secret = (p: Progress, id: string) => !!node(id)?.hidden && !p.done.has(id) && ways(id).length > 0 && ways(id).every(w => hushed(p, w.road));
  /** The shortest open walk between two stops, or null. `anySea`: as if the sea lay as every road wants it. */
  function route(p: Progress, from: string, to: string, anySea = false): Way[] | null {
    const seen = reached(p), best = new Map<string, { d: number; path: Way[] }>([[from, { d: 0, path: [] }]]), todo = [from];
    while (todo.length) {
      todo.sort((a, b) => best.get(a)!.d - best.get(b)!.d); const a = todo.shift()!, h = best.get(a)!; if (a === to) return h.path;
      for (const w of ways(a)) { const r = roads[w.road]; if (!(anySea ? roadOpen({ ...p, sea: seaAsked(r) }, r, seen) : roadOpen(p, r, seen))) continue; const d = h.d + roads[w.road].via.length + 1, o = best.get(w.to); if (!o || d < o.d) { best.set(w.to, { d, path: [...h.path, w] }); if (!todo.includes(w.to)) todo.push(w.to); } }
    }
    return null;
  }
  /** The sea after this stop's lamp has been lit for the first time. A house has no lamp: what he finds there does not turn it, or he would sit on an islet in the grass. */
  const seaAfter = (id: string, sea: 0 | 1 = 0): 0 | 1 => d.tide?.lit[id] ?? (d.played.includes(id) ? (sea ? 0 : 1) : sea);
  /** The sea as the save has it. Where nothing useful is kept, it is as if as many lamps had been lit in their order; and whoever is out on the water has it under him. */
  function seaOf(done: Set<string>, spot: string, kept?: unknown): 0 | 1 | undefined {
    if (!d.tide) return undefined; if (d.tide.out.includes(spot)) return 1; if (kept === 0 || kept === 1) return kept; return d.played.slice(0, d.played.filter(k => done.has(k)).length).reduce<0 | 1>((sea, k) => seaAfter(k, sea), 0);
  }
  /** Has he the bell, and does it work where he stands? */
  const bell = (p: Progress, spot: string): 'none' | 'here' | 'out' => (!d.tide || !p.done.has(d.tide.bell) ? 'none' : d.tide.out.includes(spot) ? 'out' : 'here');
  /** What would have to let him through so that he could stand at `to`: dark stops and shut gates on the walk that has the fewest of them. For saves from before this world was a board. */
  function inTheWay(p: Progress, to: string) {
    interface Found { cost: number; stops: string[]; gates: string[] } const best = new Map<string, Found>([['start', { cost: 0, stops: [], gates: [] }]]), todo = ['start'];
    while (todo.length) {
      todo.sort((a, b) => best.get(a)!.cost - best.get(b)!.cost); const a = todo.shift()!, h = best.get(a)!; if (a === to) return h; const stop = lets(p, a) ? [] : [a];
      for (const w of ways(a)) { const r = roads[w.road], gate = unlocked(p, r) || h.gates.includes(r.gate!) ? [] : [r.gate!], cost = h.cost + 100 * (stop.length + gate.length + (due(p, r) ? 1 : 0)) + r.via.length + 1; if (cost < (best.get(w.to)?.cost ?? 1e9)) { best.set(w.to, { cost, stops: [...h.stops, ...stop], gates: [...h.gates, ...gate] }); if (!todo.includes(w.to)) todo.push(w.to); } }
    }
    return { cost: 0, stops: [], gates: [] };
  }
  /** Open, not finished, and something later is. */
  const passed = (p: Progress, id: string) => !p.done.has(id) && reached(p).has(id) && d.passed[id]?.some(k => p.done.has(k)) === true;
  /** The stop behind which a level is played. */
  const stopOf = (level: string) => nodes.find(n => n.level === level)?.id ?? '';
  /** Roads are kept by the names of their two ends, so that a later map may number them anew. */
  const roadName = (i: number) => `${roads[i].a}-${roads[i].b}`, roadBy = (name: string) => roads.findIndex(r => `${r.a}-${r.b}` === name);
  /** Why he cannot go on that way. */
  const reason = (p: Progress, r: Road, from?: string): string => (due(p, r) ? d.order?.(due(p, r)) ?? d.shut : gateOpen(p, r) && dry(p, r) ? d.shut : d.gates[r.gate!].why(p, from));
  /** The places he may play although no road has reached them yet, in the order they are counted. */
  const islands = (p: Progress, seen?: Set<string>): string[] => { if (!p.known?.size) return []; const on = seen ?? reached(p); return d.played.filter(id => p.known!.has(id) && !on.has(id)); };
  /** The world's story has come to its end on the board. */
  const over = (p: Progress) => (d.islands ? !!p.marks?.has('over') : p.done.has(last));
  return { ...d, prefix, last, /** the stops that may be walked past */ passable: Object.keys(d.passed), /** a stop's name as the save knows it */ kept: (id: string) => prefix + id, indexOf, node, lets, due, gateOpen, dry, reached, roadOpen, cells, ways, choose, route, hushed, secret, seaAfter, seaOf, bell, inTheWay, passed, islandsOf: islands, over, stopOf, roadName, roadBy, reason };
}
