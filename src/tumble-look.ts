/** Tumblelamps, as sim-roll.ts moves them: round paper lamps with a face on the side towards us. Asleep they are pale and blue and breathe; with his light in them they are gold, and wide awake. */
import * as THREE from 'three';
import { halo, lathe, merge, tube } from './art';
import type { Extras } from './contracts';
import { level } from './level';
import { METAL, clamp01, glowMat, gp, mesh } from './props-kit';
import { ROLL_ON } from './sim-roll';
import { TROVE, planOf } from './sim-trove';
import { tuckBall } from './trove-look';

const R = ROLL_ON.r, GOLD = 0xe8b050;
/** Its axle lies across the way it rolls, so that the face goes round with it. */
function lamp(lit: boolean) {
  const n = 9, rows: [number, number][] = []; for (let i = 0; i <= n * 4; i++) { const a = (i / (n * 4)) * Math.PI, rib = 1 - 0.035 * Math.abs(Math.cos((i / 4) * Math.PI)); rows.push([Math.max(0.001, Math.sin(a) * R * rib), -Math.cos(a) * R * 0.94]); }
  const paper = lathe(rows, 40).rotateX(Math.PI / 2), a = new THREE.Color(lit ? 0xff9a2e : 0x7f9cc8), b = new THREE.Color(lit ? 0xffd36a : 0xc3d3ea), c0 = new THREE.Color(lit ? 0xe0482a : 0x5a6fa8), dot = (x: number, y: number) => Math.hypot(x, y);
  const parts = [gp(paper, (x, y, z, c) => { const k = Math.atan2(y, x), w = Math.sin(k * 5) > 0.35; c.copy(w && z < R * 0.62 ? c0 : a).lerp(b, z > R * 0.6 ? 0.85 : 0.25); if (z > R * 0.6 && dot(x, y) > R * 0.7) c.lerp(c0, 0.35); }, lit ? 0.95 : 0.12), gp(new THREE.TorusGeometry(R * 0.78, 0.022, 7, 36).translate(0, 0, R * 0.6), GOLD, METAL), gp(new THREE.TorusGeometry(R * 0.78, 0.022, 7, 36).translate(0, 0, -R * 0.6), GOLD, METAL)];
  const face = (x: number, y: number) => Math.sqrt(Math.max(0, R * R * 0.88 - x * x - y * y)) + 0.012, ink = lit ? 0x4a1a14 : 0x2a3560;
  for (const e of [-1, 1]) {
    if (lit) { parts.push(gp(new THREE.SphereGeometry(0.062, 14, 10).scale(1, 1.3, 0.5).translate(e * 0.125, 0.045, face(0.125, 0.045)), ink), gp(new THREE.SphereGeometry(0.02, 8, 6).translate(e * 0.125 + 0.018, 0.08, face(0.125, 0.08) + 0.03), 0xffffff, 1)); }
    else parts.push(gp(tube([-1, -0.5, 0, 0.5, 1].map(u => [e * 0.13 + u * 0.062, 0.03 - 0.035 * (1 - u * u), face(e * 0.13 + u * 0.062, 0.03)] as [number, number, number]), 0.013, 14, 6), ink));
    parts.push(gp(new THREE.SphereGeometry(0.04, 10, 8).scale(1.3, 0.8, 0.3).translate(e * 0.205, -0.055, face(0.205, 0.055)), lit ? 0xff6a4a : 0xd89ab8, lit ? 0.6 : 0.1));
  }
  parts.push(lit ? gp(new THREE.SphereGeometry(0.045, 12, 8).scale(1.1, 1, 0.4).translate(0, -0.095, face(0, 0.095)), 0x8a2018) : gp(new THREE.TorusGeometry(0.022, 0.01, 6, 14).translate(0, -0.085, face(0, 0.085)), ink));
  return merge(parts);
}
export function createTumbleLook(): Extras {
  const group = new THREE.Group(), pale = glowMat({ life: false }), gold = glowMat({ life: false }), sleep = lamp(false), awake = lamp(true); group.name = 'tumbles';
  const plan = planOf(level), kinds = [...(level.tumbles ?? []).map(() => -1), ...plan.lamps.map(() => -1), ...plan.tucks.map(t => t[0])];
  const all = kinds.map(k => { const g = new THREE.Group(), turn = new THREE.Group(), a = mesh(k < 0 ? sleep : tuckBall(k), pale), b = k < 0 ? mesh(awake, gold) : mesh(a.geometry, gold), h = halo(0xff9a3c, 3.6, 0), dim = halo(0x9ab8ff, 1.7, 0.22); turn.add(a, b); g.add(turn, h, dim); h.position.z = -0.3; dim.position.z = -0.4; group.add(g); return { g, turn, a, b, h, dim, k: 0, bump: 0, here: 1 }; });
  return {
    group, reset() { for (const o of all) o.k = o.bump = 0, o.here = 1; },
    onEvent(e) { const o = e.i === undefined ? undefined : all[e.i]; if (!o || !e.type.startsWith('tumble-')) return; if (e.type === 'tumble-back') o.here = 0; else if (e.type !== 'tumble-out' && e.type !== 'tumble-bowl') o.bump = 1; },
    update(s, f) {
      all.forEach((o, i) => {
        const q = s.tumbles?.[i]; o.g.visible = !!q && !q.lost && !q.hid && Math.abs(q.x - f.hx) < 34; if (!q || !o.g.visible) return;
        const lit = q.lit > 0, still = !lit && Math.abs(q.vx) < 0.1, flick = lit && q.lit < 0.8 ? 0.65 + 0.35 * Math.sin(f.time * 34) : 1; o.k += ((lit ? 1 : 0) - o.k) * (1 - Math.exp(-14 * f.dt)); o.bump = Math.max(0, o.bump - f.dt * 4); o.here = clamp01(o.here + f.dt * 3);
        o.a.visible = !lit; o.b.visible = lit; gold.glow.value = 1; const breath = still ? 0.025 * Math.sin(f.time * 2 + i) : 0, sq = 0.16 * Math.sin(o.bump * Math.PI) + breath, size = o.here * o.here * (3 - 2 * o.here);
        const left = q.tuck === undefined ? 9 : s.trove!.asleep[q.tuck], stir = left < TROVE.stirs && !lit ? 0.05 * Math.sin(f.time * 42) : 0; o.g.position.set(q.x + stir, q.y + R * (1 - sq * 0.8), q.held ? 0.3 : 0.05); o.g.scale.set((1 + sq * 0.6) * size, (1 - sq) * size, (1 + sq * 0.6) * size); o.turn.rotation.set(0, 0, -q.way / R);
        (o.h.material as THREE.SpriteMaterial).opacity = o.k * 0.75 * flick; (o.dim.material as THREE.SpriteMaterial).opacity = 0.2 * (1 - o.k);
      });
    },
  };
}
