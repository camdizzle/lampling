/** The Lamplighter's Store: a narrow vault under a brick arch, shelves of lamps that burn by themselves, and one chest. In the third of them his two old snuffers stand before it, and so they do where he meets them on the road. The room is in levels/house-chest.ts, the rule in sim-chest.ts. */
import * as THREE from 'three';
import { halo } from '../art';
import type { Look, Scenery } from '../contracts';
import { prizeGeo } from '../actors-shade';
import { hookGeo } from '../hook';
import { level } from '../level';
import { CHEST_AT, guarded } from '../levels/house-chest';
import { glowMat, mesh } from '../props-kit';
import { CHEST, WICK, chestUp } from '../sim-chest';
import { extras } from './house-kit';
import { door, material } from './house-four-kit';
import { CLOTH, GRAIN_X, GRAIN_Y, GRAIN_Z, Lamps, PLAIN, Stuff, clamp01, ease, rbox, taper, type V3 } from './house-two-kit';

const LOOK: Partial<Look> = { key: [0x8a86d8, 0xa8a0f8], keyPower: [0.55, 0.65], back: [0x6a68d0, 0x8a84f0], backPower: [0.45, 0.55], sky: [0x54509a, 0x6c68b8], ground: [0x4a2c38, 0x5c3844], hemiPower: [0.42, 0.5], fog: [90, 260], bloom: 0.5, bloomAt: 0.95, corners: 0.7, exposure: 1.06 };
export const createScenery = (): Scenery => ({ group: new THREE.Group(), horizon: new THREE.Color(0x120d24), look: LOOK, update() {}, setQuality() {} });
const lamps = new Lamps(8), WALL = -3.6, STONES = [0x5c5684, 0x685e8e, 0x544e7c, 0x746796], WOODS = [0x7a4a34, 0x86543a, 0x6c4230], BRASS = 0xe0a040, IRON = 0x3a3450;
const warm = new THREE.Color(0xffa850), pale = new THREE.Color(0xffd890), hot = new THREE.Color(0xff7a3a);
/** Three shelves, each with lamps of his: x, the shelf's height, and the lamps on it. */
const SHELVES: [number, number, number, number[]][] = [[3.2, 6.4, 3.1, [0.5, 1.6, 2.6]], [6.9, 10.1, 4.3, [0.6, 1.5, 2.5]], [13.9, 16.6, 3.5, [0.7, 1.8]]];

function vault(s: Stuff) {
  // Courses of stone, narrower to the top, where they lean in to an arch.
  for (let r = 0; r < 20; r++) { const y = -0.6 + r * 0.62; for (let i = 0; i < 24; i++) { const w = 1.05, x = -4 + i * w + (r % 2) * 0.5, lean = y > 6.4 ? (y - 6.4) ** 2 * 0.09 : 0; s.add(rbox(x, y, WALL + lean + 0.05 * ((i * 7 + r * 3) % 3), w - 0.05, 0.58, 0.5, 0.05), STONES[(i * 5 + r * 3) % 4]); } }
  s.add(rbox(8.5, -1, WALL - 0.4, 30, 14, 0.2, 0.01), 0x2a2444);
  for (let i = 0; i < 7; i++) for (let j = 0; j < 16; j++) s.add(rbox(-4 + j * 1.62 + (i % 2) * 0.8, -0.2, WALL + 0.6 + i * 0.86, 1.56, 0.2, 0.82, 0.05), STONES[(i * 3 + j * 5) % 4]);
  s.add(rbox(8.5, -0.66, 2.35, 34, 0.5, 0.36, 0.06), 0x685e8e); s.add(rbox(8.5, -6, 2.1, 34, 5.4, 0.4, 0.05), 0x241c38);
  // Two ribs carry the arch, and a beam with rings runs between them.
  for (const x of [0.6, 11.5, 17]) { const p: V3[] = []; for (let i = 0; i <= 16; i++) { const u = i / 16; p.push([x, u * 9.6, WALL + 0.75 + 2.6 * Math.max(0, u - 0.62) ** 2 * 6]); } s.add(taper(p, () => 0.3, 30, 8), 0x8478a4); s.add(rbox(x, 0, WALL + 0.8, 0.9, 0.4, 0.8, 0.08), 0x746796); }
  s.add(rbox(8.5, 7.2, WALL + 0.9, 30, 0.34, 0.34, 0.06), WOODS[1], GRAIN_X); for (const x of [3.4, 6.1, 8.7, 14.2]) { s.add(new THREE.TorusGeometry(0.16, 0.035, 7, 18).translate(x, 7.06, WALL + 1.1), BRASS, PLAIN, -0.85); s.add(new THREE.CylinderGeometry(0.018, 0.018, 0.9, 5).translate(x, 6.5, WALL + 1.1), 0xc8a878, CLOTH); s.add(new THREE.CylinderGeometry(0.05, 0.26, 0.4, 16, 1, true).translate(x, 5.9, WALL + 1.1), x < 7 ? BRASS : IRON, PLAIN, -0.7); }
}
function shelves(s: Stuff) {
  for (const [x0, x1, y, on] of SHELVES) {
    s.add(rbox((x0 + x1) / 2, y - 0.14, WALL + 0.95, x1 - x0, 0.14, 0.9, 0.03), WOODS[1], GRAIN_X); for (const x of [x0 + 0.35, x1 - 0.35]) s.add(taper([[x, y - 0.14, WALL + 1.2], [x, y - 0.8, WALL + 0.55]], () => 0.07, 4, 6), WOODS[0], GRAIN_Y);
    on.forEach((dx, i) => { const x = x0 + dx, z = WALL + 0.95; s.add(new THREE.CylinderGeometry(0.2, 0.24, 0.12, 18).translate(x, y + 0.06, z), BRASS, PLAIN, -0.85); s.add(new THREE.CylinderGeometry(0.17, 0.17, 0.42, 16, 1, true).translate(x, y + 0.33, z), i % 2 ? 0xffc070 : 0xffa84a, PLAIN, 0.85); s.add(new THREE.CylinderGeometry(0.07, 0.24, 0.16, 18).translate(x, y + 0.62, z), BRASS, PLAIN, -0.85); s.add(new THREE.TorusGeometry(0.1, 0.02, 6, 14).translate(x, y + 0.78, z), BRASS, PLAIN, -0.85); for (let k = 0; k < 4; k++) s.add(new THREE.CylinderGeometry(0.014, 0.014, 0.42, 5).translate(x + 0.19 * Math.cos(k * 1.57 + 0.78), y + 0.33, z + 0.19 * Math.sin(k * 1.57 + 0.78)), BRASS, PLAIN, -0.8); });
  }
  // What stands on the floor: oil jars, a basket of wicks, his ladder and his long pole.
  s.within(4.2, 0, -2.2, () => { for (const [x, z, k, c] of [[0, 0, 1, 0x4a7a86], [0.85, 0.15, 0.75, 0x9a5a4a], [-0.75, 0.2, 0.62, 0xb08a4a]] as const) { s.add(new THREE.LatheGeometry([[0.001, 0], [0.3, 0.02], [0.42, 0.4], [0.34, 0.8], [0.16, 0.95], [0.2, 1.06]].map(([a, b]) => new THREE.Vector2(a * k, b * k)), 24).translate(x, 0, z), c); s.add(new THREE.CylinderGeometry(0.13 * k, 0.11 * k, 0.16 * k, 12).translate(x, 1.1 * k, z), 0xb88a5a, GRAIN_Y); } });
  s.within(8.4, 0, -2.5, () => { s.add(new THREE.CylinderGeometry(0.55, 0.42, 0.62, 22, 1, true).translate(0, 0.31, 0), 0xa87a48, CLOTH); for (let i = 0; i < 9; i++) s.add(taper([[0.05 * (i % 3), 0.3, 0.1 * (i % 2)], [0.42 * Math.cos(i * 0.7), 0.95 + 0.14 * Math.sin(i * 3), 0.3 * Math.sin(i * 0.7)]], () => 0.045, 6, 6), i % 3 ? 0xf0e0c0 : 0xe8b0a0, CLOTH); });
  s.within(1.9, 0, -2.75, () => { for (const x of [-0.36, 0.36]) s.add(rbox(x, 0, 0, 0.1, 5.4, 0.1, 0.02), WOODS[1], GRAIN_Y); for (let i = 0; i < 9; i++) s.add(rbox(0, 0.42 + i * 0.56, 0, 0.72, 0.07, 0.07, 0.02), WOODS[0], GRAIN_X); }, 0, 1, 0.07, -0.05);
  s.add(taper([[15.8, 0, -2.4], [16.3, 6.2, -2.9]], () => 0.05, 8, 7), WOODS[1], GRAIN_Y); s.add(new THREE.TorusGeometry(0.22, 0.04, 7, 18, 4.4).translate(16.34, 6.4, -2.9), BRASS, PLAIN, -0.85);
}
/** The chest: boards and brass, with its lid on a hinge. Its middle is at the origin and it stands on the floor. */
function chest(mat: THREE.Material) {
  const group = new THREE.Group(), s = new Stuff(), l = new Stuff(), hinge = new THREE.Group(); hinge.position.set(0, 0.78, -0.5); for (const z of [-0.47, 0.47]) for (let i = 0; i < 3; i++) s.add(rbox(0, 0.05 + i * 0.245, z, 1.6, 0.235, 0.08, 0.02), WOODS[i % 3], GRAIN_X); for (const x of [-0.77, 0.77]) for (let i = 0; i < 3; i++) s.add(rbox(x, 0.05 + i * 0.245, 0, 0.08, 0.235, 0.94, 0.02), WOODS[(i + 1) % 3], GRAIN_Z);
  s.add(rbox(0, 0.05, 0, 1.5, 0.08, 0.9, 0.01), 0x2a1a28); s.add(rbox(0, 0.72, 0.5, 1.66, 0.08, 0.06, 0.02), BRASS, PLAIN, -0.85); for (const x of [-0.6, 0.6]) s.add(rbox(x, 0.02, 0.52, 0.13, 0.76, 0.04, 0.01), BRASS, PLAIN, -0.85); for (const x of [-0.7, 0.7]) for (const z of [-0.4, 0.4]) s.add(new THREE.SphereGeometry(0.09, 12, 8).translate(x, 0.05, z), BRASS, PLAIN, -0.8);
  for (let i = 0; i < 7; i++) { const a = ((i + 0.5) / 7) * Math.PI, r = 0.5; l.within(0, Math.sin(a) * r * 0.72, r - Math.cos(a) * r, () => l.add(rbox(0, -0.04, 0, 1.6, 0.08, 0.25, 0.02), WOODS[i % 3], GRAIN_X), 0, 1, 0, a - Math.PI / 2); } for (const x of [-0.6, 0.6]) { const p: V3[] = []; for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; p.push([x, Math.sin(a) * 0.42 + 0.01, 0.5 - Math.cos(a) * 0.55]); } l.add(taper(p, () => 0.05, 20, 6), BRASS, PLAIN, -0.85); } l.add(rbox(0, -0.16, 1.05, 0.26, 0.3, 0.07, 0.03), BRASS, PLAIN, -0.85); l.add(new THREE.SphereGeometry(0.045, 10, 8).translate(0, -0.03, 1.1), IRON);
  for (const x of [-0.76, 0.76]) l.add(new THREE.CylinderGeometry(0.46, 0.46, 0.06, 24, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI).scale(1, 0.8, 1).translate(x, 0, 0.5), WOODS[1]);
  hinge.add(l.mesh(mat)); group.add(s.mesh(mat), hinge); const shine = halo(0xffc060, 3.2, 0); shine.position.set(0, 0.95, 0.2); group.add(shine); return { group, lid(k: number, glow: number) { hinge.rotation.x = -1.95 * k; shine.material.opacity = glow; } };
}
/** One of the two: a snuffer's cap of dented brass on a short iron foot, and under its edge two eyes. */
function guard(mat: THREE.Material, k: number) {
  const group = new THREE.Group(), turn = new THREE.Group(), b = new Stuff(), face = new Stuff(), cap = k ? 0xd08a3a : 0xc8a048; for (const x of [-0.2, 0.2]) b.add(new THREE.SphereGeometry(0.17, 14, 9).scale(1, 0.62, 1.35).translate(x, 0.1, 0.06), IRON, PLAIN, -0.4);
  b.add(new THREE.CylinderGeometry(0.34, 0.27, 0.5, 20).translate(0, 0.4, 0), 0x4a4264); b.add(new THREE.LatheGeometry([[0.56, 0.52], [0.6, 0.56], [0.5, 0.72], [0.36, 1.1], [0.16, 1.44], [0.001, 1.5]].map(([x, y]) => new THREE.Vector2(x, y)), 28), cap, PLAIN, -0.8); b.add(new THREE.TorusGeometry(0.575, 0.05, 8, 30).rotateX(Math.PI / 2).translate(0, 0.55, 0), BRASS, PLAIN, -0.85);
  b.add(taper([[0, 1.46, 0], [-0.05, 1.7, 0], [-0.24, 1.8, 0], [-0.34, 1.66, 0], [-0.24, 1.58, 0]], () => 0.045, 18, 7), BRASS, PLAIN, -0.85); if (k) b.add(rbox(0, 0.86, 0.45, 0.3, 0.22, 0.04, 0.01), 0x9a4a3a, CLOTH);
  // Arms like tongs, in which it carries its wicks.
  for (const x of [-1, 1]) b.add(taper([[x * 0.3, 0.42, 0.05], [x * 0.56, 0.36, 0.22], [x * 0.5, 0.42, 0.46]], () => 0.05, 12, 6), IRON, PLAIN, -0.5);
  for (const x of [-0.14, 0.14]) { face.add(new THREE.SphereGeometry(0.1, 14, 10).scale(0.85, 1.1, 0.5).translate(x, 0.37, 0.33), 0xfff0c0, PLAIN, 0.75); face.add(new THREE.SphereGeometry(0.045, 10, 8).translate(x, 0.35, 0.385), 0x1a1024); } turn.add(b.mesh(mat), face.mesh(mat)); group.add(turn);
  return { group, turn };
}

export function createExtras() {
  const group = new THREE.Group(), mat = material(lamps, 'chest'), s = new Stuff(), p = new Stuff(); vault(s); shelves(p); const way = door(mat, -1.3), box = chest(mat), brass = glowMat({ life: false }), hook = mesh(level.prize ? prizeGeo(level.prize) : hookGeo(), brass), shine = halo(0xffb04a, 3, 0), rope = new Stuff(); group.add(s.mesh(mat), p.mesh(mat), way.group, box.group, hook, shine);
  for (const x of [-0.6, 0.6]) rope.add(new THREE.CylinderGeometry(0.03, 0.03, 12, 5).translate(x, 6.9, 0), 0xe0c08a, CLOTH); const cords = rope.mesh(mat); group.add(cords); const men = !guarded(level) ? [] : level.turn === 3 ? [guard(mat, 0)] : [guard(mat, 0), guard(mat, 1)]; if (men.length) group.add(...men.map(m => m.group));
  // What they throw: a few balls of glowing wick, each with its shine.
  const ball = new THREE.IcosahedronGeometry(WICK.r, 2), glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff9a3c).multiplyScalar(1.7), fog: false }), wicks = Array.from({ length: men.length ? 10 : 0 }, () => { const g = new THREE.Group(), h = halo(0xff8a3c, 1.5, 0.6); g.add(new THREE.Mesh(ball, glow), h); g.visible = false; group.add(g); return g; });
  SHELVES.forEach(([x0, x1, y], i) => lamps.set(i, (x0 + x1) / 2, y + 0.5, WALL + 1.7, 1.5, i % 2 ? pale : warm));
  return extras(group, (st, f) => {
    const h = st.house!, q = h.chest!, up = chestUp(q), open = q.had ? 1 : ease(q.open / CHEST.lid), out = q.open - CHEST.lid; way.update(1, h.push);
    box.group.position.set(CHEST_AT, up, -0.9); box.group.rotation.z = up > 0 ? 0.03 * Math.sin(f.time * 2.2) : 0; box.group.visible = up < 8.9; cords.position.set(CHEST_AT, up, -0.9); cords.visible = men.length > 0 && !q.had && up < 8.9; box.lid(open, q.had ? 0 : q.open ? 0.75 * clamp01(q.open * 3) : 0.14 + 0.05 * Math.sin(f.time * 2));
    // The hook comes up out of it, turns once, and goes to him.
    const rise = ease(out / 0.5), his = ease((q.open - 1.7) / 0.7); hook.visible = shine.visible = !q.had && q.open > 0 && his < 0.98; hook.position.set(CHEST_AT + (st.x - CHEST_AT) * his, 0.6 + 1.6 * rise + (st.y + 0.7 - 2.2) * his, -0.7 + 0.7 * his); hook.rotation.y = rise * 6.283 + 0.4 * Math.sin(f.time * 2); hook.scale.setScalar((0.4 + 0.8 * rise) * (1 - 0.8 * his)); shine.position.copy(hook.position); shine.material.opacity = 0.7 * rise * (1 - his);
    men.forEach((m, i) => { const g = q.guards[i]; m.group.visible = !!g && g.out < 1.4 && !q.had; if (!g) return; const fall = g.vy < -2 ? 0.06 : 0, sit = g.y ? 0 : 0.16 * Math.max(0, 1 - g.rest / 0.3), a = clamp01(1 - g.aim / 0.35); m.group.position.set(g.x, g.y, 0.02); m.group.scale.set(1 + sit, (1 - sit + fall) * (g.out && !g.flung ? Math.max(0.35, 1 - g.out * 5) : 1), 1 + sit); m.turn.rotation.y += (g.face * 0.95 - m.turn.rotation.y) * Math.min(1, f.dt * 8); m.group.rotation.z = g.out ? (g.flung || 0.4) * -g.out * 7 : g.face * 0.22 * a; });
    wicks.forEach((m, i) => { const w = q.wicks[i]; m.visible = !!w; if (w) { m.position.set(w.x, w.y, 0); m.scale.setScalar(Math.min(1, (WICK.lasts - w.t) * 3)); } });
    lamps.set(3, CHEST_AT, 1.4 + up, 0.6, q.had ? 0.3 : 0.5 + 2 * clamp01(q.open * 2) * (1 - his * 0.6), pale); for (let i = 0; i < 4; i++) { const w = q.wicks[i]; lamps.set(4 + i, w?.x ?? 0, w?.y ?? 0, 0.4, w ? 0.9 : 0, hot); }
  });
}
