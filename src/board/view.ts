/** A world as a board seen from above: he steps from square to square, chooses his way, and wherever he lights a lamp the colour comes back. Everything here is common to all boards; what a world adds of its own is its `BoardDef` (def.ts). */
import { createPatrol } from './patrol';
import { newKit, type Shade } from '../sim-kit';
import type { Foe } from '../kit';
import * as THREE from 'three';
import type { Frame, Look } from '../contracts';
import { createHero } from '../actors-hero';
import { createEscort } from '../crumb';
import { Lights } from '../map-kit';
import { leafMaps } from '../scenery-kit';
import { create } from '../sim';
import { createAir } from './air';
import type { Bench, BoardDef, BoardSound, Eye, Moment, News } from './def';
import { Arrows, PAINT, along, buildRoads, roadLines } from './road';
import { BoardKit, V, ball, clamp, lerp, rod } from './space';
import { VOYAGE, type Dir, type Progress, type Road, type Way } from './web';

export type { BoardSound } from './def';
/** What a key or a tap led to. `cross`: he leaves the board, for the next world or the one before. `known`: he stays where he is and looks at a place he may play without a road (`BoardView.afar`), or at his own again. `head`: what stands over the reason instead of the name of the stop. */
export type Reply = { kind: 'walk'; to: string } | { kind: 'shut'; to: string; why: string; head?: string } | { kind: 'known'; to: string } | { kind: 'here' } | { kind: 'none' } | { kind: 'cross'; by: 1 | -1 } | { kind: 'rung' };
export interface BoardView {
  group: THREE.Group; horizon: THREE.Color; look: Partial<Look>;
  /** Shows the board as it is, with the hero standing at `spot`. `look`: a place without a road that he comes back from. */ enter(p: Progress, spot: string, relics?: Record<string, number>, look?: string): void;
  /** A stop has just been finished: its light, and every way that opens, come one after another. `after` waits so many seconds first. */ finish(id: string, after?: number): void;
  /** That scene is still going on, or a long way on which something carries him; `skip` brings it to its end at once. */ readonly showing: boolean; skip(): void;
  /** He rings for the sea, where he has the bell for it (`Tide`): it comes or goes, or he is told why not here. */ ring(): Reply; /** the board's sea has begun to turn, to high (1) or low (0), and is to be kept */ onSea: (sea: 0 | 1) => void;
  move(dir: Dir): Reply; walkTo(id: string): Reply; /** where he stands, or is heading */ readonly spot: string; readonly walking: boolean;
  /** The place without a road that his card is about, or ''. */ readonly afar: string;
  /** He goes in where he stands. `then` is called at once, or after the scene that the world plays first (`BoardScene.leave`). */ leave(then: () => void): void;
  /** What lies under a point (-1..1): a stop, or an arrow. */ pick(x: number, y: number, camera: THREE.PerspectiveCamera, within: number): { stop?: string; dir?: Dir } | null;
  /** The part of the window that is free of words, in pixels from each edge. */ frame(left: number, top: number, right: number, bottom: number): void;
  /** The eye goes along with him, near by, and tall windows show one page of the board at a time; this shows all of it. */ whole: boolean; readonly paged: boolean;
  /** The sound at which the words may speak of what is new. */ readonly tellAt: BoardSound;
  /** Who walks the roads beside him (foes.ts); `walks`: they are seen on their way. */ patrol(foes: Foe[], walks: boolean): void; /** Somebody stands in his way there: he goes no further. */ halt: (id: string) => boolean; /** the shade on his head */ wear(shade: Shade | null): void;
  /** Called on every arrival at a stop. */ onArrive: (id: string) => void; onSound: (s: BoardSound, n: number) => void;
  /** Something of the board's own has happened (`WebData.marks`) and is to be kept, with the gates it opened. */ onMarks: (marks: string[], gates: string[]) => void; /** Now the words may say so: at once, or at the sound the scene has named. */ onSay: (marks: string[]) => void;
  /** The key that walks is held: he hurries. */ hurry: boolean; /** The way to the next world is open: it gets an arrow of its own. */ beyond: boolean; /** There is a world after this one, so that the last lamp opens the way to it (true). */ more: boolean; /** 0..1, the dawn after the last lamp. */ readonly day: number;
  update(dt: number, time: number, camera: THREE.PerspectiveCamera): void; setQuality(q: 0 | 1 | 2): void; readonly tris: Record<string, number>;
}

/** How big he is on a board, squares he walks in a second, and the lens. */
const HERO = 0.90, PACE = 6.2, FOV = 24, T = Math.tan((FOV / 2) * (Math.PI / 180)), PITCH = (51 * Math.PI) / 180, STEEP = (58 * Math.PI) / 180;
/** When a lamp is lit, in seconds: its flood of colour, the first road, one square. */
const FLOOD = 0.35, FIRST = 1.5, EACH = 0.12;
/** The sea sets out so many seconds after a lamp, or after the bell, and takes so long, if the scene does not say otherwise. */
const EBB = 3.4, RUNG = 0.7, TURNS = 2.2;
/** How far off the eye is that goes along with him, as a part of how far it is when all of the board is in the picture; and how fast it comes and goes. */
const NEAR = 0.55, NEARER = 1.1;
const OFF: Record<Dir, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

export function createBoard(def: BoardDef): BoardView {
  const { ground } = def, { web, SLOT, B, X, Z, base, row, lit, FOOT, takes } = ground, { nodes: NODES, roads: ROADS, played: PLAYED, node, indexOf, lets, gateOpen, reached, roadOpen, ways, choose, route, passed, reason, islandsOf, over } = web, ROADS_END = SLOT.road + ROADS.length, HIS = PLAYED.length, paint = { ...PAINT, ...def.paint }, /** the slot that is the height of the sea */ TIDE = web.tide ? (SLOT as unknown as Record<string, number>).tide ?? -1 : -1;
  const group = new THREE.Group(), horizon = new THREE.Color(def.horizon), S = B.uS.value, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, tris: Record<string, number> = {}, maps = leafMaps();
  const solid = ground.boardMat(), leafy = ground.boardMat({ map: maps.map, alphaMap: maps.alphaMap, alphaTest: 0.42, roughness: 0.9 }, { leaf: true, through: 0.12 }), pane = ground.boardMat({ transparent: true, opacity: 0.30, depthWrite: false, roughness: 0.12 });
  const put: Bench['put'] = (k, m, into, name, shadow = true, order = 0) => { tris[name] = Math.round(k.tris); const o = new THREE.Mesh(k.build(), m); o.castShadow = shadow; o.receiveShadow = true; o.renderOrder = order; into.add(o); return o; };
  const L = new Lights(), t = new def.kit(), low = new def.kit(), leaf = new def.kit(true), glass = new def.kit();
  const scene = def.build({ group, L, t, low, leaf, glass, solid, leafy, pane, put, calm });
  // a small lamp on a hook at every stop that may be walked past
  const waits = Object.fromEntries(web.passable.map(id => { const k = new BoardKit(ground), n = node(id), o = new THREE.Group(); rod(k, 0x7a4a5c, V(0, 0, 0), V(0, 0.42, 0), 0.02, 5); rod(k, 0x7a4a5c, V(0, 0.41, 0), V(-0.15, 0.41, 0), 0.015, 4); k.lit(1.9, () => ball(k, 0xffb04a, 0.07, -0.14, 0.30, 0, 1.15, 1)); put(k, solid, o, 'waits'); o.position.set(X(n.x) + 0.27, base(n.y) + 0.12, Z(n.y) - 0.2); group.add(o); return [id, o]; }));
  const LINES = roadLines(ground);
  put(t, solid, group, 'models'); put(low, solid, group, 'cliffs and plants', false); put(leaf, leafy, group, 'leaves'); put(glass, pane, group, 'glass', false, 4); buildRoads(ground, LINES, paint, def.emblems ?? {}, group); L.build(group, B);
  const arrows = new Arrows(paint), air = createAir(ground, def.air ?? [], def.airPaint), fine = [air, ...(scene.fine ?? [])], sparks = new Sparks(), finger = web.islands ? new Finger(paint.arrow, paint.arrowInk) : null; group.add(arrows.group, air, sparks.group); if (finger) group.add(finger.group);
  for (const id in def.lampColour) B.uLampC.value[PLAYED.indexOf(id)].set(...def.lampColour[id]);

  // the hero is the game's own
  const hero = createHero(), holder = new THREE.Group(), s = create(), f: Frame = { dt: 0, time: 0, hx: 0, hy: 0, dawn: 0, day: 1 }; s.hp = 3; s.grounded = true; s.vx = s.vy = 0; s.y = 0; holder.scale.setScalar(HERO); holder.add(hero.group); group.add(holder); hero.group.traverse(o => { o.castShadow = false; }); const crumb = createEscort(HERO * 0.8); group.add(crumb.group);
  const under = new THREE.Mesh(new THREE.CircleGeometry(0.30, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x2a1a3a, transparent: true, opacity: 0.42, depthWrite: false })); under.renderOrder = 4; group.add(under);

  let p: Progress = { done: new Set(), walked: new Set() }, seen = new Set<string>(), spot = 'start', now: (Way & { s: number }) | null = null, queue: Way[] = [], speed = 0, turn = 0, tilt = 0, hx = 0, lean = 0, leanX = 0, leanZ = 0, day = 0, whole = false, page = 0, /** 0: all of the board is in the picture, 1: the eye is near him, and where it looks then */ near = 1, lookX = NaN, lookZ = 0, stale = true, hurry = false, trod = 0, /** a scene that has not begun yet, how long the one going on has run and will run, and whether it is the last one */ pending: { id: string; after: number } | null = null, more = true, /** places he may play without a road, and the one he looks at */ isles: string[] = [], look = '', /** the stop before, and whose light is spreading */ from = '', source = 'start', /** marks the words have not spoken of yet */ unsaid: string[] = [], /** in so many seconds it is looked whether something happens where he stands; -1: not now */ ask = -1, /** on his way in: what comes after the scene, how long it is and how far it has come */ then: (() => void) | null = null, leaving = -1, leaveFor = 0, /** a scene is going on in which no lamp was lit */ plain = false, since = 0, until = 0, home = false, onward = false, cues: [number, BoardSound, number][] = [], tellAt: BoardSound = 'flood', /** seconds since a spark set out, and when it arrives */ spark = 9, sparkAt = 1, /** the sea turns: at which second of the scene it sets out (-1: it has, or does not), how long it takes, and whether the words still have to hear of it */ turnAt = -1, turnFor = TURNS, seaNews = false;
  const goal = new Float32Array(S.length), wait = new Float32Array(S.length), P = V(0, 0, 0), H = V(1, 0, 0), Q = V(0, 0, 0), E = new THREE.Euler(0, 0, 0, 'XYZ'), QT = new THREE.Quaternion(), m: Moment = { dt: 0, time: 0, calm, p, S, light: 0, finale: -1, spot, from, walking: false, at: P, way: null, afar: look, leaving, hear: (k, n = 0) => view.onSound(k, n) }, /** seconds a road takes, where the scene has said so */ laid = ROADS.map(() => 0), eye: Eye = { x: 0, y: 0, z: 0, far: 30, tip: PITCH, yaw: 0 }, who = { hero: holder, crumb: crumb.group, shadow: under };
  const L0 = V(0, 0, 0), men = createPatrol((id, o) => stand(id, o), (a, b, k, o) => { const w = ways(a).find(e => e.to === b); if (!w) return false; const l = LINES[w.road]; along(l, (w.back ? 1 - k : k) * l.len, o, L0); o.y += 0.15; return true; }); group.add(men.group);
  const damp = (a: number, b: number, r: number, dt: number) => a + (b - a) * (1 - Math.exp(-r * dt)), stand = (id: string, o: THREE.Vector3) => { const n = node(id); return o.set(X(n.x), base(n.y) + 0.15, Z(n.y)); }, setGoal = (slot: number, to: number) => { goal[slot] = to; };

  /** What every slot should come to, from what has been done. */
  function goals() {
    seen = reached(p); isles = islandsOf(p, seen);
    NODES.forEach((n, i) => { const on = seen.has(n.id) || isles.includes(n.id), won = n.kind === 'start' || p.done.has(n.id) || (n.kind === 'square' && ROADS.some((r, k) => p.walked.has(k) && (r.a === n.id || r.b === n.id))); goal[SLOT.st + i] = on && !(n.hidden && web.secret(p, n.id)) ? (won ? 2 : 1) : 0; goal[SLOT.lit + i] = p.done.has(n.id) && n.kind !== 'start' ? 1 : 0; });
    ROADS.forEach((r, i) => { const sign = lets(p, r.a) && seen.has(r.a) ? 1 : -1; goal[SLOT.road + i] = roadOpen(p, r, seen) ? sign * (p.walked.has(i) ? 2 : 1) : 0; });
    goal[SLOT.day] = over(p) ? 1 : 0; goal[SLOT.awake] = 2; goal[SLOT.one] = 1; scene.goals?.(p, setGoal, onward); if (TIDE >= 0) goal[TIDE] = p.sea ?? 0;
  }

  // ------------------------------------------------------------------ the picture: found by calculation, for any window
  const free = [14, 10, 14, 12], EDGE = [scene.frame.whole, ...scene.frame.pages], LAST = scene.frame.pages.length - 1, shot = EDGE.map(() => ({ x: 0, y: 0.3, z: 0, d: 30 })); let W = 0, HH = 0, paged = false;
  function fit(w: number, h: number) {
    W = w; HH = h; stale = false; paged = w / h < 0.62; scene.window?.(w, h); const asp = w / h, l = (free[0] / w) * 2 - 1, r = 1 - (free[2] / w) * 2, top = 1 - (free[1] / h) * 2, bot = (free[3] / h) * 2 - 1, cp = Math.cos(paged ? STEEP : PITCH), sp = Math.sin(paged ? STEEP : PITCH);
    shot.forEach((v, k) => { v.x = v.z = 0; v.y = 0.3; v.d = 30; for (let n = 0; n < 14; n++) { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const [x, y, z] of EDGE[k]) { const dx = x - v.x, dy = y - v.y, dz = z - v.z, up = dy * cp - dz * sp, away = v.d - (dy * sp + dz * cp), nx = dx / (away * T * asp), ny = up / (away * T); x0 = Math.min(x0, nx); x1 = Math.max(x1, nx); y0 = Math.min(y0, ny); y1 = Math.max(y1, ny); }
      const grow = Math.max((x1 - x0) / (r - l), (y1 - y0) / (top - bot)), sx = ((x0 + x1) / 2 - (l + r) / 2 / 1) * v.d * T * asp, sy = ((y0 + y1) / 2 - (top + bot) / 2) * v.d * T; v.d *= lerp(1, grow, 0.9); v.x += sx * 0.9; v.y += sy * cp * 0.9; v.z -= sy * sp * 0.9; } });
  }

  /** The ways off the board: to the next world once that is open, and back to the one before. */
  const exits = () => [...(web.onward ? [{ ...web.onward, by: 1 as const, open: onward }] : []), ...(web.back ? [{ ...web.back, by: -1 as const, open: true }] : [])];
  const EXITS = [web.onward, web.back].filter(e => !!e).map(e => e.stop);
  /** The sides on which a way leads on from where he stands. */
  const dirs = (): Dir[] => { const out = ways(spot).filter(w => roadOpen(p, ROADS[w.road], seen) && !web.hushed(p, w.road)).map(w => w.dir); if (EXITS.includes(spot)) for (const e of exits()) if (e.stop === spot && e.open && (e.by < 0 || (scene.wayOut?.() ?? true))) out.push(e.dir); if (spot === 'start' && isles.length) out.push('left'); return out; };
  const start = (w: Way) => { now = { ...w, s: 0 }; trod = 0; };
  function follow(path: Way[], id: string): Reply { queue = path.slice(); if (!now && queue.length) start(queue.shift()!); return { kind: 'walk', to: id }; }
  function refuse(w: Way): Reply { [leanX, leanZ] = OFF[w.dir]; lean = 1; view.onSound('refuse', 0); return shut(w.to, ROADS[w.road]); }
  /** Why he cannot go there by this road. */
  function shut(to: string, r: Road): Reply { const head = web.due(p, r) || (gateOpen(p, r) && web.dry(p, r)) ? undefined : web.gates[r.gate!].head; return { kind: 'shut', to, why: reason(p, r, spot), ...(head ? { head } : {}) }; }

  /** Something carries him, and long enough that it may be cut short. */
  const carried = () => !!now && (ROADS[now.road].takes ?? 0) >= VOYAGE;
  /** The words may speak of what has happened. */
  function say() { if (unsaid.length || seaNews) { const told = unsaid; unsaid = []; seaNews = false; view.onSay(told); } }
  /** He has stopped somewhere, and nothing is going on: does something happen here by itself? */
  function happen() {
    ask = -1; if (web.islands && spot === web.last && p.done.has(spot) && !over(p)) { spread(spot, false, ['over']); return; }
    const got = scene.arrive?.(spot, p), marks = (got?.marks ?? []).filter(k => !p.marks?.has(k)), gates = (got?.gates ?? []).filter(g => !p.gates?.has(g)); if (marks.length || gates.length) spread(spot, false, marks, gates);
  }
  const closed = () => Object.keys(web.gates).filter(g => !gateOpen(p, { a: '', b: '', via: [], gate: g }));
  /** Something new goes out from this stop over the board: its light (`lit`), or only what has happened there. `rung`: it is the sea he has called or sent away. */
  function spread(id: string, lights: boolean, marks: string[], gates: string[] = [], rung = false) {
    const last = marks.includes('over') || (lights && !web.islands && id === web.last), was = Float32Array.from(goal), shut = closed(); if (lights) p.done.add(id); for (const k of marks) (p.marks ??= new Set()).add(k); for (const g of gates) (p.gates ??= new Set()).add(g); source = id; if (last && more) onward = true;
    const lay = p.sea ?? 0, to: 0 | 1 = rung ? (lay ? 0 : 1) : lights ? web.seaAfter(id, lay) : lay, sea = web.tide && to !== lay ? to : undefined; if (sea !== undefined) p.sea = sea; goals(); if (marks.length || gates.length) view.onMarks(marks, gates); unsaid = lights ? [] : marks; laid.fill(0); turnAt = -1; turnFor = TURNS; seaNews = sea !== undefined; if (sea !== undefined) view.onSea(sea);
    const i = indexOf(id), extra: typeof cues = [], late: Record<string, number> = {}, opened = shut.filter(g => gateOpen(p, { a: '', b: '', via: [], gate: g })); tellAt = lights ? 'flood' : rung ? (sea ? 'sea-up' : 'sea-down') : ''; let sets = rung ? RUNG : last ? 0.3 : EBB; plain = !lights; let flood = FLOOD, own = 0, end = lights ? 2.4 : 0, exact = 0;
    const news: News = { id, last, p, opened, marks, lit: lights, ...(sea === undefined ? {} : { sea }), rung, turn: (at, takes = turnFor) => { sets = at; turnFor = takes; }, road: (name, sec, over) => { const k = web.roadBy(name); if (k < 0) throw new Error(`${web.id}: no road ${name}`); late[name] = sec; if (over) laid[k] = over; }, cue: (at, k, n = 0) => { extra.push([at, k, n]); }, wait: (slot, sec) => { wait[slot] = sec; }, gate: (g, sec) => { late[g] = sec; }, tell: k => { tellAt = k; }, light: at => { flood = own = at; }, hold: sec => { end = Math.max(end, sec); }, ends: sec => { exact = sec; }, spark: (to, at) => { sparks.to.copy(to); sparkAt = at; spark = 0; } };
    scene.finish?.(news);
    // The sea sets out. A road that asks for it as it will be opens when it is nearly there; one that asks for it as it was is gone soon after it has begun to move.
    if (sea !== undefined) { turnAt = sets; if (TIDE >= 0) wait[TIDE] = sets; extra.push([sets, sea ? 'sea-up' : 'sea-down', 0]); end = Math.max(end, sets + turnFor); ROADS.forEach((r, k) => { const asks = r.gate ? web.gates[r.gate].sea : undefined; if (asks === sea) late[`${r.a}-${r.b}`] = Math.max(late[`${r.a}-${r.b}`] ?? 0, sets + turnFor * 0.8); else if (asks !== undefined) wait[SLOT.road + k] = sets + turnFor * 0.2; }); }
    if (rung) extra.push([0, 'bell', 0]); if (lights) { wait[SLOT.st + i] = flood; wait[SLOT.lit + i] = own; }
    // The light runs on from stop to stop, by the quickest way, and each new road starts from the end it gets to first.
    const reach = new Map<string, number>([[id, lights ? FIRST : 0]]), took = (k: number) => laid[k] || EACH * (ROADS[k].via.length + 1), isNew = ROADS.map((_, k) => was[SLOT.road + k] === 0 && goal[SLOT.road + k] !== 0), gate = (r: Road) => Math.max(late[r.gate ?? ''] ?? 0, late[`${r.a}-${r.b}`] ?? 0), from = (k: string) => (lets(p, k) ? reach.get(k) ?? 99 : 99);
    for (let on = true; on; ) { on = false; ROADS.forEach((r, k) => { if (goal[SLOT.road + k] === 0) return; for (const [a, b] of [[r.a, r.b], [r.b, r.a]]) { if (from(a) > 90) continue; const at = isNew[k] ? Math.max(from(a), gate(r)) + took(k) : from(a); if (at < (reach.get(b) ?? 99) - 1e-6) { reach.set(b, at); on = true; } } }); }
    ROADS.forEach((r, k) => { if (!isNew[k]) return; const back = from(r.b) < from(r.a), j = SLOT.road + k; wait[j] = Math.min(9, Math.max(Math.min(from(r.a), from(r.b)), gate(r))); goal[j] = Math.abs(goal[j]) * (back ? -1 : 1); });
    reach.forEach((at, to) => { const k = SLOT.st + indexOf(to); if (to !== id && was[k] === 0) wait[k] = at; });
    cues = lights ? [[flood, 'flood', PLAYED.indexOf(id)]] : []; ROADS.forEach((r, i) => { const k = SLOT.road + i; if (!isNew[i]) return; if (!laid[i]) r.via.forEach((_, n) => cues.push([wait[k] + EACH * (n + 0.5), 'square', n])); end = Math.max(end, wait[k] + took(i) + 0.5); });
    reach.forEach((at, to) => { const k = SLOT.st + indexOf(to); if (to !== id && was[k] === 0 && goal[k]) cues.push([at, 'cap', 0]); }); cues.push(...extra); cues.sort((a, b) => a[0] - b[0]); if (last) end = Math.max(end, wait[SLOT.day] + ground.day.takes); since = 0; until = exact || end; home = last; if (!tellAt || until <= 0) say(); if (calm || until <= 0) { view.skip(); if (lights) view.onSound('flood', 0); else if (rung) view.onSound('bell', 0); }
  }
  /** Where on a road he is, for what carries him. */
  const wayNow = (): Moment['way'] => { if (!now) return null; const k = clamp(now.s / LINES[now.road].len, 0, 1); return { road: web.roadName(now.road), k: now.back ? 1 - k : k, back: now.back }; };
  /** Which way a key leads him from where he stands. */
  function go(dir: Dir): Reply {
    if (!now) { const e = EXITS.includes(spot) && exits().find(e => e.stop === spot && e.dir === dir); if (e) return e.open ? { kind: 'cross', by: e.by } : { kind: 'none' }; }
    const from = now ? now.to : spot; const w = choose(p, from, dir); if (!w) return { kind: 'none' };
    if (!roadOpen(p, ROADS[w.road], seen)) { if (now) return { kind: 'none' }; return refuse(w); }
    if (now) { queue = [w]; return { kind: 'walk', to: w.to }; } return follow([w], w.to);
  }

  const view: BoardView = {
    group, horizon, look: def.look, halt: () => false, patrol: men.set, wear(shade) { s.kit = shade ? newKit({ shade, wicks: 0, purse: 0 }, true) : null; }, onArrive: () => {}, onSound: () => {}, onMarks: () => {}, onSay: () => {}, onSea: () => {}, tris, get more() { return more; }, set more(v) { more = v; }, get afar() { return look; }, get beyond() { return onward; }, set beyond(v) { onward = v; goals(); },
    get hurry() { return hurry; }, set hurry(v) { hurry = v; }, get day() { return day * day * (3 - 2 * day); }, get showing() { return !!pending || since < until || !!then || carried(); },
    get tellAt() { return tellAt; }, get spot() { return spot; }, get walking() { return !!now; }, get paged() { return paged; }, get whole() { return whole; }, set whole(v) { whole = v; },
    enter(q, at, relics = {}, far = '') {
      p = m.p = q; pending = null; then = null; leaving = -1; from = ''; unsaid = []; laid.fill(0); since = until = 0; home = false; cues = []; spark = 9; turnAt = -1; seaNews = false; goals(); spot = source = seen.has(at) ? at : 'start'; look = isles.includes(far) ? far : ''; ask = 0.7; near = whole ? 0 : 1; lookX = NaN; now = null; queue = []; speed = 0; S.set(goal); wait.fill(0); day = goal[SLOT.day]; hx = 0; lean = 0; turn = 0; s.face = 1; stand(spot, P);
      NODES.forEach((n, i) => { B.uRelic.value[i] = relics[n.id] ?? 0; }); B.uAside.value.fill(0); B.uAside.value[indexOf(spot)] = 1; scene.rest?.(p); page = scene.frame.pageAt(X(node(look || spot).x)); hero.reset(); crumb.reset();
    },
    skip() {
      if (then) { const go = then; then = null; leaving = leaveFor; go(); return; } if (carried()) { now!.s = LINES[now!.road].len; return; }
      if (pending) { const { id } = pending; pending = null; view.finish(id); } since = until; home = plain = false; cues = []; spark = 9; turnAt = -1; wait.fill(0); S.set(goal); scene.rest?.(p); ask = 0; say();
    },
    leave(go) {
      const { leaves } = node(spot), first = !!leaves && !p.marks?.has(leaves), sec = now ? 0 : scene.leave?.(spot, first, calm) ?? 0; look = ''; if (first) { (p.marks ??= new Set()).add(leaves); view.onMarks([leaves], []); }
      if (sec <= 0) { go(); return; } then = go; leaveFor = sec; leaving = 0; const sound = scene.leaveSound?.[spot]; if (sound) view.onSound(sound, 0);
    },
    finish(id, after = 0) {
      if (p.done.has(id)) return; if (after > 0) { pending = { id, after }; /* the light is about to spread: all of it is to be seen */ near = 0; return; } spread(id, true, web.islands && id === web.last && seen.has(id) ? ['over'] : []);
    },
    ring() {
      const { tide } = web, can = web.bell(p, spot); if (!tide || can === 'none' || now || view.showing) return { kind: 'none' };
      if (can === 'out') { view.onSound('refuse', 0); return { kind: 'shut', to: spot, why: tide.why, head: tide.head }; }
      look = ''; spread(spot, false, web.marks?.includes('rung') && !p.marks?.has('rung') ? ['rung'] : [], [], true); return { kind: 'rung' };
    },
    move(dir) {
      if (!now && spot === 'start' && dir === 'left' && isles.length) { look = isles[isles.indexOf(look) + 1] ?? ''; return { kind: 'known', to: look || spot }; }
      const far = look, r = (look = '', go(dir)); return far && r.kind === 'none' ? { kind: 'known', to: spot } : r;
    },
    walkTo(id) {
      if (isles.includes(id)) { if (now) return { kind: 'none' }; if (look === id) return { kind: 'here' }; look = id; return { kind: 'known', to: id }; }
      const from = now ? now.to : spot, far = look; look = ''; if (id === from && !now) return far ? { kind: 'known', to: id } : { kind: 'here' }; if (web.secret(p, id) && !(ways(id).some(w => w.to === from && roadOpen(p, ROADS[w.road], seen)))) return { kind: 'none' }; const path = route(p, from, id);
      if (!path && web.tide) { const way = route(p, from, id, true) ?? [], k = way.findIndex(w => !web.dry(p, ROADS[w.road])); /* as far as the water: only there does it help to ring */ if (k > 0) return follow(way.slice(0, k), way[k - 1].to); if (!k) return shut(id, ROADS[way[0].road]); }
      if (!path || !seen.has(id)) { const near = ways(id), w = near.find(q => seen.has(q.to)) ?? near.find(q => !gateOpen(p, ROADS[q.road])), g = w && ROADS[w.road]; return g ? shut(id, g) : { kind: 'shut', to: id, why: 'No road leads there yet.' }; }
      return follow(path, id);
    },
    pick(x, y, camera, within) {
      let best: { stop?: string; dir?: Dir } | null = null, bd = within; const near = (v: THREE.Vector3) => { v.project(camera); return Math.hypot((x - v.x) * W * 0.5, (y - v.y) * HH * 0.5); };
      for (const n of NODES) { if ((n.kind === 'square' && !seen.has(n.id)) || (n.hidden && web.secret(p, n.id) && !ways(n.id).some(w => w.to === spot && roadOpen(p, ROADS[w.road], seen)))) continue; const d = Math.min(n.touch ? near(Q.set(X(n.touch[0]), base(n.touch[1]) + 0.35, Z(n.touch[1]))) : 1e9, n.hidden && !seen.has(n.id) ? 1e9 : Math.min(near(Q.set(X(n.x), base(n.y) + 0.1, Z(n.y))), n.kind === 'square' ? 99 : near(Q.set(X(n.x), base(n.y) + 0.4, Z(n.y) + 0.6)))); if (d < bd) { bd = d; best = { stop: n.id }; } }
      if (!now) for (const dir of dirs()) { const n = node(spot), o = OFF[dir], d = near(Q.set(X(n.x) + o[0] * 0.82, base(n.y) + 0.2, Z(n.y) + o[1] * 0.82)); if (d < Math.min(bd, within * 0.6)) { bd = d; best = { dir }; } }
      return best;
    },
    frame(l, a, r, b) { if (l !== free[0] || a !== free[1] || r !== free[2] || b !== free[3]) { free[0] = l; free[1] = a; free[2] = r; free[3] = b; stale = true; } },
    update(dt, time, camera) {
      men.update(dt, time);
      if (pending && (pending.after -= dt) <= 0) { const { id } = pending; pending = null; view.finish(id); }
      if (since < until) { since += dt; if (since >= until) { home = plain = false; ask = 0; } while (cues.length && cues[0][0] <= since) { const [, k, n] = cues.shift()!; view.onSound(k, n); if (k === tellAt) say(); } if (since >= until) say(); }
      if (then && (leaving += dt) >= leaveFor) view.skip(); if (ask >= 0 && !now && !view.showing && (ask -= dt) < 0) happen();
      if (turnAt >= 0 && since >= turnAt) { turnAt = -1; scene.turn?.(p.sea ?? 0, turnFor); }
      spark += dt; { const n = node(source); sparks.fly((spark - 0.55) / (sparkAt - 0.55), Q.set(X(n.x), base(n.y) + 0.9, Z(n.y) + 0.4), time); }
      for (let i = 0; i < S.length; i++) {
        if (S[i] === goal[i]) continue; if (wait[i] > 0) { wait[i] -= dt; continue; } const even = i === TIDE ? turnFor : takes.get(i);
        if (i >= SLOT.road && i < ROADS_END) { const r = ROADS[i - SLOT.road], n = r.via.length + 1, to = goal[i]; if (Math.sign(S[i]) * Math.sign(to) < 0 || (to !== 0 && Math.abs(S[i]) > Math.abs(to))) S[i] = to; else { const a = Math.min(Math.abs(to), Math.abs(S[i]) + dt / (laid[i - SLOT.road] || EACH * n)); S[i] = to < 0 ? -a : a; if (to === 0) S[i] = 0; } }
        else if (i < SLOT.lit) S[i] = S[i] < goal[i] ? Math.min(goal[i], S[i] + dt / (goal[i] === 2 && NODES[i].kind !== 'square' ? 1.7 : 0.4)) : goal[i];
        else if (even) S[i] = clamp(S[i] + (goal[i] > S[i] ? dt : -dt) / even, 0, 1);
        else S[i] = Math.abs(S[i] - goal[i]) < 0.004 ? goal[i] : damp(S[i], goal[i], 4.5, dt);
      }
      day = S[SLOT.day]; const light = day * day * (3 - 2 * day); B.uDay.value = day; m.dt = dt; m.time = time; m.light = light; m.finale = !over(p) ? -1 : home ? since : 99; m.spot = spot; m.from = from; m.walking = !!now; m.way = wayNow(); m.afar = look; m.leaving = leaving; scene.update?.(m);
      for (const id in waits) waits[id].visible = passed(p, id) && spot !== id;

      // walk
      const ride = !!now && !!ROADS[now.road].takes;
      if (now) { const l = LINES[now.road], more = queue.length > 0 && !ride; const left = l.len - now.s, own = ride ? l.len / ROADS[now.road].takes! : PACE, pace = own * (hurry ? 1.5 : 1), want = more ? pace : Math.min(pace, Math.sqrt(2 * (ride ? own * 1.6 : 22) * Math.max(0, left)) + 0.25); speed += clamp(want - speed, -(ride ? own * 4 : 40) * dt, (ride ? own * 2.4 : 34) * dt); now.s = Math.min(l.len, now.s + speed * dt); along(l, now.back ? l.len - now.s : now.s, P, H); if (now.back) H.negate(); P.y += 0.15;
        if (!calm && !ride) P.y += 0.13 * Math.abs(Math.sin((now.s / l.len) * (ROADS[now.road].via.length + 1) * Math.PI)); if (ROADS[now.road].bare) P.y += 0.02;
        { const k = Math.floor((now.s / l.len) * (ROADS[now.road].via.length + 1)); if (k > trod && now.s < l.len - 0.002) { trod = k; view.onSound(ride ? 'sail' : 'step', k); } }
        if (now.s >= l.len - 0.002) { const w = now; from = spot; spot = w.to; now = null; if (!p.walked.has(w.road)) { p.walked.add(w.road); const old = goal[SLOT.road + w.road]; goals(); goal[SLOT.road + w.road] = (w.back ? -1 : 1) * Math.abs(goal[SLOT.road + w.road] || old); S[SLOT.road + w.road] = goal[SLOT.road + w.road] / 2; } if (view.halt(spot)) queue = []; if (queue.length) { const n = queue.shift()!; if (roadOpen(p, ROADS[n.road], seen)) start(n); } view.onSound('arrive', 0); view.onArrive(spot); if (!now) { speed = 0; stand(spot, P); happen(); } }
      } else { stand(spot, P); speed = 0; }
      lean = Math.max(0, lean - dt * 3.2); const push = 0.2 * Math.sin(lean * Math.PI); P.x += leanX * push; P.z += leanZ * push;
      if (now) { const left = H.x < -0.05 || (Math.abs(H.x) <= 0.05 && s.face < 0); s.face = left ? -1 : 1; const to = left ? Math.atan2(H.z, -H.x) : Math.atan2(-H.z, H.x); turn = damp(turn, to, 14, dt); } else turn = damp(turn, 0, 9, dt); tilt = damp(tilt, now && H.z < -0.5 ? -0.05 : -0.26, 8, dt);
      const legs = ride ? 0 : speed; hx += legs * dt * s.face; s.vx = (legs / HERO) * s.face; f.dt = dt; f.time = time; f.hx = hx / HERO; f.dawn = light * 0.6; s.x = f.hx; QT.setFromEuler(E.set(tilt, turn, 0)); holder.quaternion.copy(QT); Q.set(hx, 0, 0).applyQuaternion(QT); holder.position.copy(P).sub(Q); hero.update(s, f); crumb.update(P.x, P.y, P.z, s.face, speed, dt, time); under.position.set(P.x + 0.04, base(row(P.z)) + 0.176, P.z);
      B.uHero.value.set(P.x, P.y, P.z, 1.5); if (web.tide) { /* he may have arrived in this very frame */ m.spot = spot; m.from = from; m.walking = !!now; m.way = wayNow(); } if (scene.person) { holder.scale.setScalar(HERO); holder.position.copy(P); holder.visible = under.visible = true; under.scale.setScalar(1); scene.person(m, who); /* his model has walked `hx` along inside the holder: whatever a scene has done to the holder, he stands at its place, turned and shrunk about his own feet */ holder.position.sub(Q.set((hx * holder.scale.x) / HERO, 0, 0).applyQuaternion(holder.quaternion)); }
      const here = node(spot); arrows.update(X(here.x), base(here.y), Z(here.y), now || home || plain || then || wait.some((w, i) => w > 0 && S[i] !== goal[i] && i < ROADS_END) || (TIDE >= 0 && S[TIDE] !== goal[TIDE]) ? [] : dirs(), time, dt, paged || HH < 460 ? 1.3 : 1);
      if (finger) { const n = node(look || spot); finger.at(look ? Q.set(X(n.x), base(n.y), Z(n.y)) : null, time, dt, calm, paged || HH < 460 ? 1.35 : 1); }
      NODES.forEach((n, i) => { B.uAside.value[i] = damp(B.uAside.value[i], !now && spot === n.id ? 1 : 0, 9, dt); });
      // light
      PLAYED.forEach((id, i) => { const [c, r] = FOOT[id], flick = 1 + 0.05 * Math.sin(time * 9 + i * 2); B.uLamp.value[i].set(X(c), ground.land(c, r) + 1.0, Z(r) + 0.95, S[lit(id)] * 1.25 * flick * (1 - 0.55 * light)); });
      B.uLamp.value[HIS].set(P.x, P.y + 0.6, P.z + 0.35, 0.62 * (1 - 0.6 * light)); scene.lamps?.(m, (k, x, y, z, w) => { B.uLamp.value[typeof k === 'number' ? HIS + 1 + k : PLAYED.indexOf(k)].set(x, y, z, w); }); horizon.set(def.horizon);
      // camera
      const w = innerWidth, h = innerHeight; if (stale || w !== W || h !== HH) fit(w, h); B.uSign.value = paged ? 1.12 : h < 460 ? 1.3 : 1; const see = look || (since < until && isles.includes(source) ? source : ''), side = scene.frame.pageAt(see ? X(node(see).x) : P.x); page = calm ? side : clamp(page + Math.sign(side - page) * Math.min(Math.abs(side - page), dt / 0.9), 0, LAST); const n = Math.min(LAST, Math.floor(page)), q = page - n, e = q * q * (3 - 2 * q), a = shot[1 + n], b = shot[1 + Math.min(LAST, n + 1)], o = shot[0], many = paged && !whole;
      const x = many ? lerp(a.x, b.x, e) : o.x, y = many ? lerp(a.y, b.y, e) : o.y, z = many ? lerp(a.z, b.z, e) : o.z, d = many ? Math.max(...shot.slice(1).map(v => v.d)) : o.d, yaw = calm ? 0 : 0.0075 * Math.sin(time * 0.31);
      Object.assign(eye, { x, y, z, far: d, tip: paged ? STEEP : PITCH, yaw });
      if (!paged) { // near him, but never past the edge of what the whole picture shows; and back to all of it while something goes on that is meant to be seen from there
        const back = whole || !!pending || since < until || carried() || (!!then && node(spot).kind === 'castle'), step = dt / NEARER; near = calm ? (back ? 0 : 1) : clamp(near + (back ? -step : step), 0, 1);
        const n = look ? node(look) : calm && now ? node(now.to) : null, k = scene.near ?? NEAR, sx = (1 - k) * o.d * T * (w / h), sz = ((1 - k) * o.d * T) / Math.sin(PITCH), tx = clamp(n ? X(n.x) : P.x, o.x - sx, o.x + sx), tz = clamp(n ? Z(n.y) : P.z, o.z - sz, o.z + sz);
        if (calm || lookX !== lookX) { lookX = tx; lookZ = tz; } else { lookX = damp(lookX, tx, 5, dt); lookZ = damp(lookZ, tz, 5, dt); }
        const u = near * near * (3 - 2 * near); eye.x = lerp(x, lookX, u); eye.z = lerp(z, lookZ, u); eye.far = d * lerp(1, k, u);
      }
      scene.eye?.(m, eye); const cp = Math.cos(eye.tip) * eye.far;
      if (camera.fov !== FOV) { camera.fov = FOV; camera.updateProjectionMatrix(); } camera.position.set(eye.x + Math.sin(eye.yaw) * cp, eye.y + Math.sin(eye.tip) * eye.far, eye.z + Math.cos(eye.yaw) * cp); camera.lookAt(eye.x, eye.y, eye.z); camera.updateMatrixWorld();
    },
    setQuality(q) { for (const o of fine) o.visible = q > 0; if (B.uFine) B.uFine.value = q > 0 ? 1 : 0; },
  };
  return view;
}

/** Points down at the place he is looking at from afar. */
class Finger {
  group = new THREE.Group(); private k = 0;
  constructor(colour: number, ink: number) {
    const tip = (s: number) => new THREE.Shape([new THREE.Vector2(0, -0.30 * s), new THREE.Vector2(0.27 * s, 0.08 * s), new THREE.Vector2(0.10 * s, 0.05 * s), new THREE.Vector2(0.10 * s, 0.34 * s), new THREE.Vector2(-0.10 * s, 0.34 * s), new THREE.Vector2(-0.10 * s, 0.05 * s), new THREE.Vector2(-0.27 * s, 0.08 * s)]);
    const put = (s: number, c: THREE.Color, z: number, order: number) => { const o = new THREE.Mesh(new THREE.ShapeGeometry(tip(s)), new THREE.MeshBasicMaterial({ color: c, depthTest: false, transparent: true })); o.position.set(0, (s - 1) * -0.02, z); o.renderOrder = order; this.group.add(o); };
    put(1.42, new THREE.Color(ink), 0, 16); put(1, new THREE.Color(colour).multiplyScalar(1.5), 0.01, 17); this.group.rotation.x = -0.85; this.group.visible = false;
  }
  at(p: THREE.Vector3 | null, time: number, dt: number, calm: boolean, size: number) { this.k += ((p ? 1 : 0) - this.k) * (1 - Math.exp(-(p ? 12 : 26) * dt)); this.group.visible = this.k > 0.03; this.group.scale.setScalar(size * Math.max(0.01, this.k)); if (p) this.group.position.set(p.x, p.y + 1.0 + (calm ? 0 : 0.09 * Math.sin(time * 4.2)), p.z - 0.35); }
}
/** A small light that runs from a lantern just lit to a place of the world's own, such as a door. */
class Sparks {
  group = new THREE.Group(); to = V(0, 0, 0);
  constructor() { const g = new THREE.SphereGeometry(0.1, 10, 8); for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffb04a).multiplyScalar(2.6 - i * 0.18), transparent: true, opacity: 1 - i * 0.1, depthTest: false })); m.scale.setScalar(1 - i * 0.095); m.renderOrder = 15; this.group.add(m); } this.group.visible = false; }
  fly(k: number, from: THREE.Vector3, time: number) {
    this.group.visible = k > 0 && k < 1.25; if (!this.group.visible) return;
    this.group.children.forEach((o, i) => { const u = clamp(k - i * 0.028, 0, 1), e = u * u * (3 - 2 * u); o.position.lerpVectors(from, this.to, e); o.position.y += 1.5 * Math.sin(e * Math.PI) + 0.05 * Math.sin(time * 21 + i); o.visible = u > 0 && k - i * 0.028 < 1; });
  }
}
