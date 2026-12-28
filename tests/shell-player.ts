/** People who climb Nana Fathom's shell. They know where they stand; the swell and the sea they see `late` seconds late, and only what is inside their picture. */
import type { LevelData } from '../src/level';
import { fathomShell } from '../src/levels/fathom-shell';
import { none3 } from '../src/levels/night-kit';
import { DT, clone, create, step, type State } from '../src/sim';

export const X = 140, A = fathomShell(X);
/** Her shell behind a bare quay, and nothing else. */
export const ROOM: LevelData = {
  ...none3(), id: 'shell-room', name: 'Nana Fathom', line: '', start: { x: X - 14, y: 0 }, floor: -30, calm: true, solids: [{ kind: 'ground', x: X - 34, y: -14, w: 24, h: 14 }, { kind: 'ground', x: X - 38, y: 0, w: 4, h: 40 }, ...A.solids],
  posts: [{ x: X - 4, y: 0 }], boss: A.boss, shell: A.shell, goal: A.goal, frames: [A.frame], signs: A.signs, motes: A.motes, relics: [A.relic], blooms: A.blooms, tide: { start: -1.2 },
} as LevelData;
/** Half of what three windows show of the play plane, and how far ahead of him they look: an upright phone, one lying down, a laptop. */
export const WIDE = { phone: [5.56, 1.29], lying: [13.2, 1], laptop: [10.9, 1] } as const;
export type Window = keyof typeof WIDE;
export interface Person { /** seconds between seeing and doing */ late: number; window: Window; seed?: number; gentle?: boolean; /** knows: goes from flower to flower. lost: goes for one thing after another in his picture, by lot, and thinks nothing of the sea. calm: knows the way, but never minds the swell. */ head?: 'knows' | 'lost' | 'calm'; limit?: number; from?: State; spy?: (s: State) => void; /** stops here */ until?: (s: State) => boolean }
export interface Meeting { s: State; /** from the first window to the third, and from the shell's foot to its end */ secs: number; whole: number; /** bruises at each storey */ hurts: number[]; falls: number; /** swells that hit somebody who had not had them in the picture for half a second */ unseen: number; lit: number[]; inputs: number[] }
const WAY: [x: number, y: number][][] = [[[17.5, 2.4], [21.6, 4.8], [24, 4.8]], [[4.6, 5.9], [7.8, 8.2], [4.4, 10.4], [1.6, 10.4]], [[22.4, 11.5], [18.8, 13.8], [22, 16], [25.1, 16]]];
/** Whatever one can stand on. */
const PLACES = [...A.solids.filter(k => k.kind === 'leaf').map(k => [k.x + k.w / 2, k.y + k.h] as const), ...A.blooms.map(b => [b.x, b.y] as const), [X + 5, 0] as const, [X + 14, 0] as const];
export function climb(p: Person): Meeting {
  const s = p.from ? clone(p.from) : create(p.gentle), [half, more] = WIDE[p.window], out: Meeting = { s, secs: 0, whole: 0, hurts: [0, 0, 0], falls: 0, unseen: 0, lit: [], inputs: [] }, head = p.head ?? 'knows';
  type Seen = { w: { x: number; y: number; dir: number }[]; h: number; still: boolean; busy: boolean }; const q: Seen[] = []; let seed = p.seed ?? 7, lead = 2, hold = 0, cool = 0, stood = 0, since = 9, aim: readonly [number, number] = [X + 9, 0], t0 = -1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd(); let err = (rnd() - 0.5) * 0.16;
  for (let n = 0; n < (p.limit ?? 150) * 120 && !s.won && !p.until?.(s); n++) {
    const f = s.noon!.shell!, t = s.noon!.tide!; lead += ((s.face * 2.1 + s.vx * 0.12) * more - lead) * (1 - Math.exp(-1.8 * DT)); const shown = f.w.filter(w => Math.abs(w.x - s.x - lead) < half);
    const mine = f.w.find(w => Math.abs(w.x - s.x) < 3); since = mine && shown.includes(mine) ? since + DT : mine ? 0 : 9;
    q.push({ w: shown.map(w => ({ ...w })), h: t.h, still: Math.abs(t.h - t.to) < 0.02, busy: f.t > 0 }); if (q.length > Math.max(1, p.late * 120)) q.shift(); const e = q[0]; cool--; let x = 0, jump = false; if (s.grounded) stood = s.y; else if (s.wet) stood = e.h - 0.6;
    if (head === 'lost') {
      // Something in his picture that he has not just been on, whatever it is good for: he goes there, and jumps if it is higher.
      if (n % 260 === 0) { const some = PLACES.filter(k => Math.abs(k[0] - s.x - lead) < half && Math.abs(k[1] - s.y) < 4.5 && (Math.abs(k[0] - s.x) > 1.5 || Math.abs(k[1] - s.y) > 1)); aim = some[Math.floor(rnd() * some.length)] ?? [X + rnd() * 26, 0]; }
      const d = aim[0] - s.x; x = Math.abs(d) > 0.4 ? Math.sign(d) : 0; if (s.wet) { if (cool < 0 && aim[1] > s.y - 0.5) { hold = 18; cool = 30 + rnd() * 40; } } else if (s.grounded && aim[1] > s.y + 0.4 && cool < 0 && Math.abs(d) < 5) { hold = 40; cool = 70; }
    }
    else {
      // What comes over the water is jumped over, as late as he sees it.
      const v = s.gentle ? 6.3 : 9, wave = head === 'calm' ? undefined : e.w.find(w => { const gap = (s.x - (w.x + w.dir * v * p.late)) * w.dir; return gap > -0.6 && gap < 0.7 + v * (0.18 + err) && Math.abs(w.y - s.y) < 2; });
      if (wave && s.grounded && hold <= 0) { hold = 34; err = (rnd() - 0.5) * 0.16; }
      if (e.busy && s.grounded) x = 0;
      else if (!e.busy) {
        // While the sea is not yet where it is going he waits at the flower that calls it.
        const at = Math.max(0, A.blooms.findIndex((_, i) => i === t.by) + 1), ready = at === 0 || e.still, way = ready ? WAY[Math.min(at, 2)] : [WAY[at - 1][WAY[at - 1].length - 1]], base = s.wet ? e.h - 0.6 : stood, to = way.find(([, y]) => y > base + 0.4) ?? way[way.length - 1], d = to[0] + X - s.x;
        x = Math.abs(d) > 0.35 ? Math.sign(d) : 0;
        if (s.wet) { if (cool < 0 && (s.y < e.h - 2.2 || Math.abs(d) < 2.2)) { hold = 18; cool = 34 + rnd() * 20; } } else if (s.grounded && to[1] > s.y + 0.4 && cool < 0 && Math.abs(d) < 4.4) { hold = 40; cool = 60; }
      }
    }
    if (hold > 0) { hold--; jump = true; } if (jump && !s.prevJump && !s.grounded && !s.wet) jump = false;
    const lit = f.lit; out.inputs.push(x + 1 + (jump ? 3 : 0)); step(s, { x, jump, dash: false }); if (t0 < 0 && s.x > X) t0 = s.t; out.whole = t0 < 0 ? 0 : s.t - t0;
    for (const ev of s.events) { if (ev.type === 'hurt') { out.hurts[Math.max(0, lit - 1)]++; if (since < 0.5) out.unseen++; } if (ev.type === 'window') { out.lit.push(+out.whole.toFixed(1)); out.secs = out.lit[out.lit.length - 1] - out.lit[0]; } if (ev.type === 'respawn') { out.falls++; q.length = 0; } }
    p.spy?.(s);
  }
  return out;
}
export const many = (p: Omit<Person, 'seed'>, n = 30) => { const all = Array.from({ length: n }, (_, i) => climb({ ...p, seed: 101 + i * 977 })), t = all.map(m => m.lit[2] ?? 999).sort((a, b) => a - b), sum = (f: (m: Meeting) => number) => all.reduce((k, m) => k + f(m), 0); return { lit: all.filter(m => m.lit.length === 3).length, won: all.filter(m => m.s.won).length, half: t[n >> 1], most: t[n - 1], hurts: [0, 1, 2].map(i => +(sum(m => m.hurts[i]) / n).toFixed(2)), worst: Math.max(...all.map(m => m.hurts[0] + m.hurts[1])), falls: sum(m => m.falls), unseen: sum(m => m.unseen) }; };
