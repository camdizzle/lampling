/** Moving machinery of the Clockwork Nest: wheels that carry platforms, folding flaps, and the tickers. */
import * as THREE from 'three';
import type { Extras } from '../contracts';
import { lathe, merge, rng } from '../art';
import { level, type Solid } from '../level';
import { shutterPhase, solidOffset, type State } from '../sim';
import { METAL, clamp01, facet, glowMat, gp, mesh, smooth, taper } from '../props-kit';
import { cog } from './nest-kit';
import { createTickers } from './nest-ticker';

const TAU = Math.PI * 2, C = new THREE.Color(), O = new THREE.Object3D(), LACQ = 0xb23a4e, LACQ2 = 0x7d2747, GOLD = 0xd99a42, DEEP = 0x9a6228, BULB = 0xffb95c;
const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d); g.rotateZ(rz); g.translate(x, y, z); return g; };
const cyl = (r0: number, r1: number, h: number, n: number, x = 0, y = 0, z = 0, alongZ = false) => { const g = new THREE.CylinderGeometry(r0, r1, h, n); if (alongZ) g.rotateX(Math.PI / 2); g.translate(x, y, z); return g; };

// ---------------------------------------------------------------- wheels
/** Lacquered arms carry the platforms; a toothed ring and a hoop of bulbs tie them together. */
function wheelGeo(r: number, n: number, seed: number) {
  const out: THREE.BufferGeometry[] = [], big = r > 4, arms = n < 4 ? n * 2 : n, R = r * 0.62, teeth = Math.round(R * 11);
  out.push(gp(cog(R, teeth, { spokes: arms, thick: 0.22, rim: r * 0.09, hub: r * 0.17 }), (x, y, z, o) => { const q = Math.hypot(x, y); o.set(q > R * 0.8 ? GOLD : DEEP).multiplyScalar((z < 0 ? 0.65 : 1) * (0.9 + 0.12 * Math.sin(Math.atan2(y, x) * 5 + seed))); }, METAL * 0.8));
  for (let i = 0; i < arms; i++) { // arms, tapering outward, with a gold edge
    const a = (i / arms) * TAU, w0 = big ? 0.42 : 0.3, w1 = big ? 0.24 : 0.17, s = new THREE.Shape(); s.moveTo(r * 0.12, -w0 / 2); s.lineTo(r * 0.55, -w0 * 0.36); s.lineTo(r + 0.1, -w1 / 2); s.quadraticCurveTo(r + 0.26, 0, r + 0.1, w1 / 2); s.lineTo(r * 0.55, w0 * 0.36); s.lineTo(r * 0.12, w0 / 2); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 1, curveSegments: 4 }); g.translate(0, 0, 0.12); g.rotateZ(a); out.push(gp(g, (x, y, z, o) => { const q = Math.hypot(x, y) / r; o.set(LACQ).lerp(C.set(LACQ2), 0.7 - q * 0.6); if (z < 0.12) o.multiplyScalar(0.6); }));
    const t = box(r * 0.74, 0.035, 0.03, r * 0.6, 0, 0.255); t.rotateZ(a); out.push(gp(t, 0xf0bd62, METAL)); const boss = cyl(0.15, 0.17, 0.14, 14, r, 0, 0.27, true); boss.rotateZ(a); out.push(gp(boss, GOLD, METAL));
  }
  for (const [q, t] of [[r + 0.06, 0.055], [r - 0.2, 0.035]]) { const g = new THREE.TorusGeometry(q, t, 5, Math.round(r * 13)); g.translate(0, 0, 0.1); out.push(gp(g, GOLD, METAL)); }
  const nb = arms * (big ? 5 : 4); for (let i = 0; i < nb; i++) { if (i % (nb / arms) === 0) continue; const a = (i / nb) * TAU, g = new THREE.SphereGeometry(big ? 0.095 : 0.08, 9, 7); g.translate(Math.cos(a) * (r - 0.07), Math.sin(a) * (r - 0.07), 0.16); out.push(gp(g, BULB, 1.9)); const k = box(0.24, 0.05, 0.05, r - 0.07, 0, 0.09); k.rotateZ(a); out.push(gp(k, DEEP, METAL)); }
  // Hub: a turned boss with a small moth of gold on it.
  const h = lathe([[0.001, 0.46], [0.1, 0.45], [0.2, 0.36], [0.3, 0.33], [0.36, 0.22], [0.55, 0.2], [0.62, 0.1], [0.8, 0.08], [0.84, 0]], 26); h.rotateX(Math.PI / 2); h.scale(r * 0.26, r * 0.26, 1); h.translate(0, 0, 0.22); out.push(gp(h, (x, y, _z, o) => o.set(Math.hypot(x, y) > r * 0.15 ? LACQ : GOLD), (x, y) => (Math.hypot(x, y) > r * 0.15 ? 0 : METAL)));
  return merge(out);
}
/** Trestle legs hold the axle. */
function legsGeo(r: number, down: number) {
  const out: THREE.BufferGeometry[] = [], sp = r * 0.62, wood = (x: number, y: number, _z: number, o: THREE.Color) => { o.set(0x6b4038).multiplyScalar(0.75 + 0.35 * Math.abs(Math.sin(y * 1.7 + x * 3))); };
  for (const s of [-1, 1]) { const L = Math.hypot(sp, down), a = Math.atan2(-down, s * sp); out.push(gp(box(L, 0.34, 0.26, L / 2, 0, 0).rotateZ(a), wood)); }
  for (const k of [0.42, 0.78]) out.push(gp(box(sp * 2 * k + 0.3, 0.2, 0.18, 0, -down * k, 0.06), wood)); out.push(gp(cyl(0.34, 0.34, 0.5, 14, 0, 0, 0, true), DEEP, METAL)); return merge(out);
}
/** A small stage hung on its arm: boards, gilt edge, scalloped skirt, a lamp beneath. Top at y = 0. */
function trayGeo(w: number) {
  const out: THREE.BufferGeometry[] = [], n = Math.round(w / 0.3), D = 0.86;
  for (let i = 0; i < n; i++) { const b = new THREE.BoxGeometry(w / n - 0.016, 0.09, D * 2 - 0.12); b.translate(-w / 2 + (i + 0.5) * (w / n), -0.045, 0); out.push(gp(b, C.set([0xb87a4e, 0xa66a44, 0xc68a58][(i * 5) % 3]).clone(), 0.32)); }
  out.push(gp(box(w - 0.06, 0.16, D * 2 - 0.2, 0, -0.17, 0), 0x5a3038));
  for (const z of [-D, D]) out.push(gp(box(w + 0.06, 0.13, 0.07, 0, -0.068, z), 0xd09038, METAL * 0.65)); for (const x of [-w / 2, w / 2]) out.push(gp(box(0.07, 0.13, D * 2, x, -0.068, 0), 0xd09038, METAL * 0.65));
  out.push(gp(box(w - 0.04, 0.036, 0.03, 0, -0.03, D + 0.036), 0xffc070, 1.2));
  const m = Math.round(w / 0.4); for (let i = 0; i < m; i++) { const x = -w / 2 + (i + 0.5) * (w / m), g = new THREE.CircleGeometry((w / m) * 0.5, 9, Math.PI, Math.PI); g.scale(1, 1.15, 1); g.translate(x, -0.13, D + 0.02); out.push(gp(g, i % 2 ? LACQ : 0xe9c08a)); const b = new THREE.SphereGeometry(0.05, 8, 6); b.translate(x, -0.12 - (w / m) * 0.58, D + 0.02); out.push(gp(b, BULB, 1.6)); }
  const k = lathe([[0.001, -0.62], [0.05, -0.58], [0.035, -0.52], [0.16, -0.44], [0.3, -0.34], [0.44, -0.25], [0.46, -0.2]], 18); out.push(gp(k, GOLD, METAL)); const lamp = new THREE.SphereGeometry(0.09, 10, 8); lamp.translate(0, -0.7, 0); out.push(gp(lamp, BULB, 2.2));
  out.push(gp(cyl(0.09, 0.09, 0.9, 10, 0, -0.18, -1.1, true), GOLD, METAL)); return merge(out);
}
interface Wheel { m: THREE.Mesh; o: Solid }

// ---------------------------------------------------------------- flaps
/** Half of a trapdoor: hinge at the origin, reaching 1 unit along +x (scaled to fit). Top at y = 0. */
function flapGeo() {
  const out: THREE.BufferGeometry[] = [], D = 0.88;
  for (let i = 0; i < 4; i++) { const w = 0.965 / 4, b = new THREE.BoxGeometry(w - 0.014, 0.09, D * 2 - 0.16); b.translate(0.02 + (i + 0.5) * w, -0.045, 0); out.push(gp(b, [0xa4624a, 0x935540, 0xb06e50, 0x9a5b45][i], 0.55)); }
  out.push(gp(box(0.94, 0.05, D * 2 - 0.2, 0.5, -0.11, 0), 0x4c2c3a)); for (const z of [-D + 0.02, D - 0.02]) out.push(gp(box(0.985, 0.125, 0.09, 0.4925, -0.0635, z), 0xcf903a, METAL * 0.65)); out.push(gp(box(0.05, 0.12, D * 2, 0.965, -0.062, 0), 0xcf903a, METAL * 0.65));
  for (const z of [-0.52, 0, 0.52]) { out.push(gp(box(0.62, 0.03, 0.1, 0.33, -0.148, z), 0xc0853a, METAL)); const b = new THREE.SphereGeometry(0.045, 8, 6); b.translate(0.62, -0.15, z); out.push(gp(b, 0xcf903a, METAL * 0.65)); }
  out.push(gp(box(0.93, 0.04, 0.03, 0.49, -0.066, D + 0.068), 0xffb860, 1.35), gp(box(0.03, 0.02, D * 2 - 0.3, 0.93, 0.0, 0), 0xffb860, 0.8));
  for (const x of [0.2, 0.5, 0.8]) { const b = new THREE.SphereGeometry(0.038, 8, 6); b.translate(x, -0.065, D + 0.03); out.push(gp(b, 0xffc870, 2.2)); } return merge(out);
}
/** Rail, hinge posts, chains and a dial that shows how long the flaps will hold. `up`: how far the left and right chains may run before a floor stops them. */
function frameGeo(w: number, on: number, seed: number, up: [number, number]) {
  const out: THREE.BufferGeometry[] = [], h = w / 2 + 0.1, y = -0.1, zB = -1.2;
  out.push(gp(box(w + 0.5, 0.2, 0.18, 0, y - 0.02, zB), 0x5f3640), gp(box(w + 0.5, 0.035, 0.2, 0, y + 0.1, zB), 0xc88d3c, METAL));
  for (const s of [-1, 1]) {
    out.push(gp(cyl(0.05, 0.05, 2.05, 10, s * h, y + 0.03, -0.18, true), 0xd99a42, METAL)); for (const z of [-0.66, 0.18, 0.82]) out.push(gp(cyl(0.085, 0.085, 0.16, 12, s * h, y + 0.03, z, true), 0xb37530, METAL));
    out.push(gp(taper([[s * (h + 0.02), y, zB], [s * (h + 0.34), y - 0.16, zB], [s * (h + 0.3), y - 0.5, zB], [s * (h + 0.02), y - 0.52, zB], [s * (h - 0.02), y - 0.32, zB]], u => 0.055 * (1 - u * 0.5), 18, 6), 0xd99a42, METAL)); const b = new THREE.SphereGeometry(0.075, 10, 8); b.translate(s * h, y + 0.03, 0.92); out.push(gp(b, 0xffa858, 1.7));
    for (let i = 0; i < 31 && 0.2 + i * 0.29 < up[s < 0 ? 0 : 1]; i++) { const g = new THREE.TorusGeometry(0.1, 0.026, 3, 6); if (i % 2) g.rotateY(Math.PI / 2); g.scale(0.75, 1.15, 0.75); g.translate(s * (h + 0.02), y + 0.2 + i * 0.29, zB); out.push(gp(g, 0x7d5a58, METAL * 0.7)); }
  }
  for (const s of [-1, 1]) { const L = Math.min(21.1, up[s < 0 ? 0 : 1]) - 9.1; if (L > 0) out.push(gp(cyl(0.03, 0.03, L, 5, s * (h + 0.02), y + 9.1 + L / 2, zB), 0x7d5a58)); }
  const cy = y - 0.62, R = 0.4, disc = cyl(R, R, 0.08, 30, 0, cy, zB + 0.02, true); out.push(gp(disc, 0x3a2038)); const rim = new THREE.TorusGeometry(R, 0.055, 7, 30); rim.translate(0, cy, zB + 0.08); out.push(gp(rim, 0xd99a42, METAL));
  const pie = new THREE.CircleGeometry(R * 0.86, 30, Math.PI / 2 - on * TAU, on * TAU); pie.translate(0, cy, zB + 0.075); out.push(gp(pie, 0xffbe6a, 0.75)); const no = new THREE.CircleGeometry(R * 0.86, 20, Math.PI / 2, (1 - on) * TAU); no.translate(0, cy, zB + 0.075); out.push(gp(no, 0x8d2f4c, 0.25));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; out.push(gp(box(0.018, 0.06, 0.01, 0, R * 0.74, 0).rotateZ(a).translate(0, cy, zB + 0.082), 0x3a2038)); } void seed; return merge(out);
}
const handGeo = () => merge([gp(box(0.045, 0.34, 0.03, 0, 0.12, 0), 0x2a1830), gp(facet(new THREE.OctahedronGeometry(0.06)).translate(0, 0.27, 0.01), 0x2a1830), gp(cyl(0.06, 0.06, 0.06, 12, 0, 0, 0, true), 0xd99a42, METAL)]);
const DOWN = 1.72;
/** How far open the flaps are, 0..1, and how alarmed they look. Shut is dead level, exactly while they are solid. */
export function flapPose(o: Solid, t: number, out: { open: number; warn: number }) {
  const k = shutterPhase(o, t), P = o.period!, left = (o.on! - k) * P;
  if (left > 0) { out.warn = smooth(0.62, 0.1, left); out.open = 0; const back = k * P; if (back < 0.12) out.warn = 0.4 * (1 - back / 0.12); return out; }
  const gone = -left, back = (1 - k) * P, fall = clamp01(gone / 0.2), sw = gone > 0.2 ? 0.1 * Math.exp(-(gone - 0.2) * 5) * Math.sin((gone - 0.2) * 17) : 0; out.open = fall * fall + sw; out.warn = 0;
  if (back < 0.95 && back > 0.5) out.open -= 0.07 * Math.abs(Math.sin((0.95 - back) * 14)); // a twitch, then up they come
  if (back <= 0.5) { const u = 1 - back / 0.5; out.open = 1 - u * u * (3 - 2 * u); out.warn = u * 0.5; } return out;
}

export function createExtras(): Extras {
  const group = new THREE.Group(), warm = glowMat({ min: 0.5, rim: 0.12 }, { roughness: 0.92 }), flapMat = glowMat({ min: 0.55, rim: 0.05 }, { roughness: 1 }), R = rng(12);
  const wheels: Wheel[] = [], trays: { m: THREE.InstancedMesh; ids: number[] }[] = [], byW = new Map<string, number[]>(), seen = new Set<string>(), shutters: number[] = [];
  level.solids.forEach((o, i) => {
    if (o.kind === 'shutter') { shutters.push(i); const top = o.y + o.h, up = [o.x - 0.12, o.x + o.w + 0.12].map(x => level.solids.reduce((t, q) => (q.kind === 'ground' && q.y > top && x > q.x && x < q.x + q.w ? Math.min(t, q.y + 0.1 - top) : t), 99)) as [number, number];
      const m = mesh(frameGeo(o.w, o.on!, i, up), warm); m.position.set(o.x + o.w / 2, o.y + o.h, 0); group.add(m); }
    if (o.kind !== 'gear') return; const w = String(o.w); if (!byW.has(w)) byW.set(w, []); byW.get(w)!.push(i);
    const cx = o.x + o.w / 2, cy = o.y + o.h, key = `${cx.toFixed(2)},${cy.toFixed(2)}`; if (seen.has(key)) return; seen.add(key);
    const r = o.mx!, n = level.solids.filter(q => q.kind === 'gear' && Math.abs(q.x + q.w / 2 - cx) < 0.01 && Math.abs(q.y + q.h - cy) < 0.01).length;
    const m = mesh(wheelGeo(r, n, R() * 9), warm); m.position.set(cx, cy - 0.18, -1.62); group.add(m); wheels.push({ m, o });
    const under = level.solids.reduce((t, s) => (s.kind === 'ground' && s.x < cx - r * 0.5 && s.x + s.w > cx + r * 0.5 && s.y + s.h < cy ? Math.max(t, s.y + s.h) : t), -99), down = under > -90 ? cy - 0.18 - under : r + 7;
    const legs = mesh(legsGeo(r, down), warm); legs.position.set(cx, cy - 0.18, -2.05); group.add(legs);
  });
  for (const [w, ids] of byW) { const m = new THREE.InstancedMesh(trayGeo(+w), warm, ids.length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; group.add(m); trays.push({ m, ids }); }
  const flaps = new THREE.InstancedMesh(flapGeo(), flapMat, Math.max(1, shutters.length * 2)), hands = new THREE.InstancedMesh(handGeo(), warm, Math.max(1, shutters.length)); for (const m of [flaps, hands]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; group.add(m); } flaps.count = shutters.length * 2; hands.count = shutters.length;
  for (let i = 0; i < flaps.count; i++) flaps.setColorAt(i, C.set(0xffffff));
  // Counterweights: neighbouring ferries hang from one rope over two sheaves.
  const ropes: { m: THREE.Mesh; o: Solid }[] = [], sheaves: { m: THREE.Mesh; o: Solid; s: number }[] = [], fs = level.solids.filter(o => o.kind === 'ferry');
  if (fs.length === 2) {
    const yT = Math.max(...fs.map(o => o.y + o.h + o.my!)) + 9, xs = fs.map(o => o.x + o.w / 2), rG = gp(new THREE.CylinderGeometry(0.035, 0.035, 1, 6), 0xcbb08a), Rs = 0.75, sG = merge([gp(cog(Rs, 22, { spokes: 5, thick: 0.2 }), 0xc88d3c, METAL * 0.8), gp(new THREE.TorusGeometry(Rs * 0.86, 0.07, 6, 28).translate(0, 0, 0.1), LACQ), gp(new THREE.SphereGeometry(0.2, 12, 8).translate(0, 0, 0.08), GOLD, METAL)]);
    fs.forEach((o, i) => { const m = mesh(rG, warm); ropes.push({ m, o }); m.userData.top = yT; const w = mesh(sG, warm); w.position.set(xs[i] + (i ? -Rs : Rs), yT, -1.2); sheaves.push({ m: w, o, s: i ? 1 : -1 }); group.add(m, w); });
    const over = mesh(merge([gp(cyl(0.035, 0.035, xs[1] - xs[0] - Rs * 2, 6).rotateZ(Math.PI / 2).translate((xs[0] + xs[1]) / 2, yT + Rs, -1.2), 0xcbb08a), gp(box(xs[1] - xs[0] + 5, 0.5, 0.4, (xs[0] + xs[1]) / 2, yT, -1.75), 0x6b4038), gp(box(0.3, 7, 0.3, xs[0] - 1.6, yT + 3, -1.9), 0x5f3640), gp(box(0.3, 7, 0.3, xs[1] + 1.6, yT + 3, -1.9), 0x5f3640)]), warm); group.add(over);
  }
  const tick = createTickers(); group.add(tick.group); const pose = { open: 0, warn: 0 };
  return {
    group,
    update(s: State, f) {
      for (const w of wheels) { w.m.rotation.z = TAU * (s.t / w.o.period! + (w.o.phase ?? 0)); w.m.visible = Math.abs(w.m.position.x - f.hx) < 34; }
      for (const r of ropes) { const y = r.o.y + r.o.h + solidOffset(r.o, s.t)[1] + 5.15, T = r.m.userData.top as number; r.m.position.set(r.o.x + r.o.w / 2, (y + T) / 2, -1.2); r.m.scale.y = T - y; }
      for (const w of sheaves) w.m.rotation.z = (w.s * solidOffset(w.o, s.t)[1]) / 0.75;
      for (const t of trays) { t.ids.forEach((id, j) => { const o = level.solids[id], [x, y] = solidOffset(o, s.t); O.position.set(o.x + o.w / 2 + x, s.ride === id ? f.hy : o.y + o.h + y, 0); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.updateMatrix(); t.m.setMatrixAt(j, O.matrix); }); t.m.instanceMatrix.needsUpdate = true; }
      shutters.forEach((id, j) => {
        const o = level.solids[id], top = o.y + o.h, half = o.w / 2; flapPose(o, s.t, pose);
        // Rattle without leaving the level top: the shake sinks by a hair, never rises.
        const shake = pose.open === 0 ? pose.warn * 0.035 * Math.sin(s.t * 62 + j) : 0;
        for (const sd of [0, 1]) { O.position.set(sd ? o.x + o.w : o.x, top - Math.abs(shake) * 0.3, shake * 0.4); O.scale.set(half, 1, 1); O.rotation.set(0, sd ? Math.PI : 0, -(pose.open * DOWN + Math.abs(shake))); if (sd) { O.rotation.set(0, 0, 0); O.quaternion.setFromAxisAngle(AZ, pose.open * DOWN + Math.abs(shake)).multiply(HALF); } O.updateMatrix(); flaps.setMatrixAt(j * 2 + sd, O.matrix); flaps.setColorAt(j * 2 + sd, C.setRGB(1 + pose.warn * 0.5, 1 - pose.warn * 0.3, 1 - pose.warn * 0.25)); }
        O.position.set(o.x + half, top - 0.72, -1.08); O.scale.setScalar(1); O.rotation.set(0, 0, -shutterPhase(o, s.t) * TAU); O.updateMatrix(); hands.setMatrixAt(j, O.matrix);
      });
      flaps.instanceMatrix.needsUpdate = hands.instanceMatrix.needsUpdate = true; if (flaps.instanceColor) flaps.instanceColor.needsUpdate = true;
      tick.update(s, f);
    },
    onEvent(e) { tick.onEvent(e); }, reset() { tick.reset(); },
  };
}
const AZ = new THREE.Vector3(0, 0, 1), HALF = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);
