import * as THREE from 'three';
import { U, lifeAt, paintLife } from './art';
import { createActors } from './actors';
import { createAudio } from './audio';
import { setDrawing } from './audio-paper';
import { createBoss } from './boss';
import { sheets } from './board/space';
import { createBoard, type BoardView, type Reply } from './board/view';
import { played, type Node, type Progress } from './board/web';
import { LANDS } from './boards';
import { SCENES } from './boards/scenes';
import { webOf } from './boards/webs';
import { FIVE } from './boards/five/web';
import { SEVEN } from './boards/seven/web';
import { SIX } from './boards/six/web';
import { FOUR } from './boards/four/web';
import { ONE } from './boards/one/web';
import { TWO } from './boards/two/web';
import { THREE as NIGHTS } from './boards/three/web';
import { createButtonby } from './buttonby';
import { createShell } from './nana-shell';
import { createWend } from './wend';
import { WEND_SAYS } from './levels/doors-arena';
import { createVigil, duskLight } from './vigil';
import { extraPools, growMornings, nightAt, updatePools } from './night';
import { createSea, drenchAll, morningAt, seaOf, type Sea } from './sea';
import { createProps } from './props';
import { createUI } from './ui';
import { Fx } from './fx';
import { createCrumb } from './crumb';
import { second } from './actors-hero';
import { PALE, awakeAt, foesOn, visitor, walkOn, NAP } from './foes';
import { flip as turnCard, type Face } from './cards';
import { END_GIVES, HOUSE_GIVES, ITEMS, LEVEL_GIVES, bringHome, forgetKits, giveOnce, loadKits, mine, pocket, setOut, startAgain, storeKits, swap, use } from './kit';
import { createKitLook } from './kit-look';
import { createTumbleLook } from './tumble-look';
import { createTroveLook } from './trove-look';
import { PICTURES, planOf, worth } from './sim-trove';
import { tumbling } from './levels/tumbling';
import { KIT_HINTS } from './kit-words';
import { SHADES } from './sim-kit';
import { createSecret } from './secret';
import { CHESTS, ambush, called } from './levels/house-chest';
import { createDream } from './dream';
import { createFolderolArena } from './folderol-arena';
import { ARENA_SIGNS } from './levels/folds-arena';
import { forgetGifts, gifts, readGifts } from './gifts';
import { HOUSES, choose } from './houses';
import { houseRoom } from './levels/houses';
import { SEATED, WORLDS, indexOfLevel, level, isNight, isNoon, isTall, levelIndex, levels, useHouse, useLevel, worldOf, NIGHT_IDS, nightPlaces, TALL_IDS, tallPlaces, AIRY_IDS, airyPlaces, isAiry, COLD_IDS, coldPlaces, isCold, PIPED_IDS, pipedPlaces, isPiped, DUSK_IDS, duskPlaces, isDusk, type HouseKind, type LevelData } from './level';
import { before as worldBefore, ended, eraseData, hasHook, hooks, keepHook, keepMarks, keepRelic, keepSea, levelAt, lineOpen, loadGentle, loadSave, progressOf, record, setSpot, spotOf, store, storeGentle, warp, worldOpen } from './save';
import { DT, carry, create, step, type GameEvent, type Input, type VigilMode } from './sim';
import { bout } from './sim-noon';
import { nearFirst } from './sorting';
import { Stage } from './stage';
import { createTitleSky } from './title-sky';
import { heardNews, unlit } from './world-words';
import { createLost } from './lost';
import { worlds } from './worlds';
import type { Actors, EndInfo, Extras, Frame, Props, SaveData, Scenery } from './contracts';

const canvas = document.getElementById('view') as HTMLCanvasElement;
const manual = import.meta.env.DEV && location.hash.startsWith('#manual');
const stage = new Stage(canvas), fx = new Fx(), audio = createAudio();
const titleSky = createTitleSky(); stage.scene.add(fx.points, titleSky.group);

type Mode = 'title' | 'map' | 'play' | 'pause' | 'end' | 'busy';
let mode: Mode = 'title', save = loadSave(), s = create(), title = 1, dawn = 0, life = 0, freeze = 0, endAt = 0, gentle = loadGentle(), flip = 1, acc = 0, last = 0, time = 0;
/** What he owns (kit.ts). `out`: he is in a level or a room with it, so `s.kit` is what counts. `moved`: something has been played, so on the map the others move and the turn goes on. */
let kits = loadKits(), out = false, moved: '' | 'done' | 'lost' = ''; second.on = kits.turn === 1; const taught = new Set<string>();
const keepKit = () => { if (out && s.kit) bringHome(kits, s.kit); storeKits(kits); };
let px = s.x, py = s.y, spots: { x: number; y: number; r: number }[] = [], hinted = new Set<number>(), /** the sign that spoke last */ spoke = -1;

/** Everything drawn for the level being played. Built on entry, thrown away on leaving. */
/** What is hidden in this level (trove-look.ts). */
let hidden: ReturnType<typeof createTroveLook> | null = null;
let world: { scenery: Scenery; props: Props; /** things of the night side, in mirror levels */ night: Props | null; /** World 3 */ sea: Sea | null; actors: Actors; extras: Extras[] } | null = null;
/** The board of each world, built behind the cover when it is first needed. Only the one he is on, or was on last (`board`), and the one before it are kept. */
const boards: BoardView[] = []; let board: BoardView | null = null;
function useMap(w: number) {
  if (!boards[w]) { const past = boards.indexOf(board!); boards.forEach((b, i) => { if (b && i !== past) { stage.scene.remove(b.group); dispose(b.group); for (const t of b.group.userData.sheets as THREE.Texture[]) t.dispose(); delete boards[i]; } }); const b = boards[w] = createBoard(SCENES[webOf(w)!.id]); b.group.userData.sheets = sheets.splice(0); b.setQuality(stage.quality); stage.scene.add(b.group); }
  const whole = !!board?.whole; board = boards[w]; board.whole = whole; board.more = !!webOf(w + 1); board.onArrive = arrive; board.onSound = ring; board.onMarks = (marks, gates) => { keepMarks(save, w, marks, gates); if (before) keepMarks(before, w, marks, gates); store(save); /* the evening is seen without the card, also when no lamp was lit just now */ if (marks.includes('over') && mode === 'map') ui.showBoard(save, undefined, true, { afar: '', marks: [] }); }; board.onSea = sea => { keepSea(save, w, sea); store(save); }; board.onSay = marks => { news = marks; if (mode === 'map') card(); };
  for (const b of boards) if (b) b.group.visible = b === board; stage.setLook(board.look); lens();
}
/** The board is drawn through a longer lens; everything else through the game's own. */
function lens() { if (!board?.group.visible) if (stage.camera.fov !== 32) { stage.camera.fov = 32; stage.camera.updateProjectionMatrix(); } }
const groups = () => (world ? [world.scenery.group, world.props.group, ...(world.night ? [world.night.group] : []), world.actors.group, ...world.extras.map(e => e.group), ...(world.sea ? [world.sea.group] : [])] : []);
stage.onQuality = q => { world?.scenery.setQuality(q); for (const b of boards) b?.setQuality(q); };

/** Gives back what a group holds on the graphics card. */
function dispose(g: THREE.Object3D) {
  g.traverse(o => { const m = o as THREE.Mesh; m.geometry?.dispose?.(); (o as THREE.SkinnedMesh).skeleton?.dispose(); if (m.material) for (const k of Array.isArray(m.material) ? m.material : [m.material]) { for (const t of Object.values(k)) if (t instanceof THREE.Texture) t.dispose(); k.dispose(); } (o as THREE.InstancedMesh).isInstancedMesh && (o as THREE.InstancedMesh).dispose(); });
}
function drop() {
  if (!world) return;
  for (const g of groups()) { stage.scene.remove(g); dispose(g); }
  world = null;
}
/** `home`: a bonus house instead, which is not in the list of levels. */
function build(i: number, home: LevelData | null = null) {
  stage.enter(worldOf(home ? save.at : i), false);
  if (world && (home ? level === home : levelIndex === i)) { stage.setLook(world.scenery.look); reset(); return; }
  drop(); extraPools.length = 0; if (home) useHouse(home); else useLevel(i);
  const w = worlds[level.id], extras = w.extras ? [w.extras()] : []; if (level.boss && !level.boss.who) extras.push(createBoss()); if (level.boss?.who === 'vigil') extras.push(createVigil()); if (level.boss?.who === 'folderol') extras.push(createFolderolArena()); if (level.boss?.who === 'wend') extras.push(createWend()); if (level.boss?.who === 'buttonby') extras.push(createButtonby()); if (level.boss?.who === 'fathom') extras.push(createShell()); /* in the Nursery she is one of the five */ if (!home?.house || !HOUSES[home.house].noCrumb) extras.push(createCrumb(() => save.records[level.id]?.relics ?? [])); if (level.secret) extras.push(createSecret()); extras.push(createDream(), createKitLook(), hidden = createTroveLook()); const more = planOf(level); if (level.tumbles || more.lamps.length || more.tucks.length) extras.push(createTumbleLook());
  world = { scenery: w.scenery(), props: createProps(level.gates ? 0 : undefined), night: level.gates ? createProps(1) : null, actors: createActors(), extras, sea: null };
  // World 3: the sea lies over all of it, and every material learns of it.
  if (isNight()) { const { scenery } = world, small = scenery.panes === false ? [] : level.waters; for (const g of groups()) drenchAll(g, small.length > 0); world.sea = createSea(scenery.sea ?? seaOf(level.id), !!level.tide, small.map(w => ({ ...w, hangs: !level.solids.some(o => Math.abs(o.y + o.h - w.y) < 0.3 && o.x < w.x + w.w && o.x + o.w > w.x) }))); }
  if (isNoon() || isNight()) nearFirst(groups());
  stage.scene.add(...groups());
  stage.setLook(world.scenery.look); world.scenery.setQuality(stage.quality); reset();
}
/** World 3's land never sleeps: it is only dark. */
const ALL = [{ x: 95, y: 18, r: 1e5 }];
function reset() {
  out = !viewing; s = create(gentle, viewing ? null : setOut(kits, !!level.house || mode === 'title')); came = s.kit?.score ?? 0; if (out) storeKits(kits); if (s.house?.chest) s.house.chest.had = !level.prize && hasHook(save, CHESTS[level.turn ?? 0]); flip = 1; closing = null; tries = wrong = 0; lost.reset(); dawn = life = freeze = endAt = acc = 0; px = s.x; py = s.y; hinted = new Set(); spoke = -1; mood = 'sleep'; missed = false; full.length = 0; pecks = dusk = 0; again = false; U.uDawn.value = 0;
  // The boss's three lamps wake the land just as flowers do.
  U.uNoon.value = isNoon() ? 1 : 0; U.uMirror.value = level.gates ? 1 : 0;
  spots = [...level.blooms, ...(isNoon() || isNight() ? [] : level.boss?.lamps ?? []), ...(level.view ? [{ x: (level.view.x0 + level.view.x1) / 2, y: 2 }] : [])].map(b => ({ x: b.x, y: b.y + 1, r: 0 })); paintLife(isNight() ? ALL : spots); world?.sea?.reset();
  if (world) { world.props.reset(); world.night?.reset(); world.actors.reset(); world.extras.forEach(e => e.reset()); }
  fx.clear(); stage.snap(s.x, s.y); audio.setMood(0, 0);
}

/** The closing scene is only looked at: nothing of his is at stake. */
let viewing = false;
/** Shaders for a new scene are being prepared behind the cover. */
let warming = false;
/** Runs a scene change behind the interface's cover. */
async function change(f: () => void) {
  if (mode === 'busy' || warming) return; const was = mode; mode = 'busy'; let failed = false;
  await ui.cover(); await new Promise(r => setTimeout(r, 30));
  // Whatever goes wrong while building, never leave the player behind the cover, and never without a word.
  try { f(); } catch (e) { failed = true; console.error(e); try { goBack(was); } catch (e) { console.error(e); } }
  try { warming = true; await Promise.race([stage.warm(), new Promise(r => setTimeout(r, 3000))]); } catch (e) { console.error(e); }
  warming = false; if (failed) mode = was; else if (mode === 'busy') mode = board?.group.visible ? 'map' : 'play';
  ui.uncover(); if (failed) ui.sorry(); last = performance.now(); canvas.focus();
}
/** A place that could not be built is thrown away, so that the next try starts afresh, and the map he came from is laid out again. If it was a map that failed, he stays in the place he wanted to leave, and may try again. */
function goBack(was: Mode) {
  closing = null; again = false;
  if (was !== 'map') { if (s.house) s.house.left = false; if (world) { stage.enter(worldOf(level.house ? save.at : levelIndex), false); show(false); stage.setLook(world.scenery.look); } return; }
  try { drop(); } finally { world = null; if (save.at !== shown) { save.at = shown; store(save); } layMap(); card(); }
}
const show = (map3d: boolean) => { if (board) board.group.visible = map3d; fx.points.visible = !map3d; for (const g of groups()) g.visible = !map3d; lens(); };
const enter = (i: number) => change(() => { save.at = i; store(save); build(i); show(false); title = 0; mode = 'play'; audio.setPaused(false); audio.setPiece(level.id); ui.startLevel(level.name, level.line); const w = worldOf(i); if (PALE[w] === level.id && !kits.given.includes(`pale:${w}`)) ui.hint('They say a pale house comes to whoever leaves no mote behind here.', 'brief'); });
/** Into a bonus house. Its room is no level: it has no number, and what he does there is kept by `visit`. */
const enterHouse = (n: Node) => change(() => { inside = webOf(worldOf(save.at))!.kept(n.id); build(-1, houseRoom(n.house, HOUSES[n.house as HouseKind].turn?.(save, inside))); show(false); title = 0; mode = 'play'; audio.setPaused(false); audio.setPiece(level.id); ui.startLevel(level.name, level.line); });
/** Up on the line where all the worlds hang. It is a room like the houses, but no board has a stop for it. */
const hang = () => { if (mode !== 'map' || !board || board.walking || board.showing || !hooks(save) || !lineOpen(worldOf(save.at))) return; void change(() => { inside = ''; build(-1, houseRoom('row', HOUSES.row.turn!(save, ''))); show(false); title = 0; mode = 'play'; audio.setPaused(false); audio.setPiece(level.id); ui.startLevel(level.name, level.line); }); };
/** The stop of the house he is in, as the save calls it. */
let inside = '';
/** The map of the world he is in, with him on it. */
function layMap(fresh = -1, home = '') {
  const w = worldOf(save.at), web = webOf(w)!; keepKit(); out = false; const before = foesOn(kits, web, w).map(f => ({ ...f })), was = moved; if (moved) { walkOn(foesOn(kits, web, w), web, progressOf(save, w), spotOf(save, w)); if (kits.two) { swap(kits); second.on = kits.turn === 1; } moved = ''; storeKits(kits); }
  showBoard(w, fresh >= 0 ? webOf(w)!.stopOf(levels[fresh].id) : home); board!.halt = id => !!awakeAt(foesOn(kits, web, w), id); board!.patrol(before, false); if (was) board!.patrol(foesOn(kits, web, w), true); board!.wear(mine(kits).shade); met = '';
  stage.enter(w, true); show(true); U.uDawn.value = U.uNoon.value = U.uMirror.value = 0;
}
/** `fresh`: the level just finished for the first time; -1 for no news. `home`: a bonus house visited for the first time. The news is told once the map is there. */
const toMap = (fresh = -1, home = '') => change(() => { if (trial) { reset(); mode = 'play'; audio.setPaused(false); ui.startLevel(level.name, level.line); return; } layMap(fresh, home); opened = -1; lit = ''; mode = 'map'; audio.setPaused(false); audio.setPiece(LANDS[worldOf(save.at)].music); card();
});
/** What the board knows. It is the board's own while he walks: it marks the roads he takes. */
let steps: Progress = progressOf(save);
/** The save as it was before the level just finished. The board's words keep to it until that place's light is seen to spread. */
let before: SaveData | null = null;
/** What has just happened where he stands (`WebData.marks`): the card speaks of it until he goes on. */
let news: string[] = [];
/** Puts the hero on the board. The place `fresh` is shown still dark, and is lit once the cover is up. If he comes back from a place that no road has reached, he looks at it from where he stands. */
function showBoard(w: number, fresh = '') {
  useMap(w); if (!fresh) before = null; news = []; board!.beyond = worldOpen(before ?? save, w + 1); steps = progressOf(save, w); const lit = !!fresh && steps.done.delete(fresh); /* the save has the sea already as this lamp turns it */ if (lit && steps.sea !== undefined && played(webOf(w)!.node(fresh))) steps.sea = before ? progressOf(before, w).sea : webOf(w)!.seaOf(steps.done, ''); board!.enter(steps, spotOf(save, w), Object.fromEntries(webOf(w)!.nodes.map(n => [n.id, save.records[n.level ?? '']?.relics.filter(Boolean).length ?? 0])), webOf(w)!.stopOf(levels[save.at].id)); if (lit) board!.finish(fresh, 0.7); else before = null; tellTune();
}
function arrive(id: string) { const w = worldOf(save.at); setSpot(save, w, id, [...steps.walked].map(webOf(w)!.roadName)); if (steps.sea !== undefined) keepSea(save, w, steps.sea); save.at = levelAt(save, w); store(save); news = []; tellTune(); if (awakeAt(foesOn(kits, webOf(w)!, w), id)) met = id; if (mode === 'map') card(); }
/** A road snuffer stands where he has just arrived: there is no way round it. */
let met = '';
const foeHere = () => { const w = worldOf(save.at), web = webOf(w); return web && awakeAt(foesOn(kits, web, w), spotOf(save, w)); };
const face = () => { const f = foeHere(); met = ''; if (f) board!.leave(() => void change(() => { inside = ''; build(-1, f.gift ? called(f.gift, f.prize) : ambush(worldOf(save.at) > 2, f.prize)); show(false); title = 0; mode = 'play'; audio.setPaused(false); audio.setPiece(level.id); ui.startLevel(level.name, level.line); })); };
/** The map's tune knows which places are lit, where he stands, and what he has drawn in the sky. While a board's sea is high, 'sea' stands among the lit places. */
const tellTune = () => { setDrawing(gifts.sky.length ? gifts.sky : null); audio.setPlaces([...steps.done, ...(steps.sea ? ['sea'] : [])], spotOf(save, worldOf(save.at))); };
/** The board's small sounds. A place joins the tune as its colour comes back. */
const ring: BoardView['onSound'] = (k, n) => { if (k === 'flood' || k === 'sea-up' || k === 'sea-down') tellTune(); if (before && (!board!.showing || k === board!.tellAt)) told(); audio.board(k, n); };
/** The news is out: the words say how things are now. */
function told() { before = null; if (mode === 'map') card(); }
const hurryOn = () => { board!.skip(); tellTune(); told(); };
/** A shut way is explained; everything else speaks for itself. */
const answer = (r: Reply) => { if (r.kind === 'shut') ui.showBoard(save, r, false, { afar: board!.afar, marks: news }); else if (r.kind === 'known') { news = []; card(); } else if (r.kind === 'cross') cross(r.by); else if (r.kind === 'here') goIn(); };
const goIn = () => {
  if (!board || board.walking) return; if (!board.afar && foeHere()) { face(); return; } const w = worldOf(save.at), { afar } = board, n = webOf(w)!.node(afar || spotOf(save, w)); if (n.house) { board.leave(() => void enterHouse(n)); return; }
  const i = indexOfLevel(n.level ?? ''); if (i >= 0 && played(n)) { if (afar) void enter(i); else board.leave(() => void enter(i)); }
};
/** No road has reached this place yet: he plays it from where he stands, and stays there. */
const isleNow = (w: number, stop: string) => { const web = webOf(w)!, p = progressOf(save, w); return !!web.islands && web.islandsOf(p).includes(stop); };
/** Where he was when the map last spoke: that is where he is again if the next place cannot be built. */
let shown = 0;
function card() {
  shown = save.at; const w = worldOf(save.at);
  const then = before && structuredClone(before); if (then) setSpot(then, w, spotOf(save, w)); ui.showBoard(then ?? save, undefined, !!then, { afar: board!.afar, marks: news });
}
/** To the next world's board or the one before: there he stands where he left it. */
function cross(by: 1 | -1) {
  const from = worldOf(save.at), w = by < 0 ? worldBefore(save, from) : from + 1; if (mode !== 'map' || !webOf(w) || !worldOpen(save, w)) return;
  setSpot(save, w, spotOf(save, w)); save.at = levelAt(save, w);
  store(save); void toMap();
}

/** Reduced motion: the land changes sides without folding. */
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Returns to one post in a row, and whether gentle mode has been mentioned. */
let tries = 0, triedAt = -2, eased = false;
/** Some level has been finished, so there is something to continue. */
const started = () => levels.some(l => save.records[l.id]?.done);
let opened = -1, /** the house whose light the board has to show when he comes out */ lit = '', over: Mode = 'play', result: EndInfo | null = null;
const ui = createUI({
  play() {
    if (mode !== 'title') return; audio.start(); if (heardNews(save)) store(save);
    if (trial) { mode = 'play'; audio.setPiece(level.id); ui.startLevel(level.name, level.line); canvas.focus(); } else if (started()) toMap(); else { setSpot(save, 0, webOf(0)!.stopOf(level.id)); mode = 'play'; audio.setPiece(level.id); ui.startLevel(level.name, level.line); canvas.focus(); }
  },
  pause(on) { if (on && (mode === 'play' || mode === 'map')) { over = mode; mode = 'pause'; } else if (!on && mode === 'pause') { mode = over; if (mode === 'map') card(); } audio.setPaused(mode === 'pause'); if (!on) canvas.focus(); },
  restart() { keepKit(); reset(); mode = 'play'; audio.setPaused(false); audio.setPiece(level.id); ui.startLevel(level.name, level.line); canvas.focus(); },
  mute(on) { audio.muted = on; }, quality(q) { stage.setQuality(q); },
  boardMove(dir) { if (mode === 'map' && board) answer(board.move(dir)); },
  mapEnter() { if (mode === 'map') goIn(); },
  ring() { if (mode === 'map' && board) answer(board.ring()); },
  cross, hang, progress: () => save, wholeBoard(flip) { if (board && flip) board.whole = !board.whole; return !!board?.whole; },
  skipShow() { if (mode !== 'map' || !board?.showing) return false; hurryOn(); return true; },
  watchEnding() { if (mode === 'map' && LANDS[worldOf(save.at)].ending && ended(save, worldOf(save.at))) void change(showEnding); },
  toMap() { void toMap(opened, lit); },
  kit() { const p = mine(kits), items = Object.keys(ITEMS).map(k => ({ what: k as keyof typeof ITEMS, n: p.pocket.filter(q => q === k).length })).filter(i => i.n); return { wicks: p.wicks, purse: p.purse, shade: p.shade, bright: p.bright, wind: p.wind, items, two: kits.two, turn: kits.turn, foe: mode !== 'title' && !board?.afar && foeHere()?.prize || null, gift: foeHere()?.gift, cards: p.cards, score: p.score, tables: p.tables }; },
  table() { const t = mine(kits).table; return { cards: Array.from({ length: 18 }, (_, i) => (t && (t.open & (1 << i) || t.pick === i) ? (t.deck[i] as Face) : '')), misses: t?.misses ?? 0 }; },
  flip(i) { const r = turnCard(mine(kits), i); if (r) { storeKits(kits); audio.onEvent({ type: 'flip', x: 0, y: 0 }); if (r.other !== undefined) setTimeout(() => audio.onEvent({ type: r.pair ? 'pair' : 'miss', x: 0, y: 0 }), 260); } return r; },
  use(what) {
    const w = worldOf(save.at), web = webOf(w)!, spot = spotOf(save, w), foes = foesOn(kits, web, w); let why = '';
    if (what === 'kite') { const n = web.node(spot), pass = `pass:${web.kept(spot)}`; if (board?.afar || !played(n) || progressOf(save, w).done.has(spot) || save.open?.includes(pass)) why = 'The kite carries you past a place that is still dark. Stand on one first.'; else if (spot === web.last) why = 'No kite flies past the last place of a world.'; else if (foeHere()) why = foeHere()!.gift ? 'Somebody has come to see you. Go in first.' : 'Not past a road snuffer.'; else { (save.open ??= []).push(pass); store(save); } }
    if (what === 'lullaby') { if (!foes.some(f => !f.naps && !f.gift)) why = 'Nobody walks these roads now.'; else for (const f of foes) if (!f.gift) f.naps = NAP; }
    if (!why && !use(kits, what)) why = what === 'bright' || what === 'wind' ? 'One is waiting for you already.' : 'You wear one already.'; if (why) return why;
    storeKits(kits); audio.onEvent({ type: what === 'kite' ? 'fly' : what === 'lullaby' ? 'wick-out' : 'shade-on', x: 0, y: 0 }); board!.wear(mine(kits).shade);
    if (what === 'kite') { layMap(); card(); ui.tell('Up and over', 'The road goes on behind this place. It stays dark until you come back for it.'); } else if (what === 'lullaby') { board!.patrol(foes, true); met = ''; card(); ui.tell('Good night', `They sleep while you play ${NAP} times.`); } return null;
  },
  two(on) { keepKit(); kits.two = on; kits.turn = 0; second.on = false; storeKits(kits); board?.wear(mine(kits).shade); },
  choose(what) { if (mode !== 'map' || !board) return; choose(save, what); card(); },
  gentle(on) { gentle = s.gentle = on; if (on) s.untimed = true; storeGentle(on); },
  carry() { if (mode === 'pause' && over === 'play' && gentle && carry(s)) { px = s.x; py = s.y; stage.snap(s.x, s.y); for (const e of [...s.events]) handle(e); s.events.length = 0; } },
  eraseSave() { save = eraseData(); kits = forgetKits(); second.on = out = false; moved = ''; forgetGifts(); gentle = s.gentle = s.untimed = false; storeGentle(false); steps = progressOf(save); if (world && !level.house) reset(); },
});
canvas.addEventListener('pointerup', e => {
  if (mode !== 'map' || !board) return; const x = (e.clientX / innerWidth) * 2 - 1, y = 1 - (e.clientY / innerHeight) * 2;
  if (board.showing) { hurryOn(); return; } const hit = board.pick(x, y, stage.camera, 48); if (hit?.dir) answer(board.move(hit.dir)); else if (hit?.stop) answer(board.walkTo(hit.stop));
});

function handle(e: GameEvent) {
  world!.props.onEvent(e); world!.night?.onEvent(e); world!.actors.onEvent(e); for (const x of world!.extras) x.onEvent(e);
  audio.onEvent(e); fx.onEvent(e); ui.onEvent(e);
  if ((e.type === 'stomp' && !isNoon() && !isNight()) || e.type === 'burst') { freeze = 0.05; stage.kick(0.45); }
  if (e.type === 'spring') stage.kick(0.3); else if (e.type === 'topple') { freeze = 0.05; stage.kick(0.45); }
  if (e.type === 'hurt') { freeze = 0.07; stage.kick(0.75); stage.flashHurt(); }
  if (e.type === 'fall') stage.flashHurt();
  if (e.type === 'drum' || e.type === 'dash') stage.kick(0.3);
  if (e.type === 'power') { freeze = 0.12; if (Math.abs(s.x - e.x) > 6) sayDash(); }
  if (e.type === 'boss-wake') { audio.setPiece(s.vigil ? 'vigil' : s.tallow ? 'tallow' : 'boss'); stage.kick(0.8); }
  if (e.type === 'folderol-wake') { audio.setPiece('folderol'); stage.kick(0.4); ui.hint(ARENA_SIGNS[0].text, 'now'); }
  // What to do is said when it is needed; and when the last night opens, why she kept it.
  if (e.type === 'folderol-run' && e.n === 2 && !s.folderol!.missed) ui.hint('She has run up on to the rail. Jump, and pull once more.', 'now');
  if (e.type === 'folderol-pull') { freeze = 0.1; stage.kick(0.6); if (e.n === 3) { hinted.add(level.signs.length - 1); ui.hint(ARENA_SIGNS[1].text, 'now'); } }
  if (e.type === 'folderol-done') audio.setPiece(level.id);
  if (e.type === 'wend-looks') ui.hint(WEND_SAYS.looks, 'now'); if (e.type === 'wend-pass' && s.noon?.wend?.miss === 2) ui.hint(WEND_SAYS.lost, 'now');
  // World 3's three encounters: each has its piece from the first sign of it to its end, or until he is back at a post before it.
  if (e.type === 'wend-light') audio.setPiece('wend'); if (e.type === 'buttonby-seen') audio.setPiece('buttonby'); if (e.type === 'fright' || e.type === 'eye') audio.setPiece('shell');
  if (e.type === 'wend-done' || e.type === 'buttonby-done' || (e.type === 'respawn' && isNight() && level.boss && s.x < level.boss.x0 + 3)) audio.setPiece(level.id);
  if (isNoon() || !level.world) noonNews(e); if (isTall()) tallNews(e); if (isAiry()) airyNews(e); if (isCold()) coldNews(e); if (isPiped()) pipedNews(e); if (isDusk()) duskEvents(e);
  if (e.type === 'caught') { freeze = 0.07; stage.kick(0.75); stage.flashHurt(); }
  if (e.type === 'rush') stage.kick(0.6); else if (e.type === 'unroll' && Math.abs(e.x - s.x) < 14) stage.kick(0.25);
  if (e.type === 'boss-land') stage.kick(0.6);
  if (e.type === 'boss-hit' && !s.vigil) { freeze = 0.14; stage.kick(0.9); }
  if (e.type === 'boss-calm') audio.setPiece(level.id);
  // Her fight starts over: the arena goes dark again and the advice returns.
  if (e.type === 'respawn' && s.boss?.mode === 'sleep') { audio.setPiece(level.id); hinted.delete(level.signs.length - 1); for (const b of spots.slice(level.blooms.length)) b.r = 0; paintLife(spots); }
  if (e.type === 'respawn' && s.folderol?.mode === 'sleep') audio.setPiece(level.id);
  if (e.type === 'respawn' && s.tallow?.mode === 'sleep') { audio.setPiece(level.id); hinted.delete(level.signs.length - 1); }
  // He got his hat back unlit: say it once more.
  if (e.type === 'hat' && s.tallow!.missed === 1 && s.tallow!.mode === 'don') ui.hint(s.tallow!.hp === 3 ? 'His hat sticks for a while. Climb it, jump, and dash through his wick.' : 'He is shorter now. Jump, and dash through his wick.', 'now');
  if (e.type === 'respawn') { tries = s.post === triedAt ? tries + 1 : 1; triedAt = s.post; if (tries === 4 && !gentle && !eased) { eased = true; ui.hint('Stuck? The pause menu has a gentle flame.'); } }
  // In worlds 2 and 3 the advice given near a post comes back with the hero, and so does the last he was given: he has just failed at it.
  if (e.type === 'respawn' && (isNoon() || isNight() || isTall() || isAiry() || isCold() || isPiped() || isDusk())) { hinted.delete(spoke); spoke = -1; }
  if (e.type === 'respawn' && (isNoon() || isNight() || isTall() || isAiry() || isCold() || isPiped() || isDusk())) level.signs.forEach((h, i) => { if (Math.abs(s.x - h.x) < 4 && Math.abs(s.y - h.y) < 3) hinted.delete(i); });
  if (e.type === 'tumble-lit') { freeze = 0.04; stage.kick(0.35); } if (e.type === 'tumble-bowl') { freeze = 0.05; stage.kick(0.5); } if (e.type === 'tumble-bump' && Math.abs(e.x - s.x) < 12) stage.kick(0.15);
  if (e.type === 'alarm-bang' && Math.abs(e.x - s.x) < 16) stage.kick(0.5); if (e.type === 'bag-gulp') stage.kick(0.4);
  if (e.type === 'relic' && levelIndex >= 0) keepRelic(save, levelIndex, e.i!);
  // Kept at once as well, and for good.
  if (e.type === 'hook') { keepHook(save, CHESTS[level.turn ?? 0]); const n = hooks(save); freeze = 0.08; stage.kick(0.4); ui.hint(n === 1 ? 'A lamplighter\u2019s hook! On the map, hang yourself up by it. It holds once.' : `Another hook! Now you have ${n}, and each holds once.`, 'now'); }
  if (e.type === 'guard-out' || e.type === 'behind') { freeze = 0.05; stage.kick(0.45); }
  // Through a hidden door, into the store behind it. Whoever came past the lamp to get there has done with the level all the same.
  if (e.type === 'secret') { const { turn, clears } = level.secret!; if (clears) finish(); void change(() => { build(-1, houseRoom('chest', turn)); show(false); audio.setPaused(false); audio.setPiece(level.id); ui.startLevel(level.name, level.line); }); }
  if (e.type === 'lantern') stage.kick(0.3); if (e.type === 'warp') { warp(save, e.n!); void toMap(); }
  if (e.type === 'respawn' && s.vigil?.mode === 'sleep') audio.setPiece(level.id);
  if (e.type === 'boss-aim' && s.vigil) { pecks = s.vigil.dusk > dusk + 1.6 ? 0 : pecks + 1; dusk = s.vigil.dusk; if (pecks === 2) { pecks = -2; ui.hint('Keep all three flowers awake.', 'now'); } }
  if (s.kit) kitNews(e);
  if (e.type === 'gift') {
    // Kept at once, like an Old Flame. The board shows the news when he comes out.
    const { first, says } = HOUSES[level.house!].give(save, inside, level.turn ?? 0, s.house); if (first) lit = webOf(worldOf(save.at))?.nodes.find(n => n.house === level.house)?.id ?? '';
    stage.kick(0.3); ui.hint(says, 'now'); ui.hint(level.secret ? 'The door is open. So is another, up on the boxes.' : 'The door is open. Stay as long as you like.'); const more = HOUSE_GIVES[level.house!]; if (more && giveOnce(kits, `house:${inside}`, more)) { ui.hint(`Something for your pocket, too: ${ITEMS[more].name}. Use it on the map.`); keepKit(); }
  }
  if (e.type === 'leave') void toMap(opened, lit);
  if (e.type === 'win') { stage.kick(0.9); endAt = 5.2; if (trial) ui.hint('That was all of it. It begins again.', 'now'); else finish(); }
}
/** A lid or a tumblelamp of this kind is explained when he first stands near one. */
function nearby() { const t = level.trove, near = (a?: { x: number; y: number }[]) => !!a?.some(q => Math.abs(q.x - s.x) < 4 && Math.abs(q.y - s.y) < 1.5); for (const k of ['hatch', 'lamp'] as const) if (!taught.has(k) && s.trove!.room < 0 && near(k === 'hatch' ? t?.hatches : t?.lamps)) { taught.add(k); ui.hint(KIT_HINTS[k], 'brief'); } }
/** What happens to his shade, his wicks and his time. */
function kitNews(e: GameEvent) {
  const teach = (k: string, how?: 'brief' | 'now') => { if (!taught.has(k)) { taught.add(k); ui.hint(KIT_HINTS[k], how); } };
  if (e.type === 'shade-on') { freeze = 0.08; stage.kick(0.25); teach(SHADES[e.n!], 'now'); } if (e.type === 'shade-off') { freeze = 0.07; stage.kick(0.6); stage.flashHurt(); teach('off'); }
  if (e.type === 'wick-up') ui.hint(e.n! >= 99 ? 'Ninety-nine wicks. No more fit.' : 'One wick more!', 'brief'); if (e.type === 'hurry') ui.hint('Hurry! Your light is burning down.', 'now'); if (e.type === 'time-up') { stage.kick(0.6); stage.flashHurt(); }
  if (e.type === 'stone-on') stage.kick(0.25);
  if (e.type === 'room-in' || e.type === 'room-out') { px = s.x; py = s.y; stage.snap(s.x, s.y); }
  // What is hidden here is explained when he first meets it.
  if (e.type === 'box' || e.type === 'box-burst' || e.type === 'box-found') stage.kick(0.18); if (e.type === 'box') teach('box', 'brief'); if (e.type === 'box-burst') teach('match', 'brief'); if (e.type === 'turnkey') { stage.kick(0.3); teach('turnkey', 'now'); } if (e.type === 'cord') { stage.kick(0.3); teach('cord', 'now'); } if (e.type === 'tuck-wings') { freeze = 0.04; teach('wings', 'now'); } if (e.type === 'tuck-roll') { freeze = 0.05; stage.kick(0.25); teach('tuck', 'now'); } if (e.type === 'pick') teach('pick', 'now'); if (e.type === 'blaze-on') { freeze = 0.06; stage.kick(0.3); teach('bright', 'now'); } if (e.type === 'full-run') teach('run', 'brief');
  if (e.type === 'wick-out') { if (kits.two) { moved = 'lost'; void toMap(opened, lit).then(() => ui.tell(`${kits.turn ? 'Second' : 'First'} lantern, your turn`, 'The other one is trimming the wick.')); } else ui.hint(e.n ? `A wick has burnt out. ${e.n} ${e.n === 1 ? 'is' : 'are'} left.` : 'That was the last spare wick. Careful now.', 'now'); }
  if (e.type === 'dark') { freeze = 0.5; if (s.kit) bringHome(kits, s.kit); startAgain(kits); out = false; storeKits(kits); moved = 'lost'; void toMap(opened, lit).then(() => ui.tell(kits.two ? `${kits.turn ? 'Second' : 'First'} lantern, your turn` : 'All your wicks are out', kits.two ? 'The other one has burnt out, and starts again with four wicks.' : 'Here are four new ones. Your motes are gone, but every lamp you lit still burns.')); }
  if (e.type === 'prize') { const w = worldOf(save.at), web = webOf(w)!, foes = foesOn(kits, web, w), i = foes.findIndex(f => f.at === spotOf(save, w)); if (i >= 0) foes.splice(i, 1); const got = pocket(kits, level.prize!); freeze = 0.08; stage.kick(0.4); ui.hint(got ? `${ITEMS[level.prize!].name}! It is in your pocket now. Use it on the map.` : 'Your pocket is full. It stays here.', 'now'); }
  if (/^(shade-|wick-|prize|post|respawn|leave|hook|relic)/.test(e.type) && out) keepKit();
}
/** His points when he came in. */
let came = 0;
/** The level is finished. Kept at once, so leaving during the dawn doesn't lose it. */
function finish() {
  moved = 'done';  const w = worldOf(levelIndex), web = webOf(w)!; if (!isleNow(w, web.stopOf(level.id))) setSpot(save, w, web.stopOf(level.id)); /* played again before he went back to the map: that news is still to be told */ const untold = opened === levelIndex; if (!untold) before = structuredClone(save); const r = record(save, levelIndex, s);
  const here = r.opened.filter(i => worldOf(i) === w); opened = r.first || untold ? levelIndex : -1;
  result = { level: level.id, first: r.first, best: r.best, newBest: r.newBest, opened: here.map(i => levels[i].name), gates: r.gates, last: web.stopOf(level.id) === web.last, world: w, untimed: s.untimed };
  // The picture he has touched, and what three of them are worth.
  if (s.kit && s.trove && s.trove.pic >= 0) { const p = mine(kits); p.cards.push(PICTURES[s.trove.pic]); const row = p.cards.slice(); let wicks = 0; if (row.length === 3) { wicks = worth(row); p.cards = []; s.kit.wicks = Math.min(99, s.kit.wicks + wicks); } result.cards = { row, wicks }; audio.onEvent({ type: wicks ? 'cards' : 'card', x: s.x, y: s.y }); }
  if (s.kit) { result.points = [s.kit.score - came, s.kit.score]; if (out) bringHome(kits, s.kit); if (!s.house) visitor(kits, web, w, web.stopOf(level.id), level.id, s.motes.filter(Boolean).length, s.motes.length, s.kit.purse); }
  const end = web.stopOf(level.id) === web.last ? END_GIVES[w] : undefined, here2 = LEVEL_GIVES[level.id]; for (const [why, what] of [[`end:${w}`, end], [`level:${level.id}`, here2]] as const) if (what && giveOnce(kits, why, what)) ui.hint(`${ITEMS[what].name}! It is in your pocket now.`, 'now'); keepKit();
}
/** What is heavy in World 2, and the sun, which is said to have seen him. */
function noonNews(e: GameEvent) {
  const near = Math.abs(e.x - s.x) < 12; if (e.type === 'press-down' && near) stage.kick(0.35); if (e.type === 'twist') stage.kick(0.3); if (e.type === 'scowl-wake') stage.kick(0.3); if (e.type === 'sweep') stage.kick(0.25);
  if (e.type === 'roly-down' || e.type === 'reel-out') { freeze = 0.04; stage.kick(0.2); }
}
/** World 4's three encounters: each has its piece from its first moment to its end, or until he is back before it; and what to do is said again once it has gone wrong. */
let wrong = 0;
function tallNews(e: GameEvent) {
  if (e.type === 'dance-wake') { audio.setPiece('bees'); stage.kick(0.3); } if (e.type === 'weather-wake') { audio.setPiece('foulfair'); stage.kick(0.3); } if (e.type === 'tobias-near') audio.setPiece('nose');
  if (e.type === 'dance-done' || e.type === 'weather-done' || e.type === 'tobias-wakes') { audio.setPiece(level.id); stage.kick(0.5); }
  if (e.type === 'dance-wrong') { stage.kick(0.35); if (++wrong % 3 === 1) ui.hint('They will show you again. Wait until they have finished.', 'now'); } if (e.type === 'dance-round' || e.type === 'bud-open') { freeze = 0.06; stage.kick(0.4); }
  if (e.type === 'bud-wet' && !e.n) ui.hint('It has had enough to drink. Now it wants the sun.', 'now');
  if (e.type === 'slab-hit' && Math.abs(e.x - s.x) < 12) stage.kick(0.45); if (e.type === 'rocket-pop' && Math.abs(e.x - s.x) < 8) stage.kick(0.2);
  if (e.type === 'strike') stage.kick(e.n ? 0.12 : 0.25); if (e.type === 'sneeze') { freeze = 0.05; stage.kick(1); }
  if (e.type === 'respawn' && level.boss && s.x < level.boss.x0 + 3 && !(bout(s)?.parts === 3)) { audio.setPiece(level.id); const n = bout(s)?.parts ?? 0; spots.slice(level.blooms.length).forEach((b, i) => { if (i >= n) b.r = 0; }); paintLife(spots); }
}
/** World 5's two keepers, and what is heavy there. */
function airyNews(e: GameEvent) {
  if (e.type === 'starch-wake') { audio.setPiece('starch'); stage.kick(0.4); wrong = 0; } if (e.type === 'flatly-wake') { audio.setPiece('flatly'); stage.kick(0.6); wrong = 0; }
  if (e.type === 'starch-hit' || e.type === 'flatly-hit') { freeze = 0.14; stage.kick(0.9); } if (e.type === 'starch-done' || e.type === 'flatly-done') { audio.setPiece(level.id); stage.kick(0.6); }
  if (e.type === 'starch-land') stage.kick(0.5); if (e.type === 'flatly-land') stage.kick(1); if (e.type === 'press-down' && Math.abs(e.x - s.x) < 12) stage.kick(0.35); if (e.type === 'bumped') stage.kick(0.25);
  if (e.type === 'pressed' && ++wrong % 3 === 1) ui.hint('You are pressed flat for a moment. Be in the air when she comes down.', 'now');
  if (e.type === 'starch-puff' && s.noon?.starch?.hp === 2) ui.hint('He is full of wind now. Wait until he comes down on you, and be beside him.', 'now');
  if (e.type === 'respawn' && level.boss && s.x < level.boss.x0 + 3 && (s.noon?.starch ?? s.noon?.flatly)?.mode === 'sleep') audio.setPiece(level.id);
}
/** World 6: the shirt again, frozen stiff, and the boy on the snowball. */
function coldNews(e: GameEvent) {
  if (e.type === 'starch-wake') { audio.setPiece('starch'); stage.kick(0.4); wrong = 0; } if (e.type === 'pip-wake') { audio.setPiece('pip'); stage.kick(0.4); wrong = 0; }
  if (e.type === 'starch-hit' || e.type === 'pip-hit') { freeze = 0.14; stage.kick(0.9); } if (e.type === 'starch-done' || e.type === 'pip-done') { audio.setPiece(level.id); stage.kick(0.6); }
  if (e.type === 'starch-land') stage.kick(0.5); if (e.type === 'melt') { freeze = 0.03; stage.kick(0.2); } if (e.type === 'slab-hit' && Math.abs(e.x - s.x) < 12) stage.kick(0.4); if (e.type === 'press-down' && Math.abs(e.x - s.x) < 12) stage.kick(0.35);
  if (e.type === 'pip-hit' && s.noon?.pip?.hp === 2) ui.hint('He rolls wild while he is cross. Jump over, or stand on a ball that hops.', 'now');
  if (e.type === 'respawn' && level.boss && s.x < level.boss.x0 + 3 && (s.noon?.starch ?? s.noon?.pip)?.mode === 'sleep') audio.setPiece(level.id);
}
/** World 7: the shirt in a wig, the Maestro, and what a bright light does to the music. */
function pipedNews(e: GameEvent) {
  if (e.type === 'starch-wake') { audio.setPiece('starch'); stage.kick(0.4); wrong = 0; } if (e.type === 'bombard-wake') { audio.setPiece('bombard'); stage.kick(0.4); wrong = 0; }
  if (e.type === 'starch-hit' || e.type === 'bombard-hit') { freeze = 0.14; stage.kick(0.9); } if (e.type === 'starch-done' || e.type === 'bombard-done') { audio.setPiece(level.id); stage.kick(0.6); }
  if (e.type === 'starch-land') stage.kick(0.5); if (e.type === 'bombard-land') stage.kick(0.6); if (e.type === 'bombard-burst') stage.kick(0.45); if (e.type === 'organ-key') stage.kick(0.12); if (e.type === 'found') { freeze = 0.03; stage.kick(0.2); } if (e.type === 'press-down' && Math.abs(e.x - s.x) < 12) stage.kick(0.35);
  if (e.type === 'bombard-hit' && s.noon?.bombard?.hp === 2) ui.hint('Down a pipe he went. The one that rattles is the one he comes out of.', 'now');
  if (e.type === 'respawn' && level.boss && s.x < level.boss.x0 + 3 && (s.noon?.starch ?? s.noon?.bombard)?.mode === 'sleep') audio.setPiece(level.id);
}
/** World 8: Old Starch on every engine, and Father Douse. */
function duskEvents(e: GameEvent) {
  if (e.type === 'starch-wake') { audio.setPiece('starch'); stage.kick(0.4); wrong = 0; } if (e.type === 'douse-wake') { audio.setPiece('douse'); stage.kick(0.4); wrong = 0; }
  if (e.type === 'starch-hit' || e.type === 'douse-fall') { freeze = 0.14; stage.kick(0.9); } if (e.type === 'starch-done' || e.type === 'douse-done') { audio.setPiece(level.id); stage.kick(0.6); }
  if (e.type === 'starch-land') stage.kick(0.5); if (e.type === 'douse-land') stage.kick(0.7); if (e.type === 'douse-break') stage.kick(0.5); if (e.type === 'scowl-dive') stage.kick(0.2); if (e.type === 'rocket-pop') stage.kick(0.15);
  if (e.type === 'douse-fall' && s.noon?.douse?.hp === 2) ui.hint('He does not look where he lands. Neither does the floor.', 'now');
  if (e.type === 'respawn' && level.boss && s.x < level.boss.x0 + 3 && (s.noon?.starch ?? s.noon?.douse)?.mode === 'sleep') audio.setPiece(level.id);
}
function hints() {
  level.signs.forEach((h, i) => { if (!hinted.has(i) && (h.side ?? s.side) === s.side && Math.abs(s.x - h.x) < 2.2 && Math.abs(s.y - h.y) < 3 && (!h.needsDash || s.hasDash)) { hinted.add(i); spoke = i; ui.hint(h.text, isNoon() || isNight() || isTall() || isAiry() || isCold() || isPiped() || isDusk() ? 'brief' : undefined); } });
  const v = s.vigil; if (!v || v.mode === mood) return;
  // The first yawn is explained when it comes, and so is the next one after each that was missed.
  if (v.mode === 'yawn' && (v.hp === 3 || missed)) ui.hint('He is yawning. Sit with him.', 'now');
  if (v.mode === 'start') { missed = v.dusk > 0; if (missed) ui.hint('He woke up. Keep the flowers awake, and sit with him next time.', 'now'); }
  if (v.mode !== 'tilt' && v.mode !== 'stuck' && (v.mode !== 'watch' || mood === 'sleep')) { pecks = 0; dusk = v.dusk; }
  mood = v.mode;
}
/** World 3's sea hurts nobody, so whoever is stuck there is stuck in silence: this clock notices. */
const lost = createLost();
function help(dt: number) {
  const say = lost.tick(s, dt); if (!say) return; if (say.gentle && !gentle && !eased) { eased = true; ui.hint('Stuck? The pause menu has a gentle flame.'); } else if (say.text) ui.hint(say.text, 'now');
}
/** Old Vigil's advice: his mood when last looked at, whether his last yawn was missed, and pecks in a row in which no dusk was gathered. */
let mood: VigilMode = 'sleep', missed = false, pecks = 0, dusk = 0;
/** Carried past the Ember Dash: its advice comes along. */
const sayDash = () => { const i = level.signs.findIndex(h => h.needsDash); if (i >= 0) { hinted.add(i); ui.hint(level.signs[i].text, 'now'); } };
const held = { jump: false, dash: false, act: false };
export function advance(dt: number, inp: Input) {
  // Keep a tap until a simulation step has seen it, even across hit-stop or very fast displays.
  held.jump ||= inp.jump; held.dash ||= inp.dash; held.act ||= !!inp.act;
  if (freeze > 0 && !manual) freeze -= dt;
  else if (mode === 'play' || mode === 'end') {
    acc = Math.min(acc + dt, 0.1);
    let ran = false;
    while (acc >= DT) { ran = true; px = s.x; py = s.y; step(s, { x: inp.x, duck: inp.duck, ...held }); held.jump = inp.jump; held.dash = inp.dash; held.act = !!inp.act; acc -= DT; for (const e of s.events) handle(e); if (s.kit && s.trove) nearby(); }
    if (ran) held.jump = held.dash = held.act = false;
    if (mode === 'play') { hints(); if (isNight() && !level.house) help(dt); }
    if (endAt > 0 && (endAt -= dt) <= 0) {
      if (trial) { reset(); ui.startLevel(level.name, level.line); } else if (startClosing()) mode = 'end';
      else { mode = 'end'; ui.showEnd(s, result!); }
    }
  }
}
/** The closing scene, if this level has one: it takes the camera until it is over or skipped. */
let closing: Extras['ending'] | null = null, closed = 0, line = -1, /** watched from the map, not just reached */ again = false;
function startClosing() {
  closing = world!.extras.find(x => x.ending)?.ending ?? null; closed = 0; line = -1; if (!closing) return false;
  audio.setScene(0); closing.start(SEATED.flatMap(id => levels[indexOfLevel(id)].relics.map((_, k) => !!save.records[id]?.relics[k])), WORLDS[0][1] + 1 - unlit(save, 0).length); ui.caption(''); return true;
}
/** The last level as it was left: bell rung, Old Vigil asleep, everything settled while the cover is down. */
function showEnding() {
  viewing = true; try { build(indexOfLevel(LANDS[worldOf(save.at)].ending!)); } finally { viewing = false; } show(false); title = 0; again = true; audio.setPaused(false); audio.setPiece(level.id);
  Object.assign(s, { x: level.goal.x, y: level.goal.y, won: true, post: level.posts.length - 1 }); px = s.x; py = s.y; if (s.vigil) Object.assign(s.vigil, { mode: 'calm', hp: 0 }); s.glow.fill(level.fade ?? 1); s.blooms.fill(true); dawn = 1; stage.snap(s.x, s.y);
  for (let i = 0; i < 110; i++) draw(0.05, false); startClosing(); mode = 'end';
}
function close(dt: number) {
  closed += dt; audio.setScene(closed); const n = closing!.lines.filter(l => l[0] <= closed).length - 1; if (n !== line) { line = n; ui.caption(closing!.lines[n]?.[1] ?? ''); }
  if (closing!.update(dt, time, stage.camera)) endClosing();
}
function endClosing() { closing = null; audio.setScene(-1); if (again) { again = false; void toMap(); return; } ui.caption(null); ui.showEnd(s, result!); }
/** How full World 3's small waters are: one that a flower calls runs in within a second, and out again more slowly. */
const full: number[] = [];
function fill(sea: Sea, dt: number) { level.waters.forEach((w, i) => { const to = w.wake === undefined || s.glow[w.wake] > 0 ? 1 : 0; full[i] = Math.max(0, Math.min(1, (full[i] ?? to) + (to ? dt / 0.7 : -dt / 1.3))); const k = full[i]; sea.fill(i, k * k * (3 - 2 * k)); }); }
/** What is about to happen beside a narrow picture shines in from there: the light behind one of Mr. Wend's four doors, and the lit cuff of the hand that Old Buttonby holds out next. */
const besideAt = new THREE.Vector3(); let shines = 0;
function besideHim() {
  const w = s.noon?.wend, a = level.wend, hand = s.noon?.hands?.h.find(h => h.awake && !h.shaken); let side = 0, y = 0;
  if (w && a && w.lit >= 0) besideAt.set(w.lit & 1 ? a.x1 : a.x0, a.ys[w.lit >> 1] + 1.1, 0); else if (hand) besideAt.set(hand.x, hand.y, 0); else { if (shines) ui.glow(shines = 0, 0); return; }
  besideAt.project(stage.camera); if (Math.abs(besideAt.x) > 0.98) { side = Math.sign(besideAt.x); y = Math.min(0.9, Math.max(0.1, 0.5 - besideAt.y / 2)); } if (side || shines) ui.glow(side, y); shines = side;
}
export function draw(dt: number, paint = true) {
  time += dt; U.uTime.value = time;
  if (board?.group.visible) {
    board.frame(...ui.room()); board.hurry = ui.holding; board.update(dt, time, stage.camera); if (met && mode === 'map' && !board.walking && !board.showing) face(); stage.light(0, 0, board.day, board.day * 0.5, board.horizon); if (paint) stage.render(); return;
  }
  if (!world) return;
  if (mode !== 'title') title = Math.max(0, title - dt * 0.9);
  if (s.won) dawn = Math.min(1, dawn + dt / 4.5);
  const grown: typeof spots = []; if (!isNoon() && !isNight()) spots.forEach((b, i) => { const n = i - s.blooms.length, goal = (n < 0 ? s.blooms[i] : s.house ? s.house.gift : (bout(s)?.parts ?? 3 - s.boss!.hp) > n) ? (s.house ? 26 : 15) : 0; if (b.r < goal - 0.02) { b.r += (goal - b.r) * (1 - Math.exp(-2.2 * dt)); grown.push(b); } });
  if (grown.length) paintLife(spots, grown);
  const k = acc / DT, far = Math.hypot(s.x - px, s.y - py) > 1, hx = far ? s.x : px + (s.x - px) * k, hy = far ? s.y : py + (s.y - py) * k;
  if (far) stage.snap(s.x, s.y);
  U.uDawn.value = dawn * dawn * (3 - 2 * dawn); U.uHero.value.set(hx, hy, 0);
  // The picture folds flat to the waterline and opens turned over.
  if (level.gates) { const to = s.side ? -1 : 1; flip = still ? to : flip + Math.max(-dt / 0.15, Math.min(dt / 0.15, to - flip)); U.uMirror.value = flip >= 0 ? 1 : 2; world.props.group.scale.y = Math.abs(flip) < 0.02 ? 0.02 : flip; if (world.night) world.night.group.scale.y = -world.props.group.scale.y; }
  if (isNoon()) updatePools(spots, s, hx, hy, stage.camera.position.x, dt, U.uDawn.value, k);
  const sea = world.sea, tide = s.noon?.tide, h = tide ? tide.h - tide.v * DT * (1 - k) : -999;
  if (sea) { growMornings(spots, s, dt); fill(sea, dt); sea.update({ h, v: tide?.v ?? 0, hx, hy, time, dt, dawn: U.uDawn.value, camera: stage.camera.position, aspect: stage.camera.aspect, pools: extraPools.length ? [...spots, ...extraPools] : spots, goal: level.goal }); }
  life += ((isNoon() ? nightAt(hx, hy + 0.6, s.side) : sea ? morningAt(hx, hy + 0.6) : lifeAt(hx, hy + 1)) - life) * (1 - Math.exp(-2 * dt));
  const f: Frame = { dt, time, hx, hy, dawn: U.uDawn.value, day: flip }, t = title * title * (3 - 2 * title);
  stage.thumbs = ui.thumbs; stage.update(s, hx, hy, dt, time, f.dawn, life, world.scenery.horizon, t, sea ? h : undefined); if (s.vigil) duskLight(stage.scene, f.dawn);
  if (closing) close(dt);
  besideHim();
  titleSky.update(level.house ? 0 : title, dt, stage.camera);
  world.scenery.update(f, stage.camera); const seen = hidden ? hidden.veil(s) : s; world.props.update(seen, f); world.night?.update(s, f); world.actors.update(seen, f); for (const x of world.extras) x.update(x === hidden ? s : seen, f);
  fx.update(s, f); fx.resize(stage.pxScale);
  audio.setMood(isNoon() ? life : Math.min(1, s.blooms.filter(Boolean).length / Math.max(1, level.blooms.length)), f.dawn); audio.setHills(s.t + acc, hx); audio.hear(s, s.t + acc, hx, hy); ui.update(s);
  audio.setShip(s, s.t + acc, hx);
  if (paint) stage.render();
}
function frame(now: number) {
  requestAnimationFrame(frame);
  const ms = Math.max(0, now - last); last = now; const dt = Math.min(0.05, ms / 1000), inp = ui.input();
  if (mode === 'busy' || warming) return;
  // Nothing moves while paused, so draw only when the window or quality changed.
  if (mode === 'pause') { if (stage.stale) { if (over === 'map') draw(0); else stage.render(); } return; }
  if (closing && closed > 3 && (inp.jump || inp.dash)) endClosing();
  stage.measure(ms); if (mode !== 'map') advance(dt, inp); draw(dt);
}
// '#manual-harbor' opens a development build at that level; the test scripts then drive it frame by frame.
const [, name = '', nth = '0'] = manual ? location.hash.split('-') : [], /** A build made with VITE_TRY=tumbling opens in the place for trying things, and stays there. */ trial = import.meta.env.VITE_TRY === tumbling.id || name === tumbling.id, home = trial ? tumbling : houseRoom(name, Number(nth) || 0); if (home) for (const web of [ONE, TWO, NIGHTS, FOUR, FIVE, SIX, SEVEN]) { const n = web.nodes.find(n => n.house === name); if (n) inside = web.kept(n.id); }
if (manual && NIGHT_IDS.includes(name)) nightPlaces(true); if (manual && TALL_IDS.includes(name)) tallPlaces(true); if (manual && AIRY_IDS.includes(name)) airyPlaces(true); if (manual && COLD_IDS.includes(name)) coldPlaces(true); if (manual && PIPED_IDS.includes(name)) pipedPlaces(true); if (manual && DUSK_IDS.includes(name)) duskPlaces(true);
const first = manual ? Math.max(0, levels.findIndex(l => l.id === location.hash.split('-')[1])) : 0;
/** Builds what lies behind the title. This takes the browser's whole attention for a while, so the title and its line of waiting are let onto the screen first. */
let begun = false;
function begin() {
  if (begun) return; begun = true; stage.setQuality('auto'); readGifts(save); build(home ? -1 : first, home); void stage.warm().catch(() => {}); draw(0.016); ui.ready(started(), gentle);
  if (!manual) requestAnimationFrame(t => { last = t; frame(t); });
}
document.addEventListener('visibilitychange', () => { if (document.hidden) keepKit(); }); addEventListener('pagehide', keepKit);
if (import.meta.env.DEV) Object.assign(window, { game: {
  stage, ui, advance, draw, get s() { return s; }, get map() { return board; }, get save() { return save; }, get mode() { return mode; }, gifts, get kits() { return kits; },
  start() { title = 0; mode = 'play'; ui.uncover(); },
  /** Into a level or a bonus house, as from the map. */
  open(id: string) { void enter(levels.findIndex(l => l.id === id)); }, openHouse(kind: HouseKind, turn = 0) { void change(() => { build(-1, houseRoom(kind, turn)); show(false); mode = 'play'; ui.startLevel(level.name, level.line); }); },
  /** The map of the world of level `at`, his place on it from `more` or that level's own; `fresh` as in `toMap`, both numbers in the list of levels. */
  showMap(records: typeof save.records, at = 0, fresh = -1, more: Partial<typeof save> = {}) { save = { ...loadSave(), records, at, ...more }; kits = loadKits(); out = false; second.on = kits.turn === 1; const w = worldOf(at), web = webOf(w); if (web && !(w ? more.boards : more.spot)) setSpot(save, w, web.stopOf(levels[at].id)); layMap(fresh); mode = 'map'; ui.uncover(); card(); },
} });
if (manual) begin(); else {
  // The title's letters get a moment to arrive, then one picture of it, then the work. A page that is not shown gets no pictures.
  const letters = Promise.all(['Kavoon', 'Salsa'].map(f => document.fonts.load(`40px ${f}`))).catch(() => {}); void Promise.race([letters, new Promise(r => setTimeout(r, 300))]).then(() => requestAnimationFrame(() => setTimeout(begin))); setTimeout(begin, 700);
}
