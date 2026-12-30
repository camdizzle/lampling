/** The five shades he can wear, the wings that belong to two of them, and what he looks like as stone. The rules are in sim-kit.ts. */
import * as THREE from 'three';
import { halo, lathe, merge, paint, tube } from './art';
import { METAL, glowMat, gp, mesh } from './props-kit';
import { SHADES, type Shade } from './sim-kit';
import type { State } from './sim';
import type { Prize } from './level';

const GOLD = 0xf0b850;
/** A pleated shade: `rows` from the brim up, [radius, height]; `n` pleats, each with a light and a dark side. */
function pleats(rows: [number, number][], n: number, light: number, dark: number, deep: number, glow: number) {
  const g = lathe(rows, n * 2), p = g.attributes.position, a = new THREE.Color(light), b = new THREE.Color(dark), step = Math.PI / n;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), k = Math.round(Math.atan2(x, z) / step), s = r > 0.01 ? (r - (k & 1 ? deep : 0)) / r : 1; p.setXYZ(i, x * s, p.getY(i), z * s); }
  g.computeVertexNormals(); return gp(g, (x, _y, z, c) => { c.copy(Math.round(Math.atan2(x, z) / step) & 1 ? b : a); }, glow);
}
const ring = (r: number, y: number, t: number, c: number, glow = METAL) => gp(new THREE.TorusGeometry(r, t, 7, 30).rotateX(Math.PI / 2).translate(0, y, 0), c, glow);
/** Each shade, sitting on the lantern's cap: the brim at 0.6, its top about 1. */
export function shadeGeo(k: Shade): THREE.BufferGeometry {
  if (k === 'spark') return merge([pleats([[0.4, 0.6], [0.3, 0.78], [0.17, 0.95]], 14, 0xff6a3a, 0xc8302a, 0.03, 0.55), ring(0.4, 0.6, 0.018, GOLD), ring(0.17, 0.95, 0.02, GOLD),
    ...[0, 1, 2].map(i => gp(lathe([[0.001, 0], [0.05, 0.03], [0.055, 0.08], [0.02, 0.17], [0.001, 0.24]], 10).scale(1 - i * 0.2, 1 - i * 0.22, 1 - i * 0.2).rotateZ((i - 1) * 0.5).translate((i - 1) * -0.07, 0.96, 0), i === 1 ? 0xfff0b0 : 0xffa030, 1.6))]);
  if (k === 'moth' || k === 'stone') { const s = k === 'stone', fur = s ? 0x6a6c58 : 0xd9c8ea, dark = s ? 0x4a4c3e : 0x9a7fc0;
    return merge([pleats([[0.37, 0.6], [0.36, 0.7], [0.28, 0.84], [0.12, 0.94], [0.001, 0.96]], 16, fur, dark, 0.018, s ? 0.05 : 0.28), ring(0.375, 0.61, 0.03, s ? 0x8a8a72 : 0xf6ecff, 0.1),
      ...[-1, 1].flatMap(e => [gp(tube([[e * 0.08, 0.9, 0.08], [e * 0.16, 1.06, 0.12], [e * 0.3, 1.14, 0.1]], 0.012, 12, 5), dark), ...[0, 1, 2, 3, 4].flatMap(i => [-1, 1].map(q => gp(new THREE.ConeGeometry(0.012, 0.11 - i * 0.012, 4).rotateZ(q * 1.1 - e * 0.5).translate(e * (0.14 + i * 0.04), 1.02 + i * 0.03 + q * 0.03, 0.115), fur, 0.15)))]),
      ...(s ? [gp(new THREE.IcosahedronGeometry(0.07, 0).translate(0, 0.86, 0.24), 0x9fd08a, 0.9)] : [])]); }
  if (k === 'carp') return merge([gp(lathe([[0.41, 0.58], [0.39, 0.66], [0.3, 0.8], [0.16, 0.92], [0.001, 0.97]], 32), (x, y, z, c) => { const a = Math.atan2(x, z) * 14 / Math.PI, r = Math.floor(y / 0.055), f = ((a + (r & 1) * 0.5) % 1 + 1) % 1; c.set(f < 0.18 || (y / 0.055) % 1 < 0.2 ? 0x157a80 : r % 3 ? 0x35c0b0 : 0x8ff0d0); }, 0.35), ring(0.41, 0.58, 0.02, 0xffa060, 0.4),
    gp(new THREE.SphereGeometry(0.2, 14, 10).scale(0.16, 1, 1.1).translate(0, 0.97, -0.05), 0xff8a4a, 0.4), ...[-1, 1].map(e => gp(new THREE.SphereGeometry(0.14, 12, 8).scale(1, 0.14, 0.7).rotateZ(e * 0.55).translate(e * 0.44, 0.66, -0.06), 0xff8a4a, 0.4)), ...[-1, 1].map(e => gp(new THREE.SphereGeometry(0.055, 12, 8).translate(e * 0.17, 0.82, 0.2), 0xfff6e0, 0.6)), ...[-1, 1].map(e => gp(new THREE.SphereGeometry(0.028, 8, 6).translate(e * 0.18, 0.825, 0.25), 0x14202c))]);
  return merge([gp(lathe([[0.45, 0.6], [0.45, 0.63], [0.34, 0.66], [0.33, 0.76], [0.25, 0.89], [0.1, 0.96], [0.001, 0.97]], 30), 0x5c6a80, -0.75), ring(0.335, 0.68, 0.022, 0xc87a3a), ...Array.from({ length: 10 }, (_, i) => gp(new THREE.SphereGeometry(0.024, 7, 5).translate(0.4 * Math.sin(i * 0.628), 0.645, 0.4 * Math.cos(i * 0.628)), 0xe0a050, METAL)), gp(new THREE.BoxGeometry(0.05, 0.34, 0.05).rotateX(0.5).translate(0, 0.9, 0.1).rotateY(0), 0xc87a3a, METAL)]);
}
/** One wing, its hinge at the origin, spread towards +x. */
function wingGeo(stone: boolean) {
  const o = new THREE.Shape(); o.moveTo(0, 0); o.bezierCurveTo(0.12, 0.3, 0.5, 0.46, 0.66, 0.3); o.bezierCurveTo(0.68, 0.1, 0.5, 0, 0.36, -0.02); o.bezierCurveTo(0.5, -0.12, 0.42, -0.34, 0.26, -0.32); o.bezierCurveTo(0.1, -0.28, 0.04, -0.12, 0, 0);
  const g = new THREE.ShapeGeometry(o, 14), a = new THREE.Color(stone ? 0x7a7c66 : 0xe8d8f6), b = new THREE.Color(stone ? 0x4a4c3e : 0x8a6cc0), eye = new THREE.Color(stone ? 0xb0c090 : 0xffc870);
  return gp(g, (x, y, _z, c) => { const d = Math.hypot(x - 0.46, y - 0.22), r = Math.hypot(x, y); if (d < 0.05) c.copy(b); else if (d < 0.09) c.copy(eye); else c.copy(a).lerp(b, Math.max(0, Math.min(1, Math.abs(Math.sin(r * 13)) * 0.35 + (r > 0.55 ? 0.6 : 0)))); }, stone ? 0.06 : 0.3);
}
/** Something small that stands for each thing his pocket can hold: over the chest, and in it. About one unit high, its middle at the origin. */
export function prizeGeo(k: Prize): THREE.BufferGeometry {
  if ((SHADES as readonly string[]).includes(k)) return shadeGeo(k as Shade).translate(0, -0.8, 0);
  if (k === 'kite') return merge([gp(new THREE.OctahedronGeometry(0.42).scale(0.8, 1.1, 0.08), (x, y, _z, c) => { c.set(x * y > 0 ? 0xf0584a : 0xfff0d0); }, 0.4), gp(tube([[0, -0.45, 0], [0.12, -0.6, 0], [-0.1, -0.75, 0], [0.08, -0.9, 0]], 0.02, 16, 5), GOLD, 0.3)]);
  if (k === 'lullaby') return merge([gp(new THREE.BoxGeometry(0.7, 0.36, 0.5).translate(0, -0.1, 0), 0x8a4a3a), gp(new THREE.BoxGeometry(0.76, 0.07, 0.56).translate(0, 0.12, 0), 0xb06a48), gp(new THREE.CylinderGeometry(0.11, 0.11, 0.5, 14).rotateZ(Math.PI / 2).translate(0, 0.24, 0), GOLD, METAL), gp(tube([[0.36, -0.08, 0], [0.5, -0.08, 0], [0.5, 0.1, 0]], 0.025, 8, 5), GOLD, METAL)]);
  if (k === 'wind') return merge([0, 1, 2].map(i => gp(tube(Array.from({ length: 15 }, (_, j) => { const u = j / 14, a = u * 5.2, r = 0.32 * (1 - u * 0.75); return [-0.1 + (u < 0.05 ? -0.5 : 0) + Math.cos(a) * r, (i - 1) * 0.26 + Math.sin(a) * r * 0.55, i * 0.06] as [number, number, number]; }), 0.035, 26, 6), i === 1 ? 0xffffff : 0xa8dcff, 0.8)));
  return merge([gp(lathe([[0.001, -0.42], [0.2, -0.36], [0.27, -0.15], [0.17, 0.12], [0.06, 0.34], [0.001, 0.48]], 18), 0xffe070, 1.8), ...Array.from({ length: 8 }, (_, i) => gp(new THREE.ConeGeometry(0.045, 0.2, 5).rotateZ(-i * 0.785).translate(0.46 * Math.sin(i * 0.785), -0.08 + 0.46 * Math.cos(i * 0.785), 0), 0xfff0b0, 1.4))]);
}

/** Worn by the hero of actors-hero.ts, in the frame of his body. `outline`: his own shape, for the stone. */
export function createWear(outline: THREE.BufferGeometry) {
  const group = new THREE.Group(), mat = glowMat({ life: false }), wingMat = glowMat({ life: false }, { side: THREE.DoubleSide }), made = new Map<Shade, THREE.Mesh>(), pairs = new Map<boolean, THREE.Group[]>(), shine = halo(0xffe890, 3.6, 0); shine.position.set(0, 0.45, -0.1); shine.visible = false; group.add(shine);
  const rock = outline.clone(); rock.deleteAttribute('glow'); const stone = mesh(paint(rock, (_x, y, _z, c) => { c.set(0xd6d0d0).lerp(new THREE.Color(0x8aa06a), Math.max(0, 0.35 - y)); }), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true })); stone.visible = false;
  let on: Shade | null = null, pop = 1, beat = 0, open = 0;
  const hat = (k: Shade) => { let m = made.get(k); if (!m) { made.set(k, m = mesh(shadeGeo(k), mat, true, false)); group.add(m); } return m; };
  const wings = (s: boolean) => { let p = pairs.get(s); if (!p) { const g = wingGeo(s); pairs.set(s, p = [-1, 1].map(e => { const h = new THREE.Group(), w = mesh(g, wingMat, true, false); w.scale.x = e; h.add(w); h.position.set(e * 0.12, 0.42, -0.3); group.add(h); return h; })); } return p; };
  return {
    group, stone, /** something hides his nightcap */ get worn() { return !!on; },
    update(s: Pick<State, 'kit' | 'grounded'>, dt: number, t: number) {
      const k = s.kit, now = k?.shade ?? null; if (now !== on) { on = now; pop = 0; } pop = Math.min(1, pop + dt * 3.2); for (const [q, m] of made) m.visible = q === on; if (on) { const m = hat(on), b = 1 + 0.45 * Math.sin(pop * Math.PI) * (1 - pop); m.visible = true; m.scale.set(b, 2 - b, b); m.rotation.y = (1 - pop) * 5; }
      const fly = on === 'moth' || on === 'stone', w = k?.wings ?? 0; for (const [q, p] of pairs) for (const h of p) h.visible = fly && q === (on === 'stone');
      if (fly) { open += ((w ? 1 : k && k.meter >= 1 ? 0.6 : 0.12) - open) * Math.min(1, dt * 14); beat += dt * (w === 2 ? 34 : w ? 6 : 3 + (k ? k.meter * 16 : 0)); const a = 1.25 * (1 - open) + (w === 2 ? 0.75 : w ? 0.14 : 0.08 + 0.12 * (k?.meter ?? 0)) * Math.sin(beat); wings(on === 'stone').forEach((h, i) => { h.visible = true; h.rotation.y = (i ? 1 : -1) * a; h.rotation.z = (i ? 1 : -1) * (open * 0.25); }); }
      const b = k?.bright ?? 0; shine.visible = b > 0; if (b > 0) { shine.material.opacity = (b < 2 ? 0.4 + 0.35 * Math.sin(t * 22) : 0.75) * Math.min(1, b); shine.material.color.setHSL((t * 0.9) % 1, 0.55, 0.72); }
      stone.visible = !!k && k.stone > 0;
    },
  };
}
