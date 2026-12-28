/** M. The deepest place there is, and nothing in it is lit but what he lights. Coats, thousands; where his light ends, only their buttons. Their sleeves lift and come after it, slowly, like weed. */
import * as THREE from 'three';
import type { Still } from '../sheet';
import { rng } from '../../src/art';
import { PLANK, PLASTER, glows, type Kit } from './kit';
import { stand } from './houses';
import { C, LIGHT, SEA } from '../../src/worlds/cloaks-look';

/** A coat on its hanger; the hook at the origin, 5 long. `reach`: where its right and left hand are, as seen from its shoulder. */
export function coat(k: Kit, x: number, y: number, z: number, s: number, turn: number, c: number, reach: [number[] | null, number[] | null], n: number, buttons = 0.9, dim = 1) {
  const col = new THREE.Color(c).multiplyScalar(dim).getHex(), dark = new THREE.Color(c).multiplyScalar(dim * 0.55).getHex(), lining = new THREE.Color(C.lining).multiplyScalar(dim).getHex(); k.push(x, y, z, turn, s); k.rope(0x8a6a3a, [[0, 0.5, 0], [0.16, 0.72, 0], [0, 0.86, 0], [-0.12, 0.74, 0]], 0.04, 6, 4);
  const N = 14, prof = (v: number) => (v < 0.09 ? 0.32 + v * 6.2 : v < 0.45 ? 0.88 - (v - 0.09) * 0.5 : 0.7 + (v - 0.45) * 1.25); k.skin((u, v) => { const a = 0.22 + u * (6.2832 - 0.44), R = prof(v) * (1 + (v > 0.4 ? 0.09 * (v - 0.4) * 1.6 * Math.sin(a * 6 + n) : 0)); return [Math.sin(a) * R, 0.35 - v * 5.1, Math.cos(a) * R * 0.52]; }, N * 2, 9, (u, v) => (n % 3 === 0 && Math.floor(u * 28) % 4 === 0 ? dark : n % 3 === 1 && Math.floor(v * 9) % 3 === 2 ? dark : col), PLASTER, 0);
  for (const e of [-1, 1]) { k.quad([[0, -0.1, 0.5], [e * 0.6, 0.1, 0.4], [e * 0.36, -1.5, 0.56], [e * 0.1, -1.9, 0.54]].slice(0, 4), dark); k.quad([[e * 0.6, 0.1, 0.4], [0, -0.1, 0.5], [e * 0.1, -1.9, 0.54], [e * 0.36, -1.5, 0.56]], dark); } k.turn(dark, [[0.34, 0.1], [0.42, 0.42], [0.3, 0.44]], 0, 0, 0, 12, 0, 0, 0.7);
  for (let i = 0; i < 4; i++) { k.ball(C.button, 0.085, 0.2, -1.95 - i * 0.62, 0.54 + i * 0.045, 0, buttons, 1, 7); }
  [1, -1].forEach((e, j) => { const h = reach[j], S = [e * 0.78, -0.12, 0.05], H = h ?? [e * 1.2, -3, 0.1]; k.rope(col, h ? [S, [S[0] + (H[0] - S[0]) * 0.35, S[1] + (H[1] - S[1]) * 0.2 - 0.5, S[2] + 0.3], [S[0] + (H[0] - S[0]) * 0.72, S[1] + (H[1] - S[1]) * 0.62 + 0.15, S[2] + 0.5], H] : [S, [e * 1.1, -1.4, 0.1], H], t => 0.3 + 0.1 * t + (t > 0.98 ? 0.06 : 0), h ? 14 : 7, 9, PLASTER); if (h) { const d = new THREE.Vector3(H[0] - S[0], H[1] - S[1], H[2] - S[2]).normalize(); const e2 = [H[0] + d.x * 0.1, H[1] + d.y * 0.1, H[2] + d.z * 0.1], e1 = [H[0] - d.x * 0.42, H[1] - d.y * 0.42, H[2] - d.z * 0.42]; k.beam(lining, e1, e2, 0.47, 0.52, 12, 0, 0.12); k.beam(0x1a0a1c, [H[0] + d.x * 0.09, H[1] + d.y * 0.09, H[2] + d.z * 0.09], [H[0] + d.x * 0.12, H[1] + d.y * 0.12, H[2] + d.z * 0.12], 0.5, 0.01, 12); k.ball(C.button, 0.13, H[0] - d.x * 0.2, H[1] - d.y * 0.2 + 0.06, H[2] + 0.5, 0, 1.6, 1, 7); } else k.ball(C.button, 0.07, H[0], H[1] + 0.25, H[2] + 0.36, 0, buttons, 1, 6); }); k.pop();
}
export const still: Still = { sea: SEA, light: LIGHT, sky: false, level: { start: { x: -2.1, y: 0 }, solids: [stand(-60, 60, 0, 1)], tide: { start: 160 }, frames: [{ x0: -90, x1: 90, y0: -1.2, y1: 12.4 }] },
  build(k, group) {
    const r = rng(4), g: Parameters<typeof glows>[0] = [], hx = -2.1, hy = 1.1; k.quad([[-90, 0, 3], [90, 0, 3], [90, 0, -60], [-90, 0, -60]], C.floor, PLANK); k.quad([[-90, -6, 2], [90, -6, 2], [90, 0, 2], [-90, 0, 2]], 0x14081a, PLANK); k.box(0x4a2038, 180, 0.2, 0.16, 0, -0.2, 2.02);
    // rails with coats on them, row behind row; those near him are taken by their colours
    const row = (z: number, y: number, step: number, s: number, dim: number, skip: (x: number) => boolean = () => false) => { k.beam(C.rail, [-60, y + 0.72 * s, z], [60, y + 0.72 * s, z], 0.09 * s, 0.09 * s, 6); for (let x = -26 - z * 0.3; x < 30 - z * 0.3; x += step * (0.8 + r() * 0.4)) { if (skip(x)) continue; const n = Math.floor(r() * 90); coat(k, x, y + (r() - 0.5) * 0.3, z + (r() - 0.5) * 0.5, s, (r() - 0.5) * 0.9, C.coats[n % 8], [null, null], n, 0.7 + r() * 0.7, dim); } };
    row(-3.4, 5.9, 2.5, 1.08, 1); row(-6.4, 9.8, 2.6, 1.1, 0.9); row(-9.4, 6, 2.7, 1.15, 0.8); row(-13, 11.6, 2.9, 1.2, 0.7); row(-17, 6.4, 3, 1.25, 0.6);
    const far: Parameters<typeof glows>[0] = []; for (let i = 0; i < 420; i++) { const z = -24 - r() * 60, x = (r() - 0.5) * (50 - z * 1.3), y = 1 + r() * (13 - z * 0.42), b = r(); far.push({ x, y, z, s: 0.16 - z * 0.006, c: b < 0.75 ? 0xffb850 : [0xff7a5a, 0x7ad8d0, 0xd090ff][i % 3], a: 0.35 + b * 0.8 }); }
    // the ones that reach for him
    coat(k, 3.9, 6.6, 0.2, 1.12, -0.35, C.coats[0], [null, [-3.6, -3.2, 1.1]], 3, 1.2); coat(k, -7.4, 6.9, 0, 1.1, 0.4, C.coats[1], [[3.6, -3.7, 0.8], null], 1, 1.2); coat(k, 0.4, 10.8, -0.6, 1.1, 0.1, C.coats[2], [null, [-1.7, -4.6, 1.4]], 2, 1.2); coat(k, 9, 6.2, 0.4, 1.12, -0.5, C.coats[3], [null, [-3.2, -1.5, 0.9]], 6, 1.2); coat(k, -12.2, 6.3, 0.4, 1.12, 0.4, C.coats[5], [[3.2, -1.4, 0.8], null], 4, 1.2);
    for (const [x, y] of [[-0.2, 3.2], [-3.4, 2.9], [-1.5, 5.8]]) g.push({ x, y, z: 1.6, s: 1, c: 0xffb060, a: 0.35 });
    // the only light: his own
    const L = new THREE.PointLight(C.his, 190, 21, 1.6); L.position.set(hx + 0.2, hy + 1.8, 4); group.add(L); g.push({ x: hx, y: hy, z: -0.6, s: 8.4, c: 0xff8a30, a: 0.17 }); group.add(glows([...g, ...far]));
  } };
