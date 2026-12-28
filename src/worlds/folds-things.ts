/** What works in the house: the nights on their rails with the roll that pulls each of them down, the cords over their brass wheels, and the doors at the other end. */
import * as THREE from 'three';
import { level } from '../level';
import type { State } from '../sim';
import { boltMode } from '../sim-bolt';
import { hatchOpen } from '../sim-hatch';
import type { GameEvent } from '../sim';
import { Bench, C, HANG, K, P, clamp, houseMat, type Craft } from './folds-kit';
import { HANGS } from '../levels/folds';
import { LAMPS } from './folds-rooms';
import { NIGHT, sheet, type Sheet } from './folds-nights';

/** How each night of `HANGS` hangs: how far it reaches to the left and right of its roll, and the silk of the roll. */
const N = NIGHT, CUT: [left: number, right: number, silk: number][] = [
  [3.3, 4.6, 0x5a1f52], [3.6, 3.6, 0x0f4a4c], [3.4, 4.6, 0x39479c], [1.66, 1.66, 0x124a5a], [1.66, 1.66, 0x33246e], [1.66, 1.66, 0x5c1f4c], [3.4, 2.1, 0x22408c],
  [2.3, 5, 0x561a5c], [2.1, 5, 0x232c80], [2.1, 5, 0x0f4656], [2.1, 5, 0x3c2a6a], [2.1, 5, 0x0f5a55], [2.7, 2.2, 0x1c1c5c], [2.5, 2.5, 0x3a479a], [2.9, 2.5, 0x5a1f52], [1.72, 1.72, 0x33246e], [1.72, 1.72, 0x22408c], [1.72, 1.72, 0x0f4a4c],
];
export const HUNG = CUT.map(([l, r, c], i) => [NIGHT[HANGS[i]], l, r, c] as const);
/** The light each kind of night throws on the wood about it. */
const POUR = Object.fromEntries(([[N.fireflies, 0x6fae5a], [N.snow, 0x8aa8ff], [N.aurora, 0x35d69a], [N.fireworks, 0xff7aa8], [N.harbour, 0x3fa8c8], [N.falling, 0x7a86ff], [N.moon, 0xbcc8ff], [N.train, 0xffb060], [N.lanterns, 0xffa04a], [N.storm, 0x9a7aff], [N.milky, 0x7a6aff], [N.city, 0xff9060]] as [number, number][]).map(([k, c]) => [k, C(c).multiplyScalar(0.62)])) as Record<number, THREE.Color>;
/** The rail over the roll on its shelf, how far the furled silk hangs, and how deep the roll and the silk lie behind the way. */
export const RAIL = { over: 1.5, furled: 0.9, roll: -0.42, silk: -1.12 };

/** The fat roll, its foot at the origin: silk wound round a staff with brass ends, tied twice. */
function rollGeometry(silk: THREE.Color) {
  const b = new Bench(), o: Craft = { k: K.silk, c: silk, keep: 1, seed: silk.b * 9 }, tie: Craft = { k: K.linen, c: P.lavender, keep: 0.9, glow: 0.5 };
  b.turned([0, 0.5, 0], 'x', [[0.001, -1.06], [0.14, -1.09], [0.30, -1.14], [0.46, -1.16], [0.5, -1.10], [0.5, 1.10], [0.46, 1.16], [0.30, 1.14], [0.14, 1.09], [0.001, 1.06]], 22, o);
  // The ends show how it is wound.
  for (const e of [-1, 1]) for (const r of [0.20, 0.31, 0.42]) b.turned([e * 1.15, 0.5, 0], 'x', [[r, -0.012], [r + 0.018, 0.016 * e], [r + 0.036, -0.012]], 20, { k: K.brass, c: P.lavender, keep: 1, glow: 0.4 });
  for (const x of [-0.62, 0.62]) { b.turned([x, 0.5, 0], 'x', [[0.5, -0.10], [0.522, -0.09], [0.522, 0.09], [0.5, 0.10]], 22, tie); for (const s of [-1, 1]) b.turned([x + s * 0.12, 0.62, 0.52], 'x', [[0.001, -0.10], [0.055, -0.05], [0.055, 0.05], [0.001, 0.10]], 7, tie); }
  b.turned([0, 0.5, 0], 'x', [[0.001, -1.40], [0.07, -1.37], [0.085, -1.30], [0.05, -1.24], [0.055, 1.24], [0.085, 1.30], [0.07, 1.37], [0.001, 1.40]], 10, { k: K.brass, c: P.brass, keep: 0.85, glow: 0.08 }); return b.build();
}
/** The rail and what holds it, seen from the middle of its night. */
function railGeometry(l: number, r: number, reach: number) {
  const b = new Bench(), o: Craft = { c: P.limeWarm, seed: l * 3 }; b.rod([-l - 0.12, 0, RAIL.silk], 'x', l + r + 0.24, 0.065, o); for (const [x, s] of [[-l - 0.12, -1], [r + 0.12, 1]]) b.turned([x, 0, RAIL.silk], 'x', [[0.001, s * 0.22], [0.10, s * 0.12], [0.06, s * 0.02], [0.11, 0]].map(q => q as [number, number]), 9, { k: K.brass, c: P.brass, keep: 0.8 });
  for (const x of l + r > 4 ? [-l + 0.5, r - 0.5] : [-l + 0.3, r - 0.3]) { b.box(x - 0.05, 0.04, reach, x + 0.05, 0.16, RAIL.silk + 0.1, o, 'f'); b.stick([x, 0.05, RAIL.silk - 0.35], [x, -0.85, reach], 0.04, o); }
  // Two hooks the roll rests in.
  for (const x of [-0.95, 0.95]) b.stick([x, 0.02, RAIL.silk + 0.08], [x, 0.05, RAIL.roll], 0.03, { k: K.brass, c: P.brass, keep: 0.8 }); return b.build();
}
function wheelGeometry() {
  const b = new Bench(), o: Craft = { k: K.brass, c: P.brass, keep: 0.9, glow: 0.10 }; b.turned([0, 0, 0], 'z', [[0.20, -0.05], [0.27, -0.06], [0.24, 0], [0.27, 0.06], [0.20, 0.05], [0.20, -0.05]], 20, o); b.turned([0, 0, 0], 'z', [[0.001, -0.08], [0.06, -0.08], [0.06, 0.09], [0.001, 0.10]], 10, o); for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.283; b.stick([Math.cos(a) * 0.05, Math.sin(a) * 0.05, 0], [Math.cos(a) * 0.21, Math.sin(a) * 0.21, 0], 0.022, o); } return b.build();
}
/** A door, its foot at the origin. Its broad faces look along the way; towards us it is only as thick as a plank, so that edge carries a pattern. */
function doorGeometry(h: number, w: number) {
  const b = new Bench(), z0 = -2.9, z1 = 0.98, d = z1 - z0, hw = w / 2; b.box(-hw, 0, z0, hw, h, z1, { c: P.lime, seed: 4 }, 'f');
  for (const s of [-1, 1]) for (const [y, hh] of [[0.3, 1.5], [2.0, 2.2]]) { const g = 0.35; b.panel([s * (hw + 0.012), y, s < 0 ? z0 + g : z1 - g], [0, 0, -s === 1 ? 1 : -1], [0, 1, 0], d - 2 * g, hh, { c: P.limeCool, seed: 7 + y }); }
  for (const s of [-1, 1]) { b.turned([s * hw, 3.1, (z0 + z1) / 2], 'x', [[0.62, 0], [0.62, s * 0.05], [0.48, s * 0.07], [0.48, 0]], 22, { k: K.brass, c: P.brass, keep: 0.8 }); b.turned([s * (hw + 0.02), 3.1, (z0 + z1) / 2], 'x', [[0.001, 0.001 * s], [0.48, 0]], 22, { k: K.silk, c: C(0x2c2a7c), keep: 1 }); }
  // Towards us: coral, with an arrow that says which way it goes.
  b.panel([-hw + 0.05, 0.1, z1 + 0.006], [1, 0, 0], [0, 1, 0], w - 0.1, h - 0.2, { k: K.linen, c: P.cord, keep: 0.95, glow: 0.5 }); for (let k = 0; k < 4; k++) for (const s of [-1, 1]) b.stick([0, 0.85 + k * 0.95, z1 + 0.02], [s * (hw - 0.06), 0.62 + k * 0.95, z1 + 0.02], 0.022, { c: P.lime, keep: 1, glow: 0.8 });
  b.box(-hw - 0.05, -0.0, z0, hw + 0.05, 0.14, z1 + 0.05, { k: K.brass, c: P.brass, keep: 0.7 }, 'fb'); return b.build();
}

interface Night { i: number; x: number; floor: number; drop: number; roll: THREE.Mesh; silk: Sheet; sides: number; side: number; kick: number; cord: THREE.Mesh | null; wheels: THREE.Mesh[]; door: Door | null; was: number; spin: number }
interface Door { i: number; mesh: THREE.Mesh; up: number; v: number; h: number; y: number; cord: THREE.Mesh }

export class Things {
  group = new THREE.Group(); nights: Night[] = []; mat = houseMat({}, 0.2); private doors: Door[] = []; private mine = 4;
  constructor() {
    const S = level.solids, wheel = wheelGeometry(), string = (() => { const b = new Bench(); b.rod([0, 0, 0], 'y', 1, 0.032, { k: K.cord, c: P.cord, keep: 1, glow: 0.6 }, 6); return b.build(); })(), mesh = (g: THREE.BufferGeometry, cast = true) => { const m = new THREE.Mesh(g, this.mat); m.castShadow = cast; m.receiveShadow = true; this.group.add(m); return m; };
    const rolls = new Map<number, THREE.BufferGeometry>(), fixed = new Map<number, Bench>(), bolts = S.flatMap((o, i) => (o.kind === 'bolt' ? [i] : []));
    bolts.forEach((i, n) => {
      const o = S[i], [kind, l, r, silk] = HUNG[n % HUNG.length], x = o.x + o.w / 2, floor = o.y - o.my!, rail = o.my! + RAIL.over; if (!rolls.has(silk)) rolls.set(silk, rollGeometry(C(silk)));
      const roll = mesh(rolls.get(silk)!), q = sheet(kind, n * 1.7 + 0.3, l, r, rail, 1.2, RAIL.furled); roll.position.set(x, o.y, RAIL.roll); q.mesh.position.set(x, floor, RAIL.silk); this.group.add(q.mesh); const frame = mesh(railGeometry(l, r, -2.95)); frame.position.set(x, floor + rail, 0); frame.matrixAutoUpdate = false; frame.updateMatrix();
      const c: Night = { i, x, floor, drop: o.my!, roll, silk: q, sides: 0, side: 0, kick: 0, cord: null, wheels: [], door: null, was: 0, spin: 0 }; this.nights.push(c);
      const d = S.findIndex(q => q.kind === 'hatch' && q.bolt === i); if (d < 0) return; const e = S[d], dx = e.x + e.w / 2, top = floor + rail + 0.42, dz = 1.22;
      const door: Door = { i: d, mesh: mesh(doorGeometry(e.h, e.w)), up: 0, v: 0, h: e.h, y: e.y, cord: mesh(string, false) }; door.mesh.position.set(dx, e.y, 0); this.doors.push(door); c.door = door; c.cord = mesh(string, false); c.cord.position.set(x + 1.32, top, RAIL.roll + 0.06); door.cord.position.set(dx, top, dz);
      for (const [wx, wz] of [[x + 1.32 + 0.25, RAIL.roll + 0.06], [dx - 0.25, dz]]) { const w = mesh(wheel); w.position.set(wx, top, wz); c.wheels.push(w); }
      const k = Math.floor(x / 30), b = fixed.get(k) ?? new Bench(); fixed.set(k, b); b.stick([x + 1.57, top + 0.25, RAIL.roll + 0.06], [dx - 0.25, top + 0.25, dz], 0.032, { k: K.cord, c: P.cord, keep: 1, glow: 0.6 }, 6);
      b.stick([x + 1.57, top, RAIL.roll], [x + 1.57, top, BACKED], 0.035, { k: K.brass, c: P.brass, keep: 0.8 }); b.box(dx - 0.36, top - 0.32, 0.9, dx - 0.14, top + 0.34, 1.12, { c: P.limeWarm, seed: 2 }, 'f');
    });
    for (const b of fixed.values()) { const m = mesh(b.build()); m.matrixAutoUpdate = false; }
  }
  onEvent(e: GameEvent) { if (e.type === 'unroll') { const n = this.nights.find(q => q.i === e.i); if (n) n.kick = 1; } }
  reset() { for (const n of this.nights) { n.sides = n.side = n.kick = 0; n.was = 0; } for (const d of this.doors) { d.up = d.v = 0; } }
  update(s: State, dt: number, time: number, hx: number, hy: number) {
    const lit: [number, Night][] = [];
    for (const n of this.nights) {
      const near = Math.abs(n.x - hx) < 24 && Math.abs(n.floor + 4 - hy) < 26; n.roll.visible = n.silk.mesh.visible = near; const down = -s.noon!.y[n.i], mode = boltMode(s, n.i); if (!near) { n.sides = down; n.was = down; continue; }
      // The sides of the silk come after the roll, overshoot a little and settle.
      const a = (down - n.sides) * 160 - n.side * 15; n.side += a * dt; n.sides += n.side * dt; if (n.sides < 0) { n.sides = 0; n.side = 0; } if (n.sides > n.drop + 0.12) { n.sides = n.drop + 0.12; n.side *= -0.2; } n.kick = Math.max(0, n.kick - dt * 0.9);
      const shake = mode === 'shake' ? 1 : 0, speed = (down - n.was) / Math.max(dt, 1e-4); n.was = down; n.silk.set(down, n.sides, clamp(n.kick * n.kick * 0.55 + Math.abs(speed) * 0.006, 0, 0.6), shake);
      n.roll.position.set(n.x + shake * 0.045 * Math.sin(time * 74), n.floor + n.drop - down + shake * 0.03 * Math.abs(Math.sin(time * 58)) + (mode === 'lie' ? 0.05 * n.kick * Math.abs(Math.sin(n.kick * 16)) : 0), RAIL.roll); n.roll.rotation.z = shake * 0.02 * Math.sin(time * 61);
      const open = clamp((n.sides - 0.4) / 3.5, 0, 1); if (open > 0) lit.push([Math.abs(n.x - hx), n]);
      if (!n.door || !n.cord) continue; n.cord.scale.y = -(RAIL.over + 0.42 - 0.5 + down); const turn = down * 3.6; for (const w of n.wheels) w.rotation.z = -turn;
      const d = n.door, up = hatchOpen(s, d.i) ? 1 : 0, f = (up - d.up) * (up ? 190 : 260) - d.v * (up ? 20 : 26); d.v += f * dt; d.up = clamp(d.up + d.v * dt, 0, 1.02); d.mesh.position.y = d.y + d.up * (d.h - 0.05) + shake * 0.02; const top = n.floor + n.drop + RAIL.over + 0.42; d.cord.scale.y = -Math.max(0.05, top - d.mesh.position.y - d.h + 0.3);
    }
    lit.sort((a, b) => a[0] - b[0]); // In Miss Folderol's room the last two places are hers.
    const mine = hx > 202 ? 2 : 4; if (mine < this.mine) HANG.uHang.value[2].w = HANG.uHang.value[3].w = 0; this.mine = mine; for (let i = 0; i < mine; i++) { const q = lit[i]?.[1], v = HANG.uHang.value[i]; if (!q) { v.w = 0; continue; } const k = this.nights.indexOf(q), [kind, l, r] = HUNG[k % HUNG.length], len = 0.9 + q.sides; v.set(q.x + (r - l) / 2, q.floor + q.drop + RAIL.over - len / 2, (l + r) / 2, clamp((q.sides - 0.4) / 3.5, 0, 1)); HANG.uHangH.value[i] = len / 2; HANG.uHangC.value[i].copy(POUR[kind]); }
    // What is left over goes to the lamps.
    let i = lit.length; for (const [x, y, power] of LAMPS) { if (i >= mine) break; if (Math.abs(x - hx) > 17 || Math.abs(y - hy) > 11) continue; HANG.uHang.value[i].set(x, y - 0.6, 0.3, power * (s.blooms[x < 140 ? 2 : 3] || s.won ? 1.7 : 1)); HANG.uHangH.value[i] = 0.3; HANG.uHangC.value[i++].setRGB(0.85, 0.42, 0.16); }
  }
}
const BACKED = -2.95;
