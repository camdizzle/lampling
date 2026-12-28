/** The people of World 3, asleep. They lie behind the glass wherever a level puts them, breathe, and turn over when it gets light where they lie. Two or three in each level are found again nearer the harbour.
 * `put` is what a level's scenery or extras call; the group belongs into theirs. docs/world3/plan.md 5.
 * A bump under a quilt, a nightcap, one foot; never a face. (`x`, `y`, `z`) is the middle of the bed's foot on its floor; it is 2.4 long, 1.15 high and 1 deep, times `size`. All of them together are one draw call, about 1100 triangles for each that is near. */
import * as THREE from 'three';
import { merge, noise, rng } from './art';
import { at, clamp, smooth } from './actors-kit';
import { sheet, type V3 } from './actors-cupboard-kit';
import type { Frame } from './contracts';
import { gp, taper } from './props-kit';
import { morningAt } from './sea';

/** `who`: a number that stays theirs from level to level. `light`: how light it is where they lie, 0 to 1; without it they ask the pools of First Morning themselves (`morningAt`, sea.ts). */
export interface Sleeper { who: number; x: number; y: number; z: number; /** size (1) and which way the head lies (1: to the right) */ size?: number; face?: 1 | -1; light?: () => number }
export interface Sleepers { group: THREE.Group; put(s: Sleeper): void; update(f: Frame): void }

const QUILTS: [a: number, b: number][] = [[0xee4a34, 0xffc040], [0x2458e0, 0xffb0a0], [0x18a078, 0xffd060], [0xe8508c, 0x5a40c8], [0xf08a20, 0x1a78a8], [0x7a44c0, 0x40c8b0], [0x0c8a9a, 0xf06a40], [0xc82848, 0x70b0f0]], CAPS = [0xee3a28, 0x2a5ce8, 0x18a884, 0xf4a81c, 0x8a48d0, 0xf06098, 0x0c8a9a], SKIN = [0xf6c4a0, 0xd89868, 0x9a5c3c, 0xffd8bc, 0x70422e, 0xe8b080];
/** What somebody looks like, always the same for the same number. `cat`: someone lies on his feet. */
export function sleeper(who: number) { const r = rng(who * 7919 + 13), q = QUILTS[Math.floor(r() * QUILTS.length)]; return { a: q[0], b: q[1], cap: CAPS[Math.floor(r() * CAPS.length)], skin: SKIN[Math.floor(r() * SKIN.length)], cat: r() < 0.28, breath: 0.2 + r() * 0.14, stout: 0.88 + r() * 0.3, at: r() * 10, turns: 22 + r() * 30 }; }

/** Which colour (0 its own, 1 and 2 the quilt's, 3 the cap's, 4 skin), how much it breathes, which part it is (0 bed, 1 quilt, 2 nightcap, 3 foot, 4 cat), how it glows. */
type Look = [slot: number, soft: number, part: number, glow: number];
const LONG = 1.2, DEEP = 0.48, BED = 0.36;
/** How high the quilt lies over somebody on his side: shoulder, waist, hip, knees, feet. `u` from the feet (0) to the chin (1), `v` from the front to the back. */
const body = (u: number, v: number) => { const len = 0.13 + 0.3 * Math.exp(-((u - 0.86) ** 2) / 0.02) + 0.2 * Math.exp(-((u - 0.52) ** 2) / 0.03) + 0.12 * Math.exp(-((u - 0.27) ** 2) / 0.02) + 0.12 * Math.exp(-((u - 0.66) ** 2) / 0.05), side = Math.pow(Math.max(0, Math.cos((v - 0.46 - 0.1 * Math.sin(u * 5)) * 2.7)), 0.8); return len * side * smooth(u, -0.06, 0.12); };
function bedGeometry() {
  const all: THREE.BufferGeometry[] = [], add = (g: THREE.BufferGeometry, c: THREE.ColorRepresentation, look: Look | ((x: number, y: number, z: number, tri: number) => Look)) => {
    const n = gp(g, c), p = n.attributes.position, k = new Float32Array(p.count * 4); for (let i = 0; i < p.count; i += 3) { const m = [0, 1, 2].map(a => (p.getComponent(i, a) + p.getComponent(i + 1, a) + p.getComponent(i + 2, a)) / 3) as V3, face = typeof look === 'function' ? look(...m, i / 3) : look; for (let j = i; j < i + 3; j++) { const soft = typeof look === 'function' && face[2] === 1 ? smooth(p.getY(j), BED + 0.02, BED + 0.4) : face[1]; k.set([face[0], soft, face[2], face[3]], j * 4); } }
    n.deleteAttribute('glow'); n.setAttribute('aK', new THREE.BufferAttribute(k, 4)); all.push(n);
  };
  // The bed: legs, a board at each end, a mattress, a plump pillow.
  for (const s of [1, -1]) { add(at(new THREE.CapsuleGeometry(0.05, s > 0 ? 0.92 : 0.6, 3, 6), s * LONG, s > 0 ? 0.5 : 0.34, DEEP), 0x8a4a30, [0, 0, 0, 0.05]); add(at(new THREE.SphereGeometry(0.085, 8, 6), s * LONG, s > 0 ? 1.04 : 0.72, DEEP), 0xffa224, [0, 0, 0, 0.3]); add(at(new THREE.BoxGeometry(0.07, s > 0 ? 0.72 : 0.42, DEEP * 2), s * LONG, s > 0 ? 0.56 : 0.4, 0), 0x9a5434, [0, 0, 0, 0.05]); }
  add(at(new THREE.BoxGeometry(LONG * 2, 0.2, DEEP * 2), 0, 0.27, 0), 0xfff2dc, [0, 0, 0, 0.12]); add(at(new THREE.BoxGeometry(LONG * 2, 0.09, DEEP * 2 + 0.05), 0, 0.15, 0), 0x8a4a30, [0, 0, 0, 0.05]);
  add(at(new THREE.SphereGeometry(1, 12, 8), 0.86, BED + 0.11, 0, 0.32, 0.15, 0.42, 0, 0, 0.1), 0xfffaf0, [0, 0.12, 0, 0.18]);
  // The quilt: squares, and over the edge of the bed a deep hem with waves in it.
  const nu = 18, nv = 9, quilt = sheet((u, v) => { const x = -1.08 + u * 1.78, hem = v < 0.24 ? 1 - v / 0.24 : 0, w = Math.max(0, (v - 0.24) / 0.76); return [x, hem ? BED + 0.03 + body(u, 0) - hem * (0.27 + 0.03 * Math.sin(u * 26)) : BED + 0.03 + body(u, w) + 0.016 * noise(u * 9, w * 6, 4), hem ? DEEP + 0.04 + 0.035 * hem * (1 + Math.sin(u * 26)) : DEEP + 0.03 - w * DEEP * 2]; }, nu, nv);
  add(quilt, 0xfff4e0, (_x, _y, _z, t) => { const i = Math.floor((t % (nu * 2)) / 2), j = Math.floor(t / (nu * 2)), k = (Math.floor(i / 2) + j) % 3; return [j === 0 ? 1 : k === 0 ? 1 : k === 1 ? 2 : 0, 0, 1, 0.16]; });
  // The sheet is turned back over the quilt at the chin.
  add(taper([[0.66, BED - 0.02, DEEP + 0.05], [0.68, BED + 0.12, DEEP * 0.75], [0.7, BED + 0.4, 0.06], [0.68, BED + 0.16, -DEEP * 0.7]], () => 0.055, 9, 6), 0xfffaf0, [0, 0.7, 1, 0.18]);
  // The nightcap, all there is of a head; its end lies on the pillow.
  add(at(new THREE.SphereGeometry(0.2, 12, 8), 0.8, BED + 0.28, 0.06, 1, 0.92, 1), 0xffffff, [3, 0.3, 2, 0.16]); add(at(new THREE.TorusGeometry(0.185, 0.048, 6, 16), 0.71, BED + 0.28, 0.07, 1, 1, 1, 0, Math.PI / 2 - 0.2, 0), 0xfff0d8, [0, 0.3, 2, 0.2]); add(taper([[0.82, BED + 0.32, 0.08], [0.95, BED + 0.33, 0.24], [1.02, BED + 0.2, 0.44], [1.0, BED - 0.04, 0.54], [0.99, BED - 0.2, 0.55]], u => 0.185 * Math.pow(1 - u, 0.8) + 0.028, 12, 10), 0xffffff, (_x, _y, _z, t) => [Math.floor(t / 20) % 3 === 2 ? 0 : 3, 0.2, 2, 0.16]); add(at(new THREE.IcosahedronGeometry(0.088, 1), 0.99, BED - 0.25, 0.56), 0xfff0d8, [0, 0.1, 2, 0.35]);
  // One foot, out in the cool.
  add(taper([[-0.86, BED + 0.1, 0.34], [-1.0, BED + 0.09, 0.47], [-1.06, BED + 0.1, 0.56]], u => 0.06 + 0.012 * u, 4, 8), 0xffffff, [4, 0, 3, 0.12]); add(at(new THREE.SphereGeometry(1, 10, 8), -1.08, BED + 0.15, 0.6, 0.068, 0.145, 0.072, 0.1), 0xffffff, [4, 0, 3, 0.12]); for (let i = 0; i < 5; i++) add(new THREE.SphereGeometry(0.034 - i * 0.0035, 7, 5).translate(-1.125 + i * 0.026 - (i ? 0 : 0.004), BED + 0.3 - Math.abs(i - 0.7) * 0.016, 0.625), 0xffffff, [4, 0, 3, 0.16]);
  // Somebody else sleeps here too, rolled up on the quilt.
  add(at(new THREE.SphereGeometry(1, 12, 8), -0.62, BED + 0.29, 0.12, 0.23, 0.12, 0.17), 0x2a2030, [0, 0.25, 4, 0.03]); add(at(new THREE.SphereGeometry(0.095, 9, 7), -0.46, BED + 0.33, 0.24), 0x2a2030, [0, 0.25, 4, 0.03]); for (const s of [1, -1]) add(at(new THREE.ConeGeometry(0.036, 0.075, 4), -0.46 + s * 0.052, BED + 0.425, 0.25, 1, 1, 0.6, 0, 0, -s * 0.2), 0x2a2030, [0, 0.25, 4, 0.03]); add(taper([[-0.82, BED + 0.24, 0.16], [-0.74, BED + 0.2, 0.31], [-0.56, BED + 0.21, 0.35]], u => 0.036 * (1 - 0.4 * u), 6, 6), 0x2a2030, [0, 0.2, 4, 0.03]);
  return merge(all);
}
function cloth() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aK; attribute vec3 iA, iB, iC, iD; attribute vec4 iV; varying float vGl; varying float vTurned;`)
      .replace('#include <color_vertex>', `#include <color_vertex>
      if (aK.x > 0.5) vColor.rgb = aK.x < 1.5 ? iA : aK.x < 2.5 ? iB : aK.x < 3.5 ? iC : iD; vGl = aK.w * (1.0 + iV.w * 0.6); vTurned = sign(determinant(mat3(instanceMatrix)));`)
      // iV: how deep the breath is, how far turned over (0 to 1), a cat or none, how light it is.
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      { float q = iV.y, roll = sin(q * 3.14159), part = aK.z; transformed.y += aK.y * (iV.x * 0.06 + roll * (part > 0.5 && part < 1.5 ? 0.17 : 0.05)); if (part > 0.5 && part < 1.5) { transformed.x += aK.y * 0.07 * sin(q * 9.0); transformed.z += aK.y * 0.13 * (q * 2.0 - 1.0); }
        if (part > 1.5 && part < 2.5) { vec2 c = vec2(0.8, ${(BED + 0.26).toFixed(2)}), d = transformed.xy - c; float a = roll * 0.7; transformed.xy = c + mat2(cos(a), sin(a), -sin(a), cos(a)) * d; transformed.z += (q - 0.0) * -0.1 * step(0.95, transformed.x); }
        if (part > 2.5 && part < 3.5) { transformed.x += roll * 0.34; transformed.z -= roll * 0.3; transformed.x += q * 0.12; transformed.y += 0.012 * iV.x; }
        if (part > 3.5) { if (iV.z < 0.5) transformed = vec3(0.0, 0.3, 0.0); transformed.y += roll * 0.1; } }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGl; varying float vTurned;')
      // Whoever lies the other way round is a mirror image, and his outside is still his outside.
      .replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace(/gl_FrontFacing \? 1\.0 : - ?1\.0/, '(gl_FrontFacing ? 1.0 : -1.0) * vTurned')).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * vGl;');
  };
  m.customProgramCacheKey = () => 'sleepers'; return m;
}
const MAX = 72, NEAR = 32;
export function createSleepers(): Sleepers {
  const group = new THREE.Group(), geo = bedGeometry(), put = (n: string, size: number) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(MAX * size), size); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(n, a); return a; }, A = put('iA', 3), B = put('iB', 3), C = put('iC', 3), D = put('iD', 3), V = put('iV', 4), m = new THREE.InstancedMesh(geo, cloth(), MAX), c = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3();
  m.count = 0; m.frustumCulled = false; m.receiveShadow = true; group.add(m); group.name = 'sleepers';
  const all: { s: Sleeper; l: ReturnType<typeof sleeper>; /** turned over, and on its way there */ q: number; to: number; wait: number; lit: boolean }[] = [];
  return {
    group,
    put(s) { const l = sleeper(s.who); all.push({ s, l, q: 0, to: 0, wait: l.turns, lit: false }); },
    update(f) {
      let n = 0; for (const o of all) {
        if (Math.abs(o.s.x - f.hx) > NEAR || n >= MAX) continue; const { s, l } = o, day = clamp(s.light ? s.light() : morningAt(s.x, s.y + 0.8), 0, 1), size = s.size ?? 1;
        // When it gets light they turn over, once, with their backs to it; and now and then for no reason at all.
        if (day > 0.45 !== o.lit) { o.lit = day > 0.45; o.to = o.to ? 0 : 1; o.wait = l.turns; } o.wait -= f.dt; if (o.wait < 0) { o.wait = l.turns; o.to = o.to ? 0 : 1; } o.q += clamp(o.to - o.q, -f.dt / 1.7, f.dt / 1.7);
        const b = (f.time * l.breath + l.at) % 1, breath = b < 0.42 ? smooth(b, 0, 0.42) : 1 - smooth(b, 0.46, 0.92); m.setMatrixAt(n, M.compose(P.set(s.x, s.y, s.z), Q.setFromAxisAngle(S.set(0, 1, 0), 0), S.set(size * (s.face ?? 1), size * l.stout, size)));
        c.set(l.a).toArray(A.array, n * 3); c.set(l.b).toArray(B.array, n * 3); c.set(l.cap).toArray(C.array, n * 3); c.set(l.skin).toArray(D.array, n * 3); V.setXYZW(n, breath, smooth(o.q, 0, 1), +l.cat, day); n++;
      }
      m.count = n; m.visible = n > 0; if (n) { m.instanceMatrix.needsUpdate = true; for (const a of [A, B, C, D, V]) a.needsUpdate = true; }
    },
  };
}
