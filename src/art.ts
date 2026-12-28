/** Shared look: palette, the colour-waking material, noise and geometry helpers. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const PAL = {
  ink: 0x17203f, plum: 0x4a2f63, coral: 0xff7f5c, rose: 0xe8587a, gold: 0xffc25a, cream: 0xfff0cf, brass: 0xc98f3f,
  moss: 0x3f9c7c, mossLight: 0x8fd18a, teal: 0x1f7f86, rock: 0x8a6f86, rockDark: 0x4c3d63, bark: 0x7a4d4a, thorn: 0x3a1f4d, flameTeal: 0x59f0d8,
};
export function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash = (x: number, y: number, z: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
/** Smooth value noise, 0..1. */
export function noise(x: number, y = 0, z = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), f = (v: number) => v * v * (3 - 2 * v), u = f(x - xi), v = f(y - yi), w = f(z - zi), L = THREE.MathUtils.lerp;
  const c = (a: number, b: number, d: number) => hash(xi + a, yi + b, zi + d);
  return L(L(L(c(0, 0, 0), c(1, 0, 0), u), L(c(0, 1, 0), c(1, 1, 0), u), v), L(L(c(0, 0, 1), c(1, 0, 1), u), L(c(0, 1, 1), c(1, 1, 1), u), v), w);
}

/** Uniforms shared by every enlivened material and shader. Main updates them each frame. */
export const U = {
  uTime: { value: 0 }, uDawn: { value: 0 }, uHero: { value: new THREE.Vector3() }, uLife: { value: null as unknown as THREE.DataTexture },
  /** World 2. uNoon: 1 there. uNights: x, y, radius, wobble. uMirror: 0 no mirror, 1 day is up, 2 night is up. uInk: the colour of far things at night. */
  uNoon: { value: 0 }, uMirror: { value: 0 }, uNights: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) }, uInk: { value: new THREE.Color(0x141a4a) },
};

/** The life map: how awake (0..1) the world is at x,y. Dusk drains colour; woken flowers give it back. */
const LW = 256, LH = 64, X0 = -30, XW = 250, Y0 = -12, YH = 60;
const cells = new Uint8Array(LW * LH);
U.uLife.value = new THREE.DataTexture(cells, LW, LH, THREE.RedFormat, THREE.UnsignedByteType);
U.uLife.value.magFilter = U.uLife.value.minFilter = THREE.LinearFilter; U.uLife.value.unpackAlignment = 1; U.uLife.value.needsUpdate = true;
type Spot = { x: number; y: number; r: number };
/** Repaints the whole map, or only the boxes around the spots that grew. */
export function paintLife(spots: Spot[], grown?: Spot[]) {
  const col = (x: number) => Math.floor(((x - X0) / XW) * LW), row = (y: number) => Math.floor(((y - Y0) / YH) * LH);
  const boxes = grown ? grown.map(b => [Math.max(0, col(b.x - b.r)), Math.min(LW - 1, col(b.x + b.r)), Math.max(0, row(b.y - b.r / 0.9)), Math.min(LH - 1, row(b.y + b.r / 0.9))]) : [[0, LW - 1, 0, LH - 1]];
  for (const [i0, i1, j0, j1] of boxes) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const x = X0 + ((i + 0.5) / LW) * XW, y = Y0 + ((j + 0.5) / LH) * YH; let v = 0;
    for (const s of spots) { if (s.r <= 0) continue; const dx = x - s.x, dy = (y - s.y) * 0.9, q = dx * dx + dy * dy; if (q < s.r * s.r) v = 1 - (1 - v) * (1 - Math.min(1, (1 - Math.sqrt(q) / s.r) * 2.4)); }
    cells[j * LW + i] = v * 255;
  }
  U.uLife.value.needsUpdate = true;
}
export function lifeAt(x: number, y: number) {
  const i = Math.max(0, Math.min(LW - 1, Math.floor(((x - X0) / XW) * LW))), j = Math.max(0, Math.min(LH - 1, Math.floor(((y - Y0) / YH) * LH)));
  return Math.max(cells[j * LW + i] / 255, U.uDawn.value);
}
export const LIFE_GLSL = /* glsl */ `
uniform sampler2D uLife; uniform float uDawn;
float lifeAt(vec2 p){ return max(texture2D(uLife, vec2((p.x - ${X0.toFixed(1)}) / ${XW.toFixed(1)}, (p.y - ${Y0.toFixed(1)}) / ${YH.toFixed(1)})).r, uDawn); }`;
/**
 * World 2. nightField(w): signed distance from the world point w to the edge of the night, negative inside, measured where the line of sight
 * crosses the play plane, so a pool is one unbroken round hole however deep the scenery behind it. night01 turns it into 0..1; rimGlow is the thin ring of sunset.
 */
export const NIGHT_GLSL = /* glsl */ `
uniform float uNoon, uMirror; uniform vec4 uNights[8]; uniform vec3 uInk;
float poolField(vec2 p){ float d = 60.0;
  for (int i = 0; i < 8; i++) { vec4 q = uNights[i]; if (q.z > 0.02) { vec2 v = p - q.xy; float a = atan(v.y, v.x), e = length(v) - q.z * (1.0 + 0.012 * sin(a * 5.0 + q.w * 3.0) + 0.008 * sin(a * 11.0 - q.w));
    float h = clamp(0.5 + 0.5 * (d - e) / 0.7, 0.0, 1.0); d = mix(d, e, h) - 0.7 * h * (1.0 - h); } }
  return d; }
float nightField(vec3 w){ vec3 c = cameraPosition; vec2 p = c.xy + (w.xy - c.xy) * (c.z / max(1.0, c.z - w.z));
  if (uMirror > 0.5) { bool up = w.y > -0.002; if (up == (uMirror > 1.5)) return -60.0; if (!up) p.y = -p.y; }
  return poolField(p); }
float night01(float d){ return smoothstep(0.10, -0.10, d); }
vec3 rimGlow(float d){ float a = exp(-d * d * 90.0), b = exp(-abs(d) * 2.6); return vec3(1.0, 0.30, 0.10) * a * 1.15 + mix(vec3(0.55, 0.10, 0.22), vec3(0.42, 0.10, 0.02), step(0.0, d)) * b * 0.42; }`;

export interface EnlivenOpts {
  /** Sway in world units, scaled by the vertex attribute-free height above `windBase` in object space. */
  wind?: number; windBase?: number;
  /** Blades lean away from the hero. */
  parts?: boolean;
  /** Fresnel rim strength (default 0.35). */
  rim?: number;
  /** Emissive is multiplied by life (for lamps and glowing fruit). */
  glowByLife?: boolean;
}
/** Makes a MeshStandardMaterial grey-blue where the world sleeps and full colour where it is awake. Works with InstancedMesh. */
export function enliven<T extends THREE.MeshStandardMaterial>(m: T, o: EnlivenOpts = {}): T {
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP; uniform float uTime; uniform vec3 uHero;`)
      .replace('#include <project_vertex>', /* glsl */ `
        vec4 wp0 = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wp0 = instanceMatrix * wp0;
        #endif
        wp0 = modelMatrix * wp0;
        ${o.wind ? `{ float k = max(0.0, transformed.y - ${(o.windBase ?? 0).toFixed(3)}); k = min(k, 3.0) * ${o.wind.toFixed(3)};
          float g = sin(uTime * 1.7 + wp0.x * 0.55 + wp0.z * 0.4) + 0.5 * sin(uTime * 3.9 + wp0.x * 1.7 + wp0.y);
          wp0.x += g * k; wp0.z += g * k * 0.35; }` : ''}
        ${o.parts ? `{ vec2 d = wp0.xz - uHero.xz; float near = smoothstep(1.1, 0.2, length(d)) * smoothstep(1.2, 0.2, abs(wp0.y - uHero.y));
          wp0.xz += normalize(d + 0.001) * near * max(0.0, transformed.y) * 0.9; wp0.y -= near * max(0.0, transformed.y) * 0.45; }` : ''}
        vWP = wp0.xyz;
        vec4 mvPosition = viewMatrix * wp0;
        gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP; float gLife, gEdge; ${LIFE_GLSL} ${NIGHT_GLSL}`)
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
        gLife = lifeAt(vWP.xy);
        if (uNoon > 0.5) { gEdge = nightField(vWP); gLife = night01(gEdge); float l = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
          vec3 day = mix(vec3(l), diffuseColor.rgb, 0.34); day = mix(day, vec3(0.96, 0.88, 0.78), 0.52) * (0.80 + 0.4 * l);
          diffuseColor.rgb = mix(day, diffuseColor.rgb * vec3(0.13, 0.17, 0.44) + vec3(0.004, 0.006, 0.020), gLife); }
        else { float l = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); vec3 asleep = mix(vec3(l), diffuseColor.rgb, 0.22) * vec3(0.5, 0.62, 0.95) * 0.8;
          diffuseColor.rgb = mix(asleep, diffuseColor.rgb, gLife); }`)
      .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
        ${o.glowByLife ? 'totalEmissiveRadiance *= mix(0.03, 1.0, gLife);' : ''}
        { if (uNoon > 0.5) totalEmissiveRadiance += rimGlow(gEdge);
          float f = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 3.0) * (uNoon > 0.5 ? gLife * 3.0 : 1.0);
          totalEmissiveRadiance += diffuseColor.rgb * mix(vec3(0.35, 0.5, 1.0), vec3(1.0, 0.75, 0.5), gLife) * f * ${(o.rim ?? 0.35).toFixed(3)}; }`)
      .replace('#include <fog_fragment>', /* glsl */ `#ifdef USE_FOG
        float fogFactor = smoothstep(fogNear, fogFar, vFogDepth); gl_FragColor.rgb = mix(gl_FragColor.rgb, uNoon > 0.5 ? mix(fogColor, uInk, gLife) : fogColor, fogFactor);
      #endif`);
  };
  m.customProgramCacheKey = () => 'enliven' + JSON.stringify(o);
  return m;
}

/** Paint a geometry with vertex colours; returns a non-indexed copy without uv, ready for `merge`. */
export function paint(g: THREE.BufferGeometry, c: THREE.ColorRepresentation | ((x: number, y: number, z: number, out: THREE.Color) => void)): THREE.BufferGeometry {
  const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute('uv'); if (!n.attributes.normal) n.computeVertexNormals();
  const p = n.attributes.position, a = new Float32Array(p.count * 3), col = new THREE.Color(); if (typeof c !== 'function') col.set(c);
  for (let i = 0; i < p.count; i++) { if (typeof c === 'function') c(p.getX(i), p.getY(i), p.getZ(i), col); a.set([col.r, col.g, col.b], i * 3); }
  n.setAttribute('color', new THREE.BufferAttribute(a, 3)); return n;
}
export const merge = (gs: THREE.BufferGeometry[]) => { const g = mergeGeometries(gs, false); if (!g) throw new Error('merge: attributes differ'); return g; };
export const lathe = (pts: [number, number][], seg = 24) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
export const tube = (pts: [number, number, number][], r: number, seg = 24, rad = 7) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, rad);

/** Makes something the first time it is asked for and keeps it, for painted textures that every visit to a level can share. */
export const once = <T>(make: () => T) => { let kept: T | undefined; return () => (kept ??= make()); };

let glowTex: THREE.Texture | null = null;
/** Soft additive halo. Set `.material.opacity` and `.scale` freely; each call has its own material. */
export function halo(color: THREE.ColorRepresentation, size: number, opacity = 0.6) {
  if (!glowTex) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!, g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.42)'); g.addColorStop(0.6, 'rgba(255,255,255,.09)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); glowTex = new THREE.CanvasTexture(c);
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.scale.setScalar(size); return s;
}
export const std = (color: THREE.ColorRepresentation, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o });
