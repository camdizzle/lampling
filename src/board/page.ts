/** A page that shows only a board, so that it can be looked at and walked without the game around it. `?board=` names one (World 1's without it; `two` World 2's, `three` World 3's, `sample` the little one of docs/boards.md), `?state=` a moment of its story, `?at=` a stop, `?plain` World 2's in nothing but boxes. */
import '../ui.css';
import { U } from '../art';
import { WEBS, seeDrafts } from '../boards/webs';
import { SCENES } from '../boards/scenes';
import { STATES } from '../boards/one/states';
import { MOMENTS as NIGHTS } from '../boards/three/moments';
import { MOMENTS } from '../boards/two/moments';
import type { SaveData } from '../contracts';
import { progressOf } from '../save';
import { Stage } from '../stage';
import { presets, saveOf, type Preset } from './presets';
import { createBoard, type Reply } from './view';
import type { Dir, Progress } from './web';
import { createBoardWords } from './words';

/** Moments a world has written for itself. */
const OWN: Record<string, Record<string, Preset>> = { one: STATES, two: MOMENTS, three: NIGHTS };
const KEYS: Record<string, Dir> = { ArrowUp: 'up', KeyW: 'up', ArrowRight: 'right', KeyD: 'right', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left' };

export async function openBoard(canvas: HTMLCanvasElement) {
  seeDrafts(true); const q = new URLSearchParams(location.search), id = q.get('board') ?? 'one'; if (id === 'sample') (await import('../boards/sample/scene')).show();
  const w = WEBS.findIndex(web => web?.id === id), web = WEBS[w], def = q.has('plain') && id === 'two' ? (await import('../boards/two/plain')).BOARD_PLAIN : SCENES[id]; if (!web || !def) throw new Error(`There is no board called ${id}`);
  const { node, roadName } = web, states = OWN[id] ?? presets(web), stage = new Stage(canvas), t0 = performance.now(), board = createBoard(def), built = performance.now() - t0; stage.scene.add(board.group); board.setQuality(2);
  const root = document.createElement('div'); root.className = 'lp'; root.dataset.world = root.dataset.board = String(w + 1); root.dataset.mode = 'map'; if (q.has('clean')) root.toggleAttribute('data-clean', true); document.body.append(root);
  const flame = '<svg class="relic" viewBox="0 0 26 34" aria-hidden="true"><path class="outer" fill="#0f8f7c" d="M14.5 3C15 9 23 12.5 23 21a10 10 0 0 1-20 0c0-5 3.2-7 4.2-11.5 2 .9 3 2.2 3.3 4C13 11 14.6 7.5 14.5 3Z"/></svg>';
  const words = createBoardWords({ move: d => press(d), enter: () => light(), ring: () => ring(), hang() {}, choose() {}, cross() {}, watch() {}, whole: flip => (flip ? (board.whole = !board.whole) : board.whole) }, { mote: '', relic: flame }, true, true); root.append(words.el);
  const nav = document.createElement('nav'); nav.className = 'bd-states'; nav.setAttribute('aria-label', 'Preview states'); nav.innerHTML = Object.keys(states).map(s => `<button type="button" data-state="${s}">${states[s].name}</button>`).join(''); root.append(nav);
  let save: SaveData = saveOf(w, states.new), p: Progress = progressOf(save, w), relics: Record<string, number> = {}, marks: string[] = []; board.more = !!WEBS[w + 1];
  const card = () => words.show(save, undefined, { afar: board.afar, marks }), keep = () => { save = saveOf(w, { done: [...p.done], walked: [...p.walked].map(roadName), at: board.spot, relics, marks: [...p.marks!], gates: [...p.gates!], known: [...p.known!], ...(p.sea === undefined ? {} : { sea: p.sea }) }); card(); };
  board.onMarks = keep; board.onSea = keep; board.onSay = m => { marks = m; card(); };
  const hear = (r: Reply) => { if (r.kind === 'shut') words.show(save, r, { afar: board.afar, marks }); else if (r.kind === 'known') { marks = []; card(); } else if (r.kind === 'here') light(); }, press = (d: Dir) => { if (board.showing) board.skip(); else hear(board.move(d)); }, ring = () => { if (board.showing) board.skip(); else hear(board.ring()); };
  const light = () => { if (board.showing) { board.skip(); return; } const id = board.afar || board.spot, n = node(id); if (board.walking || n.kind === 'square' || n.kind === 'start' || p.done.has(id)) return; let once = true; const lit = () => { if (!once) board.enter(p, board.spot, relics); board.finish(id); keep(); }; if (board.afar) lit(); else board.leave(lit); once = false; };
  /** What a board shows when the address names no moment: the middle of its story. */
  const START = states.halfway ? 'halfway' : Object.keys(states)[Object.keys(states).length >> 1];
  function show(name: string) { const s = states[name] ?? states[START]; relics = s.relics; p = progressOf(saveOf(w, s), w); p.lenient = false; marks = []; board.beyond = web!.over(p) && board.more; board.enter(p, q.get('at') ?? s.at, relics); keep(); }
  board.onArrive = () => { marks = []; keep(); };
  addEventListener('keydown', e => { const d = KEYS[e.code]; if (d) { e.preventDefault(); if (!e.repeat) press(d); } else if (['Space', 'Enter', 'KeyZ'].includes(e.code) && !(document.activeElement instanceof HTMLButtonElement)) { e.preventDefault(); light(); } else if (['ShiftLeft', 'ShiftRight', 'KeyX', 'KeyJ', 'KeyK'].includes(e.code) && !e.repeat) ring(); });
  let sx = 0, sy = 0; canvas.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; });
  canvas.addEventListener('pointerup', e => { const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.hypot(dx, dy) > 40) { press(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'); return; } const hit = board.pick((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2, stage.camera, 48); if (!hit) return; if (hit.dir) press(hit.dir); else hear(board.walkTo(hit.stop!)); });
  let time = 0; const tick = (dt: number, paint = true) => { time += dt; U.uTime.value = time; board.frame(...words.room()); board.update(dt, time, stage.camera); stage.light(0, 0, board.day, board.day * 0.5, board.horizon); if (paint) stage.render(); };
  stage.setLook(board.look); stage.resize(); stage.setQuality(2); nav.querySelectorAll<HTMLButtonElement>('button').forEach(b => { b.onclick = () => { show(b.dataset.state!); b.blur(); }; });
  show(q.get('state') ?? START); tick(0.016);
  Object.assign(window, { bd: { web, ground: def.ground, room: words.room, states: Object.keys(states), board, stage, built, show, press, ring, enter: light, tick, get p() { return p; }, get time() { return time; } } });
  if (!q.has('still')) { let last = performance.now(); const loop = (now: number) => { requestAnimationFrame(loop); const ms = now - last; last = now; if (ms > 0) stage.measure(ms); tick(Math.min(0.05, Math.max(0, ms) / 1000)); }; requestAnimationFrame(loop); }
}
