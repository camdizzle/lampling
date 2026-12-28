/** Everything one stands on that is not the ship's own deck: yards, crow's nests, rungs, the three yards that rise, and the tarred tangle. Tops lie exactly at y + h. */
import * as THREE from 'three';
import { merge, rng } from '../art';
import type { Frame } from '../contracts';
import type { Glows } from '../scenery-kit';
import { clamp01, glowMat, gp, taper, type Mat } from '../props-kit';
import { level, type Solid } from '../level';
import { isGone, solidOffset, type GameEvent, type State } from '../sim';
import { Bag, C, DK, GOLD, Soup, V, at, ball, clamp, grain, h1, lantern, line, pick, ring, rod, shipMat, turned, type V3 } from './hauler-kit';
import { build } from './hauler-sails';

/** The walked board of a yard: cross planks with a pale, gold-shod front edge. */
function tread(s: Soup, x0: number, x1: number, y: number, zF: number, zB: number, seed: number, sway = 0) {
  const n = Math.round((x1 - x0) / 0.36), w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const g = new THREE.BoxGeometry(w - 0.025, 0.09, zF - zB); s.add(g, grain(pick([DK.tread, DK.tread, DK.spar], i * 3 + seed).clone().multiplyScalar(0.84 + 0.2 * h1(i + seed)), 'z', i), at(x0 + (i + 0.5) * w, y - 0.045, (zF + zB) / 2), { sway }); }
  rod(s, DK.gold, [x0, y - 0.05, zF + 0.02], [x1, y - 0.05, zF + 0.02], 0.055, 0.055, 7, GOLD, sway);
}
/** The night, furled and tied under a yard. */
function furl(s: Soup, x0: number, x1: number, y: number, z: number, r: number, seed: number) {
  const L = x1 - x0, g = new THREE.CylinderGeometry(1, 1, L, 14, Math.round(L * 7)); g.rotateZ(Math.PI / 2); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), u = (x / L + 0.5), e = Math.pow(Math.max(0, Math.sin(u * Math.PI)), 0.35), tie = Math.pow(Math.abs(Math.sin((x + L / 2) * 3.49)), 0.6), a = Math.atan2(P.getZ(i), P.getY(i)), k = r * (0.18 + 0.82 * e) * (0.68 + 0.36 * tie) * (1 + 0.10 * Math.sin(a * 5 + x * 2 + seed)); P.setY(i, P.getY(i) * k); P.setZ(i, P.getZ(i) * k); } g.computeVertexNormals();
  s.add(g, (X, Y, Z, o) => { o.copy(DK.clothDark).lerp(DK.cloth, clamp(0.45 + 0.35 * Math.sin(Math.atan2(Z - z, Y - y) * 5 + X * 2) + (Y - y), 0, 1)); }, at((x0 + x1) / 2, y, z)); for (let x = x0 + 0.9; x < x1 - 0.4; x += 0.9) ring(s, DK.gold, x, y, z, r * 0.74, 0.04, GOLD, 0, Math.PI / 2, 14, 5);
  for (let i = 0; i < L * 4; i++) { const x = x0 + 0.3 + h1(i + seed) * (L - 0.6), a = -0.6 + h1(i * 3 + seed) * 2.2; s.add(new THREE.OctahedronGeometry(0.028, 0), 0xdfe6ff, at(x, y + Math.cos(a) * r * 0.86, z + Math.sin(a) * r * 0.9), { k: 1.9 }); }
}
function yard(s: Soup, back: Soup, glows: Glows, x0: number, x1: number, y: number, seed: number, stand: { x: number; base: number; top: number } | null) {
  tread(s, x0, x1, y, 0.72, -0.5, seed); rod(s, grain(DK.spar, 'x', seed), [x0 + 0.05, y - 0.24, 0.05], [x1 - 0.05, y - 0.24, 0.05], 0.17, 0.17, 10); for (const [x, e] of [[x0, -1], [x1, 1]]) { ball(s, DK.gold, x, y - 0.24, 0.05, 0.215, GOLD, 1, 12); ring(s, DK.gold, x - e * 0.3, y - 0.24, 0.05, 0.19, 0.04, GOLD, 0, Math.PI / 2, 12, 5); }
  furl(s, x0 + 0.25, x1 - 0.25, y - 0.60, 0.06, 0.30, seed); if (!stand) return; const { x, base, top } = stand, z = -1.05; rod(back, grain(DK.mast, 'y', x), [x, base, z], [x, top, z], 0.27, 0.19, 10); for (let k = base + 1; k < top; k += 1.9) ring(back, DK.gold, x, k, z, 0.27 - 0.08 * ((k - base) / (top - base)), 0.045, GOLD, Math.PI / 2, 0, 14, 5);
  // the crutch that carries it, and the lifts from its ends to the mast
  turned(s, DK.gold, [[0.36, -0.1], [0.42, 0.02], [0.30, 0.14]], x, y - 0.32, z, 12, GOLD); rod(s, DK.gold, [x, y - 0.28, z], [x, y - 0.24, 0], 0.09, 0.09, 7, GOLD); for (const X of [x0 + 0.12, x1 - 0.12]) rod(s, DK.rope, [X, y - 0.05, -0.45], [x, Math.min(top - 0.2, y + 5.2), z], 0.026, 0.026, 4); const lx = seed % 2 ? x0 + 0.35 : x1 - 0.35; lantern(s, lx, y - 0.36, 0.42, 0.8, 0.5); glows.add(lx, y - 1.0, 0.6, 2.2, 0xffa040, 0.62, 0.2);
}
/** A round lookout on its mast. The rail stands only behind, so nothing hides who is in it. */
function nest(s: Soup, glows: Glows, x: number, y: number, R: number) {
  const z = -0.1, D = 0.86; tread(s, x - R + 0.16, x + R - 0.16, y, 0.5, -0.7, x); const g = new THREE.LatheGeometry([[R, -0.02], [R * 1.02, -0.12], [R * 0.96, -0.42], [R * 0.80, -0.72], [R * 0.48, -0.98], [0.2, -1.12]].map(([a, b]) => new THREE.Vector2(a, b)).reverse(), 22); s.add(g, (X, Y, _z, o) => o.copy(DK.cabin[Math.abs(Math.floor(Math.atan2(_z, X - x) * 4)) % 3]).multiplyScalar(0.8 + 0.3 * (Y - y + 1)), at(x, y, z, [1, 1, D]));
  s.add(new THREE.CircleGeometry(R, 22).rotateX(-Math.PI / 2), DK.spar, at(x, y - 0.03, z, [1, 1, D])); for (const [r, dy, t] of [[R, -0.05, 0.075], [R * 0.90, -0.55, 0.05], [0.3, -1.1, 0.07]]) s.add(new THREE.TorusGeometry(r, t, 7, 30), DK.gold, at(x, y + dy, z, [1, D, 1], Math.PI / 2), { k: GOLD }); ball(s, DK.gold, x, y - 1.25, z, 0.16, GOLD);
  s.add(new THREE.TorusGeometry(R * 0.96, 0.06, 7, 20, Math.PI), DK.gold, at(x, y + 0.92, z, [1, D, 1], -Math.PI / 2), { k: GOLD }); for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI; turned(s, DK.mastLight, [[0.05, 0], [0.075, 0.2], [0.04, 0.45], [0.05, 0.92]], x + Math.cos(a) * R * 0.96, y, z - Math.sin(a) * R * 0.96 * D, 6); }
  lantern(s, x - R * 0.72, y - 0.7, 0.35, 0.75, 0.35); glows.add(x - R * 0.72, y - 1.15, 0.5, 2, 0xffa040, 0.6, 0.2);
}
/** A plank on two ropes. */
function swing(x: number, w: number, high: number) { const s = new Soup(), h = w / 2; tread(s, -h, h, 0, 0.5, -0.5, x); for (const e of [-1, 1]) { rod(s, DK.spar, [e * (h - 0.16), -0.13, -0.55], [e * (h - 0.16), -0.13, 0.56], 0.055, 0.055, 6); for (const z of [-0.42, 0.44]) { rod(s, DK.rope, [e * (h - 0.16), -0.1, z], [e * (h - 0.16), high, z * 0.2], 0.032, 0.028, 5); ball(s, DK.rope, e * (h - 0.16), -0.2, z, 0.085, 0, 1, 7); } for (let k = 0; k < 3; k++) s.add(new THREE.ConeGeometry(0.05, 0.34, 5), [DK.coral, DK.saffron, DK.rose][k], at(e * (h - 0.16) + (k - 1) * 0.05, -0.42, 0.46, 1, Math.PI), { sway: 0.02 }); } return build(s); }
/** A yard on the deck lies a finger's width proud of it, or the two boards would flicker through each other. */
const LIE = 0.035;
function hoist(o: Solid) { const s = new Soup(), h = o.w / 2; tread(s, -h, h, 0, 0.98, -0.40, o.x); rod(s, grain(DK.spar, 'x', 3), [-h + 0.06, -0.26, 0.3], [h - 0.06, -0.26, 0.3], 0.19, 0.19, 10); furl(s, -h + 0.35, h - 0.35, -0.66, 0.3, 0.33, o.x);
  for (const e of [-1, 1]) { ball(s, DK.gold, e * h, -0.24, 0.3, 0.24, GOLD, 1, 12); for (const z of [-0.36, 0.86]) { rod(s, DK.rope, [e * (h - 0.22), -0.05, z], [e * (h - 0.9), 16, -3], 0.042, 0.036, 5); ring(s, DK.gold, e * (h - 0.22), 0.05, z, 0.11, 0.032, GOLD, 0, 0, 12, 5); } } for (let i = 0; i < 9; i++) { const x = -h + 0.7 + (i * (o.w - 1.4)) / 8; s.add(new THREE.LatheGeometry([[0.001, 0.13], [0.05, 0.1], [0.10, -0.04], [0.11, -0.07]].map(([a, b]) => new THREE.Vector2(a, b)), 9), DK.gold, at(x, -1.12 + (i % 2) * 0.06, 0.32), { k: GOLD, sway: 0.01 }); rod(s, DK.rope, [x, -0.9, 0.32], [x, -1.02, 0.32], 0.015, 0.015, 3); }
  // arrows let into the boards, which keep a little light even at night: this one goes up
  for (const e of [-1, 0, 1]) { const X = e * o.w * 0.32; for (const k of [0, 1]) for (const q of [-1, 1]) s.add(new THREE.BoxGeometry(0.46, 0.02, 0.11), C(0xffa23c), at(X + q * 0.15, 0.004, 0.42 + k * 0.24, 1, 0, q * 0.62), { k: 0.8 }); } return build(s); }

/** Tarred rope knotted into a wall. Its frayed ends smoulder, and it flies apart when he dashes through. */
function tangleGeo(h: number) {
  const r = rng(50), out: THREE.BufferGeometry[] = [], q = C(0), add = (g: THREE.BufferGeometry, mx: number, my: number, mz: number) => { const n = g.attributes.position.count, m = new Float32Array(n * 3), v = new Float32Array(n * 3), f = [(r() - 0.35) * 5, r() * 2.6, (r() - 0.3) * 3.2]; for (let i = 0; i < n; i++) { m.set([mx, my, mz], i * 3); v.set(f, i * 3); } g.setAttribute('mid', new THREE.BufferAttribute(m, 3)); g.setAttribute('fly', new THREE.BufferAttribute(v, 3)); out.push(g); };
  for (let k = 0; k < 11; k++) { const ph = k * 0.571, tw = (k % 2 ? -1 : 1) * (0.8 + r() * 0.9), R = 0.30 + 0.12 * r(), thick = 0.10 + 0.06 * r(), pts: THREE.Vector3[] = []; for (let i = 0; i <= 16; i++) { const u = i / 16, a = ph + u * h * tw + Math.sin(u * h * 1.9 + k * 2) * 1.2; pts.push(V(Math.cos(a) * R * (0.55 + 0.55 * r()), -h + thick + u * (h - thick * 2), Math.sin(a) * (R + 0.18))); } const cv = new THREE.CatmullRomCurve3(pts), CH = 12, p = V(0, 0, 0); for (let c = 0; c < CH; c++) { const sub: V3[] = []; for (let i = 0; i <= 5; i++) { cv.getPointAt(clamp01((c + i / 5) / CH), p); sub.push([p.x, p.y, p.z]); } add(gp(taper(sub, u => thick * (1 + 0.10 * Math.sin((c * 6 + u * 6) * 5)), 5, 6), (x, y, z, o) => o.set(0x4a3264).lerp(q.set(0x8a5a86), clamp01(0.5 + 0.5 * Math.sin((y * 9 + Math.atan2(z, x) * 2) * 3)))), sub[3][0], sub[3][1], sub[3][2]); } }
  for (let k = 0; k < 7; k++) { const y = -h + 0.45 + (k * (h - 0.8)) / 6, x = (r() - 0.5) * 0.3, z = 0.34 + 0.12 * r(), g = new THREE.TorusKnotGeometry(0.17, 0.062, 28, 5, 2, 3); g.rotateZ(r() * 3); g.translate(x, y, z); add(gp(g, (X, Y, _z, o) => o.set(0x5c3f78).lerp(q.set(0xa87098), clamp01(0.5 + 0.5 * Math.sin(X * 30 + Y * 30)))), x, y, z); }
  for (let k = 0; k < 34; k++) { const a = r() * 6.283, y = -h + 0.2 + r() * (h - 0.35), x = Math.cos(a) * 0.36, z = Math.sin(a) * 0.4 + 0.12, d: V3 = [x + Math.cos(a) * 0.20, Math.min(-0.05, y + 0.12 + r() * 0.12), z + Math.sin(a) * 0.2 + 0.05]; add(gp(taper([[x, y, z], [(x + d[0]) / 2, y - 0.02, (z + d[2]) / 2], d], u => 0.045 * (1 - 0.72 * u), 4, 4), (X, _y, Z, o) => o.set(0x5a3468).lerp(q.set(0xff5a86), clamp01((Math.hypot(X - x, Z - z) - 0.05) * 7)), (X, _y, Z) => (Math.hypot(X - x, Z - z) > 0.12 ? 2.3 : 0)), x, y, z); }
  return merge(out);
}

export class Rigging {
  group = new THREE.Group(); private lifts: { m: THREE.Mesh; o: Solid; i: number }[] = []; private rungs: { m: THREE.Mesh; o: Solid; i: number }[] = []; private walls: { m: THREE.Mesh; mat: Mat; i: number; t: number }[] = [];
  constructor(glows: Glows) {
    const b = new Bag(44), back = new Bag(44), mat = shipMat(), liftMat = shipMat({ min: 0.55 }), mesh = (g: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; this.group.add(o); return o; };
    const poles: Record<string, { x: number; base: number; top: number }> = { '33.9': { x: 36.1, base: 0, top: 13 }, '90.4': { x: 92.3, base: -8, top: 14 }, '102.6': { x: 104.8, base: 0, top: 13.5 }, '154.6': { x: 156.4, base: -8, top: 15 }, '166.6': { x: 168.5, base: -8, top: 17 }, '175.8': { x: 177.6, base: -8, top: 14.5 } };
    level.solids.forEach((o, i) => { const top = o.y + o.h, mid = o.x + o.w / 2; if (o.kind === 'hoist') { const m = mesh(hoist(o), liftMat); m.position.set(mid, top, 0); this.lifts.push({ m, o, i }); }
      else if (o.kind === 'bramble') { const wm = glowMat({ min: 0.7, burst: true }, { roughness: 0.9 }), m = mesh(tangleGeo(o.h), wm); m.position.set(mid, top, 0); m.frustumCulled = false; this.walls.push({ m, mat: wm, i, t: -1 }); }
      else if (o.kind === 'leaf' && o.wax === undefined) { if (o.x === 8) return; // the plank aboard belongs to the quay
        if (o.wake !== undefined) { const m = mesh(swing(o.x, o.w, 9), mat); m.position.set(mid, top, 0); m.visible = false; this.rungs.push({ m, o, i }); return; }
        const pole = poles[String(o.x)]; if (pole) yard(b.at(mid), back.at(mid), glows, o.x, o.x + o.w, top, i, pole); else if (top > 7) nest(b.at(mid), glows, mid, top, o.w / 2); else { const g = swing(o.x, o.w, 11); const m = mesh(g, mat); m.position.set(mid, top, 0); } } });
    // the mast of the first lookout
    rod(back.at(10.8), grain(DK.mast, 'y', 1), [10.8, 0, -1.05], [10.8, 14, -1.05], 0.25, 0.19, 10); for (let y = 0.9; y < 14; y += 1.9) ring(back.at(10.8), DK.gold, 10.8, y, -1.05, 0.25, 0.045, GOLD, Math.PI / 2, 0, 14, 5);
    line(back.at(10.8), DK.rope, [10.8, 13.6, -1.05], [6.2, 0.5, -3], 0.4, 0.03, 10); b.build(mat, this.group, true); back.build(shipMat({ haze: 0.10 }), this.group, true);
  }
  update(s: State, f: Frame, dt: number) {
    for (const { m, o, i } of this.lifts) { const p = solidOffset(o, s.t, 0, s.woke[o.lamp!]); m.position.y = (s.ride === i ? f.hy : o.y + o.h + p[1]) + LIE; }
    // a rung drops with the sail and is in its place the moment it can be stood on
    for (const { m, o, i } of this.rungs) { const w = s.blooms[o.wake!] ? s.woke[o.wake!] : 0, k = clamp((w - 0.9) / Math.max(0.01, o.after! - 0.9), 0, 1), on = !isGone(s, i); m.visible = on || k > 0; const swing = on ? Math.exp(-Math.max(0, w - o.after!) * 2.2) * Math.sin((w - o.after!) * 9) * 0.03 : 0; m.position.y = o.y + o.h + (on ? 0 : 9 * (1 - k * k)); m.rotation.z = swing * 0.4; }
    for (const w of this.walls) { const gone = s.brambles[w.i]; if (!gone) { w.t = -1; w.mat.burst.value = 0; w.m.visible = Math.abs(w.m.position.x - f.hx) < 26; } else { if (w.t < 0) w.t = 0; w.t += dt; w.mat.burst.value = Math.min(1, w.t / 0.75); w.m.visible = w.t < 0.75; } }
  }
  onEvent(_e: GameEvent) {}
  reset() { for (const w of this.walls) w.t = -1; }
}
