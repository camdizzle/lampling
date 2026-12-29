/** Somebody with thumbs, on any place of any world: he knows the way (the recorded run), looks a second ahead, and then does it late, for too long or too short, and now and then not at all. For comparing how hard places are, not for proving anything.
 * npx tsx tools/rough.ts <id,id,...> [runs] [late] [sloppy]      falls and hurts per run, and where */
import { readFileSync } from 'node:fs';
import { airyPlaces, coldPlaces, duskPlaces, level, levels, nightPlaces, pipedPlaces, tallPlaces, useLevel } from '../src/level';
import { clone, create, step, type Input, type State } from '../src/sim';

nightPlaces(true); tallPlaces(true); airyPlaces(true); coldPlaces(true); pipedPlaces(true); duskPlaces(true);
const [, , ids = 'grass', runs = '4', late = '0.12', sloppy = '0.3'] = process.argv, LATE = +late, SLOP = +sloppy;
interface Try { x: number; wait: number; hold: number; then: number }
const TRIES: Try[] = []; for (const x of [1, 0, -1]) for (const [wait, hold] of [[0, 0], [0, 8], [0, 22], [0, 50], [18, 22], [18, 50], [36, 50]]) for (const then of hold ? [x, 0] : [x]) if (!(then === x && x === 0 && false)) TRIES.push({ x, wait, hold, then });
/** In the water: stroke after stroke. */ for (const x of [1, 0, -1]) TRIES.push({ x, wait: 0, hold: -1, then: x });
const act = (t: Try, n: number): Input => ({ x: n < t.wait + Math.max(t.hold, 14) + 24 ? t.x : t.then, jump: t.hold < 0 ? n % 26 < 8 : n >= t.wait && n < t.wait + t.hold, dash: false });
for (const id of ids.split(',')) {
  const at = levels.findIndex(l => l.id === id); useLevel(at); const rec = (JSON.parse(readFileSync(`tools/run-${id}.json`, 'utf8')).inputs as [number, number][]).flatMap(([a, n]) => Array<number>(n).fill(a)), P: [number, number][] = [], SHOT = new Map<number, State>(); { const s = create(); for (const a of rec) { step(s, { x: (a % 3) - 1, jump: a % 6 >= 3, dash: a % 12 >= 6, duck: a >= 12 }); P.push([s.x, s.y]); if (s.grounded && P.length % 4 === 1) SHOT.set(P.length - 1, clone(s)); } }
  const stop = level.boss && !['orchard'].includes(id) ? P.findIndex(p => p[0] > level.boss!.x0 - 1) : -1, END = stop > 0 ? stop : P.length - 60, falls: number[] = [], hurts: number[] = [], times: number[] = [], where = new Map<number, number>(), gave = new Map<number, number>(), skips: number[] = []; let done = 0; const t0 = Date.now();
  for (let r = 0; r < +runs; r++) {
    let seed = r * 7919 + 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; let s = create(), lost = false, k = 0, best = 0, fell = 0, stuck = 0, hurt = 0, since = 0;
    /** How far along the way a place is, looking not too far on. */
    const along = (q: State, from: number) => { let i = from, b = 1e9; for (let j = Math.max(0, from - 240); j < Math.min(P.length, from + 420); j += 4) { const d = Math.abs(P[j][0] - q.x) + Math.abs(P[j][1] - q.y) * 1.2 - (j - from) * 0.0004; if (d < b) { b = d; i = j; } } return [i, b] as const; };
    const watch = () => { for (const e of s.events) if (e.type === 'fall' || e.type === 'hurt') { if (e.type === 'fall') fell++; else hurt++; const x = Math.round(P[k][0] / 10) * 10; where.set(x, (where.get(x) ?? 0) + 1); if (e.type === 'fall' || s.hp >= 3) lost = true; } };
    let n = 0; for (; n < 260 * 120 && k < END && !s.won; ) {
      if (lost) { lost = false; let b = 1e9; for (let j = 0; j < P.length; j += 4) { const d = Math.abs(P[j][0] - s.x) + Math.abs(P[j][1] - s.y) * 1.2; if (d < b - 0.01) { b = d; k = j; } } }
      // What he thinks happens: from where he believes he stands, and also a little to either side, for he leaves himself room.
      const off = (rnd() * 2 - 1) * SLOP, score = (t: Try, dx: number, see: number) => { const q = clone(s); if (q.grounded || dx === off) q.x += dx; let bad = 0, i = 0; for (; i < see; i++) { step(q, act(t, i)); if (q.events.some(e => e.type === 'fall' || e.type === 'hurt')) { bad = 1; break; } } const [j, d] = along(q, k); return (bad ? -900 + i * 3 : 0) + (j - k) - d * 26 + (q.grounded ? 12 : 0); };
      const all = TRIES.filter(t => (t.hold < 0 ? s.wet : s.grounded || !t.wait)).map(t => ({ t: s.grounded ? t : { ...t, hold: s.vy > 0 && s.prevJump ? t.hold : 0 }, v: score(t, off, 110) + rnd() * (since > 6 ? 160 : 3) })).sort((x, y) => y.v - x.v).slice(0, 6); for (const o of all) o.v = Math.min(o.v, score(o.t, 0.35, 110) + 40, score(o.t, -0.35, 110) + 40);
      const pick = all.sort((x, y) => y.v - x.v)[0].t, lag = Math.round(rnd() * LATE * 120), was: Input = { x: s.vx > 1 ? 1 : s.vx < -1 ? -1 : 0, jump: s.vy > 0 && s.prevJump, dash: false }, t = { ...pick, wait: Math.round(pick.wait * (1 + (rnd() * 2 - 1) * SLOP)) }, long = t.wait + 16;
      for (let i = 0; i < lag + long && !s.won; i++) { step(s, i < lag ? was : act(t, i - lag)); n++; watch(); if (lost) break; }
      if (!lost) k = along(s, k)[0]; if (k > best + 30) { best = k; since = 0; } else since += long / 120; if (since > 25) { /* he gives up here and is lifted on to a place further along */ const to = [...SHOT.keys()].find(j => j > best + 90); if (to === undefined) break; s = clone(SHOT.get(to)!); k = best = to; since = 0; stuck++; const x = Math.round(P[k][0] / 10) * 10; gave.set(x, (gave.get(x) ?? 0) + 1); }
    }
    if (k >= END || s.won) done++; falls.push(fell); skips.push(stuck); hurts.push(hurt); times.push(Math.round(n / 120));
  }
  const avg = (a: number[]) => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1); console.log(id.padEnd(10), `there ${done}/${runs}`, 'falls', avg(falls).padStart(5), 'hurts', avg(hurts).padStart(5), 'gave up', avg(skips), 'secs', avg(times).padStart(6), ' worst:', [...where].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([x, c]) => `${x}:${c}`).join(' '), ' gave up:', [...gave].map(([x, c]) => `${x}:${c}`).join(' '), ` (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
}
