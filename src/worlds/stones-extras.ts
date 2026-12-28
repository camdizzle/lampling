/** What moves in The Forgetful Stones: the heaps, the night each of them opens when it remembers, and what it was, drawn in that night. */
import * as THREE from 'three';
import type { Extras } from '../contracts';
import { level } from '../level';
import { extraPools, type Pool } from '../night';
import { STARS, heapSince, letting, starLit } from '../sim-star';
import { Figure } from './stones-figures';
import { createHeaps } from './stones-heaps';
import { createLife } from './stones-life';
import { BACK, VIEW, clamp, smooth } from './stones-kit';

/** Radius of the night round a heap that has remembered; how far from it its picture still shows. */
const POOL = 14, NEAR = 25;
export function createExtras(): Extras {
  const group = new THREE.Group(), heaps = createHeaps(), many = level.heaps!.length, figures = Array.from({ length: many }, (_, g) => new Figure(g)), pools: Pool[] = figures.map(() => ({ x: 0, y: 0, r: 0 })), mid = figures.map(() => ({ x: 0, y: 0 })), of = figures.map((_, g) => heaps.all.map((i, n) => (level.solids[i].group === g ? n : -1)).filter(n => n >= 0)), known = figures.map(() => false);
  group.name = 'stones extras'; const life = createLife(), dust = life.crumbs, r = dust.r; let quiet = 1; group.add(heaps.group, ...figures.map(f => f.mesh), life.ghosts.mesh, life.snails.mesh, dust.mesh);
  /** 0..1 by itself towards what is wanted, `k` of the way in a second. */
  const go = (u: { value: number }, want: number, k: number, dt: number) => { u.value += clamp(want - u.value, -k * dt, k * dt); };
  return {
    group,
    update(s, f) {
      const dt = Math.min(f.dt, 0.05); heaps.update(s, f, dt); if (!extraPools.includes(pools[0])) extraPools.push(...pools); life.snails.update(f, dt); dust.update(dt); quiet = 1;
      figures.forEach((q, g) => {
        let x = 0, y = 0, lit = 0; for (const n of of[g]) { const i = heaps.all[n], o = level.solids[i], [a, b] = heaps.at(s, n); x += o.x + o.w / 2 + a; y += o.y + o.h + b; if (starLit(s, i)) lit++; } const m = mid[g], k = of[g].length; m.x = x / k; m.y = y / k;
        const up = heapSince(s, g), off = letting(s, g), near = smooth(NEAR - Math.abs(f.hx - m.x), 0, 4), p = pools[g], u = q.u; if (up) known[g] = true;
        // The night comes out of the middle of the heap while it rises, and leans to where he is, so that it holds the whole picture.
        const want = up ? POOL * smooth(up, 0, STARS.rise * 1.15) * (1 - 0.25 * off) : 0; p.x = m.x + clamp(f.hx - m.x, -6, 6); p.y = m.y + 1.4; p.r += (want - p.r) * (1 - Math.exp(-(want > p.r ? 9 : 5) * dt)); if (p.r < 0.03 && !want) p.r = 0;
        // The bell has rung: the sky has all of them. What he never woke is only its stars.
        if (f.dawn > 0.02) { q.mesh.visible = true; go(u.uShow, smooth(f.dawn, 0.25, 0.7), 1.2, dt); u.uHole.value = 0; if (known[g]) go(u.uGrow, u.uShow.value > 0.05 ? 1 : 0, 0.5, dt); else u.uGrow.value = 0; for (let j = 0; j < k; j++) u.uStar.value[j] = 0.75; q.hang(g, Math.max(VIEW.low, -0.2), VIEW.aspect, VIEW.pixel); quiet = 1; return; }
        go(u.uShow, up && !(off > 0.5) ? near : 0, 1.6, dt); if (up) go(u.uGrow, 1, 0.42, dt); else if (u.uShow.value < 0.02) u.uGrow.value = 0; go(u.uHole, up ? 0 : near, 1.4, dt); let last = -1;
        of[g].forEach((n, j) => { const i = heaps.all[n], on = starLit(s, i), v = (on ? 1 : 0) + (on && s.ride === i ? 1.3 : 0); u.uStar.value[j] += (v - u.uStar.value[j]) * (1 - Math.exp(-(v > u.uStar.value[j] ? 14 : 3) * dt)); if (!on && lit === k - 1) last = j; }); u.uLast.value = last;
        quiet = Math.min(quiet, 1 - 0.9 * u.uShow.value); q.mesh.visible = u.uShow.value > 0.002 || u.uHole.value > 0.002; if (q.mesh.visible) q.fit(Math.max(VIEW.low + (g === 1 ? 0.05 : -0.03), -0.55), VIEW.aspect, clamp((m.x - f.hx) * 0.006, -0.08, 0.08), VIEW.pixel);
      });
      life.ghosts.quiet.value = f.dawn > 0 ? 1 : quiet; let back = 0; for (const k of known) if (k) back += 0.22; if (f.dawn > 0) back = 1; BACK.value += clamp(back - BACK.value, -dt, dt * 0.35);
    },
    onEvent(e) {
      if (e.type === 'stone') for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; dust.put(e.x + Math.cos(a) * 0.9, e.y + 0.05, 0.1 + Math.sin(a) * 0.5, Math.cos(a) * 1.7, 1.6 + r() * 1.6, Math.sin(a), 0.11 + 0.07 * r(), 0.7 + 0.5 * r(), true); }
      if (e.type === 'heap-up') for (const n of of[e.i!]) { const o = level.solids[heaps.all[n]]; for (let i = 0; i < 6; i++) dust.put(o.x + o.w * r(), o.y - 0.1, -0.9 * r(), (r() - 0.5) * 1.6, 0.7 * r(), 0.4 * r(), 0.16 + 0.2 * r(), 0.9 + 0.6 * r(), false); for (let i = 0; i < 3; i++) dust.put(o.x + o.w * r(), o.y + 0.5, 0.3, (r() - 0.5) * 1.5, 2 + 3 * r(), 0, 0.10 + 0.1 * r(), 1.1 + 0.6 * r(), true); }
      if (e.type === 'heap-down') { const m = mid[e.i!]; heaps.drop(e.i!); of[e.i!].forEach((n, j) => { const o = level.solids[heaps.all[n]], x = o.x + o.w / 2; for (let i = 0; i < 5; i++) dust.put(m.x + (j - of[e.i!].length / 2) * 2.6 + r() * 2, m.y + r(), 0, (r() - 0.5), -5 - 3 * r(), 0, 0.14 + 0.08 * r(), 0.7 + 0.4 * r(), true); for (let i = 0; i < 3; i++) dust.put(x + (r() - 0.5) * o.w, o.y, 0.2, (r() - 0.5) * 2, 0.8, 0.5, 0.2 + 0.2 * r(), 0.8 + 0.4 * r(), false); }); }
    }, reset() { heaps.reset(); dust.clear(); known.fill(false); BACK.value = 0; for (const p of pools) p.r = 0; for (const q of figures) { q.u.uShow.value = q.u.uGrow.value = q.u.uHole.value = 0; q.u.uStar.value.fill(0); } },
  };
}
