/** The nightcap from the Drowsy House, on his head in every level and wherever else he is drawn. Its group hangs from his body (actors-hero.ts): the origin is his hip, the top of his cap lies at y 0.65, his ring above it, and z points to his face. `gifts` says whether he wears it. */
import * as THREE from 'three';
import { U } from './art';
import { gifts } from './gifts';
import { sheet, type V3 } from './worlds/house-moths-kit';

const BLUE = new THREE.Color(0x3a4aa8), CREAM = new THREE.Color(0xffefd0), DEEP = new THREE.Color(0x27307c);
/** The way the cap goes: up over his ring, then over to the back and down, with the bobble at its end. */
const PATH = new THREE.CatmullRomCurve3([[0, 0.5, 0.03], [0, 0.72, 0.02], [0, 0.89, -0.04], [0, 0.95, -0.17], [0, 0.86, -0.32], [0, 0.69, -0.41], [0, 0.54, -0.43]].map(p => new THREE.Vector3(...p as V3)));
/** The cap as one piece of cloth, standing by itself. `aBend` grows towards the bobble, so that the tip can swing. */
export function capGeometry() {
  const gs: THREE.BufferGeometry[] = [], t = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0);
  const at = (u: number, v: number): V3 => { const p = PATH.getPointAt(u); PATH.getTangentAt(u, t); a.copy(X).addScaledVector(t, -X.dot(t)).normalize(); b.crossVectors(t, a); const r = 0.05 + 0.235 * Math.pow(1 - u, 0.92) * (1 + 0.035 * Math.sin(u * 34)), w = v * Math.PI * 2; return [p.x + (a.x * Math.cos(w) + b.x * Math.sin(w)) * r, p.y + (a.y * Math.cos(w) + b.y * Math.sin(w)) * r, p.z + (a.z * Math.cos(w) + b.z * Math.sin(w)) * r]; };
  const add = (g: THREE.BufferGeometry, tone: (i: number, out: THREE.Color) => void, bend: (y: number, z: number) => number) => {
    const n = g.index ? g.toNonIndexed() : g, p = n.attributes.position, col = new Float32Array(p.count * 3), w = new Float32Array(p.count), c = new THREE.Color(); for (let i = 0; i < p.count; i++) { tone(i, c); col.set([c.r, c.g, c.b], i * 3); w[i] = bend(p.getY(i), p.getZ(i)); }
    n.setAttribute('color', new THREE.BufferAttribute(col, 3)); n.setAttribute('aBend', new THREE.BufferAttribute(w, 1)); n.deleteAttribute('uv'); gs.push(n);
  }, soft = (_y: number, z: number) => Math.max(0, Math.min(1, (-z - 0.02) / 0.46));
  const nu = 22, nv = 26, body = sheet(nu, nv, (u, v) => at(v, u), true); add(body, (i, c) => c.copy(Math.floor(Math.floor(Math.floor(i / 6) / nu) / 2) % 2 ? CREAM : BLUE), soft);
  // The rolled brim and the bobble.
  const brim = new THREE.TorusGeometry(0.262, 0.062, 10, 30).rotateX(Math.PI / 2).translate(0, 0.52, 0.03); add(brim, (i, c) => c.copy(CREAM).multiplyScalar(0.92 + 0.08 * Math.sin(i * 1.7)), () => 0);
  const bob = new THREE.IcosahedronGeometry(0.105, 3); { const p = bob.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.09 * Math.sin(x * 90) * Math.sin(y * 84 + 1) * Math.sin(z * 96 + 2); p.setXYZ(i, x * k, y * k + 0.46, z * k - 0.43); } bob.computeVertexNormals(); } add(bob, (_i, c) => c.copy(CREAM), () => 1);
  let n = 0; for (const g of gs) n += g.attributes.position.count; const out = new THREE.BufferGeometry(); for (const [k, size] of [['position', 3], ['normal', 3], ['color', 3], ['aBend', 1]] as const) { const all = new Float32Array(n * size); let i = 0; for (const g of gs) { all.set(g.attributes[k].array, i); i += g.attributes[k].array.length; } out.setAttribute(k, new THREE.BufferAttribute(all, size)); } gs.forEach(g => g.dispose()); return out;
}
/** `uTip`: how far the bobble has swung from where it hangs. */
export function capMaterial() {
  const tip = { value: new THREE.Vector3() }, m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide, envMapIntensity: 0.5, emissive: DEEP, emissiveIntensity: 0.22 });
  m.onBeforeCompile = sh => { sh.uniforms.uTip = tip; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aBend; uniform vec3 uTip;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += uTip * aBend * aBend;'); }; m.customProgramCacheKey = () => 'nightcap'; return { m, tip: tip.value };
}
export function nightcap() {
  const group = new THREE.Group(), { m, tip } = capMaterial(); group.name = 'nightcap'; let cap: THREE.Mesh | null = null, on: boolean | null = null, drop = 9, y0 = 0, seen = -9; const v = new THREE.Vector3(), at = new THREE.Vector3();
  return {
    group,
    /** Looks what he wears now. One that he puts on while we look at him falls onto his head; one he already had is simply there. */
    dress() {
      const now = U.uTime.value; if (now - seen > 1 || now < seen) on = null; seen = now;
      if (gifts.cap === on) return; if (gifts.cap && !cap) { cap = new THREE.Mesh(capGeometry(), m); cap.castShadow = true; group.add(cap); } drop = gifts.cap && on === false ? -0.55 : 9; on = gifts.cap; group.visible = on;
    },
    /** Every frame. `sway`: how fast he goes sideways, seen from himself. */
    update(dt: number, time: number, sway: number) {
      if (!on || !cap) return; const h = Math.min(dt, 0.05), y = group.getWorldPosition(at).y, vy = h > 0 && Math.abs(y - y0) < 2 ? (y - y0) / h : 0; y0 = y; /* it hangs behind him, on whichever side that is in the picture */ const side = -0.34 * Math.max(-1, Math.min(1, group.matrixWorld.elements[8] * 7));
      const go = (k: 'x' | 'y' | 'z', to: number) => { v[k] += ((to - tip[k]) * 150 - v[k] * 11) * h; tip[k] += v[k] * h; }; for (let i = 0; i < 2; i++) { go('x', side + 0.02 * Math.sin(time * 1.9)); go('y', Math.max(-0.14, Math.min(0.5, -vy * 0.045 + Math.abs(sway) * 0.018)) + 0.012 * Math.sin(time * 2.3)); go('z', Math.max(-0.2, Math.min(0.12, sway * 0.02))); }
      drop += h; const k = drop < 0 ? 0 : Math.min(1, drop / 0.5), fall = k * k; cap.visible = drop >= 0; cap.position.y = 2.6 * (1 - fall); const land = drop > 0.5 ? Math.exp(-(drop - 0.5) * 7) * Math.cos((drop - 0.5) * 19) : 0; cap.scale.set(1 + 0.16 * land, 1 - 0.28 * land, 1 + 0.16 * land); cap.position.y += 0.13 * land; cap.rotation.z = (1 - fall) * 0.9;
    },
  };
}
