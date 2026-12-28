/**
 * Nana Fathom on the board: the very one of her level (`createNana`, src/nana.ts), but stood still once and gathered into one mesh, since on the board she may cost no more than a house. What still moves is moved by her paint and by three numbers: the frill of her foot, her head and neck, her eyelids, and the light that runs up her shell.
 * She looks along +x, her sole at 0, `HIGH_` high. By night she is a dark hill with warm windows and a line of light where the sea touches her; by day her own bright self.
 */
import * as THREE from 'three';
import { createNana } from '../../nana';
import { nanaMat, paint as herPaint } from '../../nana-mat';
import { LIGHT } from '../../nana-shape';
import { B, HEADER, LEVEL, MORNING, NOISE, SEA, V, clamp, lerp, vec } from './kit';

export const HIGH_ = 2.0, UNIT = HIGH_ / LIGHT.top;
/** Where her head is, in her own units: what bends, bends about it. */
const HEAD = V(20.9, 11.2, 5.8);
export interface Mood { /** how fast she goes, 0 to 1 */ walk: number; /** her eyelids: 0 wide open, 1 shut */ lids: number; smile: number; /** her lamp, 0 to 1; the light runs up through her windows with it */ lamp: number; /** her head: forward, up, and nodding, in her own units */ head: [number, number, number]; /** windows of her four storeys */ lit: [number, number, number, number]; /** she is startled, or glad */ wide: number }
export interface BoardNana { group: THREE.Group; mood: Mood; update(time: number, dt: number): void; /** the middle of her lamp, on the board */ lamp: THREE.Vector3; tris: number }

export function buildNana(): BoardNana {
  const her = createNana(), root = her.group.children[0], U = herPaint(), uHead = { value: new THREE.Vector4() }, group = new THREE.Group(); group.name = 'nana';
  her.update({ time: 1.1, dt: 0, awake: 1 }); her.group.updateMatrixWorld(true); const home = root.matrixWorld.clone().invert();
  const P: number[] = [], N: number[] = [], K: number[] = [], A: number[] = [], L: number[] = [], LN: number[] = [], H: number[] = [], M = new THREE.Matrix4(), NM = new THREE.Matrix3(), p = V(0, 0, 0), n = V(0, 0, 0), ONE = [1, 1, 1];
  for (const o of root.children as THREE.Mesh[]) {
    const g = o.geometry, mat = o.material as THREE.Material; if ((mat as THREE.ShaderMaterial).isShaderMaterial) continue; // the beam is drawn by the last scene
    M.multiplyMatrices(home, o.matrixWorld); NM.getNormalMatrix(M); const pos = g.attributes.position, nor = g.attributes.normal, col = g.attributes.color, kind = g.attributes.aK, pane = !kind, ix = g.index, count = ix ? ix.count : pos.count, face = o.position.distanceTo(HEAD) < 14 && o.position.y > 5 && o.position.x > 10;
    // her neck and both stalks are one mesh, whose course is already in the board's own space: the neck bends along its length
    const tubes = !face && !pane && o.position.lengthSq() < 0.01 && !!kind && pos.count === 3 * 13 * 11;
    for (let q = 0; q < count; q++) { const i = ix ? ix.getX(q) : q; p.fromBufferAttribute(pos, i); L.push(p.x, p.y, p.z); p.applyMatrix4(M); P.push(p.x, p.y, p.z); n.fromBufferAttribute(nor, i); LN.push(n.x, n.y, n.z); n.applyMatrix3(NM).normalize(); N.push(n.x, n.y, n.z);
      A.push(...(col ? [col.getX(i), col.getY(i), col.getZ(i)] : ONE)); K.push(...(kind ? [kind.getX(i), kind.getY(i), kind.getZ(i), kind.getW(i)] : [11, 3.4, 0, 0])); H.push(face ? 1 : tubes ? (i < 143 ? Math.pow(kind.getW(i), 1.6) : 1) : 0); }
  }
  const g = new THREE.BufferGeometry(), put = (k: string, a: number[], w: number) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, w)); put('position', P, 3); put('normal', N, 3); put('color', A, 3); put('aK', K, 4); put('aL', L, 3); put('aN', LN, 3); put('aH', H, 1);
  const m = nanaMat(U), hers = m.onBeforeCompile; m.envMapIntensity = 0.5; m.customProgramCacheKey = () => 'nana on the board';
  m.onBeforeCompile = (sh, r) => {
    hers.call(m, sh, r); Object.assign(sh.uniforms, B, { uHead }); const swap = (s: 'vertexShader' | 'fragmentShader', a: string, b: string) => { if (!sh[s].includes(a)) throw new Error(`her paint has changed: ${a}`); sh[s] = sh[s].replace(a, b); };
    swap('vertexShader', 'attribute vec4 aK;', 'attribute vec4 aK; attribute vec3 aL, aN; attribute float aH; uniform vec4 uHead; varying vec3 vMW;');
    swap('vertexShader', 'vL = position; vNl = normal;', `vL = aL; vNl = aN; { vec3 r = position - vec3(${HEAD.x.toFixed(1)}, ${HEAD.y.toFixed(1)}, ${HEAD.z.toFixed(1)}); transformed += aH * (uHead.xyz + vec3(-r.y, r.x, 0.0) * uHead.w); }`);
    swap('vertexShader', '#include <project_vertex>', '#include <project_vertex>\nvMW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    swap('fragmentShader', 'uniform float uTime, uRun, uDawn;', `uniform float uRun; varying vec3 vMW; ${NOISE} ${HEADER.replace('uniform vec4 uHero;', 'uniform vec4 uHero; uniform float uDawn;')} ${LEVEL} ${MORNING}`);
    swap('fragmentShader', 'if (kd == 11.0) { tLight = b * vK.y; }', 'if (kd == 11.0) { g = mix(vec3(0.02, 0.03, 0.09), vec3(1.0, 0.75, 0.35), uLit.w); tLight = vec3(1.0, 0.72, 0.30) * vK.y * uLit.w; tShine = 1.0; }');
    swap('fragmentShader', '#include <opaque_fragment>', /* glsl */ `{ vec3 mo = mornAt(vMW.xz), wn = inverseTransformDirection(normal, viewMatrix); float y = vMW.y - seaLv(vMW.xz, uTime), up = max(0.0, y), high = seaUp(vMW.xz), day = mo.x; vec3 k = diffuseColor.rgb;
      vec3 night = k * (mix(vec3(0.16, 0.26, 0.34), vec3(0.34, 0.62, 0.66), 0.5 + 0.5 * wn.y) + vec3(0.72, 1.0, 0.88) * min(1.0, reflectedLight.directDiffuse.g * 2.0) * 0.30 + ${vec(0xff7a70)} * exp(-up * 2.6) * mix(0.55, 1.1, high) * (0.75 - 0.45 * wn.y) + lampLight(vMW, wn) * 0.9) + totalEmissiveRadiance * 1.1;
      vec3 morn = k * (mix(vec3(0.34, 0.34, 0.32), vec3(0.50, 0.66, 0.78), wn.y * 0.5 + 0.5) * 0.58 + vec3(1.18, 0.96, 0.66) * min(1.0, reflectedLight.directDiffuse.g * 2.6) * 0.80) + totalEmissiveRadiance * 0.35; { float g_ = dot(morn, vec3(0.3, 0.59, 0.11)); morn = max(vec3(0.0), mix(vec3(g_), morn, 1.22)); morn /= 1.0 + 0.5 * max(0.0, g_ - 0.45); } vec3 q = mix(night, morn, day) + mo.y * vec3(1.0, 0.55, 0.20) * (0.10 + 0.30 * k) + reflectedLight.directSpecular * 0.35;
      float under = smoothstep(0.0, -0.30, y); q = mix(q, q * mix(vec3(1.35, 0.55, 0.62), vec3(0.35, 0.95, 1.0), day) + mix(${vec(SEA.mid)}, vec3(0.02, 0.36, 0.42), day) * 0.10, under); float fy = fwidth(y), w = 0.016 + 0.6 * min(fy, 0.03); q += exp(-pow((y - 0.012) / w, 2.0)) * smoothstep(0.16, 0.05, fy) * mix(${vec(SEA.line)} * 0.80, vec3(1.0, 1.0, 0.95) * 0.62, day); outgoingLight = q; }
      #include <opaque_fragment>`);
  };
  const mesh = new THREE.Mesh(g, m); mesh.name = 'nana'; mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; group.add(mesh); mesh.scale.setScalar(UNIT);
  const mood: Mood = { walk: 0, lids: 0.42, smile: 0.5, lamp: 0, head: [0, 0, 0], lit: [0.5, 0.2, 0, 0], wide: 0 }, lamp = V(0, 0, 0); let due = 3;
  return { group, mood, lamp, tris: P.length / 9, update(time, dt) {
    due -= dt; if (due < -0.22) due = 3 + 2.6 * Math.abs(Math.sin(time * 7.3)); const blink = due < 0 ? Math.sin((Math.PI * -due) / 0.22) : 0, lid = clamp(lerp(mood.lids, 1, blink), 0, 1), step = mood.walk * Math.sin(time * 2.6);
    U.uEye.value.set(lid, Math.max(0.12, lid > 0.6 ? (lid - 0.6) * 2.5 : 0, blink), 0.55 + 0.3 * mood.wide, 1); U.uMood.value.set(mood.walk, mood.smile, 0.7, 0); U.uRun.value = mood.lamp > 0 ? lerp(-2, 46, clamp(mood.lamp * 1.25, 0, 1)) : -50; U.uLit.value.set(...mood.lit); U.uLit.value.w = Math.max(mood.lit[3], clamp(mood.lamp * 4 - 3, 0, 1));
    uHead.value.set(mood.head[0] + 0.7 * step, mood.head[1] + 0.22 * Math.sin(time * 0.9) + 0.25 * step, 0, mood.head[2] + 0.012 * Math.sin(time * 0.6)); mesh.position.y = 0.012 * step; lamp.set(0, LIGHT.lamp * UNIT, 0).applyMatrix4(group.matrixWorld);
  } };
}
