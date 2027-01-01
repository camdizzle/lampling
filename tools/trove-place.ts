// Finds places for everything in src/levels/troves.ts, and writes that file: npx tsx tools/trove-place.ts [id,id]. Without ids: all levels. With them, only those are placed anew.
// Nothing may touch the way a recorded run takes (tests/runs), and every run must still get home with all of it in place.
import { writeFileSync } from 'node:fs';
import { replay } from '../tests/trove-run';
import { levels, type LevelData, type Trove } from '../src/level';
import { findsOf } from '../src/sim-kit';
import { TROVES } from '../src/levels/troves';
import { isNoonKind } from '../src/sim-noon';

const FILE = 'src/levels/troves.ts', UP = 2.1, only = (process.argv[2] ?? '').split(',').filter(Boolean);
/** Which levels have a hidden room, and how one gets there. */
const LOFTS = ['downs', 'harbor', 'stare', 'toes', 'beds', 'market', 'dew', 'roots', 'green', 'airers', 'pillars', 'still'], CELLARS = ['orchard', 'sorting', 'stones', 'town', 'grass', 'sizes', 'pins', 'burrs', 'rink', 'knolls'];
const WALKS = new Set(['snuffer', 'squint', 'peep', 'skater', 'bolster', 'cup', 'ticker']);
interface Rect { x0: number; x1: number; y0: number; y1: number }
type Path = { x: number; y: number; g: boolean; d: boolean }[];
const hash = (t: string) => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return () => ((h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0) / 2 ** 32); };

function solidsOf(l: LevelData): Rect[] { return l.solids.map(o => { const mx = Math.abs(o.mx ?? 0), my = Math.abs(o.my ?? 0), wide = isNoonKind(o) || !['ground', 'leaf', 'crumble', 'slope', 'bramble', 'trestle'].includes(o.kind) ? 1 : 0; const r = o.reach; return { x0: Math.min(o.x - mx, r ? r[0] : 1e9) - wide, x1: Math.max(o.x + o.w + mx, r ? r[1] + o.w : -1e9) + wide, y0: Math.min(o.y - my, r ? r[2] : 1e9) - wide, y1: Math.max(o.y + o.h + my, r ? r[3] + o.h : -1e9) + wide }; }); }
function place(l: LevelData): Trove {
  const rnd = hash(l.id), t: Required<Pick<Trove, 'boxes' | 'keys' | 'hatches' | 'lamps' | 'tucks' | 'motes'>> = { boxes: [], keys: [], hatches: [], lamps: [], tucks: [], motes: [] }, index = levels.indexOf(l);
  const put = (x: Partial<Trove>) => { levels[index] = { ...l, trove: x }; }; put({});
  const path: Path = [], foes: Map<number, number> = new Map(); const first = replay(l.id, (s, d) => { path.push({ x: s.x, y: s.y, g: s.grounded, d }); l.spawns.forEach((p, i) => { const e = s.enemies[i]; if (e.alive) foes.set(i, Math.min(foes.get(i) ?? 99, Math.hypot(s.x - e.x, s.y - e.y))); else if ((foes.get(i) ?? 99) < 2) foes.set(i, 0); }); });
  if (!first.won) throw new Error(`${l.id}: its run does not get home`);
  const west = Math.min(...path.map(p => p.x)) + 1, east = Math.max(...path.map(p => p.x)) - 1;
  const solids = solidsOf(l), steady = l.solids.map(o => (o.kind === 'ground' || o.kind === 'leaf') && o.wake === undefined && o.wax === undefined && o.pulled === undefined && o.side === undefined && !o.mx && !o.my && o.belt === undefined);
  const touches = (r: Rect, skip = -1) => solids.some((o, i) => i !== skip && !(loose && !steady[i] && (l.solids[i].mx || l.solids[i].kind === 'flock' || l.solids[i].kind === 'drift')) && o.x0 < r.x1 && o.x1 > r.x0 && o.y0 < r.y1 && o.y1 > r.y0);
  const inside = (p: { x: number; y: number }, r: Rect, a = 0, b = a) => p.x > r.x0 - a && p.x < r.x1 + a && p.y > r.y0 - b && p.y < r.y1 + b;
  let loose = false;
  /** Nothing else of the level is in this box, and the run keeps out of it. */
  const free = (r: Rect, skip = -1, motes = true) => !touches(loose ? r : { ...r, x0: r.x0 - 0.7, x1: r.x1 + 0.7 }, skip) && !l.thorns.some(h => h.x < r.x1 + 1 && h.x + h.w > r.x0 - 1 && h.y < r.y1 + 1 && h.y + h.h > r.y0 - 1) && !l.blooms.some(p => inside(p, r, 1.1, 1.6)) && !l.posts.some(p => inside(p, r, 1.4, 2.4)) && !l.relics.some(p => inside(p, r, 1.6)) && !l.drums.some(p => inside(p, r, 2)) && !(l.tumbles ?? []).some(p => inside(p, r, 1.5)) && !(l.globes ?? []).some(p => inside(p, r, 3)) && !(l.stops ?? []).some(p => inside(p, r, 2)) && !l.winds.some(w => w.x < r.x1 && w.x + w.w > r.x0 && w.y < r.y1 && w.y + w.h > r.y0) && !(motes && l.motes.some(p => inside(p, r, 0.55))) && !findsOf(l).some(p => inside(p, r, 1))
    && !l.waters.some(w => w.x - Math.abs(w.mx ?? 0) < r.x1 && w.x + w.w + Math.abs(w.mx ?? 0) > r.x0 && w.y - Math.abs(w.my ?? 0) < r.y1 && w.y + w.h + Math.abs(w.my ?? 0) > r.y0) && !(!loose && l.tide && r.y0 < l.tide.start + 0.5) && r.x0 > west && r.x1 < east && Math.hypot(r.x0 - l.start.x, r.y0 - l.start.y) > 5 && !(r.x1 > l.goal.x - (loose ? 3.5 : 7) && r.x0 < l.goal.x + (loose ? 3.5 : 7) && Math.abs(r.y0 - l.goal.y) < 9) && !(l.dash && inside(l.dash, r, 2, 3)) && !(l.secret && inside(l.secret, r, 5))
    && !(l.pipes ?? []).some(p => [p.a, p.b].some(([x, y]) => inside({ x, y }, r, 3))) && !(l.boss && r.x1 > l.boss.x0 - 4 && r.x0 < l.boss.x1 + 2) && !(l.weather && [l.weather.rain, l.weather.sun, ...l.weather.pots].some(p => inside(p, r, 2, 4))) && !l.spawns.some(p => !WALKS.has(p.kind) && inside(p, r, Math.min(6, p.range) + 1.2, 1.6));
  const passed = (r: Rect, m = 0.06) => path.some(p => p.x + 0.35 > r.x0 - m && p.x - 0.35 < r.x1 + m && p.y + 1.05 > r.y0 - m && p.y < r.y1 + m);
  /** All stretches of floor, in steps of half a unit: how high it lies, and how far it goes on to both sides. */
  const spots: { x: number; y: number; i: number }[] = []; l.solids.forEach((o, i) => { if (!steady[i]) return; for (let x = Math.ceil(o.x * 2) / 2; x <= o.x + o.w; x += 0.5) { const y = o.y + o.h; if (!l.solids.some((q, j) => j !== i && x > q.x && x < q.x + q.w && q.y < y + 0.9 && q.y + q.h > y + 0.02)) spots.push({ x, y, i }); } });
  const floors = new Set(spots.map(p => `${p.x}:${p.y.toFixed(2)}`)), floor = (x: number, y: number) => floors.has(`${x}:${y.toFixed(2)}`), wide = (x0: number, x1: number, y: number) => { for (let x = Math.floor(x0 * 2) / 2; x <= x1; x += 0.5) if (!floor(x, y)) return false; return true; };
  const walked = (x0: number, x1: number, y: number) => path.some(p => p.g && p.x > x0 && p.x < x1 && Math.abs(p.y - y) < 3.2);
  const taken: Rect[] = [], far = (r: Rect, d: number) => taken.every(q => q.x1 + d < r.x0 || q.x0 - d > r.x1 || Math.abs(q.y0 - r.y0) > 9);
  /** Whether the run still gets home with this as well. */
  const works = (next: Partial<Trove>) => { put({ ...t, ...next }); let ok = false; try { ok = replay(l.id).won; } catch { ok = false; } put(t); return ok; };
  const where = (n: number, tall: number, edge = 2, motes = true) => spots.filter(p => { const r = { x0: p.x, x1: p.x + n, y0: p.y + 0.05, y1: p.y + UP + 1 + tall }; return !l.gates && wide(p.x - edge, p.x + n + edge, p.y) && walked(p.x - 9, p.x + n + 9, p.y) && free(r, p.i, motes) && !passed({ x0: p.x, x1: p.x + n, y0: p.y + UP, y1: p.y + UP + 1 }); });
  /** `row`: what the boxes hold, left to right. Near `x` if that is given. */
  const row = (what: string[], x: number | null, reach: number, gap: number, tall = 1.3): boolean => {
    let all = where(what.length, tall); if (!all.length || x !== null && !all.some(p => Math.abs(p.x - x) < reach)) all = where(what.length, 0.2, 1); const list = all.filter(p => far({ x0: p.x, x1: p.x + what.length, y0: p.y, y1: p.y + 4 }, gap) && (x === null || Math.abs(p.x - x) < reach)).sort((a, b) => (x === null ? 0 : Math.abs(a.x - x) - Math.abs(b.x - x)));
    for (const p of list.slice(0, 5)) { const boxes = [...t.boxes, ...what.flatMap((c, i): NonNullable<Trove['boxes']> => (c === '.' ? [] : [[p.x + i, +(p.y + UP).toFixed(2), c, ...(c === 'tc' ? [+p.y.toFixed(2)] : [])] as [number, number, string]]))]; if (!works({ boxes })) continue; t.boxes = boxes; taken.push({ x0: p.x, x1: p.x + what.length, y0: p.y, y1: p.y + 4 }); return true; }
    return false;
  };
  const any = <T,>(...a: T[]) => a[Math.floor(rnd() * a.length) % a.length];
  // A cord, and a lid of a cellar.
  const cord = () => { const all = where(3, 11, 2, false).filter(p => far({ x0: p.x, x1: p.x + 3, y0: p.y, y1: p.y + 4 }, 6) && p.x > 20); all.sort((a, b) => Math.abs(a.x - l.goal.x * 0.55) - Math.abs(b.x - l.goal.x * 0.55)); for (const p of all.slice(0, 6)) { const boxes: NonNullable<Trove['boxes']> = [...t.boxes, [p.x, +(p.y + UP).toFixed(2), 'm'], [p.x + 1, +(p.y + UP).toFixed(2), 'tc', +p.y.toFixed(2)], [p.x + 2, +(p.y + UP).toFixed(2), 'mm']]; if (works({ boxes })) { t.boxes = boxes; taken.push({ x0: p.x, x1: p.x + 3, y0: p.y, y1: p.y + 4 }); return true; } } return false; };
  const lid = () => { const all = spots.filter(p => l.solids[p.i].kind === 'ground' && l.solids[p.i].h > 1 && wide(p.x - 1.5, p.x + 1.5, p.y) && walked(p.x - 10, p.x + 10, p.y) && free({ x0: p.x - 1, x1: p.x + 1, y0: p.y + 0.05, y1: p.y + 1.6 }, p.i, false) && !path.some(q => q.d && Math.abs(q.x - p.x) < 1 && Math.abs(q.y - p.y) < 1) && p.x > 20 && !l.spawns.some(s => Math.abs(s.x - p.x) < 3 && Math.abs(s.y - p.y) < 2)).sort((a, b) => Math.abs(a.x - l.goal.x * 0.55) - Math.abs(b.x - l.goal.x * 0.55)); for (const p of all.slice(0, 6)) { const hatches = [{ x: p.x, y: +p.y.toFixed(2) }]; if (works({ hatches })) { t.hatches = hatches; taken.push({ x0: p.x - 2, x1: p.x + 2, y0: p.y, y1: p.y + 4 }); return true; } } return false; };
  if (LOFTS.includes(l.id) && !cord() && !lid() || CELLARS.includes(l.id) && !lid() && !cord()) console.log(`${l.id}: no way to a hidden room`);
  // His two shades go into boxes.
  findsOf(l).forEach((f, i) => { row(['mm', `t${i}`, 'm'], f.x, 45, 4) || row([`t${i}`], f.x, 45, 3); });
  // A turnkey lies on a box, where motes are near.
  const keyed = where(4, 1.4).filter(p => far({ x0: p.x, x1: p.x + 4, y0: p.y, y1: p.y + 4 }, 4)).map(p => ({ p, n: l.motes.filter(m => m.ice === undefined && Math.abs(m.x - p.x - 2) < 24 && Math.abs(m.y - p.y) < 7).length })).filter(a => a.n >= 7).sort((a, b) => b.n - a.n);
  for (const { p } of keyed.slice(0, 5)) { const y = +(p.y + UP).toFixed(2), boxes: NonNullable<Trove['boxes']> = [...t.boxes, [p.x, y, 'm'], [p.x + 1, y, 't'], [p.x + 2, y, 'mm'], [p.x + 3, y, 'm']], keys = [{ x: p.x + 1.5, y: +(y + 1).toFixed(2) }]; if (works({ boxes, keys })) { t.boxes = boxes; t.keys = keys; taken.push({ x0: p.x, x1: p.x + 4, y0: p.y, y1: p.y + 4 }); break; } }
  if (!t.keys.length) { const two = where(2, 1.4).filter(p => far({ x0: p.x, x1: p.x + 2, y0: p.y, y1: p.y + 4 }, 3)).map(p => ({ p, n: l.motes.filter(m => m.ice === undefined && Math.abs(m.x - p.x - 1) < 26 && Math.abs(m.y - p.y) < 7).length })).filter(a => a.n >= 4).sort((a, b) => b.n - a.n); for (const { p } of two.slice(0, 5)) { const y = +(p.y + UP).toFixed(2), boxes: NonNullable<Trove['boxes']> = [...t.boxes, [p.x, y, 't'], [p.x + 1, y, 'mm']], keys = [{ x: p.x + 0.5, y: +(y + 1).toFixed(2) }]; if (works({ boxes, keys })) { t.boxes = boxes; t.keys = keys; taken.push({ x0: p.x, x1: p.x + 2, y0: p.y, y1: p.y + 4 }); break; } } }
  // The rest.
  row([any('mm', 'm'), 'tx', any('mm', 'm')], l.goal.x * (0.15 + 0.7 * rnd()), 70, 7) || row(['tx'], l.goal.x * 0.5, 150, 5); if (rnd() < 0.4) row(['tw?'], l.goal.x * (0.3 + 0.5 * rnd()), 60, 5); if (rnd() < 0.3) row(['mm', 'tb', 'mm'], l.goal.x * 0.6, 50, 9);
  const many = Math.ceil((east - west) / 70) + 1; for (let i = 0, n = 0; i < 16 && n < many; i++) if (row(i < 9 ? any(['mm', 'm', 'mm'], ['t', 'm', 't'], ['m', 't', 'mm', 'm'], ['mm', 'mm']) : any(['t'], ['mm', 't']), west + (east - west) * rnd(), 30, i < 9 ? 9 : 5)) n++;
  // Where there is hardly room, it may be in the way of things that move.
  if (t.boxes.length < 4 && !l.gates) { loose = true; if (!t.boxes.some(b => b[2] === 't0')) row(['t0'], findsOf(l)[0]?.x ?? 0, 60, 3); row(['tx'], l.goal.x * 0.5, 150, 5); for (let i = 0; i < 6; i++) row(any(['mm', 'm'], ['t']), west + (east - west) * rnd(), 40, 6); }
  // A lamp to carry, where there is none yet; and who wears a shell.
  if (!l.tumbles && !l.gates && l.solids.length) { const all = spots.filter(p => wide(p.x - 3, p.x + 3, p.y) && walked(p.x - 6, p.x + 6, p.y) && free({ x0: p.x - 0.7, x1: p.x + 0.7, y0: p.y + 0.05, y1: p.y + 1.2 }, p.i, false) && p.x > 15 && far({ x0: p.x - 1, x1: p.x + 1, y0: p.y, y1: p.y + 2 }, 0.5)); for (let i = 0; i < 8 && all.length; i++) { const p = all[Math.floor(rnd() * all.length)], lamps = [{ x: p.x, y: +p.y.toFixed(2) }]; if (works({ lamps })) { t.lamps = lamps; break; } } }
  const plain = l.spawns.flatMap((p, i) => (WALKS.has(p.kind) && !p.roams && !p.big && !p.sharp && p.wake === undefined && p.side === undefined && steady.some((ok, k) => ok && p.x >= l.solids[k].x && p.x <= l.solids[k].x + l.solids[k].w && Math.abs(l.solids[k].y + l.solids[k].h - p.y) < 0.05) ? [i] : [])), most = Math.min(4, Math.ceil(plain.length / 2));
  for (const i of plain.sort((a, b) => (foes.get(b) ?? 99) - (foes.get(a) ?? 99))) { if (t.tucks.length >= most) break; const wings = (t.tucks.length + index) % 2; for (const w of wings ? [1, 0] : [0]) { const tucks = [...t.tucks, [i, w] as [number, 0 | 1]]; if (works({ tucks })) { t.tucks = tucks; break; } } }
  levels[index] = l; const out: Trove = {}; for (const k of ['boxes', 'keys', 'hatches', 'lamps', 'tucks'] as const) if (t[k].length) (out as Record<string, unknown>)[k] = t[k]; if (t.hatches.length || t.boxes.some(b => b[2] === 'tc')) out.rooms = [...LOFTS, ...CELLARS].indexOf(l.id) % 3; return out;
}
const all: Record<string, Trove> = { ...TROVES }; for (const k of Object.keys(TROVES)) if (!only.length || only.includes(k)) delete TROVES[k];
for (const l of [...levels]) { if (only.length && !only.includes(l.id)) continue; all[l.id] = place(l); const t = all[l.id]; console.log(`${l.world ?? 1} ${l.id}: ${(t.boxes ?? []).map(b => b[2]).join(' ')} | key ${t.keys?.length ?? 0} | room ${t.hatches ? 'lid' : t.rooms !== undefined ? 'cord' : '-'} | lamp ${t.lamps?.length ?? 0} | tucks ${(t.tucks ?? []).map(k => k.join('/')).join(' ')}`); }
writeFileSync(FILE, `/** What is hidden in each level besides its own things (sim-trove.ts). Written by tools/trove-place.ts, which finds the places; tests/troves.test.ts plays every recorded run through them. */\nimport type { Trove } from '../level';\nexport const TROVES: Record<string, Trove> = {\n${levels.map(l => `  ${l.id}: ${JSON.stringify(all[l.id] ?? {}).replace(/"(\w+)":/g, '$1: ').replace(/"/g, "'").replace(/,(?=\S)/g, ', ').replace(/\{(?=\S)/g, '{ ').replace(/(?<=\S)\}/g, ' }')},`).join('\n')}\n};\n`);
