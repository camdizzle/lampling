/** The keepsake box and what else is kept in it. x runs along the box, its bottom is y = 0, he walks at z = 0, and it is cut open at z = 1.15. The walls and the four flaps of the lid are hinged, so that it can fold open. */
import * as THREE from 'three';
import { at } from '../actors-kit';
import { noise, rng } from '../art';
import { SPARE_TOPS } from '../levels/house-spare';
import { CARD, CLOTH, GRAIN_X, K, Lamps, PLAIN, Stuff, THREAD, clamp01, ease, mix, painting, paperStar, rbox, sheet, skin, spring, taper, type V3 } from './house-two-kit';

export const W = 14, H = 8.5, BACK = -5.2, FRONT = 1.15, CARD_AT: V3 = [3.1, 5.75, BACK + 0.16];
const LINING = 20, SIDE = 21, WAVES = 22, TISSUE = 24;
export const lamps = new Lamps(9), /** how far the seven places on the card are filled is told by their stars; this is how far the box is open */ OPEN = { uOpen: { value: 0 } };
export const boxMat = () => skin(lamps, { key: 'spare', uniforms: OPEN, skin: /* glsl */ `
  else if (k > 19.5 && k < 21.5) { vec2 p = k < 20.5 ? q.xy : vec2(q.z * 0.92 + 5.2, q.y); vec3 base = diffuseColor.rgb; vec2 c = p - vec2(k < 20.5 ? 7.4 : 0.0, 1.2); float r = length(c), a = atan(c.x, c.y), ring = abs(fract(r / 1.55) - 0.5) * 1.55, ray = abs(fract(a * 24.0 / 6.28318) - 0.5) * r * 0.2618;
    float dash = step(0.38, fract(a * r * 1.6)), l = smoothstep(0.030, 0.012, abs(ring - 0.775)) * dash + 0.55 * smoothstep(0.022, 0.008, ray) * step(1.4, r); vec2 w = p * 1.25, id = floor(w); vec2 o = fract(w) - 0.5 - 0.7 * (vec2(h21(id), h21(id + 7.0)) - 0.5); float dot0 = smoothstep(0.075, 0.045, length(o) / (0.45 + h21(id + 3.0))) * step(0.45, h21(id + 11.0));
    base *= 0.80 + 0.30 * vn(p * 0.55) + 0.16 * vn(p * vec2(1.5, 24.0)); diffuseColor.rgb = mix(base, vec3(0.86, 0.62, 0.34), clamp(l * 0.30 + dot0 * 0.62, 0.0, 1.0)); diffuseColor.rgb *= 0.70 + 0.30 * smoothstep(0.0, 1.6, q.y); }
  else if (k > 21.5 && k < 23.5) { vec2 p = k < 22.5 ? vec2(q.x + q.z, (q.y + 0.9) / 0.88) : vec2(q.y, (q.x + q.z * 0.4 + 0.5) * 2.2); float e = 0.5 + 0.33 * sin(p.x * 9.0), d = min(abs(p.y - e) * 0.88 * inversesqrt(1.0 + 7.0 * pow(cos(p.x * 9.0), 2.0)), min(abs(p.y - 0.05), abs(p.y - 0.95))); if (k > 22.5) d = 0.0; float lip = smoothstep(0.075, 0.045, d); diffuseColor.rgb *= mix(0.17, 1.0, lip) * (0.85 + 0.25 * vn(p * vec2(4.0, 20.0))); }
  else if (k == 24.0) { diffuseColor.rgb *= 0.86 + 0.18 * vn(q.xz * 1.4) + 0.08 * vn(q.xz * 9.0); }` });

const NAVY = 0x33288a, KRAFT = 0xd9ab7a, CREAM = 0xfff0d2;
/** One wall or flap: lined inside, plain cardboard outside, its two long edges cut. */
function wall(s: Stuff, w: number, h: number, out: 1 | -1, k: number) {
  s.add(sheet(24, 14, (u, v) => [w * u, h * v, 0.0]), (x, y, _z, c) => c.set(NAVY).lerp(K(0x4a2f96), 0.5 * noise(x * 0.3, y * 0.3)).multiplyScalar(0.9), k); s.add(sheet(12, 8, (u, v) => [w * u, h * v, 0.2 * out]), KRAFT, CARD);
  for (const [x0, y0, x1, y1] of [[0, h, w, h], [0, 0, 0, h], [w, 0, w, h]]) s.add(sheet(20, 1, (u, v) => [mix(x0, x1, u), mix(y0, y1, u), 0.2 * out * v]), 0xeac08f, CARD);
}
export interface Box { group: THREE.Group; /** 0 shut, 1 open: the lid first, then the walls. */ open(k: number): void }
export function box(mat: THREE.Material): Box {
  const group = new THREE.Group(), hinge = (parent: THREE.Object3D, x: number, y: number, z: number, f: (s: Stuff) => void) => { const g = new THREE.Group(), s = new Stuff(); g.position.set(x, y, z); f(s); const m = s.mesh(mat); g.add(m); parent.add(g); return g; };
  const back = hinge(group, 0, 0, BACK, s => wall(s, W, H, -1, LINING)), lid = hinge(back, 0, H - 0.06, 0.02, s => wall(s, W, 3.1, -1, LINING));
  const D = FRONT - BACK, side = (x: number, dir: 1 | -1) => {
    const turn = new THREE.Group(); turn.position.set(x, 0, 0); group.add(turn); const w = hinge(turn, 0, 0, 0, s => { s.within(0, 0, FRONT, () => wall(s, D, H, dir === 1 ? -1 : 1, SIDE), Math.PI / 2); });
    // The cut edge towards us shows what the box is made of.
    const e = new Stuff(); e.add(sheet(1, 40, (u, v) => [dir * -0.34 * u, H * v, FRONT + 0.01]), KRAFT, CARD); for (let i = 0; i < 34; i++) { const y = (H * (i + 0.5)) / 34; e.add(new THREE.CircleGeometry(0.075, 8, 0, 7).scale(1.35, 1, 1).translate(dir * -0.17, y, FRONT + 0.02), 0x5a3a3a); } w.add(e.mesh(mat));
    const flap = hinge(turn, 0, H, 0, s => { s.within(0, 0, FRONT, () => wall(s, D, W / 2 - 0.02, dir === 1 ? -1 : 1, SIDE), Math.PI / 2); }); return { turn, flap, dir };
  }, left = side(0, 1), right = side(W, -1);
  return { group, open(k) {
    const f1 = spring((k - 0.02) / 0.42), f2 = spring((k - 0.16) / 0.42), w1 = ease((k - 0.42) / 0.26), w2 = ease((k - 0.50) / 0.26), bump = (v: number, t: number) => v + 0.05 * Math.sin(clamp01((k - t) / 0.2) * Math.PI);
    for (const o of [left, right]) { o.flap.rotation.z = o.dir * mix(-Math.PI / 2, 0.75, f1); o.turn.rotation.z = o.dir * (Math.PI / 2 - 0.02) * (w1 >= 1 ? 2 - bump(1, 0.68) : w1); }
    lid.rotation.x = mix(Math.PI / 2 - 0.02, -0.6, f2); back.rotation.x = -(Math.PI / 2 - 0.02) * (w2 >= 1 ? 2 - bump(1, 0.76) : w2);
  } };
}
/** The bottom of the box: tissue paper over cardboard, cut open at the front. */
function bottom(s: Stuff) {
  s.add(sheet(150, 1, (u, v) => [-0.35 + (W + 0.7) * u, -0.9 * (1 - v), FRONT]), KRAFT, WAVES); s.add(sheet(40, 2, (u, v) => [-0.35 + (W + 0.7) * u, 0, FRONT + 0.03 - 0.3 * v]), 0xeac08f, CARD); s.add(rbox(W / 2, -0.96, BACK / 2 + 0.4, W + 0.7, 0.08, FRONT - BACK, 0.02), KRAFT, CARD);
  const g = sheet(64, 26, (u, v) => { const z = FRONT - 0.18 + (BACK - FRONT + 0.3) * v, x = 0.06 + (W - 0.12) * u, far = clamp01((-0.8 - z) / 2.5), e = Math.min(u, 1 - u) * W; return [x, 0.012 + (0.012 + 0.34 * far) * noise(x * 1.15, z * 1.4) * (0.55 + 0.6 * noise(x * 4.1, z * 4.3)) + 0.5 * far * Math.exp(-e * 2), z]; }).toNonIndexed(); g.computeVertexNormals();
  s.add(g, (x, _y, z, c) => c.set(0xd8c4ea).lerp(K(0xf0b8c4), 0.55 * noise(x * 0.35 + 4, z * 0.4)).multiplyScalar(0.92), TISSUE);
}
/** A reel of thread, standing: two wooden discs and the thread wound between them. */
function reel(s: Stuff, x: number, z: number, y: number, h: number, r: number, thread: number, wood = 0xe0a868) {
  const lip = 0.17, cyl = (yy: number, hh: number, rr: number) => { const p = [[0, 0], [rr - 0.05, 0], [rr, 0.05], [rr, hh - 0.05], [rr - 0.05, hh], [0, hh]].map(([a, b]) => new THREE.Vector2(a, b)); s.add(new THREE.LatheGeometry(p, 40).translate(x, yy, z), (a, b, c, o) => { o.set(wood).multiplyScalar(0.86 + 0.14 * Math.sin(Math.hypot(a - x, c - z) * 38)); if (b < yy + 0.02) o.multiplyScalar(0.6); }, GRAIN_X); };
  cyl(y, lip, r); cyl(y + h - lip, lip, r); const b = h - lip * 2, n = 14; s.add(new THREE.LatheGeometry(Array.from({ length: n + 1 }, (_, i) => new THREE.Vector2(r * (0.80 + 0.10 * Math.pow(Math.sin((i / n) * Math.PI), 0.6)), (b * i) / n)), 44).translate(x, y + lip, z), thread, THREAD);
}
function button(s: Stuff, x: number, y: number, z: number, r: number, c: number, rx: number, ry: number, rz = 0) { s.within(x, y, z, () => { const o = new THREE.Shape(); o.absarc(0, 0, r, 0, Math.PI * 2); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, h = new THREE.Path(); h.absarc(Math.cos(a) * r * 0.24, Math.sin(a) * r * 0.24, r * 0.105, 0, Math.PI * 2); o.holes.push(h); }
  s.add(new THREE.ExtrudeGeometry(o, { depth: r * 0.10, bevelEnabled: true, bevelSize: r * 0.03, bevelThickness: r * 0.03, bevelSegments: 2, curveSegments: 30 }), (a, b, _z, q) => q.set(c).multiplyScalar(Math.hypot(a, b) > r * 0.78 ? 1.12 : 0.9)); s.add(at(new THREE.TorusGeometry(r * 0.90, r * 0.10, 8, 40), 0, 0, r * 0.10), c); }, ry, 1, rz, rx); }
function thimble(s: Stuff, x: number, z: number, h: number) { s.add(new THREE.LatheGeometry([[0, h], [0.30, h * 0.985], [0.42, h * 0.90], [0.47, h * 0.72], [0.60, h * 0.10], [0.66, h * 0.08], [0.66, 0], [0.60, 0]].map(([a, b]) => new THREE.Vector2(a * h * 0.72, b)), 36).translate(x, 0, z), (a, y, c, o) => { const d = Math.sin(y * 24) * Math.sin(Math.atan2(c - z, a - x) * 22); o.set(0xf2c572).multiplyScalar(y > h * 0.14 && d > 0.45 ? 0.5 : 1); }, PLAIN, -0.9); }
/** A flat ribbon along a path, standing on its edge or lying. */
const ribbon = (s: Stuff, f: (u: number) => V3, wide: (u: number) => V3, n: number, c: (u: number, v: number) => number) => { const g = sheet(n, 3, (u, v) => { const p = f(u), w = wide(u), k = v - 0.5; return [p[0] + w[0] * k, p[1] + w[1] * k, p[2] + w[2] * k]; }), uv: number[] = []; for (let j = 0; j <= 3; j++) for (let i = 0; i <= n; i++) uv.push(i / n, j / 3); let i = 0; const q = g.toNonIndexed(), idx = g.index!; s.add(q, (_x, _y, _z, o) => { const v = idx.getX(i++); o.set(c(uv[v * 2], uv[v * 2 + 1])); }, CLOTH); };

export function things(s: Stuff) {
  bottom(s); const [tin, spool, pile] = SPARE_TOPS, mid = (t: [number, number, number]) => (t[0] + t[1]) / 2, z0 = -0.12;
  // A round tin for the first step: enamel, with a gold band and small stars round it.
  { const x = mid(tin), r = 1.0; s.add(new THREE.LatheGeometry([[0, 0], [r - 0.04, 0], [r, 0.04], [r, 0.62], [r - 0.02, 0.64]].map(([a, b]) => new THREE.Vector2(a, b)), 48).translate(x, 0, z0), (_a, y, _c, o) => o.set(0xe0574f).multiplyScalar(0.72 + 0.4 * clamp01(y / 0.6)), PLAIN, -0.12);
    s.add(new THREE.LatheGeometry([[r + 0.04, 0.60], [r + 0.05, 0.64], [r + 0.05, 0.94], [r, 1.0], [r * 0.86, 1.0], [r * 0.84, 0.975], [0, 0.975]].map(([a, b]) => new THREE.Vector2(a, b)), 48).translate(x, 0, z0), (a, y, c, o) => { o.set(0xf0675a); const d = Math.hypot(a - x, c - z0); if (y > 0.96 && d < 0.8) o.set(CREAM); if (y < 0.66) o.set(0xf6c66a); }, PLAIN, -0.12); s.add(new THREE.CircleGeometry(r * 0.85, 40).rotateX(-Math.PI / 2).translate(x, 0.982, z0), CREAM); s.add(new THREE.RingGeometry(r * 0.60, r * 0.66, 40).rotateX(-Math.PI / 2).translate(x, 0.988, z0), 0xf0675a);
    for (let i = 0; i < 9; i++) { const a = -1.5 + i * 0.375; s.within(x + Math.sin(a) * (r + 0.012), 0.33, z0 + Math.cos(a) * (r + 0.012), () => s.add(paperStar(0.12, 0.1), 0xffdf96, PLAIN, 0.05), a); } }
  reel(s, mid(spool), z0, 0, 2, 0.98, 0x3f49c8); s.add(taper([[mid(spool) - 0.6, 0.6, 0.62], [mid(spool) - 1.3, 0.25, 0.75], [mid(spool) - 2.0, 0.03, 0.55], [mid(spool) - 2.7, 0.03, 0.85]], () => 0.026, 30, 5), 0x5a66e8, PLAIN);
  // Three small boxes tied up with a ribbon.
  { const x = mid(pile), tones = [0x2f8f8c, 0xf3e2c0, 0x8a5fc4]; for (let i = 0; i < 3; i++) s.within(x + [0.03, -0.05, 0][i], i * 1.0, z0 - 0.05, () => { const w = 2.16 - i * 0.02; s.add(rbox(0, 0, 0, w - 0.08, 0.72, 1.86, 0.03, 1), (_a, y, _c, o) => o.set(tones[i]).multiplyScalar(0.66 + 0.36 * clamp01(y / 0.7)), CARD); s.add(rbox(0, 0.62, 0, w, 0.38, 1.94, 0.03, 1), tones[i], CARD); s.add(rbox(0.04, 0.16, 0.945, 0.74, 0.34, 0.02, 0.01, 1), i === 1 ? 0xf6c66a : CREAM, CARD); for (let k = 0; k < 2; k++) s.add(rbox(0.04 - 0.05 * k, 0.36 - 0.1 * k, 0.958, 0.5 - 0.1 * k, 0.022, 0.01, 0.004, 1), 0x3a2f6a); }, [0.03, -0.05, 0.02][i]);
    for (const dx of [-0.72]) { s.add(rbox(x + dx, 0, z0 - 0.05, 0.2, 3.012, 1.99, 0.012, 1), 0xe0574f, CLOTH); } for (const e of [1, -1]) s.add(taper([[x - 0.72, 3.03, 0.25], [x - 0.72 + 0.34 * e, 3.16, 0.28], [x - 0.72 + 0.46 * e, 3.05, 0.3], [x - 0.72 + 0.1 * e, 3.03, 0.27]], () => 0.045, 16, 6), 0xf0675a, CLOTH); }
  // Leaning at the back: buttons, a thimble, a pencil stub, a roll of ribbon let loose.
  button(s, 6.3, 1.02, -3.55, 1.0, 0x28a3a0, -0.24, 0.12); button(s, 7.75, 0.62, -3.2, 0.62, 0xf6b84a, -0.3, -0.2, 0.4); button(s, 9.9, 1.35, -4.1, 1.32, 0xe0574f, -0.2, -0.12, 0.2); button(s, 1.9, 0.05, -3.1, 0.55, 0x8a5fc4, -1.45, 0, 0.3);
  thimble(s, 12.95, -3.1, 1.9); reel(s, 4.35, -3.7, 0, 1.5, 0.72, 0xe88a3a); reel(s, 4.4, -3.75, 1.5, 0.95, 0.56, 0xf3e2c0, 0xc98a52);
  const T = 7.5; ribbon(s, u => { const a = u * T * Math.PI, r = 0.12 + 0.085 * a / Math.PI; return u < 0.8 ? [11.55 + Math.cos(a) * r, 0.70 + Math.sin(a) * r, -3.35] : [mix(11.55 + 0.63, 8.6, (u - 0.8) / 0.2), 0.12 + 0.18 * Math.abs(Math.sin(u * 60)) * (1 - (u - 0.8) * 4), -2.7 + 0.35 * Math.sin(u * 44)]; }, () => [0, 0, 0.6], 200, (_u, v) => (v > 0.2 && v < 0.8 ? 0xf0675a : 0xffd98a));
  // Pinned to the lid's edge: a garland of folded moons and stars.
  // The book at the right end keeps standing when all the rest folds open.
  s.within(W - 0.36, 0, -0.75, () => { s.add(rbox(0, 0.05, 0, 0.56, 3.7, 3.1, 0.03, 1), 0xf6e8c8, GRAIN_Z0); for (const e of [-1, 1]) s.add(rbox(0.31 * e, 0, 0, 0.09, 3.8, 3.24, 0.04, 1), 0x1f6f7c, CLOTH); s.add(rbox(0, 0, 1.6, 0.7, 3.8, 0.09, 0.04, 2), 0x1f6f7c, CLOTH); for (const y of [0.35, 0.5, 3.2, 3.35]) s.add(rbox(0, y, 1.615, 0.72, 0.05, 0.09, 0.01, 1), 0xf6c66a, PLAIN, -0.6); s.within(0, 2.05, 1.66, () => s.add(paperStar(0.2, 0.2), 0xf6c66a, PLAIN, 0.12)); });
}
const GRAIN_Z0 = GRAIN_X;
/** Things pinned to the back wall, which go down with it. */
export function pinned(s: Stuff) {
  const z = 0.1, line: V3[] = Array.from({ length: 21 }, (_, i) => [0.4 + 13.2 * (i / 20), 7.75 - 0.75 * Math.sin((i / 20) * Math.PI * 3) ** 2, z + 0.06]); s.add(taper(line, () => 0.02, 90, 5), 0xf6c66a);
  const R = rng(5); for (let i = 1; i < 20; i++) { const [x, y] = line[i], c = [0xffd98a, 0xf08a7a, 0xb79af0, 0x8fd6e0][i % 4]; s.within(x, y - 0.24, z + 0.1, () => { if (i % 3 === 1) { const m = new THREE.Shape(); m.absarc(0, 0, 0.24, 0.6, 5.3, false); m.absarc(0.12, 0.02, 0.19, 5.0, 0.9, true); s.add(new THREE.ExtrudeGeometry(m, { depth: 0.03, bevelEnabled: false, curveSegments: 12 }), c, CARD, 0.04); } else s.add(paperStar(i % 3 ? 0.17 : 0.23, 0.25), c, CARD, 0.04); }, 0, 1, R() * 0.8 - 0.4); }
  for (const [x, y] of [[0.4, 7.75], [4.8, 7.75], [9.2, 7.75], [13.6, 7.75], [CARD_AT[0], CARD_AT[1] + 0.98], [10.4, 6.72], [6.62, 6.3], [12.6, 5.6]]) { s.add(at(new THREE.SphereGeometry(0.1, 12, 9), x, y, z + 0.16), 0xe0574f, PLAIN, -0.1); }
  // A needle, stuck in twice, with gold thread through it.
  s.add(taper([[6.0, 3.0, z + 0.06], [7.2, 3.62, z + 0.2], [8.5, 4.3, z + 0.06]], u => 0.045 * (1 - u * 0.75), 20, 6), 0xdfe6ff, PLAIN, -0.95); s.add(taper([[6.05, 3.02, z + 0.1], [5.5, 2.5, z + 0.12], [5.9, 1.9, z + 0.12], [5.2, 1.5, z + 0.14], [5.4, 0.6, z + 0.2]], () => 0.024, 40, 5), 0xf6c66a);
}
const S = 1024;
/** Everything printed or written: the card the seven were kept on, a postcard, a ticket, the label of the matchbox. */
const prints = () => painting(S, S, g => {
  const star = (x: number, y: number, r: number, inner = 0.5) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * inner : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }, paper = (x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(x, y, w, h); for (let i = 0; i < w * h / 260; i++) { g.fillStyle = `rgba(120,80,60,${0.03 + 0.05 * Math.random()})`; g.fillRect(x + Math.random() * w, y + Math.random() * h, 1 + Math.random() * 9, 1); } }, text = (t: string, x: number, y: number, size: number, c = '#2a2360', font = 'Salsa') => { g.fillStyle = c; g.font = `${size}px ${font}, cursive`; g.textAlign = 'center'; g.fillText(t, x, y); };
  // 0,0 512x336: the card
  paper(0, 0, 512, 336, '#fbeccb'); g.strokeStyle = '#c96a5a'; g.lineWidth = 5; g.strokeRect(14, 14, 484, 308); g.lineWidth = 1.5; g.strokeRect(24, 24, 464, 288); text('Spare Stars', 256, 78, 50, '#2a2360', 'Kavoon'); text('would not stay down', 256, 304, 25);
  PLACES.forEach(([x, y]) => { star(x, y, 33); g.fillStyle = '#e6cfa4'; g.fill(); g.setLineDash([5, 5]); g.strokeStyle = '#8a6a58'; g.lineWidth = 2.5; g.stroke(); g.setLineDash([]); });
  // 512,0 512x352: a postcard of the white land with one night in it
  paper(512, 0, 512, 352, '#fff8ea'); { const x = 534, y = 22, w = 468, h = 308; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); const k = g.createLinearGradient(0, y, 0, y + h); k.addColorStop(0, '#ffcf7a'); k.addColorStop(0.6, '#ffe9c0'); g.fillStyle = k; g.fillRect(x, y, w, h); g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(x + 360, y + 70, 44, 0, 7); g.fill(); ['#dfe0ee', '#eee9e4', '#fffaf0'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + h); for (let q = 0; q <= w; q += 6) g.lineTo(x + q, y + 170 + i * 36 + 16 * Math.sin(q * 0.013 * (i + 1) + i * 2)); g.lineTo(x + w, y + h); g.fill(); });
    g.fillStyle = '#f08a5a'; g.beginPath(); g.arc(x + 170, y + 196, 96, 0, 7); g.fill(); g.fillStyle = '#1b1650'; g.beginPath(); g.arc(x + 170, y + 196, 90, 0, 7); g.fill(); g.fillStyle = '#ffe6a4'; for (const [a, b, r] of [[-40, -30, 8], [20, -55, 6], [48, 0, 9], [-12, 14, 6], [-55, 22, 5], [16, 48, 7]]) { star(x + 170 + a, y + 196 + b, r); g.fill(); } g.restore(); g.strokeStyle = '#c9b48a'; g.lineWidth = 2; g.strokeRect(x, y, w, h); }
  // 0,352 512x224: a ticket
  paper(0, 352, 512, 224, '#f7c9b0'); g.strokeStyle = '#b0483e'; g.lineWidth = 4; g.strokeRect(16, 368, 480, 192); g.setLineDash([9, 8]); g.beginPath(); g.moveTo(384, 368); g.lineTo(384, 560); g.stroke(); g.setLineDash([]); text('Good for', 200, 432, 38, '#7a2f3a'); text('One Night', 200, 494, 60, '#7a2f3a', 'Kavoon'); text('any night', 200, 536, 28, '#7a2f3a'); star(440, 464, 38); g.fillStyle = '#b0483e'; g.fill();
  // 512,352 512x224: the label on the matchbox
  g.fillStyle = '#231a5e'; g.fillRect(512, 352, 512, 224); g.strokeStyle = '#f6c66a'; g.lineWidth = 6; g.strokeRect(526, 366, 484, 196); g.fillStyle = '#ffd98a'; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; g.beginPath(); g.moveTo(640 + Math.cos(a - 0.07) * 58, 464 + Math.sin(a - 0.07) * 58); g.lineTo(640 + Math.cos(a) * (i % 2 ? 78 : 92), 464 + Math.sin(a) * (i % 2 ? 78 : 92)); g.lineTo(640 + Math.cos(a + 0.07) * 58, 464 + Math.sin(a + 0.07) * 58); g.fill(); } star(640, 464, 50); g.fill(); text('Seven', 868, 442, 50, '#ffd98a', 'Kavoon'); text('spare ones', 868, 492, 38, '#ffe9c0'); text('do not shake', 868, 536, 26, '#b9a8ea');
  // 0,592 256x320: a stamp
  g.fillStyle = '#fff4dc'; g.fillRect(0, 592, 256, 320); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i <= 10; i++) for (const y of [592, 912]) { g.beginPath(); g.arc(i * 25.6, y, 8, 0, 7); g.fill(); } for (let i = 0; i <= 12; i++) for (const x of [0, 256]) { g.beginPath(); g.arc(x, 592 + i * 26.7, 8, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over'; g.fillStyle = '#2f7f94'; g.fillRect(24, 616, 208, 272); g.fillStyle = '#ffe6a4'; g.beginPath(); g.arc(128, 736, 66, 0.5, 5.2); g.arc(156, 728, 50, 4.9, 0.75, true); g.fill(); star(172, 700, 15); g.fill(); text('late post', 128, 866, 30, '#ffe6a4');
});
/** Where the seven were sewn on, on the card, in its own pixels. */
const PLACES: [number, number][] = [[106, 142], [206, 142], [306, 142], [406, 142], [156, 228], [256, 228], [356, 228]];
/** The same on the wall. */
export const placeAt = (i: number): V3 => { const [x, y] = PLACES[i], w = 2.75; return [CARD_AT[0] + (x / 512 - 0.5) * w, CARD_AT[1] - ((y - 168) / 512) * w, 0.2]; };
/** Prints on paper, each a sheet of its own on the wall. */
export function sheets(lampsMat: Lamps) {
  const map = prints(), P: number[] = [], U: number[] = [], C: number[] = [], A: number[] = [], put = (px: number, py: number, pw: number, ph: number, x: number, y: number, z: number, w: number, rz: number, curl = 0.05) => { const h = (w * ph) / pw, n = 6; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const u = (i + a) / n, v = (j + b) / n, X = (u - 0.5) * w, Y = (v - 0.5) * h; P.push(x + X * Math.cos(rz) - Y * Math.sin(rz), y + X * Math.sin(rz) + Y * Math.cos(rz), z + curl * (4 * (u - 0.5) ** 2 + 3 * (0.5 - Math.min(0.5, v)) ** 2)); U.push((px + pw * u) / S, 1 - (py + ph * (1 - v)) / S); C.push(1, 1, 1); A.push(0, 0); } };
  put(0, 0, 512, 336, CARD_AT[0], CARD_AT[1], 0.12, 2.75, 0); put(512, 0, 512, 352, 10.4, 5.85, 0.12, 2.5, -0.07); put(0, 352, 512, 224, 6.7, 5.95, 0.12, 1.7, 0.1); put(0, 592, 256, 320, 12.6, 5.2, 0.12, 0.85, 0.12);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(A, 2)); g.computeVertexNormals();
  const mat = skin(lampsMat, { key: 'sheets' }, { map, alphaTest: 0.5 }), m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true;
  /** The label for the matchbox, lying on its lid. */
  const lg = new THREE.PlaneGeometry(1.5, 0.66); const uv = lg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (512 + 512 * uv.getX(i)) / S, 1 - (352 + 224 * (1 - uv.getY(i))) / S); lg.setAttribute('color', new THREE.Float32BufferAttribute(Array(uv.count * 3).fill(1), 3)); lg.setAttribute('aK', new THREE.Float32BufferAttribute(Array(uv.count * 2).fill(0), 2)); return { wall: m, label: new THREE.Mesh(lg, mat) };
}
/** Where the matchbox stands, and how big it is. */
export const MATCH = { x: 3.15, z: -1.75, w: 1.9, h: 0.72, d: 1.15 };
export function matchbox(mat: THREE.Material, label: THREE.Mesh) {
  const group = new THREE.Group(), drawer = new THREE.Group(), { w, h, d } = MATCH, a = new Stuff(), b = new Stuff(); group.position.set(MATCH.x, 0.03, MATCH.z); group.rotation.y = -0.16; const t = 0.04;
  a.add(rbox(0, 0, 0, w, t, d, 0.01), 0x2d2370, CARD); a.add(rbox(0, h - t, 0, w, t, d, 0.01), 0x2d2370, CARD); a.add(rbox(0, 0, -d / 2, w, h, t, 0.01), 0x2d2370, CARD); a.add(rbox(0, 0, d / 2, w, h, t, 0.01), 0x2d2370, CARD);
  b.add(rbox(0, t, 0, w - 0.02, 0.03, d - 0.1, 0.01), 0xfff0d2, CARD); for (const e of [-1, 1]) { b.add(rbox(0, t, e * (d / 2 - 0.06), w - 0.02, h - 0.12, 0.03, 0.01), 0xfff0d2, CARD); b.add(rbox(e * (w / 2 - 0.03), t, 0, 0.04, h - 0.12, d - 0.1, 0.01), 0xf6c66a, CARD); }
  label.scale.set((w - 0.1) / 1.5, (h - 0.08) / 0.66, 1); label.position.set(0, h / 2, d / 2 + 0.026); drawer.add(b.mesh(mat)); group.add(a.mesh(mat), drawer, label);
  return { group, /** 0 shut to 1 pulled out; `rattle`: they want to get out. */ slide(k: number, rattle: number) { drawer.position.x = k * w * 0.62; group.position.y = 0.03 + Math.abs(rattle) * 0.05; group.rotation.z = rattle * 0.05; } };
}
/** The way out: a folded card that stands by the wall, with a door cut into it and the light of the night land behind. */
export function door(mat: THREE.Material) {
  const group = new THREE.Group(), s = new Stuff(), leaf = new Stuff(), o = new THREE.Shape(), hole = new THREE.Path(), w = 1.65, h = 2.7; group.position.set(0.12, 0, -1.55); group.rotation.y = 0.5;
  o.moveTo(0, 0); o.lineTo(w, 0); o.lineTo(w, h - 0.35); o.quadraticCurveTo(w / 2, h + 0.45, 0, h - 0.35); hole.moveTo(0.38, 0.02); hole.lineTo(0.38, 1.2); hole.absarc(w / 2, 1.2, w / 2 - 0.38, Math.PI, 0, true); hole.lineTo(w - 0.38, 0.02); o.holes.push(hole); s.add(new THREE.ExtrudeGeometry(o, { depth: 0.05, bevelEnabled: false, curveSegments: 20 }), 0xfff0d2, CARD);
  const rim: V3[] = [[0.36, 0, 0.07]]; for (let i = 0; i <= 14; i++) { const a = Math.PI - (i / 14) * Math.PI; rim.push([w / 2 + Math.cos(a) * (w / 2 - 0.36), 1.2 + Math.sin(a) * (w / 2 - 0.36), 0.07]); } rim.push([w - 0.36, 0, 0.07]); s.add(taper(rim, () => 0.035, 50, 6), 0xe0574f, CLOTH); s.within(w / 2, 2.2, 0.07, () => s.add(paperStar(0.17, 0.3), 0xffc65a, PLAIN, 0.4)); for (const [x, y] of [[0.2, 0.4], [0.2, 0.9], [0.2, 1.4], [w - 0.2, 0.4], [w - 0.2, 0.9], [w - 0.2, 1.4]]) s.within(x, y, 0.06, () => s.add(paperStar(0.05, 0.3), 0x3f49c8));
  s.within(0, 0, 0, () => s.add(sheet(6, 1, (u, v) => [0, (h - 0.35) * v, -1.0 * u]), 0xf0dcb8, CARD), 0.5);
  const glow = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(hole.getPoints(20))), new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uDone: { value: 0 } }, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 vP; uniform float uDone; void main(){ float h = vP.y / 1.7; vec3 c = mix(vec3(1.0, 0.62, 0.34), vec3(0.22, 0.20, 0.62), smoothstep(0.05, 0.8, h)); float hill = smoothstep(0.02, 0.0, vP.y - 0.42 - 0.12 * sin(vP.x * 4.0)); c = mix(c, vec3(0.16, 0.12, 0.44), hill); vec2 q = fract(vP * 5.0 + vec2(0.3, 0.1)) - 0.5; c += vec3(1.0, 0.9, 0.7) * smoothstep(0.09, 0.03, length(q)) * step(0.5, h) * step(0.4, fract(sin(dot(floor(vP * 5.0 + vec2(0.3, 0.1)), vec2(12.9, 78.2))) * 43758.5)); gl_FragColor = vec4(c * (0.75 + 0.75 * uDone), 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); glow.position.z = -0.02;
  const hinge = new THREE.Group(); hinge.position.set(0.4, 0, 0.05); leaf.within(-0.4, 0, 0, () => { const l = new THREE.Shape(hole.getPoints(20)); leaf.add(new THREE.ExtrudeGeometry(l, { depth: 0.04, bevelEnabled: false }), 0xf6dcae, CARD); }); hinge.add(leaf.mesh(mat)); group.add(s.mesh(mat), glow, hinge);
  return { group, update(done: number, push: number) { hinge.rotation.y = -0.35 - 1.35 * done - 0.5 * clamp01(push); (glow.material as THREE.ShaderMaterial).uniforms.uDone.value = done; } };
}
