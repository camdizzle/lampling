/** The sheet in the Sail Loft, as it lies and creeps. It comes off a roll at the front edge, runs back over the floor under him, bends up at the back and climbs. `path` says where any piece of it is; the rest follows from the rule's own numbers (sim-sail.ts). */
import * as THREE from 'three';
import { SHEET, SHEET_H, sheetPicture } from '../sail';
import { SAILS, type SailState } from '../sim-sail';
import { Lamps, clamp01, ease, skin } from './house-two-kit';

/** Where the floor ends at the back and how wide the bend is, and where the roll lies in front. The yard comes to rest at `high`. */
export const LAY = { back: 4.25, bend: 0.8, front: 1.15, high: 8.2 };
const ARC = (LAY.bend * Math.PI) / 2, FLAT = LAY.back - LAY.bend, STOP = FLAT + ARC + LAY.high - LAY.bend;
/** `s` units behind him along the sheet's way: depth and height. */
export function path(s: number): [z: number, y: number] {
  if (s < -LAY.front) { const over = -LAY.front - s, r = 0.24 * (1 - Math.min(0.5, over * 0.012)), a = over / r; return [LAY.front + r * Math.sin(a), r - r * Math.cos(a)]; }
  if (s < FLAT) return [-s, 0]; const a = (s - FLAT) / LAY.bend; return a < Math.PI / 2 ? [-FLAT - LAY.bend * Math.sin(a), LAY.bend * (1 - Math.cos(a))] : [-LAY.back, LAY.bend + s - FLAT - ARC];
}
/** How far the yard has come on that way: with what he has run, and then all the way up. */
export const yardAt = (q: SailState) => { const s = q.roll - SHEET.top, k = ease(q.up / SAILS.lift); return s + (STOP - s) * k; };
/** How much wind is in it, once it hangs. */
export const windIn = (q: SailState) => ease((q.up - SAILS.lift * 0.86) / 1.5);

const NU = 44, NV = 64;
export function cloth(lamps: Lamps) {
  const pic = sheetPicture(1024), P = new Float32Array((NU + 1) * (NV + 1) * 3), uv = new Float32Array((NU + 1) * (NV + 1) * 2), I: number[] = [], g = new THREE.BufferGeometry(); for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const o = j * (NU + 1) + i; uv[o * 2] = i / NU; uv[o * 2 + 1] = 1 - j / NV; if (i < NU && j < NV) I.push(o, o + NU + 1, o + 1, o + 1, o + NU + 1, o + NU + 2); }
  const pos = new THREE.BufferAttribute(P, 3), n = (NU + 1) * (NV + 1); pos.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', pos); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); g.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.setIndex(I);
  const up = { value: 0 }, mat = skin(lamps, { key: 'sheet', uniforms: { uUp: up }, light: 'e *= mix(0.62, 0.17, uUp); e += a * vec3(1.0, 0.84, 0.68) * (0.05 + uUp * (0.10 + 0.17 * smoothstep(9.0, 1.0, length((vW.xy - vec2(8.0, 4.4)) * vec2(0.8, 1.2)))));' }, { map: pic.map, roughness: 0.95 }), mesh = new THREE.Mesh(g, mat); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; let was = -1;
  return { mesh, update(q: SailState, time: number, land: { x: number; k: number }) {
    pic.show(q.stroke >= 0 && !q.up ? q.marks.slice(0, q.stroke) : q.marks); const yard = yardAt(q), wind = windIn(q); up.value = ease(q.up / SAILS.lift); if (yard === was && !wind && land.k <= 0) return; was = yard;
    for (let j = 0; j <= NV; j++) {
      const c = (j / NV) * SHEET_H, s = yard - c, [z, y] = path(s), lying = s > -LAY.front && s < FLAT ? 1 : 0, hang = clamp01((s - FLAT) / 1.5), v = j / NV;
      for (let i = 0; i <= NU; i++) {
        const u = i / NU, x = SHEET.x0 + (SHEET.x1 - SHEET.x0) * u, o = (j * (NU + 1) + i) * 3, belly = wind * Math.sin(Math.PI * u) * Math.pow(Math.sin(Math.PI * Math.min(1, 0.05 + v * 0.86)), 0.85), soft = 0.05 * Math.sin(x * 1.7 + c * 0.9) + 0.035 * Math.sin(x * 3.9 - c * 2.3);
        // A lying sheet has creases, a hanging one falls in soft folds, and one with wind in it is round and trembles at its foot.
        const fold = hang * (1 - wind) * 0.10 * Math.sin(x * 2.6 + 0.6 * Math.sin(c)), d = (x - land.x) * (x - land.x) + z * z, push = lying && land.k > 0 ? -0.0 + 0.10 * land.k * Math.max(0, Math.sin(Math.sqrt(d) * 5 - (1 - land.k) * 14)) * Math.exp(-d * 0.5) : 0;
        P[o] = x + (8 - x) * 0.035 * belly; P[o + 1] = 0.022 + y + lying * (0.012 + Math.max(0, soft) * 0.5 * clamp01(Math.abs(z) - 0.1)) + push + 0.22 * belly * v; P[o + 2] = z + fold + belly * (1.55 + 0.12 * Math.sin(time * 1.3)) + wind * 0.09 * v * Math.sin(time * 2.6 + x * 1.1);
      }
    }
    pos.needsUpdate = true; g.computeVertexNormals(); (g.attributes.normal as THREE.BufferAttribute).needsUpdate = true;
  } };
}
