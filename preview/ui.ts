/**
 * Interface preview, without the 3D game. Handlers log to window.calls and answer the way main.ts does.
 * ui.html?bg=dark|bright&state=loading|title|saved|board|new|play|start|swim|gasp|boss|pause|end|opened|last&level=reef&hint=...&sim
 * board: the words of the board on which `level` stands; &spot= says where he stands, &refused a way that is shut. new: the same, and nothing is lit yet.
 * &owed=hours,flats writes a save with every place done but these, as an old one may be; the title, the board and the end card read it.
 * state=final: the board as `owed` left it, then the end card of the last place that was missing.
 */
import { createUI } from '../src/ui';
import { create, step } from '../src/sim';
import { newBoss } from '../src/sim-boss';
import { indexOfLevel, level, levels, useLevel, worldOf } from '../src/level';
import { levelAt, loadSave, progressOf, setSpot, spotOf } from '../src/save';
import { webOf } from '../src/boards/webs';
import type { Dir } from '../src/board/web';
import type { LevelRecord, SaveData } from '../src/contracts';
const q = new URLSearchParams(location.search), bright = q.get('bg') === 'bright', st = q.get('state') ?? 'title';
const c = document.getElementById('view') as HTMLCanvasElement, x = c.getContext('2d')!;
const paint = () => {
  c.width = innerWidth; c.height = innerHeight; const g = x.createLinearGradient(0, 0, 0, c.height);
  (bright ? ['#8fd3ea', '#fbe6b8', '#ffd08a', '#8fd18a'] : ['#141a38', '#4a2f63', '#d9705c', '#1c2a44']).forEach((k, i) => g.addColorStop([0, 0.45, 0.7, 1][i], k));
  x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
};
paint(); addEventListener('resize', paint);
useLevel(Math.max(0, indexOfLevel(q.get('level') ?? 'orchard')));
let s = create(), at = indexOfLevel(level.id), mode = 'title', saved = st !== 'title' && st !== 'loading';
const owed = q.get('owed')?.split(',');
const keep = (without: string[]) => localStorage.setItem('lampling.world1', JSON.stringify({ v: 3, at, place: level.id, spot: 'K', walked: [], open: [...levels.map(l => l.id), 'bridge'], records: Object.fromEntries(levels.filter(l => !without.includes(l.id)).map(l => [l.id, { done: true, time: 60, blooms: 5, motes: 30, relics: [true, false, true] }])) }));
if (owed) keep(owed);
const calls: unknown[][] = [], reads: { x: number; jump: boolean; dash: boolean }[] = [];
const on = <A extends unknown[]>(n: string, f?: (...a: A) => void) => (...a: A) => { calls.push([n, ...a]); f?.(...a); };
const rec = (): LevelRecord => ({ done: true, time: 187.42, blooms: 12, motes: 38, relics: [true, false, true] });
/** The board's words alone: he is there at once. */
const data: SaveData = { records: Object.fromEntries(levels.filter(l => !owed?.includes(l.id) && saved && st !== 'new' && (!l.world || !!owed || l.id === level.id)).map(l => [l.id, rec()])), at, v: 3, open: ['bridge', 'stare', ...(worldOf(at) ? [`known:two.${webOf(1)!.stopOf(level.id)}`] : [])], walked: [], spot: 'K' };
const now = () => worldOf(data.at), web = () => webOf(now())!; setSpot(data, now(), q.get('spot') ?? web().stopOf(level.id));
const card = () => ui.showBoard(owed ? loadSave() : data);
const step1 = (dir: Dir) => { const p = progressOf(data, now()), { choose, reached, reason, roads, roadOpen } = web(), w = choose(p, spotOf(data, now()), dir); if (w && roadOpen(p, roads[w.road], reached(p))) { setSpot(data, now(), w.to); data.at = levelAt(data, now()); card(); } else if (w) ui.showBoard(data, { to: w.to, why: reason(p, roads[w.road]) }); };
const change = async (f: () => void) => { if (mode === 'busy') return; mode = 'busy'; await ui.cover(); await new Promise(r => setTimeout(r, 30)); f(); ui.uncover(); };
const begin = () => { s = create(); mode = 'play'; ui.startLevel(level.name, level.line); };
const toMap = () => void change(() => { mode = 'map'; card(); });
const ui = createUI({
  play: on('play', () => { if (saved) toMap(); else begin(); }), pause: on('pause'), restart: on('restart', begin), mute: on('mute'), quality: on('quality'),
  boardMove: on('boardMove', step1), wholeBoard: () => { calls.push(['wholeBoard']); return calls.filter(c => c[0] === 'wholeBoard').length % 2 === 1; }, skipShow: () => false,
  cross: on('cross', (by: 1 | -1) => { const w = now() + by; setSpot(data, w, spotOf(data, w)); data.at = levelAt(data, w); toMap(); }), mapEnter: on('mapEnter', () => void change(() => { at = data.at; useLevel(at); begin(); })),
  progress: () => (owed ? loadSave() : data), watchEnding: on('watchEnding'), gentle: on('gentle'), carry: on('carry'), choose: on('choose'),
  toMap: on('toMap', toMap), eraseSave: on('eraseSave', () => { saved = false; }),
});
c.addEventListener('pointerup', () => { if (mode === 'map') calls.push(['canvasTap']); });
Object.assign(window, { ui, calls, reads, state: () => s });
if (st !== 'loading') ui.ready(saved, false);
const fill = () => { s.hp = 2; s.hasDash = true; for (let i = 0; i < Math.min(12, s.blooms.length); i++) s.blooms[i] = true; for (let i = 0; i < Math.min(38, s.motes.length); i++) s.motes[i] = true; if (s.relics.length > 1) s.relics[0] = s.relics[1] = true; s.playTime = 187.42; s.falls = 1; };
if (st === 'board' || st === 'new') { mode = 'map'; card(); if (q.has('refused')) step1(q.get('refused') as Dir); }
else if (!['loading', 'title', 'saved'].includes(st)) {
  if (st === 'start') begin(); else { ui.uncover(); fill(); mode = 'play'; }
  if (st === 'swim') s.breath = 6.4; if (st === 'gasp') s.breath = 2.2;
  if (st === 'boss') { useLevel(indexOfLevel('nest')); s.boss = newBoss(); if (s.boss) { s.boss.mode = 'hover'; s.boss.hp = 2; } }
  if (st === 'pause') dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' }));
  if (st === 'end') ui.showEnd(s, { level: level.id, first: true, best: 171.3, newBest: false, opened: [], gates: q.has('bridge') ? ['bridge'] : [], last: false, world: worldOf(at), untimed: false });
  if (st === 'opened') ui.showEnd(s, { level: level.id, first: true, best: s.playTime, newBest: false, opened: [levels[Math.min(at + 1, levels.length - 1)].name], gates: q.has('bridge') ? ['bridge'] : [], last: false, world: worldOf(at), untimed: false });
  if (st === 'last') ui.showEnd(s, { level: level.id, first: true, best: s.playTime, newBest: true, opened: [], gates: q.has('bridge') ? ['bridge'] : [], last: true, world: worldOf(at), untimed: false });
}
if (st === 'final') { mode = 'map'; card(); keep([]); ui.showEnd(s, { level: level.id, first: true, best: s.playTime, newBest: false, opened: [], gates: q.has('bridge') ? ['bridge'] : [], last: false, world: worldOf(at), untimed: false }); }
if (q.get('hint')) ui.hint(q.get('hint')!);
const sim = q.has('sim');
const f = () => { requestAnimationFrame(f); const i = ui.input(); reads.push({ ...i }); if (reads.length > 4000) reads.shift(); if (sim && mode === 'play') for (let k = 0; k < 2; k++) { step(s, i); s.events.forEach(ui.onEvent); } ui.update(s); };
f();
