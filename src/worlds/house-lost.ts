/** Lost Property (A of World 5): a wall of shelves with everything the wind has brought, and three baskets with lids. The one he stands on opens, and what is in it comes up to him. The rule is in sim-lost.ts. */
import * as THREE from 'three';
import { rng } from '../art';
import { BASKETS_AT } from '../levels/houses-five';
import { PAIR, basket, frame, peg, scenery, sky, wall, washing } from './house-five-kit';
import { door, material } from './house-four-kit';
import { extras } from './house-kit';
import { C, CARD, CLOTH, GRAIN_X, GRAIN_Y, Lamps, PLAIN, Stuff, clamp01, ease, painting, rbox, sheet, spring, taper } from './house-two-kit';

export const createScenery = scenery;
const lamps = new Lamps(6), Z = -2.4;
function sock(s: Stuff, k: number, c: [number, number]) { s.add(taper([[0, 0, 0], [0, -0.42 * k, 0], [0.02 * k, -0.62 * k, 0], [0.3 * k, -0.74 * k, 0]], u => k * (0.14 + 0.03 * Math.sin(u * 3)), 18, 10), (_x, y, _z, o) => { o.set(c[Math.floor(-y / k * 9 + 40) & 1]); }, CLOTH); }
/** What the wind has brought, on the shelves. */
function shelves(s: Stuff) {
  const R = rng(23); for (const [y, x0, x1] of [[1.15, 0.3, 14.1], [2.75, 0.3, 14.1], [4.35, 0.3, 4.5], [4.35, 10.1, 14.1], [5.95, 0.3, 4.5], [5.95, 10.1, 14.1]]) { s.add(rbox((x0 + x1) / 2, y - 0.12, Z + 0.45, x1 - x0, 0.12, 0.8, 0.03), 0xb8794a, GRAIN_X); for (let x = x0 + 0.6; x < x1; x += 2.2) s.add(rbox(x, y - 0.42, Z + 0.3, 0.1, 0.32, 0.5, 0.03), 0x8a5432, GRAIN_Y);
    for (let x = x0 + 0.5, i = Math.floor(y * 3); x < x1 - 0.4; x += 0.72 + 0.3 * R(), i++) { const p = PAIR[(i * 3) % 5], z = Z + 0.5; if (y < 3 && Math.abs(x - 7.4) < 1.6 && y > 2) continue; s.within(x, y, z, () => { switch (i % 7) {
      case 0: { for (let k = 0; k < 4; k++) s.add(rbox(0, k * 0.13, 0, 0.62, 0.12, 0.5, 0.05), p[k & 1], CLOTH); break; }
      case 1: s.add(new THREE.CylinderGeometry(0.2, 0.24, 0.34, 18).translate(0, 0.17, 0), 0x4a4a78, CLOTH); s.add(new THREE.CylinderGeometry(0.4, 0.4, 0.04, 22).translate(0, 0.02, 0), 0x4a4a78, CLOTH); s.add(new THREE.CylinderGeometry(0.245, 0.245, 0.07, 18).translate(0, 0.07, 0), 0xd9523c, CLOTH); break;
      case 2: basket(s, 0.62, 0.36, 0.5); s.within(0, 0.36, 0, () => {}); break;
      case 3: { for (let k = 0; k < 3; k++) s.add(new THREE.SphereGeometry(0.17, 14, 10).translate((k - 1) * 0.2, k === 1 ? 0.36 : 0.16, 0), PAIR[(i + k) % 5][0], CLOTH); break; }
      case 4: s.within(-0.1, 0.72, 0, () => sock(s, 0.8, p)); break;
      case 5: s.add(new THREE.SphereGeometry(0.3, 18, 12, 0, 6.3, 0, 1.7).translate(0, 0.12, 0), (px, _y, pz, o) => { o.set(p[Math.floor((Math.atan2(pz, px) / 6.283) * 8 + 8) & 1]); }, CLOTH); s.add(new THREE.SphereGeometry(0.07, 10, 8).translate(0, 0.43, 0), 0xf3bd48, CLOTH); break;
      default: s.add(rbox(0, 0, 0, 0.5, 0.42, 0.42, 0.04), 0xe0b888, CARD); s.add(rbox(0, 0.42, 0, 0.56, 0.08, 0.48, 0.03), 0xc89a66, CARD);
    } }, (R() - 0.5) * 0.5); } }
}
function room(s: Stuff) {
  wall(s, -1, 15.6, -0.3, 11, Z, [[7.3, 3.4, 3.2, 3.5]], [0xa8c4d8, 0x8fb0c8, 0x9cbccf]); frame(s, 7.3, 3.4, Z + 0.06, 3.2, 3.5); shelves(s); for (let i = 0; i < 7; i++) s.add(rbox(7.2, -0.3, Z + 0.4 + i * 0.72, 22, 0.3, 0.7, 0.03), [0xc89058, 0xb87f4a, 0xd09a62][i % 3], GRAIN_X); s.add(rbox(7.2, -5, 0.6, 24, 4.75, 4.2, 0.1), 0x7a5030, GRAIN_X); for (const x of [-0.25, 14.65]) s.add(rbox(x, -0.3, -0.2, 0.5, 11.5, 3.6, 0.1), 0xf4e4c8, GRAIN_Y);
  // A line under the ceiling, with what is still damp.
  s.add(taper([[-0.2, 7.6, -0.9], [7.2, 7.15, -0.9], [14.6, 7.6, -0.9]], () => 0.022, 40, 5), 0xf6e4bc, CLOTH); for (const [x, w, h, k] of [[2.0, 1.5, 1.2, 1], [4.2, 0.9, 1.0, 2], [10.4, 1.3, 1.25, 0], [12.5, 1.1, 0.95, 3]]) washing(s, x, 7.52 - 0.32 * (1 - Math.abs(x - 7.2) / 7.4), -0.9, w, h, PAIR[k], 6, x);
  // The shelf boards he climbs on, between the baskets.
  for (const [a, b] of [[5.3, 6.1], [8.7, 9.5]]) { s.add(rbox((a + b) / 2, 1.38, 0, b - a, 0.12, 1.5, 0.03), 0xb8794a, GRAIN_X); s.add(rbox((a + b) / 2, 0, 0, 0.14, 1.38, 0.9, 0.03), 0x8a5432, GRAIN_Y); }
  BASKETS_AT.forEach(([a, b, y]) => { const x = (a + b) / 2; s.within(x, y - 0.1, 0, () => basket(s, b - a - 0.06, 0.95, 1.5)); if (y > 2) { for (const e of [-0.8, 0.8]) s.add(rbox(x + e, 0, -0.1, 0.16, y - 1.05, 1.1, 0.03), 0x8a5432, GRAIN_Y); s.add(rbox(x, y - 1.17, 0, 2.3, 0.12, 1.5, 0.03), 0xb8794a, GRAIN_X); } else s.add(rbox(x, 0, 0, 1.7, y - 1.05, 1.1, 0.06), 0xc89058, GRAIN_X); });
}
const TAGS = ['Found on a Monday', 'Found up very high', 'Found humming'];
function tags() { const g = new THREE.Group(); BASKETS_AT.forEach(([a, b, y], i) => { const t = painting(384, 120, c => { c.fillStyle = '#fbeccb'; c.fillRect(0, 0, 384, 120); c.strokeStyle = '#c8443c'; c.lineWidth = 6; c.setLineDash([16, 10]); c.strokeRect(10, 10, 364, 100); c.fillStyle = '#3a2438'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '38px Salsa, Georgia, serif'; c.fillText(TAGS[i], 192, 63); }), m = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 0.42), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 })); m.position.set((a + b) / 2, y - 0.58, 0.79); g.add(m); }); return g; }
/** A lid, its middle at the origin: cloth over a hoop, with a knob. */
function lid(s: Stuff, w: number, pair: [number, number]) { s.add(new THREE.SphereGeometry(1, 40, 8, 0, 6.3, 0, Math.PI / 2).scale(w / 2 + 0.02, 0.13, 0.78), (x, _y, z, o) => { o.set(pair[(Math.floor(x * 3 + 30) + Math.floor(z * 3 + 30)) & 1]); }, CLOTH, 0.03); s.add(new THREE.TorusGeometry(1, 0.05, 8, 44).rotateX(Math.PI / 2).scale(w / 2, 1, 0.76), pair[1], CLOTH); }
const THINGS: ((s: Stuff) => void)[] = [
  // One red mitten.
  s => { s.add(taper([[0, -0.55, 0], [0, -0.2, 0], [0, 0.25, 0], [0, 0.52, 0]], u => 0.2 + 0.16 * Math.sin(clamp01(u * 1.1) * 2.7), 18, 14), 0xe0483a, CLOTH, 0.05); s.add(taper([[0.2, -0.1, 0], [0.46, 0.06, 0], [0.5, 0.26, 0]], u => 0.13 - 0.03 * u, 10, 10), 0xe0483a, CLOTH, 0.05); s.add(new THREE.CylinderGeometry(0.27, 0.27, 0.24, 22).translate(0, -0.52, 0), (x, _y, z, o) => { o.set(Math.sin(Math.atan2(z, x) * 14) > 0 ? 0xfff4e2 : 0xe8d4b8); }, CLOTH); s.add(new THREE.TorusGeometry(0.12, 0.03, 6, 16).translate(0, 0.12, 0.34), 0xfff4e2, CLOTH); },
  // A very small bell on a ribbon.
  s => { const p: [number, number][] = [[0.001, 0.34], [0.1, 0.32], [0.2, 0.18], [0.25, -0.1], [0.38, -0.28], [0.35, -0.3], [0.2, -0.12], [0.001, 0.2]]; s.add(new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 30), 0xffc850, PLAIN, -0.9); s.add(new THREE.SphereGeometry(0.08, 12, 9).translate(0, -0.33, 0), 0xc88a30, PLAIN, -0.8); s.add(new THREE.TorusGeometry(0.08, 0.025, 6, 16).translate(0, 0.41, 0), 0xffc850, PLAIN, -0.9); for (const e of [-1, 1]) { s.add(new THREE.TorusGeometry(0.16, 0.05, 6, 18).scale(1.2, 0.8, 0.6).rotateZ(e * 0.35).translate(e * 0.19, 0.55, 0), 0x4f82bd, CLOTH, 0.05); s.add(taper([[0, 0.5, 0.03], [e * 0.14, 0.3, 0.12], [e * 0.24, 0.08, 0.2]], () => 0.045, 10, 6), 0x4f82bd, CLOTH, 0.05); } },
  // An umbrella, open.
  s => { const n = 8; for (let i = 0; i < n; i++) s.add(sheet(6, 6, (u, v) => { const a = ((i + u) / n) * 6.283, r = 0.95 * Math.sin(v * 1.35), d = 0.07 * Math.sin(u * Math.PI) * v; return [Math.cos(a) * r * (1 - d), 0.62 * Math.cos(v * 1.35) + d, Math.sin(a) * r * (1 - d)]; }), PAIR[2][i & 1], CLOTH, 0.08); s.add(new THREE.CylinderGeometry(0.03, 0.03, 1.35, 8).translate(0, 0.02, 0), 0x8a5432, GRAIN_Y); s.add(new THREE.TorusGeometry(0.13, 0.035, 7, 16, Math.PI).rotateZ(Math.PI).translate(0.13, -0.65, 0), 0xc8443c, PLAIN); s.add(new THREE.SphereGeometry(0.05, 9, 7).translate(0, 0.68, 0), 0xc8443c); },
];
export function createExtras() {
  const group = new THREE.Group(), mat = material(lamps, 'lost'), s = new Stuff(); room(s); for (const x of [3.4, 12.1]) peg(s, x, 6.6, Z + 0.4, 0.5, 0.2); const way = door(mat, -1.25); group.add(sky(26, 18, 7.2, 5, Z - 6), s.mesh(mat), tags(), way.group);
  const lids = BASKETS_AT.map(([a, b, y], i) => { const k = new Stuff(); k.within(0, 0, 0.76, () => lid(k, b - a, PAIR[[0, 1, 3][i]])); const m = k.mesh(mat); m.position.set((a + b) / 2, y - 0.09, -0.76); group.add(m); return m; }), things = THINGS.map(f => { const k = new Stuff(); f(k); const m = k.mesh(mat); m.visible = false; group.add(m); return m; });
  const warm = C(0xffb050), gold = C(0xffdc90); return extras(group, (st, f) => {
    const h = st.house!, q = h.lost!; way.update(h.gift > 0 ? clamp01(h.gift * 1.6) : 0, h.push);
    BASKETS_AT.forEach(([a, b, y], i) => { const x = (a + b) / 2, mine = q.pick === i, t = q.since, open = mine ? ease((t - 0.1) / 0.4) : 0, no = q.pick >= 0 && !mine ? 0.03 * Math.exp(-t * 2) * Math.sin(t * 26) : 0; lids[i].rotation.set(-1.9 * open, 0, no); lids[i].position.z = -0.76 - 0.1 * open;
      const m = things[i], up = mine ? spring((t - 0.35) / 1.2) : 0; m.visible = mine && t > 0.3; if (m.visible) { m.position.set(x, y - 0.3 + 2.6 * up + 0.06 * Math.sin(f.time * 1.7), -0.35); m.scale.setScalar(0.4 + 0.75 * up); m.rotation.set(0, 0.5 * Math.sin(f.time * 0.9), i === 1 ? 0.22 * Math.sin(f.time * 5) * Math.exp(-Math.max(0, t - 1) * 0.5) : 0.07 * Math.sin(f.time * 1.3)); }
      lamps.set(i, x, y + (mine ? 1.6 : 0.5), 0.8, mine ? 0.5 + 1.3 * open : q.pick < 0 ? 0.32 + 0.12 * Math.sin(f.time * 1.8 + i * 2.1) : 0.12, mine ? gold : warm); });
    lamps.set(3, 7.3, 6.2, -0.6, 1.5, gold); lamps.set(4, 1.6, 5.4, -0.8, 0.8, warm); lamps.set(5, 12.8, 5.4, -0.8, 0.8, warm);
  });
}
