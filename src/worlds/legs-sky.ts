/** Above and below The Long Legs of Noon: a sea of cloud that climbs with the hero, and down that never stops falling. */
import * as THREE from 'three';
import { NIGHT_GLSL, rng } from '../art';
import { NOISE, TAIL, base } from './noon-kit';
import { DUSK, tone } from '../vigil-light';
import { NOON_SKY, billow, hideMat, lerp, smooth } from './legs-kit';

/** Height of the cloud sea along the level: at his foot by the shore, then close under the tail walk. */
export const cloudTop = (x: number) => lerp(lerp(-2.6, 15.6, smooth(x, 59, 68)), 24, smooth(x, 128, 152)) - 3.5 * smooth(x, 84, 108) * (1 - smooth(x, 118, 140));

/** The near edge of the floor hangs down in a soft fold, so nothing shows beneath it on a tall screen: [z, how far down]. */
const FOLD = [[-9, 46], [-9, 14], [-9.4, 5], [-10.4, 1.3]];
/** The far floor of cloud, one soft sheet, folded into rolls. */
function floor() {
  const NX = 120, NZ = 38, g = new THREE.PlaneGeometry(1, 1, NX, NZ), p = g.attributes.position, uv = g.attributes.uv, top = (x: number) => lerp(lerp(-3.2, 13.2, smooth(x, 52, 84)), 20, smooth(x, 130, 165));
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const F = FOLD[j], k = Math.max(0, j - FOLD.length) / (NZ - FOLD.length), z = F ? F[0] : -12 - 172 * k * k, drop = F ? F[1] : 0, x = 75 + (i / NX - 0.5) * (230 + 330 * k); p.setXYZ(j * (NX + 1) + i, x, top(x + z * 0.10) - drop, z); uv.setXY(j * (NX + 1) + i, 0, drop); }
  const eve = { uEve: { value: 0 }, uLit: { value: new THREE.Color() }, uShy: { value: new THREE.Color() } }, T = new THREE.Color();
  const m = new THREE.ShaderMaterial({ uniforms: { ...base(), ...eve }, fog: false, side: THREE.DoubleSide, // its rows run away from us, so it is seen from its back
    vertexShader: /* glsl */ `varying vec3 vW; varying float vH, vDrop; uniform float uTime; ${NOISE}
      float roll(vec2 p){ float a = fbm(p * 0.085), b = vn(p * 0.27 + 5.0); return a * 5.6 + (1.0 - abs(2.0 * b - 1.0)) * 1.5; }
      void main(){ vec3 q = position; vDrop = uv.y; vec2 s = q.xz + vec2(uTime * 0.10, vDrop); vH = roll(s); q.y += vH - 3.4; vW = q; q.y += modelMatrix[3].y; vW = q; gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec3 vW; varying float vH, vDrop; uniform float uTime, uEve; uniform vec3 uHor, uLit, uShy; ${NOISE} ${NIGHT_GLSL} ${NOON_SKY}
      void main(){ vec3 N = normalize(cross(dFdx(vW), dFdy(vW))); if (N.y < 0.0) N = -N; vec2 s = vW.xz + vec2(uTime * 0.10, vDrop); float f = fbm(s * 0.34), e = fbm(s * 0.34 + vec2(0.22, -0.30)), lit = clamp(0.5 + dot(N, normalize(vec3(-0.45, 0.75, 0.55))) * 0.45 + (f - e) * 2.6 - 0.28, 0.0, 1.0), depth = smoothstep(1.0, 5.0, vH);
        float lift = smoothstep(0.15, 0.72, lit * (0.55 + 0.45 * depth)) * (1.0 - 0.85 * smoothstep(2.0, 22.0, vDrop)); vec3 day = mix(vec3(0.40, 0.51, 0.90), vec3(0.93, 0.87, 0.77), lift); day = mix(day, mix(uShy, uLit, lift), uEve); float far = length(vW - cameraPosition), haze = smoothstep(40.0, 185.0, far); vec3 d = normalize(vW - cameraPosition); day = mix(day, mix(noonDay(vec3(d.x, max(d.y, 0.0), d.z)), uLit, uEve), haze);
        vec3 dark = mix(vec3(0.020, 0.030, 0.13), vec3(0.075, 0.12, 0.34), lit * (0.4 + 0.6 * depth)) + vec3(0.10, 0.05, 0.22) * smoothstep(0.45, 0.75, f) * 0.6; dark = mix(dark, vec3(0.030, 0.13, 0.24), haze * 0.85);
        float q = nightField(vW); gl_FragColor = vec4(mix(day, dark, night01(q)) + rimGlow(q), 1.0); ${TAIL} }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false;
  // Over the fight the sheet goes through the evening with the sky.
  o.onBeforeRender = () => { const k = DUSK.value; eve.uEve.value = smooth(k, 0, 0.2); if (k > 0) { tone('low', k, eve.uLit.value).lerp(tone('mid', k, T), 0.6); tone('high', k, eve.uShy.value); } };
  return o;
}

/** Heaps of cloud: a few shapes, set down hundreds of times. */
function heaps(group: THREE.Group) {
  const R = rng(62), mat = hideMat({ cloud: true, rim: 0.45 }), shapes = [billow(3, 5), billow(21, 5), billow(47, 5)], mids = [billow(3, 4), billow(21, 4)], small = [billow(5, 3), billow(33, 3)], lists = new Map<string, { at: number[] }>(), size = 34;
  const add = (x: number, y: number, z: number, r: number, flat = 1) => { const how = z > -6 ? 0 : z > -26 ? 1 : 2, k = `${Math.floor(x / size)}|${how}|${Math.floor(R() * (how ? 2 : 3))}`; let l = lists.get(k); if (!l) lists.set(k, (l = { at: [] })); l.at.push(x, y, z, r, flat, R() * 6.283); };
  // The shore: low cloud lapping behind the lower toe.
  for (let x = -34; x < 60; x += 3.1) { const j = R() * 2; add(x + j, -3.0 + R() * 0.6, -11.5 - R() * 4, 2.6 + R() * 1.3, 0.8); if (R() < 0.75) add(x + R() * 3, -3.0 + R(), -19 - R() * 6, 3.4 + R() * 2, 0.85); }
  for (let x = -22; x < 60; x += 4.2) add(x + R() * 2, -8.0 + R() * 0.8, 1.6 + R() * 2.5, 2.4 + R() * 0.8, 0.8);
  for (const [x, y] of [[-17, 1], [-19.5, 4], [-18, -2.5], [-22, 0.5], [-24, 6]]) add(x, y - 1.5, -2.5 - R() * 3, 3.4 + R(), 0.9);
  // The bank of cloud right of the first leg, up to the level where the leg stands.
  for (let x = 63; x < 80; x += 2.6) for (let y = -2; y < 15; y += 3.2) add(x + R() * 1.6 + (y > 6 ? 0 : 1.2), y + R(), 0.5 - R() * 5.5, 2.5 + R() * 0.9, 0.95);
  for (let x = 62; x < 147; x += 2.5) { const t = cloudTop(x); add(x + R(), t - 1.4 + R() * 0.9, 1.6 - R() * 4.5, 2.2 + R() * 1.1, 0.85); add(x + R() * 2, t - 0.8 + R() * 1.2, -8 - R() * 5, 2.8 + R() * 1.6, 0.85); if (R() < 0.8) add(x + R() * 2, t - 0.6 + R() * 2.0, -17 - R() * 7, 3.6 + R() * 2.2, 0.9); }
  for (let x = 56; x < 64; x += 2.2) add(x + R(), 9.0 + (x - 56) * 0.45, -14 - R() * 4, 2.6 + R(), 0.9);
  // Great heads of cumulus, far off.
  for (const [x, z, s, n] of [[-34, -78, 1.25, 7], [4, -92, 1.6, 9], [34, -70, 1.15, 7], [66, -96, 1.7, 9], [92, -74, 1.0, 6], [118, -98, 1.3, 7]] as const) for (let i = 0; i < n; i++) { const a = R() * 6.283, d = Math.sqrt(R()), up = 1 - d; add(x + Math.cos(a) * d * 17 * s, cloudTop(x) - 1 + up * 15 * s * (0.6 + 0.6 * R()), z + Math.sin(a) * d * 6, (5 + 3.2 * up + R() * 2) * s, 0.95); }
  // A soft shoulder where his own bright bank of cloud begins.
  for (const [x, y, r] of [[95, 25.6, 4.0], [100, 27.4, 4.2], [105, 28.0, 4.4], [110, 27.6, 4.0], [115, 26.6, 3.8]]) add(x, y, -29 - R() * 1.5, r, 0.8);
  // Beyond the bank, and out of his way.
  for (let x = 176; x < 206; x += 2.7) { const t = 29.4 - (x - 176) * 0.13; add(x + 3 + R(), t - 1.2, 3.4 - R() * 2, 2.6 + R() * 1.1, 0.8); add(x + 2 + R(), t, -2 - R() * 4, 3.0 + R() * 1.4, 0.8); add(x + 1 + R(), t + 0.7, -8 - R() * 4, 3.0 + R() * 1.5, 0.8); }
  const o = new THREE.Object3D(); for (const [k, l] of lists) { const [, far, v] = k.split('|').map(Number), n = l.at.length / 6, m = new THREE.InstancedMesh([shapes, mids, small][far][v], mat, n);
    for (let i = 0; i < n; i++) { const [x, y, z, r, flat, ry] = l.at.slice(i * 6, i * 6 + 6); o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.set(r, r * flat, r); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.computeBoundingSphere(); m.boundingSphere!.radius += 6; m.castShadow = false; m.receiveShadow = far < 2; group.add(m); }
}

const DOWN = 130;
/** Loose down, rocking as it falls, always a little of it wherever the camera looks. */
function drift() {
  const g = new THREE.InstancedBufferGeometry(), pos: number[] = [], uv: number[] = [], idx: number[] = [], R = rng(3); const N = 6;
  for (let i = 0; i <= N; i++) { const v = i / N, w = Math.pow(Math.sin(Math.PI * (0.05 + 0.95 * v)), 0.7) * 0.17; for (const s of [-1, 1]) { pos.push(s * w, v - 0.5, 0.22 * (v - 0.5) * (v - 0.5) * 2 - Math.abs(s) * 0.03); uv.push(s, v); } if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const s = new Float32Array(DOWN * 4); for (let i = 0; i < DOWN; i++) s.set([R(), R(), R(), R()], i * 4); g.setAttribute('aS', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = DOWN;
  const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: base(), side: THREE.DoubleSide, fog: false,
    vertexShader: /* glsl */ `attribute vec4 aS; uniform float uTime; varying vec3 vW; varying vec2 vU; varying float vK, vL;
      void main(){ vU = uv; vK = aS.w; vec3 box = vec3(38.0, 24.0, 15.0), c = cameraPosition + vec3(0.0, -2.0, -24.0); float t = uTime; vec3 p = vec3(aS.x * box.x + t * (0.25 + 0.3 * aS.w), aS.y * box.y - t * (0.45 + 0.5 * aS.z), aS.z * box.z); p.x += sin(t * 0.8 + aS.w * 40.0) * 0.9; p = c - box * 0.5 + mod(p - c + box * 0.5, box);
        float a = sin(t * 0.8 + aS.w * 40.0 + 1.2) * 0.9, b = aS.x * 6.28 + t * 0.3, sc = 0.20 + 0.34 * aS.w * aS.w; vec3 q = position * sc * 1.4; q.xy = mat2(cos(a), sin(a), -sin(a), cos(a)) * q.xy; q.xz = mat2(cos(b), sin(b), -sin(b), cos(b)) * q.xz; q.yz = mat2(cos(0.9), sin(0.9), -sin(0.9), cos(0.9)) * q.yz;
        vW = p + q; vL = smoothstep(0.0, 1.5, 7.5 - abs(p.z - c.z)); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec3 vW; varying vec2 vU; varying float vK, vL; uniform vec3 uHor; ${NIGHT_GLSL}
      void main(){ if (vL < 0.3) discard; float v = abs(vU.x), n = night01(nightField(vW)), shaft = smoothstep(0.22, 0.08, v), barb = 0.5 + 0.5 * sin((vU.y * 13.0 - v * 2.4) * 6.28), edge = smoothstep(0.62, 0.95, v);
        vec3 day = mix(vec3(1.0, 0.955, 0.87), vec3(0.50, 0.59, 0.92), clamp(0.18 + shaft * 0.45 + edge * 0.55 + barb * 0.10, 0.0, 1.0)); vec3 night = mix(vec3(0.05, 0.08, 0.26), mix(vec3(0.25, 0.85, 1.05), vec3(0.75, 0.5, 1.2), vK), edge * 0.8 + shaft * 0.5 + 0.18);
        gl_FragColor = vec4(mix(day, night, n), 1.0); ${TAIL} }` })); o.frustumCulled = false; return { mesh: o, g };
}

export function buildSky(group: THREE.Group) { const d = drift(), f = floor(); heaps(group); group.add(f, d.mesh); return { /** 0..1: lets the far sea of cloud down out of sight */ sink(k: number) { f.visible = k < 0.99; f.position.y = -26 * k; }, setQuality(q: 0 | 1 | 2) { d.g.instanceCount = [40, 80, DOWN][q]; } }; }
