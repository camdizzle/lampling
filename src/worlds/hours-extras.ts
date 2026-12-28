/** What moves in The Rolling Hours: the herd whose backs are the road, the wheel of stars, and the parasol to bounce up to. */
import * as THREE from 'three';
import type { Extras } from '../contracts';
import { level, type Solid } from '../level';
import { wheel } from '../night';
import { Spring } from '../props-kit';
import type { State } from '../sim';
import { TAU, clamp, lerp, type P3 } from './reef-kit';
import { HUE, K, Sewn, createHerd, hide } from './hours-trestle';
import { createWheel } from './hours-wheel';

const GORES = 16, ZC = -0.32;
/** A garden parasol of pleated paper somebody left standing open. y = 0 is its top, level where the feet go; it leans on nobody. */
function parasol(w: number, high: number) {
  const h = new Sewn(), R = w / 2 + 0.06, { ivory, slate, cobalt, cool, jade, sea } = HUE, S = 8;
  const plain = (c: THREE.Color, glow = 0) => (_u: number, _v: number, _p: THREE.Vector3, d: { c: THREE.Color; glow: number; grain: number }) => { d.c.copy(c); d.grain = K.plain; d.glow = glow; };
  const top = (k: number) => -0.008 - 0.13 * Math.pow(clamp((k - 0.62) / 0.38, 0, 1), 2), rib = (u: number) => 0.5 + 0.5 * Math.cos(u * GORES * TAU);
  // The paper: level over most of its breadth, dipping towards the hem, its pleats drawn tight between the ribs.
  h.sheet(GORES * S, 7, (u, v, p) => { const a = u * TAU, k = lerp(0.03, 1, v), r = R * k * (1 - 0.035 * (1 - rib(u)) * k); p.set(Math.cos(a) * r, top(k) - 0.03 * (1 - rib(u)) * k, ZC - Math.sin(a) * r); }, (u, v, _p, d) => { d.c.copy(ivory); d.grain = K.ear; d.tip = u * GORES * 0.5 + 0.25; d.sway = v * 0.89; d.glow = 0.30 + 0.25 * v; }, true);
  // A hem that hangs in points.
  h.sheet(GORES * S, 3, (u, v, p) => { const a = u * TAU, g = 1 - rib(u), r = R * (1 - 0.035 * g) + 0.05 * Math.sin(v * 2); p.set(Math.cos(a) * r, top(1) - 0.03 * g - v * (0.16 + 0.15 * g), ZC - Math.sin(a) * r); }, (u, v, _p, d) => { d.c.copy(ivory); d.grain = K.ear; d.tip = u * GORES * 0.5 + 0.25; d.sway = 0.4 + 0.55 * v; d.glow = 0.75; }, true);
  { const line: P3[] = []; for (let i = 0; i <= 64; i++) { const a = (i / 64) * TAU; line.push([Math.cos(a) * (R + 0.012), top(1) - 0.012, ZC - Math.sin(a) * (R + 0.012)]); } h.limb(line, () => 0.026, 96, 5, plain(cobalt, 0.2), false); }
  // Ribs under the paper, and stays from the runner on the pole.
  const yr = -1.02; for (let i = 0; i < GORES; i++) { const a = (i / GORES) * TAU, c = Math.cos(a), s = -Math.sin(a), at = (k: number, y: number): P3 => [c * R * k, y, ZC + s * R * k]; h.limb([at(0.04, -0.09), at(0.5, -0.07), at(1.0, top(1) - 0.05)], () => 0.017, 5, 4, plain(slate), false); h.limb([at(0.07, yr), at(0.36, -0.52), at(0.62, -0.085)], () => 0.014, 4, 4, plain(slate), false); h.sheet(5, 3, (u, v, p) => { const e = v * Math.PI, q = u * TAU, b = at(1.015, top(1) - 0.02); p.set(b[0] + Math.cos(q) * Math.sin(e) * 0.035, b[1] - Math.cos(e) * 0.035, b[2] - Math.sin(q) * Math.sin(e) * 0.035); }, plain(ivory, 0.3), true); }
  // Pole: lacquered wood, bound with cord, its foot stuck in the card a little askew.
  h.limb([[0.10, -high - 0.3, ZC], [0.075, -high * 0.66, ZC], [0.01, -high * 0.3, ZC], [0, -0.05, ZC]], v => 0.062 - 0.02 * v, 14, 9, plain(slate.clone().lerp(cobalt, 0.35)), false);
  for (const [y0, y1, c] of [[-high * 0.60, -high * 0.52, jade], [-high * 0.505, -high * 0.49, ivory], [-high * 0.36, -high * 0.345, ivory]] as const) h.limb([[lerp(0.10, 0, y0 / -high < 0.4 ? 1 : 0.35), y0, ZC], [lerp(0.10, 0, y1 / -high < 0.4 ? 1 : 0.35), y1, ZC]], () => 0.072, 1, 10, plain(c, 0.25), false);
  h.turned([[0.06, yr - 0.16], [0.10, yr - 0.13], [0.085, yr - 0.02], [0.115, yr + 0.03], [0.05, yr + 0.07]], 10, plain(cobalt), p => { p.x += 0.012; p.z += ZC; });
  h.turned([[0.13, -0.10], [0.15, -0.02], [0.10, 0.015], [0.045, 0.03], [0.05, 0.07], [0.022, 0.12], [0.001, 0.13]], 12, plain(cobalt, 0.15), p => { p.z += ZC; });
  // The split it made when it was thrust in: curled flaps of card, and its shadow side.
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.4, c = Math.cos(a), s = Math.sin(a), l = 0.17 + 0.05 * ((i * 7) % 3); h.sheet(3, 4, (u, v, p) => { const b = (u - 0.5) * 0.95 * (1 - 0.75 * v), r = 0.07 + l * v * (1 - 0.25 * v), q = Math.cos(b); p.set(0.1 + (c * q - s * Math.sin(b)) * r, -high + 0.015 + 0.16 * v * v, ZC + (s * q + c * Math.sin(b)) * r); }, plain(i % 2 ? ivory : cool, 0.03)); }
  { // A paper streamer on the runner, for the wind.
    for (const [z, l, c] of [[0.05, 0.62, jade], [-0.03, 0.45, sea]] as const) h.sheet(10, 1, (u, v, p) => { p.set(0.06 + u * l, yr - 0.05 - 0.22 * u * u + 0.05 * Math.sin(u * 9 + z * 40), ZC + z + (v - 0.5) * 0.02 + 0.05 * Math.sin(u * 7)); p.y += (v - 0.5) * 0.07 * (1 - 0.6 * u); }, plain(c, 0.35)); }
  return h.geometry();
}
class Parasol {
  mesh: THREE.Mesh; private dip = new Spring(230, 9);
  constructor(private o: Solid) { this.mesh = new THREE.Mesh(parasol(o.w, o.y + o.h), hide(3, 1).mat); this.mesh.position.set(o.x + o.w / 2, o.y + o.h, 0); this.mesh.castShadow = this.mesh.receiveShadow = true; }
  /** It gives a little where somebody lands, and nods in the breeze. */
  update(s: State, dt: number, t: number) { const { o, dip, mesh: m } = this, on = s.grounded && Math.abs(s.y - o.y - o.h) < 0.02 && s.x > o.x - 0.35 && s.x < o.x + o.w + 0.35; dip.to = on ? 1 : 0; const d = dip.tick(dt); m.rotation.set(0.035 * d, 0.02 * Math.sin(t * 0.7) + 0.05 * dip.v * 0.05, 0); }
  land() { this.dip.v += 9; }
  reset() { this.dip.set(0); }
}

export function createExtras(): Extras {
  const group = new THREE.Group(), herd = createHerd(), night = createWheel(), shades = level.solids.filter(o => o.kind === 'leaf').map(o => new Parasol(o)); group.name = 'hours extras'; group.add(herd.group, night.group, ...shades.map(p => p.mesh));
  return {
    group,
    update(s, f) { const dt = Math.min(f.dt, 0.05); herd.update(wheel.x, f.time, f.hx, f.hy, s.ride); night.update(s, dt, f.time); for (const p of shades) p.update(s, dt, f.time); },
    onEvent(e) { if (e.type === 'land') for (const p of shades) if (Math.abs(p.mesh.position.x - e.x) < 1.9 && Math.abs(p.mesh.position.y - e.y) < 0.1) p.land(); },
    reset() { night.reset(); for (const p of shades) p.reset(); },
  };
}
