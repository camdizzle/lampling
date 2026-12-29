/** Skaters: tarnished copper lily-leaves on long wading legs, with something cold looking out from underneath. Model front is +z. */
import * as THREE from 'three';
import { lathe, merge, paint, std, tube } from '../art';
import { level } from '../level';
import type { Frame } from '../contracts';
import type { GameEvent, State } from '../sim';
import { at, clamp, damp, mesh, rimmed, smooth } from '../actors-kit';
import type { Splash } from './glasshouse-water';

function shellGeo() {
  const prof: [number, number][] = [[0.6, 0.02], [0.66, 0.055], [0.67, 0.1], [0.62, 0.1], [0.55, 0.115], [0.42, 0.2], [0.27, 0.27], [0.12, 0.31], [0.0, 0.32]], g = lathe(prof, 48), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), r = Math.hypot(x, z), rim = smooth(r, 0.3, 0.66), vein = Math.abs(Math.sin(a * 4.5)), notch = 1 - 0.55 * Math.exp(-Math.pow((Math.abs(a) - Math.PI) / 0.16, 2)) * rim; p.setXYZ(i, Math.sin(a) * r * notch * (1 + 0.05 * (vein - 0.6) * rim), y + rim * (0.07 * Math.sin(a * 9) * 0.6 + 0.10 * Math.max(0, Math.cos(a))) + 0.02 * (1 - vein) * (1 - rim), Math.cos(a) * r * notch); }
  g.computeVertexNormals(); const inside = lathe([[0.6, 0.03], [0.4, 0.1], [0, 0.2]], 28);
  const stem = tube([[0, 0.29, 0.02], [0, 0.4, -0.05], [0, 0.52, -0.02], [0, 0.6, 0.09], [0, 0.55, 0.2], [0, 0.47, 0.17], [0, 0.48, 0.1]], 0.035, 34, 8), c = new THREE.Color();
  return merge([paint(g, (x, y, z, o) => { const r = Math.hypot(x, z), v = Math.abs(Math.sin(Math.atan2(x, z) * 4.5)); o.set(0x2f8f80).lerp(c.set(0x57c4a4), smooth(y, 0.1, 0.32) * 0.7); if (v < 0.16 && r < 0.6) o.set(0xc98c44); if (r > 0.585) o.set(0xe0a24e); }), paint(inside, 0x10262c), paint(stem, 0xd9a04c), paint(new THREE.SphereGeometry(0.06, 12, 8).translate(0, 0.475, 0.1), 0xff7a5a)]);
}
/** A diagonal pair of legs. Feet rest at y = 0. */
function legsGeo(s: number) {
  const out: THREE.BufferGeometry[] = []; for (const [x, z] of [[s, 0.42], [-s, -0.42]]) { const k = Math.sign(x);
    out.push(paint(tube([[k * 0.14, 0.34, z * 0.35], [k * 0.36, 0.55, z * 0.7], [k * 0.52, 0.72, z * 0.9], [k * 0.66, 0.6, z], [k * 0.8, 0.28, z * 1.1], [k * 0.88, 0.05, z * 1.15]], 0.034, 26, 7), (_x, y, _z, o) => o.set(0x2a2444).lerp(new THREE.Color(0x8a6a4a), clamp(1 - y * 1.6, 0, 1))));
    out.push(paint(at(new THREE.SphereGeometry(0.062, 10, 8), k * 0.53, 0.72, z * 0.91), 0xd9a04c)); const pad = lathe([[0.001, 0.05], [0.05, 0.045], [0.13, 0.02], [0.15, 0.03], [0.14, 0.0], [0.001, 0.0]], 16); out.push(paint(at(pad, k * 0.88, 0.0, z * 1.15), 0xe0a24e)); } return merge(out);
}
interface Bug { root: THREE.Group; tilt: THREE.Group; legs: THREE.Mesh[]; eyes: THREE.Mesh; shell: THREE.Mesh; i: number; x: number; y: number; dir: number; yaw: number; ph: number; mode: 0 | 1 | 2; dead: number; wake: number; float: boolean }

export class Skaters {
  group = new THREE.Group(); private bugs: Bug[] = []; private last: State | null = null; private fresh = true;
  constructor(private splash: Splash) {
    // `sunk` is the same copper scoured warm, so that a skater on the floor of a pool stands out from the green water.
    const metal = rimmed(std(0xffffff, { vertexColors: true, metalness: 0.45, roughness: 0.38, side: THREE.DoubleSide }), { rim: 0x9fe8d0, power: 2.3, fill: 0.16, edge: 0.6 }), sunk = rimmed(std(0xffffff, { vertexColors: true, metalness: 0.2, roughness: 0.38, side: THREE.DoubleSide, color: new THREE.Color(2.1, 1.15, 0.8) }), { rim: 0xffd09a, power: 1.8, fill: 0.3, edge: 1 }), soot = rimmed(std(0x241c3c, { roughness: 1 }), { rim: 0x5b9ac8, power: 2, fill: 0.15, edge: 0.3 }), cold = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xa8ecff).multiplyScalar(1.5) });
    const shellG = shellGeo(), legG = [legsGeo(1), legsGeo(-1)], bodyG = merge([at(new THREE.SphereGeometry(1, 20, 14), 0, 0.3, 0, 0.29, 0.21, 0.33), at(new THREE.SphereGeometry(1, 14, 10), 0, 0.27, -0.3, 0.14, 0.11, 0.2)].map(g => paint(g, 0xffffff))), eyeG = merge([1, -1].map(s => at(new THREE.SphereGeometry(1, 14, 10), s * 0.115, 0, 0, 0.066, 0.075, 0.035, 0, s * 0.35, s * 0.5)).map(g => paint(g, 0xffffff)));
    level.spawns.forEach((s, i) => { if (s.kind !== 'skater') return; const under = level.waters.some(w => s.x > w.x && s.x < w.x + w.w && s.y > w.y - 0.1 && s.y < w.y + w.h - 0.5), skin = under ? sunk : metal, root = new THREE.Group(), tilt = new THREE.Group(), shell = mesh(shellG, skin), eyes = mesh(eyeG, cold, false), legs = legG.map(g => mesh(g, skin)); shell.position.y = 0.38; eyes.position.set(0, 0.31, 0.315); tilt.add(shell, mesh(bodyG, soot), eyes); root.add(tilt, ...legs); this.group.add(root);
      this.bugs.push({ root, tilt, legs, eyes, shell, i, x: s.x, y: s.y, dir: -1, yaw: 0, ph: i, mode: 0, dead: 0, wake: 0, float: level.waters.some(w => s.x > w.x && s.x < w.x + w.w && Math.abs(s.y - w.y - w.h) < 0.1) }); });
  }
  update(s: State, f: Frame) {
    this.last = s; const dt = Math.min(f.dt, 0.05);
    for (const b of this.bugs) {
      const e = s.enemies[b.i]; if (e.alive && (b.mode || this.fresh)) { b.mode = 0; b.dead = 0; b.x = e.x; b.y = e.y; b.root.scale.setScalar(1); b.root.rotation.set(0, 0, 0); } if (!e.alive && !b.mode) { b.mode = 1; b.dead = 0; b.dir = s.face; }
      const T = b.mode === 2 ? 0.9 : 1.1; b.root.visible = Math.abs(e.x - f.hx) < 26 && Math.abs(e.y - f.hy) < 16 && b.dead < T; if (!b.root.visible) { if (b.mode) b.dead += dt; else { b.x = e.x; b.y = e.y; } continue; }
      const t = f.time;
      if (!b.mode) {
        const ox = b.x; b.x = Math.abs(e.x - b.x) > 1 ? e.x : damp(b.x, e.x, 26, dt); b.y = damp(b.y, e.y, 26, dt); b.ph += Math.abs(b.x - ox) * 3.6; if (e.vx) b.dir = e.vx; b.yaw = damp(b.yaw, b.dir * 0.95, 8, dt);
        const bob = b.float ? 0.03 * Math.sin(t * 2.6 + b.i) : 0, k = Math.sin(b.ph); b.root.position.set(b.x, b.y + bob, 0); b.root.rotation.set(0, b.yaw, 0); // legs row in diagonal pairs: a push, then a glide
        b.legs[0].rotation.y = k * 0.34; b.legs[1].rotation.y = -k * 0.34; b.legs[0].position.y = Math.max(0, Math.cos(b.ph)) * 0.05; b.legs[1].position.y = Math.max(0, -Math.cos(b.ph)) * 0.05; b.tilt.position.y = 0.03 * Math.sin(b.ph * 2) + 0.03; b.tilt.rotation.set(0.12 + 0.05 * Math.sin(b.ph * 2), 0, 0.05 * k); b.shell.rotation.set(-0.16 + 0.04 * Math.sin(b.ph * 2 - 0.8), 0, 0); const c = (t + b.i * 1.3) % 3.3; b.eyes.scale.y = c < 0.14 ? 0.1 : 1;
        if (b.float && (b.wake -= dt) < 0) { b.wake = 0.2; this.splash.ring(b.x - b.dir * 0.4 + (Math.floor(b.ph) % 2 ? 0.75 : -0.6), e.y, Math.floor(b.ph) % 2 ? 0.35 : -0.35, 0.12, 0.42); }
      } else {
        b.dead += dt; const d = b.dead, out = 1 - smooth(d, T - 0.25, T); b.eyes.scale.y = 0.12;
        if (b.mode === 1) { // pressed flat, legs splayed; on water it then tips up and sinks
          const y = 0.22 + 0.78 * (1 - smooth(d, 0, 0.07)) + Math.sin(d * 36) * Math.exp(-d * 8) * 0.14, sink = b.float ? smooth(d, 0.28, 1.1) : 0; b.root.scale.set((1.35 - y * 0.35) * out, Math.max(0.05, y) * out, (1.35 - y * 0.35) * out); b.root.rotation.set(0, b.yaw, sink * 1.1 * b.dir); b.root.position.set(b.x, b.y - sink * 1.5, 0); for (const [j, l] of b.legs.entries()) l.rotation.y = (j ? -1 : 1) * 0.5;
        } else { b.root.position.set(b.x + b.dir * d * 11 * (1 - d * 0.4), b.y + 0.3 + 7.5 * d - 13 * d * d, d * 2.2); b.root.rotation.set(d * 5, b.yaw + d * 12, -b.dir * d * 13); b.root.scale.setScalar(out); for (const [j, l] of b.legs.entries()) l.rotation.y = Math.sin(d * 34 + j * 3) * 0.6; }
      }
    }
    this.fresh = false;
  }
  onEvent(e: GameEvent) { if (e.type !== 'stomp') return; const b = this.bugs.find(q => q.i === e.i); if (!b || b.mode) return; const s = this.last, dash = !!s && (s.dashT > 0 || Math.abs(s.vx) > 12); b.mode = dash ? 2 : 1; b.dead = 0; b.dir = s ? (dash ? s.dashDir : s.face) : 1; if (b.float) this.splash.onEvent({ type: 'splash', x: e.x, y: e.y }); }
  reset() { this.fresh = true; this.last = null; for (const b of this.bugs) { b.mode = 1; b.dead = 9; b.root.visible = false; } }
}
