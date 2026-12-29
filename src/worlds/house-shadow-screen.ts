/** The Shadow House: the lit cloth and everything that falls on it. Where the shadows are is told by `shadowsNow` of sim-house.ts and never decided here; once the creature is awake it lives by its own puppet strings. */
import * as THREE from 'three';
import { damp } from '../actors-kit';
import { CREATURES, type Creature } from '../house-creatures';
import { rng } from '../art';
import { SCREEN, findsOf, type Hung, type Point, type ShadowState } from '../sim-house';
import type { Frame } from '../contracts';
import { TAU, crescent, shapes, sprig, star } from './house-shadow-kit';

const { x0, x1, y0, y1, z: Z } = SCREEN, { sin, cos, min, max, abs, PI } = Math, clamp = THREE.MathUtils.clamp, smooth = THREE.MathUtils.smoothstep;
/** Uniforms of the cloth and of all its shadows. */
const L = { uAt: { value: new THREE.Vector2(2, 0.5) }, uT: { value: 0 }, uWarm: { value: 0 }, uJoy: { value: 0 }, uRing: { value: new THREE.Vector4(7, 4, 99, 0) } };
/** One colour for each point of the cloth. The shadows ask for it too, so that weave and folds run on through them. */
const CLOTH = /* glsl */ `
uniform vec2 uAt; uniform float uT, uWarm, uJoy; uniform vec4 uRing;
float ch(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float cn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(ch(i), ch(i+vec2(1,0)), f.x), mix(ch(i+vec2(0,1)), ch(i+vec2(1,1)), f.x), f.y); }
vec3 cloth(vec2 p){
  vec4 b = vec4(${[x0, x1, y0, y1].map(n => n.toFixed(3)).join()}); vec2 lo = p - b.xz, hi = b.yw - p; float e = min(min(lo.x, hi.x), min(lo.y, hi.y));
  float d = length((p - uAt) * vec2(1.0, 1.08)), flick = 1.0 + 0.012 * sin(uT * 9.0) + 0.01 * sin(uT * 5.3);
  /* his light, spread over the seven steps between him and the cloth */
  float l = flick * pow(42.0 / (42.0 + d * d), 1.55);
  vec3 c = mix(vec3(0.085, 0.022, 0.055), vec3(0.58, 0.165, 0.045), smoothstep(0.02, 0.50, l)); c = mix(c, vec3(1.00, 0.480, 0.130), smoothstep(0.34, 0.90, l)); c += vec3(0.20, 0.20, 0.10) * smoothstep(0.72, 1.0, l);
  /* slubs in the weave, a seam, folds that run in from the lacing */
  float w = cn(vec2(p.x * 2.2, p.y * 46.0)) * 0.5 + cn(vec2(p.x * 46.0, p.y * 2.2)) * 0.5; c *= 0.90 + 0.20 * w; c *= 0.93 + 0.14 * cn(p * 0.55 + 3.0);
  float s = abs(p.x - 9.05 - 0.02 * sin(p.y * 2.0)); c *= 1.0 - 0.16 * smoothstep(0.05, 0.0, s) + 0.08 * smoothstep(0.03, 0.0, abs(s - 0.07));
  float n = lo.x < hi.x ? lo.x : hi.x, f = sin(p.y * 5.6) * exp(-n * 1.5) + sin(p.x * 5.6) * exp(-min(lo.y, hi.y) * 1.8); c *= 1.0 + 0.10 * f;
  /* the hem, doubled over and stitched */
  c *= mix(0.72, 1.0, smoothstep(0.0, 0.30, e)); c *= 1.0 - 0.3 * smoothstep(0.02, 0.0, abs(e - 0.17)) * step(0.45, fract((e == lo.x || e == hi.x ? p.y : p.x) * 4.0));
  c += vec3(0.60, 0.20, 0.03) * uWarm * exp(-e * 1.25) * 0.42 + vec3(0.20, 0.115, 0.035) * uJoy * (0.35 + 0.65 * l);
  float r = length(p - uRing.xy) - uRing.z * 9.0; c += vec3(1.0, 0.62, 0.24) * exp(-r * r * 1.6) * uRing.w;
  return c; }
vec3 shade(vec2 p, float k){ vec3 c = cloth(p); return c * mix(vec3(0.88, 0.72, 0.70), vec3(0.055, 0.030, 0.130), pow(k, 0.7)) + vec3(0.026, 0.010, 0.050) * k; }`;
const BOX = `if (p.x < ${x0.toFixed(2)} || p.x > ${x1.toFixed(2)} || p.y < ${y0.toFixed(2)} || p.y > ${y1.toFixed(2)}) discard;`;
const mat = (vertex: string, fragment: string, uniforms: Record<string, THREE.IUniform> = {}, o: THREE.ShaderMaterialParameters = {}) => new THREE.ShaderMaterial({ uniforms: { ...L, ...uniforms }, vertexShader: vertex, fragmentShader: `varying vec2 p; ${CLOTH}\n${fragment}`, side: THREE.DoubleSide, ...o });
const PLAIN = 'varying vec2 p; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); p = w.xy; gl_Position = projectionMatrix * viewMatrix * w; }';

// ------------------------------------------------------------------ the land that grows on the cloth
/** With each find a little more of a paper land grows up behind the creature: first what is at its feet, then trees or boats, at last moon and stars. `aLay`: how dark (0..1), where its foot is, with which find it comes, how much it stirs. */
function land(turn: number, finds: number) {
  const P: number[] = [], A: number[] = [], r = rng(31 + turn), z = (k: number) => Z + 0.012 + k * 0.012;
  const put = (rings: [number, number][][], x: number, y: number, s: number, dark: number, foot: number, find: number, stir = 0, flip = 1, holes: [number, number][][] = []) => { const g = new THREE.ShapeGeometry(shapes(rings, holes), 1), q = g.index ? g.toNonIndexed() : g, a = q.attributes.position; for (let i = 0; i < a.count; i++) { P.push(x + a.getX(i) * s * flip, y + a.getY(i) * s, z(dark)); A.push(dark, foot, find, stir); } g.dispose(); };
  const last = finds, two = Math.min(2, finds), hill = (y: number, amp: number, k: number, dark: number, find: number, ph: number) => { const t: [number, number][] = []; for (let i = 0; i <= 60; i++) { const x = x0 - 0.1 + (i / 60) * (x1 - x0 + 0.2); t.push([x, y + sin(x * k + ph) * amp + sin(x * k * 2.3 + ph * 2) * amp * 0.3]); } put([[...t, [x1 + 0.1, y0 - 0.2], [x0 - 0.1, y0 - 0.2]]], 0, 0, 1, dark, y0, find); };
  const blade = (x: number, h: number, dark: number, find: number, lean: number) => put([[[-0.05 * h, 0], [lean * h * 0.35 - 0.02 * h, h * 0.55], [lean * h, h], [lean * h * 0.35 + 0.05 * h, h * 0.5], [0.05 * h, 0]]], x, y0 - 0.05, 1, dark, y0, find, 0.05 * h);
  const bloom = (x: number, h: number, dark: number, find: number, n: number) => { put([[[-0.03, 0], [-0.02, h], [0.02, h], [0.03, 0]]], x, y0, 1, dark, y0, find, 0.06); put([sprig(0.4, 0.13, 0.7), sprig(0.36, 0.12, PI - 0.6)], x, y0 + h * 0.35, 1, dark, y0, find, 0.04); put(Array.from({ length: n }, (_, i) => sprig(0.3, 0.11, (i / n) * TAU + 0.3)), x, y0 + h, 0.85, dark, y0, find, 0.06); };
  const tree = (x: number, h: number, dark: number, find: number) => { put([[[-0.13, 0], [-0.06, h * 0.6], [0.06, h * 0.6], [0.14, 0]]], x, y0, 1, dark, y0, find); const all: [number, number][][] = []; for (let i = 0; i < 26; i++) { const a = r() * TAU, q = Math.sqrt(r()) * h * 0.3; all.push(sprig(0.42, 0.15, a + r() - 0.5).map(([u, v]) => [u + cos(a) * q, v + sin(a) * q * 0.9])); } put([Array.from({ length: 22 }, (_, i) => [cos((i / 22) * TAU) * h * (0.29 + 0.03 * (i % 2)), sin((i / 22) * TAU) * h * (0.27 + 0.03 * (i % 2))]), ...all], x, y0 + h * 0.74, 1, dark, y0, find, 0.03); };
  if (turn === 2) {
    // The sea: three rows of cut waves, a paper boat and its little sister, some fish.
    const waves = (y: number, w: number, h: number, dark: number, find: number, ph: number) => { const t: [number, number][] = []; for (let x = x0 - 0.6 - ph; x < x1 + 0.6; x += w) for (const [u, v] of [[0, 0], [0.2, 0.18], [0.45, 0.62], [0.72, 1], [0.95, 0.96], [0.84, 0.72], [0.8, 0.45], [0.88, 0.16]]) t.push([x + u * w, y + v * h]); put([[...t, [x1 + 0.6, y0 - 0.3], [x0 - 0.6 - ph, y0 - 0.3]]], 0, 0, 1, dark, y0, find, 0.12); };
    waves(1.75, 1.5, 0.34, 0.16, 1, 0.5); waves(1.38, 1.15, 0.32, 0.34, 1, 0.2); waves(0.98, 0.9, 0.3, 0.6, 1, 0.7);
    const boat: [number, number][][] = [[[-1, 0.36], [-0.62, -0.1], [0.62, -0.1], [1, 0.36], [0.4, 0.3], [0, 1.05], [-0.4, 0.3]]]; put(boat, 2.5, 2.1, 0.95, 0.22, y0, two, 0.09); put(boat, 11.7, 2.05, 0.6, 0.16, y0, two, 0.07);
  } else {
    hill(1.9, 0.34, 0.62, 0.1, 1, 1.2 + turn); hill(1.42, 0.2, 0.9, 0.2, 1, 3.4 + turn);
    for (let i = 0; i < 84; i++) { const x = x0 + 0.1 + (i / 84) * (x1 - x0 - 0.2) + r() * 0.1; blade(x, 0.28 + r() * (turn ? 0.9 : 0.55) * (0.4 + 0.6 * abs(cos(x * 0.45))), 0.5 + r() * 0.1, 1, (r() - 0.5) * 0.7); }
    for (const [x, h] of turn ? [[1.5, 1.7], [2.35, 1.1], [11.4, 1.35], [12.5, 2.0], [6.9, 0.9]] : [[1.4, 1.0], [2.9, 0.75], [6.6, 0.7], [11.2, 0.8], [12.6, 1.15]]) bloom(x, h, 0.44, 1, 7);
    if (turn) { for (const [x, h, l] of [[1.2, 3.4, 0.24], [12.9, 3.8, -0.2], [2.0, 2.5, 0.35], [12.1, 2.6, -0.4]]) for (let k = 0; k < 8; k++) put([sprig(0.62 - k * 0.05, 0.13, 0.35 + k * 0.04), sprig(0.62 - k * 0.05, 0.13, PI - 0.35 - k * 0.04)], x + l * k * k * 0.03 * h * 0.3, y0 + (0.18 + k * 0.105) * h, 1, 0.26, y0, two, 0.02 + k * 0.012); }
    else { tree(1.9, 3.1, 0.24, two); tree(12.35, 2.5, 0.2, two); tree(11.1, 1.7, 0.13, two); for (let i = 0; i < 6; i++) put([[[-0.05, 0], [-0.05, 0.5], [0, 0.6], [0.05, 0.5], [0.05, 0]], [[-0.02, 0.32], [0.62, 0.36], [0.62, 0.28], [-0.02, 0.24]]], 4.0 + i * 0.6, y0 + 0.2, 1, 0.22, y0, two); }
  }
  // Moon and stars come down from above: their foot is the upper edge.
  put([crescent(0.82)], turn === 1 ? 11.6 : 2.5, 7.35, 1, 0.3, y1, last, 0.03); for (let i = 0; i < 15; i++) { const x = x0 + 0.8 + (i / 14) * (x1 - x0 - 1.6), y = 6.7 + r() * 1.9; if (abs(x - (turn === 1 ? 11.6 : 2.5)) < 1.3) continue; put([star(0.1 + r() * 0.13, 5, 0.42)], x, y, 1, 0.24, y1, last, 0.02); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aLay', new THREE.Float32BufferAttribute(A, 4)); return g;
}

// ------------------------------------------------------------------ the creature as a puppet
interface Pose { x: number; y: number; r: number; sx: number; sy: number }
/** How it gets about: where it is, seen from where it woke, which way it looks, its hop and its springs. */
interface Life { x: number; y: number; dir: number; turn: number; hop: number; rest: number; hops: number; tilt: number; ear: number; earV: number; sx: number; sy: number; spout: number }
const newLife = (): Life => ({ x: 0, y: 0, dir: 1, turn: 1, hop: -1, rest: 0.2, hops: 0, tilt: 0, ear: 0, earV: 0, sx: 1, sy: 1, spout: 1 });
/** Turns and stretches a part round a point of the creature. */
const swing = (o: Pose, at: [number, number], px: number, py: number, r: number, sx = 1, sy = sx) => { const dx = (at[0] - px) * sx, dy = (at[1] - py) * sy, c = cos(r), s = sin(r); o.x = px + dx * c - dy * s - at[0]; o.y = py + dx * s + dy * c - at[1]; o.r = r; o.sx = sx; o.sy = sy; };
const FEET = -2.12;

/** The cloth with all its shadows. `update` is given what the rules say. */
export function createScreen(turn: number) {
  const group = new THREE.Group(), c: Creature = CREATURES[turn], finds = findsOf(turn), n = c.parts.length;
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), mat(PLAIN, 'void main(){ gl_FragColor = vec4(cloth(p), 1.0); }')); sheet.position.set((x0 + x1) / 2, (y0 + y1) / 2, Z); group.add(sheet);
  const uFound = { value: 0 }, grown = new THREE.Mesh(land(turn, finds), mat(`attribute vec4 aLay; varying vec2 p; varying float vD; uniform float uT, uFound;
    void main(){ vec3 q = position; float k = clamp(uFound - aLay.z + 1.0, 0.0, 1.0), d = clamp(k * 1.7 - 0.7 * fract(position.x * 0.37), 0.0, 1.0); float g = d < 1.0 ? 1.0 - pow(1.0 - d, 3.0) * cos(d * 7.0) : 1.0; q.y = aLay.y + (q.y - aLay.y) * g;
      q.x += aLay.w * sin(uT * 1.3 + position.x * 0.9) * min(1.0, abs(position.y - aLay.y) + (aLay.w > 0.1 ? 1.0 : 0.0)); if (d <= 0.0) q.z -= 1.0; p = q.xy; vD = aLay.x; gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0); }`,
    `varying float vD; void main(){ ${BOX} gl_FragColor = vec4(shade(p, vD), 1.0); }`, { uFound })); grown.frustumCulled = false; group.add(grown);
  // The hill or the wave that lifts itself under its feet.
  const bump = new THREE.Shape(); { const w = turn === 2 ? 6.6 : 4.2, sea = turn === 2; const top = (x: number) => Math.pow(max(0, cos((min(w, abs(x)) / w) * PI * 0.5)), sea ? 0.9 : 1.4); bump.moveTo(-w, 0); for (let i = 1; i < 120; i++) { const x = -w + (i / 120) * 2 * w; bump.lineTo(x, top(x) * (sea ? 0.94 + 0.06 * (1 - abs(sin(x * 2.4 + 0.5))) : 1)); } if (sea) for (let j = 0; j < 4; j++) for (let i = -6; i < 7; i++) { const x = (i + (j % 2) * 0.5) * 1.05, y = top(x) * 0.94 - 0.13 - j * 0.17; if (y < 0.06) continue; bump.holes.push(new THREE.Path(Array.from({ length: 14 }, (_, k) => { const a = k < 7 ? PI * (0.12 + 0.76 * (k / 6)) : PI * (0.88 - 0.76 * ((k - 7) / 6)); return new THREE.Vector2(x + cos(a) * 0.34, y + sin(a) * (k < 7 ? 0.07 : 0.045)); }))); } bump.lineTo(w, 0); }
  const mound = new THREE.Mesh(new THREE.ShapeGeometry(bump), mat(PLAIN, `void main(){ ${BOX} gl_FragColor = vec4(shade(p, 0.42), 1.0); }`)); mound.position.z = Z + 0.026; group.add(mound);

  const uWave = { value: new THREE.Vector4(0, 0, 0, 1) }, dark = mat(`varying vec2 p; uniform vec4 uWave; uniform float uT; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); float q = (w.x - uWave.x) * uWave.w; w.y += uWave.z * sin(q * 0.95 - uT * 3.1) * smoothstep(2.6, -3.4, q); p = w.xy; gl_Position = projectionMatrix * viewMatrix * w; }`, `void main(){ ${BOX} gl_FragColor = vec4(shade(p, 1.0), 1.0); }`, { uWave });
  const puppet = new THREE.Group(), body = new THREE.Group(); puppet.add(body); puppet.position.z = Z + 0.04; group.add(puppet);
  const parts = c.parts.map((q, i) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(shapes(q.rings, q.holes), 1), dark); m.position.z = i * 0.002; m.frustumCulled = false; body.add(m); return m; }), poses: Pose[] = parts.map(() => ({ x: 0, y: 0, r: 0, sx: 1, sy: 1 }));
  // Lids and pupils: the eye is a hole, so an open eye is a spot of light.
  const eyes = (turn === 1 ? [[1.68, 1.75, 3], [2.97, 1.66, 3]] : [c.eye]).map(([x, y, i]) => { const own = parts[i], at = c.parts[i].at, R = turn === 1 ? 0.12 : 0.14, disc = new THREE.CircleGeometry(1, 18), lid = new THREE.Mesh(disc, dark), pupil = new THREE.Mesh(disc, dark); lid.frustumCulled = pupil.frustumCulled = false; lid.position.set(x - at[0], y - at[1], 0.001); pupil.position.set(x - at[0], y - at[1], 0.001); pupil.scale.setScalar(R * 0.52); own.add(lid, pupil); return { lid, pupil, x: x - at[0], y: y - at[1], R }; });
  // Shadows of the strings, which let go when it wakes.
  const lines = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.035, 1).translate(0, 0.5, 0), mat('varying vec2 p; void main(){ vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); p = w.xy; gl_Position = projectionMatrix * viewMatrix * w; }', `void main(){ ${BOX} gl_FragColor = vec4(shade(p, 0.34), 1.0); }`), n); lines.frustumCulled = false; lines.position.z = Z + 0.008; group.add(lines); const M = new THREE.Matrix4(), tops = c.parts.map(q => { let x = 0, y = -9; for (const r of q.rings) for (const v of r) if (v[1] > y) [x, y] = v; return [x, y]; });

  let b = newLife(), T = 0, loud = 1,  blink = 0, up = 0;
  /** It lives: hops, swims or crawls about on the cloth. `dt` 0 when it only stands and stretches. */
  function live(t: number, dt: number, mid: Point, free: number) {
    const lo = x0 + 3.0, hi = x1 - 3.0, floor = y0 + 0.42 - FEET, air = turn === 2;
    for (const o of poses) { o.x = o.y = o.r = 0; o.sx = o.sy = 1; }
    // Awake: it draws itself in, stretches as tall as it can, and shakes itself.
    const s = smooth(t, 0.02, 0.28) - smooth(t, 0.28, 0.5), l = smooth(t, 0.34, 0.75) - smooth(t, 1.05, 1.35), shake = smooth(t, 1.2, 1.3) * (1 - smooth(t, 1.5, 1.75)); b.sy = 1 - 0.13 * s + 0.13 * l; b.sx = 1 + 0.09 * s - 0.07 * l; b.tilt = shake * 0.05 * sin(t * 42); let lift = 0, pull = 0;
    if (dt && free > 0) {
      if (turn === 0) {
        // A few hops, a rest in which it looks at him, then on; it turns round before it would leave the cloth.
        if (b.hop < 0) { b.rest -= dt; if (b.rest <= 0) { const X = mid.x + b.x; if ((b.dir > 0 && X > hi - 1) || (b.dir < 0 && X < lo + 1)) { b.dir = -b.dir; b.rest = 0.34; } else { b.hop = 0; b.hops++; } } }
        else { b.hop += dt / 0.52; b.x += b.dir * 2.5 * dt * (b.hop < 0.84 ? 1 : 0); if (b.hop >= 1) { b.hop = -1; b.rest = 0.07; b.earV -= 6; if (b.hops % 4 === 3) { b.rest = 1.7; b.dir = L.uAt.value.x < mid.x + b.x ? -1 : 1; } } }
        const h = b.hop < 0 ? 0 : min(1, b.hop / 0.84), land = b.hop > 0.84 ? sin(((b.hop - 0.84) / 0.16) * PI) : 0, off = b.hop >= 0 && b.hop < 0.16 ? sin((b.hop / 0.16) * PI) : 0; lift = sin(h * PI) * 1.05; b.tilt += b.hop < 0 ? 0 : cos(h * PI) * 0.24 * sin(min(1, h * 6) * PI * 0.5) * (h < 1 ? 1 : 0); b.sy *= 1 - 0.12 * (land + off) + 0.05 * sin(h * PI); b.sx *= 1 + 0.08 * (land + off) + 0.03 * sin(h * PI);
      } else {
        const v = turn === 1 ? 0.5 : 1.25; b.x += b.dir * v * dt * (turn === 1 ? 1 + 0.6 * sin(t * 2.6) : 1); const X = mid.x + b.x; if ((b.dir > 0 && X > hi) || (b.dir < 0 && X < lo)) b.dir = -b.dir;
      }
    }
    b.turn += clamp(b.dir - b.turn, -dt * 7, dt * 7);
    if (turn === 0) {
      // Ears are springs; head nods, haunch breathes.
      const want = lift * 0.32 - l * 0.16 + 0.05 * sin(t * 2.1); b.earV += ((want - b.ear) * 150 - b.earV * 11) * max(dt, 0.0001); b.ear += b.earV * dt; const tw = max(0, sin(t * 3.7) - 0.86) * 3;
      swing(poses[2], c.parts[2].at, 0.8, 0.7, b.ear + tw * 0.12 - s * 0.35, 1, 1 + l * 0.12 - s * 0.16); const nod = 0.05 * sin(t * 1.9) * (b.hop < 0 ? 1 : 0) + l * 0.12; swing(poses[1], c.parts[1].at, 0.6, 0, nod); poses[2].x += -sin(nod) * 0.9; poses[2].y += nod * 0.3; swing(poses[0], c.parts[0].at, -0.6, FEET, 0, 1 + 0.012 * sin(t * 4.2), 1 + 0.02 * sin(t * 4.2 + 1));
    } else if (turn === 1) {
      // It draws itself long and short; its house nods; the eyes look about, each for itself.
      pull = sin(t * 2.6) * 0.07 + l * 0.14 - s * 0.16; swing(poses[0], c.parts[0].at, -0.4, FEET + 0.15, 0, 1 + pull * 0.8, 1 - pull * 0.35); swing(poses[1], c.parts[1].at, -0.35, -1.3, 0.05 * sin(t * 2.6 - 0.7) + shake * 0.1 * sin(t * 30), 1, 1); poses[2].x = pull * 1.7; swing(poses[2], c.parts[2].at, 1.7, -1.5, -0.05 * sin(t * 1.4) - pull * 0.5, 1, 1 + l * 0.12 - s * 0.24); poses[2].x += pull * 1.7;
      const h = poses[2]; swing(poses[3], c.parts[3].at, 2.1, 0.5, 0.12 * sin(t * 1.8 + 1) + h.r, 1, 1 + l * 0.22 - s * 0.55 + 0.05 * sin(t * 2.7)); poses[3].x += h.x - h.r * 0.9; poses[3].y += (h.sy - 1) * 1.9;
    } else {
      // The whole of it waves (in the shader); fin and flukes beat, and now and then it breathes out.
      const beat = sin(t * 3.1); swing(poses[2], c.parts[2].at, -2.55, 0.45, beat * 0.2 + l * 0.3, 1, 1); swing(poses[3], c.parts[3].at, 0.5, -1.2, sin(t * 3.1 + 1.4) * 0.3 - l * 0.4); lift = 0.34 * sin(t * 0.9); b.tilt += 0.07 * cos(t * 0.9);
      const w = (t + 0.4) % 3.4, out = smooth(w, 0, 0.35) * (1 - smooth(w, 1.7, 2.3)); swing(poses[4], c.parts[4].at, 1.14, 0.86, 0.04 * sin(t * 6), 0.6 + 0.4 * out, max(0.02, out * (1 + 0.07 * sin(t * 9)))); }
    b.y = damp(b.y, free > 0 ? (air ? 4.7 : floor) - mid.y : 0, 3.2, dt); up = lift;
  }
  return {
    group,
    /** `cheer`: 1 once the house has given its gift. */
    update(q: ShadowState, now: { at: Point[]; whole: number; mid: Point }, hung: Hung[], flame: Point, f: Frame, cheer: number) {
      const { dt } = f, awake = q.awake >= 0, done = q.found >= finds, w = awake ? now.whole : 0, { mid } = now; L.uT.value = f.time; L.uAt.value.set(flame.x, flame.y); L.uWarm.value = damp(L.uWarm.value, awake ? 1 : q.warm * q.warm, 6, dt); L.uJoy.value = damp(L.uJoy.value, awake ? 1 : cheer * 0.7, 4, dt); L.uRing.value.z += dt; L.uRing.value.w = loud * max(0, 0.5 - L.uRing.value.z * 0.42);
      uFound.value += clamp(q.found - uFound.value, -4 * dt, 0.75 * dt); T = awake ? q.awake : 0; if (awake) live(T, dt, mid, done ? max(0, T - 1.8) : 0); else if (b.x || b.y || b.dir < 0 || b.turn < 1) b = newLife();
      const k = awake ? w : 0; puppet.position.x = mid.x + b.x * k; puppet.position.y = mid.y + (b.y + up) * k; puppet.scale.set(k ? (abs(b.turn) < 0.06 ? 0.06 : b.turn) : 1, 1, 1);
      // Turned and stretched round its feet, or round its middle if it has none.
      const foot = turn === 2 ? 0 : FEET, tl = k * b.tilt, gx = 1 + (b.sx - 1) * k, gy = 1 + (b.sy - 1) * k; body.rotation.z = tl; body.scale.set(gx, gy, 1); body.position.set(sin(tl) * foot * gy, foot - cos(tl) * foot * gy, 0); if (!k) { body.position.set(0, 0, 0); body.scale.setScalar(1); body.rotation.z = 0; }
      parts.forEach((m, i) => { const o = poses[i], a = now.at[i]; m.position.x = a.x - mid.x + o.x * k; m.position.y = a.y - mid.y + o.y * k; m.rotation.z = o.r * k; m.scale.set(1 + (o.sx - 1) * k, 1 + (o.sy - 1) * k, 1); });
      uWave.value.set(puppet.position.x, 0, turn === 2 ? 0.34 * k : 0, puppet.scale.x < 0 ? -1 : 1);
      // It blinks twice as it wakes, then as often as anybody.
      const e = (T - 0.1) * 3.2, nap = awake ? (e > 0 && e < 2 ? abs(sin(e * PI)) : max(0, 1 - abs(((T + 1.1) % 3.1) - 1.6) * 11)) : 0; blink = nap; for (const o of eyes) { o.lid.visible = blink > 0.03; o.lid.scale.set(o.R * 1.15, o.R * 1.2 * min(1, blink * 1.2), 1); o.pupil.visible = k > 0.5; const lx = flame.x - puppet.position.x, ly = flame.y - puppet.position.y, d = Math.hypot(lx, ly) || 1; o.pupil.position.x = o.x + (lx / d) * o.R * 0.42 * (b.turn < 0 ? -1 : 1); o.pupil.position.y = o.y + (ly / d) * o.R * 0.42; }
      // The hill rises to its feet, and sinks with it when it is free to go.
      const top = max(0.02, puppet.position.y - up * k + (turn === 2 ? -1.15 : FEET + 0.1) - y0); mound.position.x = damp(mound.position.x, done && T > 1.8 ? 7 : mid.x, done && T > 1.8 ? 1.2 : 99, dt); mound.position.y = y0; mound.scale.set(done && T > 1.8 ? 1 + smooth(T, 1.8, 3.4) * 0.9 : 1, max(0.001, top * k), 1); mound.visible = k > 0.01;
      hung.forEach((_, i) => { const a = now.at[i], t = tops[i], y = min(y1, a.y + t[1] - 0.05); M.makeScale(1, max(0, y1 - y) * (1 - smooth(now.whole, 0.1, 0.8)), 1); M.setPosition(a.x + t[0], y, 0); lines.setMatrixAt(i, M); }); lines.instanceMatrix.needsUpdate = true; lines.visible = now.whole < 0.8;
    },
    /** He has come a third nearer, `n` of 3: a faint ring runs out from the middle of the shadows. */ warmer(p: Point, n: number) { loud = 0.12 + 0.09 * n; L.uRing.value.set(p.x, p.y, 0, 0.5 * loud); },
    alive(x: number, y: number) { loud = 1; L.uRing.value.set(x, y, 0, 0.5); },
    reset() { b = newLife(); uFound.value = 0; L.uJoy.value = L.uWarm.value = 0; L.uRing.value.set(7, 4, 99, 0); up = 0; mound.visible = false; },
  };
}
