/** Tickers: runaway metronomes on cog wheels. They wind their own key, lean back, then sprint. Model front is +z. */
import * as THREE from 'three';
import { lathe, merge, paint, std, tube } from '../art';
import { at, clamp, damp, mesh, rimmed, smooth } from '../actors-kit';
import type { Frame } from '../contracts';
import { level } from '../level';
import { tickerPhase, type GameEvent, type State } from '../sim';
import { cog } from './nest-kit';

const flat = (g: THREE.BufferGeometry) => { const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute('normal'); q.computeVertexNormals(); return q; };
/** Case: a leaning four-sided spire of dark wood, bound in brass, with a hollow face. */
function caseGeo() {
  const W0 = 0.36, W1 = 0.135, H = 0.8, D = 0.82, y0 = 0.15, out: THREE.BufferGeometry[] = [], half = (y: number) => W0 + (W1 - W0) * Math.pow((y - y0) / H, 0.86);
  const p: number[] = [], N = 7; for (let i = 0; i < N; i++) { const a = y0 + (i / N) * H, b = y0 + ((i + 1) / N) * H, r = half(a), q = half(b), A = [[-1, 1], [1, 1], [1, -1], [-1, -1]]; for (let k = 0; k < 4; k++) { const [x0, z0] = A[k], [x1, z1] = A[(k + 1) % 4]; p.push(x0 * r, a, z0 * r * D, x1 * r, a, z1 * r * D, x1 * q, b, z1 * q * D, x0 * r, a, z0 * r * D, x1 * q, b, z1 * q * D, x0 * q, b, z0 * q * D); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); out.push(paint(g, (x, y, z, c) => c.set(0x8a3f3c).multiplyScalar(0.72 + 0.3 * Math.abs(Math.sin(y * 23 + x * 4 + z * 3)))));
  const zf = (y: number) => half(y) * D, panel = new THREE.BufferGeometry(), y1 = 0.27, y2 = 0.82, w1 = half(y1) * 0.78, w2 = half(y2) * 0.6; panel.setAttribute('position', new THREE.Float32BufferAttribute([-w1, y1, zf(y1) + 0.012, w1, y1, zf(y1) + 0.012, w2, y2, zf(y2) + 0.012, -w1, y1, zf(y1) + 0.012, w2, y2, zf(y2) + 0.012, -w2, y2, zf(y2) + 0.012], 3)); panel.computeVertexNormals(); out.push(paint(panel, 0x1d1230));
  // Brass corners, base, cap and a little bell on top.
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) out.push(paint(tube(Array.from({ length: 6 }, (_, i) => { const y = y0 + (i / 5) * H, r = half(y); return [sx * r, y, sz * r * D] as [number, number, number]; }), 0.026, 10, 6), 0xd99a42));
  for (const k of [-1, 1]) out.push(paint(tube([[k * w1, y1, zf(y1) + 0.02], [k * w2, y2, zf(y2) + 0.02]], 0.013, 4, 5), 0xf0bd62));
  out.push(paint(flat(at(new THREE.BoxGeometry(1, 1, 1), 0, 0.15, 0, 0.84, 0.085, 0.72)), 0xc98a3a), paint(flat(at(new THREE.BoxGeometry(1, 1, 1), 0, 0.96, 0, 0.36, 0.06, 0.31)), 0xc98a3a));
  out.push(paint(lathe([[0.15, 0.99], [0.145, 1.03], [0.1, 1.09], [0.05, 1.115], [0.03, 1.15], [0.045, 1.175], [0.001, 1.2]].reverse() as [number, number][], 16), 0xe3ab52)); return merge(out);
}
/** The key: a shaft and a bow cut like two moth wings. Turns about its local z. */
function keyGeo() {
  const s = new THREE.Shape(), out: THREE.BufferGeometry[] = []; s.moveTo(0, 0.07); s.bezierCurveTo(0.1, 0.3, 0.44, 0.34, 0.42, 0.08); s.bezierCurveTo(0.42, -0.06, 0.3, -0.06, 0.24, -0.05); s.bezierCurveTo(0.36, -0.2, 0.14, -0.3, 0, -0.07); s.bezierCurveTo(-0.14, -0.3, -0.36, -0.2, -0.24, -0.05); s.bezierCurveTo(-0.3, -0.06, -0.42, -0.06, -0.42, 0.08); s.bezierCurveTo(-0.44, 0.34, -0.1, 0.3, 0, 0.07);
  for (const k of [-1, 1]) { const h = new THREE.Path(); h.absellipse(k * 0.27, 0.12, 0.07, 0.07, 0, Math.PI * 2, k > 0); s.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 2, curveSegments: 9 }); g.translate(0, 0, -0.32); out.push(paint(g, 0xf0b850)); out.push(paint(at(new THREE.CylinderGeometry(0.036, 0.036, 0.3, 9), 0, 0, -0.13, 1, 1, 1, Math.PI / 2), 0xc98a3a), paint(at(new THREE.SphereGeometry(0.06, 10, 8), 0, 0, -0.34), 0xe3ab52)); return merge(out.map(q => (q.index ? q.toNonIndexed() : q)));
}
const axleGeo = () => merge([1, -1].flatMap(s => { const g = cog(0.15, 11, { spokes: 4, thick: 0.07, rim: 0.035, hub: 0.045 }); g.rotateY(Math.PI / 2); g.translate(s * 0.43, 0, 0); return [paint(g, 0xb8762f), paint(at(new THREE.SphereGeometry(0.045, 8, 6), s * 0.48, 0, 0), 0xf0bd62)]; }).concat(paint(at(new THREE.CylinderGeometry(0.03, 0.03, 0.86, 8), 0, 0, 0, 1, 1, 1, 0, 0, Math.PI / 2), 0x5a3a3a)));

interface Ticker { root: THREE.Group; tilt: THREE.Group; arm: THREE.Group; key: THREE.Group; tip: THREE.Mesh; axles: THREE.Mesh[]; eyes: THREE.Mesh; coil: THREE.Mesh; i: number; x: number; y: number; yaw: number; roll: number; turn: number; dead: number; mode: 0 | 1 | 2; dir: number; swing: number }
export function createTickers() {
  const group = new THREE.Group(), wood = rimmed(std(0xffffff, { vertexColors: true, metalness: 0.4, roughness: 0.42, side: THREE.DoubleSide }), { rim: 0xffa85e, power: 2.4, fill: 0.14, edge: 0.6 }), lit = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd46a).multiplyScalar(1.6) }), hotTip = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff6a48).multiplyScalar(1.5) });
  const caseG = caseGeo(), keyG = keyGeo(), axleG = axleGeo(), eyeG = merge([1, -1].map(s => paint(at(new THREE.SphereGeometry(1, 14, 10), s * 0.105, 0, 0, 0.066, 0.075, 0.03, -0.32, 0, s * -0.25), 0xffffff)));
  const armG = merge([paint(at(new THREE.CylinderGeometry(0.014, 0.018, 0.98, 7), 0, 0.42, 0), 0xf6dca0), paint(flat(at(new THREE.CylinderGeometry(0.085, 0.06, 0.13, 6), 0, 0.66, 0, 1, 1, 0.6)), 0xe3ab52)]), tipG = new THREE.SphereGeometry(0.05, 10, 8), coilG = tube(Array.from({ length: 40 }, (_, i) => [Math.cos(i * 0.9) * 0.13, i * 0.02, Math.sin(i * 0.9) * 0.13] as [number, number, number]), 0.02, 110, 5);
  const list: Ticker[] = [];
  level.spawns.forEach((sp, i) => {
    if (sp.kind !== 'ticker') return; const root = new THREE.Group(), tilt = new THREE.Group(), arm = new THREE.Group(), key = new THREE.Group(), eyes = mesh(eyeG, lit, false), axles = [0.2, -0.2].map(z => { const a = mesh(axleG, wood); a.position.set(0, 0.15, z); return a; }), coil = mesh(coilG, wood); coil.visible = false; group.add(coil);
    arm.add(mesh(armG, wood)); const tip = mesh(tipG, hotTip, false); tip.position.y = 0.93; arm.add(tip); arm.position.set(0, 0.24, 0.31); arm.rotation.x = -0.2; key.add(mesh(keyG, wood)); key.position.set(0, 0.56, -0.2); key.rotation.x = 0.42; eyes.position.set(0, 0.5, 0.235); tilt.add(mesh(caseG, wood), arm, key, eyes); root.add(tilt, ...axles); group.add(root);
    list.push({ root, tilt, arm, key, tip, axles, eyes, coil, i, x: sp.x, y: sp.y, yaw: -1, roll: 0, turn: 0, dead: 0, mode: 0, dir: -1, swing: 0 });
  });
  let last: State | null = null, fresh = true; const kill = (a: Ticker, mode: 1 | 2, dir: number) => { if (!a.mode) { a.mode = mode; a.dead = 0; a.dir = dir; } };
  return {
    group,
    update(s: State, f: Frame) {
      last = s; const dt = Math.min(f.dt, 0.05);
      for (const a of list) {
        const e = s.enemies[a.i]; if (e.alive && (a.mode || fresh)) { a.mode = 0; a.dead = 0; a.x = e.x; a.y = e.y; a.dir = e.vx; a.root.scale.setScalar(1); a.root.rotation.set(0, 0, 0); a.tilt.position.set(0, 0, 0); a.tilt.rotation.set(0, 0, 0); a.coil.visible = false; }
        if (!e.alive && !a.mode) kill(a, 1, s.face); const T = a.mode === 2 ? 0.85 : 0.8; a.root.visible = Math.abs(e.x - f.hx) < 26 && Math.abs(e.y - f.hy) < 16 && a.dead < T;
        if (!a.root.visible) { a.coil.visible = false; if (a.mode) a.dead += dt; else { a.x = e.x; a.y = e.y; } continue; }
        const k = tickerPhase(s.t, a.i), wind = clamp(k / 0.55, 0, 1), run = k >= 0.55;
        if (!a.mode) {
          const ox = a.x; a.x = Math.abs(e.x - a.x) > 1 ? e.x : damp(a.x, e.x, 40, dt); a.y = e.y; if (e.vx) a.dir = e.vx; a.yaw = damp(a.yaw, a.dir * 0.98, 10, dt); a.root.position.set(a.x, a.y, 0); a.root.rotation.y = a.yaw; a.roll += Math.abs(a.x - ox) / 0.15;
          // The red bead swells as the spring tightens, and stays big for the sprint.
          // Six clicks of the key while it winds; it flies back round while the spring drives the wheels.
          const c = wind * 6, step = Math.floor(c) + smooth(c - Math.floor(c), 0.1, 0.55); a.turn = run ? 6 * Math.PI * 0.5 * (1 - (k - 0.55) / 0.45) : step * Math.PI * 0.5; a.key.rotation.z = a.turn; a.key.position.z = -0.2 - 0.05 * (run ? 0 : wind);
          const tense = run ? 0 : wind * wind, shiver = tense > 0.45 ? Math.sin(f.time * 74) * 0.03 * tense : 0, go = run ? smooth(k, 0.55, 0.6) * (1 - smooth(k, 0.95, 1)) : 0;
          a.tilt.rotation.set(-0.2 * tense + 0.24 * go, 0, shiver + (run ? Math.sin(f.time * 31) * 0.03 : 0)); a.tilt.scale.set(1 + 0.07 * tense, 1 - 0.1 * tense + 0.04 * go, 1 + 0.07 * tense); a.tilt.position.y = go * Math.abs(Math.sin(f.time * 26)) * 0.035;
          a.tip.scale.setScalar(1 + 1.3 * tense + 1.1 * go); a.swing += dt * (5 + 15 * tense + 12 * go); a.arm.rotation.z = Math.sin(a.swing) * (0.5 - 0.22 * tense); a.arm.rotation.x = -0.2 - 0.12 * go; const bl = (f.time + a.i) % 3.1; a.eyes.scale.y = bl < 0.12 ? 0.15 : 1 - 0.45 * tense + 0.12 * go;
        } else {
          a.dead += dt; const t = a.dead, out = 1 - smooth(t, T - 0.2, T); a.eyes.scale.y = 0.14; a.tip.scale.setScalar(1);
          if (a.mode === 1) { // squashed flat, and the mainspring gets out
            const down = smooth(t, 0, 0.07), y = 0.2 + 0.8 * (1 - down) + Math.sin(t * 38) * Math.exp(-t * 8) * 0.14 * down, w = 1 + (1 - y) * 0.5; a.root.scale.set(w * out, Math.max(0.05, y) * out, w * out); a.root.rotation.z = Math.sin(t * 30) * 0.12 * Math.exp(-t * 5); a.root.position.set(a.x, a.y, 0); a.arm.rotation.z = 1.3 * down;
            a.coil.visible = true; const p = t * 1.6; a.coil.position.set(a.x + a.dir * t * 1.2, a.y + 0.15 + 5.5 * t - 9 * t * t, 0.35); a.coil.rotation.set(0, t * 9, -a.dir * t * 5); a.coil.scale.set(out, out * (0.6 + 0.6 * Math.abs(Math.sin(p * 9))), out);
          } else { a.root.position.set(a.x + a.dir * t * 11 * (1 - t * 0.4), a.y + 7 * t - 13 * t * t, t * 2.2); a.tilt.position.y = -0.3; a.root.rotation.set(t * 5, a.yaw + t * 9, -a.dir * t * 15); a.root.scale.setScalar(out * (1 + 0.1 * Math.sin(t * 9))); a.key.rotation.z += dt * 30; a.roll += dt * 40; }
        }
        for (const x of a.axles) x.rotation.x = a.roll;
      }
      fresh = false;
    },
    onEvent(e: GameEvent) { if (e.type !== 'stomp' || e.i === undefined) return; const a = list.find(q => q.i === e.i); if (!a) return; const dash = !!last && (last.dashT > 0 || Math.abs(last.vx) > 12); kill(a, dash ? 2 : 1, last ? (dash ? last.dashDir : last.face) : 1); },
    reset() { fresh = true; last = null; for (const a of list) { a.mode = 1; a.dead = 9; a.root.visible = a.coil.visible = false; } },
  };
}
