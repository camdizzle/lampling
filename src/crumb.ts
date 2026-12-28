/** Crumb, the smallest child of the Moth Nursery. In every level, in the other two houses and on both maps she flies beside him, if he has fetched her and has not left her at home, and leans towards Old Flames he has not found. Drawing only: nothing here touches the rules. */
import * as THREE from 'three';
import { damp } from './actors-kit';
import type { Extras } from './contracts';
import { gifts } from './gifts';
import { level } from './level';
import { TUNE } from './sim';
import { mothling, pose, type Mothling } from './worlds/house-moths-child';

export { mothling } from './worlds/house-moths-child';

/** How far she can feel an Old Flame, how far she leans towards it, and how big she is beside him: he is about 1.1 tall. */
const FEELS = 14, LEANS = 1.5, SIZE = 0.8;
/** Something solid hangs so low over him that she would stick in it. */
const roofed = (x: number, y: number) => level.solids.some(o => !o.mx && !o.my && x > o.x - 0.35 && x < o.x + o.w + 0.35 && o.y < y + 1.85 && o.y + o.h > y + 1.15);
/** Beside him on a map, where he is small and seen from above. `x`, `y`, `z`: his feet; `side`: the way he looks; `speed`: how fast he goes. */
export function createEscort(size: number) {
  const group = new THREE.Group(), p = pose(), to = new THREE.Vector3(), at = new THREE.Vector3(); let moth: Mothling | null = null, fresh = true, turn = 1; p.flap = 1;
  const own = () => { if (gifts.crumb && !moth) { moth = mothling(size); group.add(moth.group); } group.visible = gifts.crumb; };
  return {
    group, reset() { fresh = true; own(); },
    update(x: number, y: number, z: number, side: number, speed: number, dt: number, time: number) {
      own(); if (!moth || !group.visible) { fresh = true; return; }
      to.set(x - side * 0.85 * size, y + 1.45 * size + 0.05 * Math.sin(time * 2.1), z - 0.1); if (fresh) { at.copy(to); turn = side; fresh = false; } const k = 1 - Math.exp(-7 * dt); p.vx = dt > 0 ? ((to.x - at.x) * k) / dt * 0.4 : 0; at.lerp(to, k); turn = damp(turn, side, 7, dt);
      p.turn = turn * 0.6; p.beat = 6.5 + Math.min(2, speed * 0.3); p.lx = damp(p.lx, side * 0.6, 6, dt); p.ly = -0.2; moth.group.position.copy(at); moth.pose(time, p);
    },
  };
}
/** `kept`: the Old Flames of this level he has found before. */
export function createCrumb(kept: () => readonly boolean[]): Extras {
  const group = new THREE.Group(), p = pose(); let moth: Mothling | null = null, had: readonly boolean[] = [], x = 0, y = 0, vx = 0, vy = 0, fresh = true, side = 1, keen = 0, sit = 0, face = 1, joy = 0, scare = 0, idle = 0, doze = 0;
  const own = () => { if (gifts.crumb && !moth) { moth = mothling(SIZE); group.add(moth.group); } group.visible = gifts.crumb; };
  own();
  return {
    group, reset() { own(); had = kept(); fresh = true; keen = joy = scare = idle = doze = 0; p.asleep = 0; },
    onEvent(e) { if (e.type === 'relic' || e.type === 'hook' || e.type === 'bloom' || e.type === 'win' || e.type === 'post') joy = e.type === 'relic' || e.type === 'hook' ? 2.2 : 1.3; if (e.type === 'hurt' || e.type === 'fall') scare = 0.8; },
    update(s, f) {
      if (!moth || !gifts.crumb) { group.visible = false; return; } const dt = Math.min(f.dt, 0.05), T = f.time;
      // Once the last bell has rung she is as tired as everybody else, and curls up on his cap.
      const late = !!s.vigil && s.won; doze = damp(doze, late ? 1 : 0, 1.6, dt); group.visible = !(s.safe > 0 && s.stun > 0); side = damp(side, -s.face, 2.5, dt); joy = Math.max(0, joy - dt); scare = Math.max(0, scare - dt); idle = Math.abs(s.vx) < 0.2 && s.grounded ? idle + dt : 0;
      let tx = f.hx + side * 0.95, ty = f.hy + 1.4 + Math.sin(T * 2.1) * 0.1, near = FEELS, gx = 0, gy = 0;
      for (let i = 0; i < level.relics.length; i++) { const r = level.relics[i]; if (s.relics[i] || had[i] || (r.side ?? 0) !== s.side) continue; const d = Math.hypot(r.x - f.hx, r.y - f.hy); if (d < near) { near = d; gx = (r.x - f.hx) / (d || 1); gy = (r.y - f.hy) / (d || 1); } }
      // Now and then she darts out that way and comes back; the nearer it is, the further and the more often.
      const want = near < FEELS ? 1 - near / FEELS : 0; keen = damp(keen, want, 3, dt); const dart = Math.max(0, Math.sin(T * (1.3 + 1.2 * keen))) ** 3 * Math.min(1, keen * 4), out = LEANS * (0.35 * Math.min(1, keen * 3) + dart * (0.5 + 0.5 * keen)); tx += gx * out; ty += gy * out;
      // A little loop for joy, and close to his cap when something went wrong.
      if (joy > 0) { const a = T * 9, k = Math.min(1, joy); tx += Math.cos(a) * 0.45 * k; ty += (0.25 + Math.sin(a) * 0.4) * k; } if (scare > 0) { tx = f.hx + side * 0.6; ty = f.hy + 1.5; }
      // Wings do not like water: there she sits on his cap. And her mother, once she is warm, comes first.
      const wet = s.breath < TUNE.breath, sits = wet || late, home = level.id === 'nest' && s.boss?.mode === 'calm' ? s.boss : null; sit = damp(sit, sits ? 1 : 0, late ? 4 : 8, dt); if (sits) { tx = f.hx; ty = f.hy + 1.26; } if (home) { const to = Math.sign(level.goal.x - home.x) || 1; tx = home.x + 1.95 * to; ty = home.y + 1.95; }
      // Where there is no room above him she slips behind his shoulder; and beside the Captain, whose hat stands behind him, she stays right over his cap.
      if (wet && roofed(f.hx, f.hy)) { tx = f.hx - s.face * 0.5; ty = f.hy + 0.62; } if (s.tallow && s.won) { tx = f.hx; ty = f.hy + 1.62; }
      if (fresh || Math.hypot(tx - x, ty - y) > 12) { x = tx; y = ty; vx = vy = 0; fresh = false; }
      // She sees where he is going, so she never trails far behind.
      const k = wet ? 140 : late ? 60 : 26, c = 2 * Math.sqrt(k), ahead = wet ? 0.95 : home ? 0 : 0.62; vx += ((tx - x) * k - (vx - s.vx * ahead) * c) * dt; vy += ((ty - y) * k - (vy - s.vy * ahead * 0.8) * c) * dt; x += vx * dt; y += vy * dt;
      face = damp(face, want > 0.05 && dart > 0.2 ? Math.sign(gx || 1) : Math.abs(vx) > 0.8 ? Math.sign(vx) : s.face, 6, dt);
      // Always a little behind him, never in front: whatever she does, he is the one you see.
      moth.group.position.set(x, y + (1 - sit) * 0.035 * Math.sin(T * 11), home ? 0.9 : -0.32 * (1 - sit));
      p.flap = 1 - 0.85 * sit; p.beat = 6.5 + Math.min(3, Math.hypot(vx, vy) * 0.4) + (joy > 0 ? 2 : 0); p.turn = face * (idle > 1.5 ? 0.45 : 0.85); p.vx = vx * 0.55; p.vy = vy * 0.55; p.wrap = 0; p.asleep = doze; p.smile = damp(p.smile, joy > 0 || home ? 1 : 0, 9, dt); p.lx = damp(p.lx, want > 0.05 ? gx : idle > 1.5 ? Math.sign(f.hx - x) * 0.8 : face * 0.4, 6, dt); p.ly = damp(p.ly, want > 0.05 ? gy : -0.25, 6, dt); p.yawn = idle > 7 ? Math.max(0, Math.sin((idle - 7) * 0.9)) ** 4 : 0; p.glow = 1 + 0.8 * dart; moth.pose(T, p);
    },
  };
}
