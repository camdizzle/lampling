/** The Lampling: a walking paper lantern with boots, mittens and a long scarf. Model front is +z. */
import { gifts } from './gifts';
import { createWear } from './actors-shade';
import { unblinking } from './sim-organ';
import * as THREE from 'three';
import { U, halo, lathe, merge, paint, std } from './art';
import type { Frame } from './contracts';
import type { GameEvent, State } from './sim';
import { at, clamp, damp, mesh, rimmed, smooth } from './actors-kit';
import { isNight } from './level';
import { nightcap } from './nightcap';
import { sleepiness } from './nod';
import { scarfPattern } from './scarf';

const HIP = 0.25, BODY = 0.65, RIBS = 8, SCARF_Y = 0.125;
/** Paper radius at height t (0..1): fullest at eye level and tucked in towards the scarf, so it never reads as a dome. */
const radius = (t: number) => 0.15 + 0.215 * Math.pow(Math.sin(Math.PI * Math.pow(clamp(t, 0, 1), 1.34)), 0.68);

function paperGeometry(rows = 8, round = 44) {
  const pts: [number, number][] = [], n = RIBS * rows;
  for (let i = 0; i <= n; i++) { const t = i / n, k = (t * RIBS) % 1; pts.push([radius(t) - 0.0085 * Math.pow(Math.abs(2 * k - 1), 2.4), t * BODY]); }
  return lathe(pts, round);
}
interface PaperU { uGlow: { value: number }; uEmber: { value: number }; uFlash: { value: number }; uSway: { value: number }; uT: { value: number } }
/** Paper lit from inside. The flame is found by tracing each view ray to the lantern's axis, so it truly sits inside. */
function paperMaterial(u: PaperU) {
  const m = std(0xe0813c, { roughness: 0.95, envMapIntensity: 0.4 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u, { uDawn: U.uDawn });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP; varying vec3 vCam;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position; vCam = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vOP; varying vec3 vCam; uniform float uGlow, uEmber, uFlash, uSway, uT, uDawn;`)
      .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
      {
        float t = vOP.y / ${BODY.toFixed(3)};
        vec3 d = normalize(vOP - vCam);
        float k = -dot(vCam.xz, d.xz) / max(dot(d.xz, d.xz), 1e-4);
        vec3 p = vCam + d * k;
        float side = (vCam.x * d.z - vCam.z * d.x) / max(length(d.xz), 1e-3);
        float h = (p.y - 0.185) / 0.215;
        float wob = sin(uT * 11.0 + h * 5.0) * 0.012 * h + uSway * h * h * 0.09;
        float w = 0.062 * sqrt(clamp(h + 0.1, 0.0, 1.0)) * (1.0 - smoothstep(0.25, 1.05, h)) * 1.5;
        float s = abs(side - wob);
        float core = smoothstep(w, w * 0.35, s) * step(0.001, w) * smoothstep(-0.1, 0.06, h);
        float aura = exp(-(s * s * 24.0 + (h - 0.65) * (h - 0.65) * 0.75));
        float facing = abs(dot(normalize(normal), normalize(vViewPosition)));
        float az = atan(vOP.x, vOP.z);
        float rib = abs(fract(t * ${RIBS.toFixed(1)} + 0.5) - 0.5) * 2.0;
        float hoop = 1.0 - smoothstep(0.03, 0.2, rib);
        float fibre = 0.94 + 0.06 * sin(vOP.y * 210.0 + sin(az * 9.0) * 2.0);
        float cheek = smoothstep(0.19, 0.05, length(vec2((abs(az) - 0.80) * 0.36, t - 0.455) * vec2(1.0, 1.15)));
        vec3 rimCol = mix(vec3(0.85, 0.10, 0.015), vec3(0.6, 0.09, 0.03), uDawn);
        float gore = smoothstep(0.9, 1.0, abs(cos(az * 5.0 + 0.6)));
        vec3 col = mix(rimCol, vec3(1.0, 0.36, 0.05), smoothstep(0.1, 0.9, facing));
        col = mix(col, vec3(1.0, 0.63, 0.19), aura);
        col = mix(col, vec3(1.0, 0.16, 0.08), cheek * 0.6);
        float shade = (0.42 + 1.0 * aura) * (1.0 - gore * 0.16) * mix(0.75, 1.0, smoothstep(0.0, 0.3, t)) * (1.0 - hoop * 0.3) * fibre;
        vec3 fire = mix(vec3(1.0, 0.45, 0.08), vec3(1.0, 0.93, 0.62), core) ;
        totalEmissiveRadiance = col * shade * mix(0.1, 1.0, uGlow) + fire * core * mix(0.8, 1.6, uGlow) * (1.0 - hoop * 0.3);
        totalEmissiveRadiance = mix(totalEmissiveRadiance, vec3(1.7, 0.62, 0.14) * (0.65 + aura), uEmber * 0.8);
        totalEmissiveRadiance = mix(totalEmissiveRadiance, vec3(1.5, 0.35, 0.3), uFlash);
        diffuseColor.rgb *= mix(vec3(1.0, 0.62, 0.42), vec3(1.0), smoothstep(0.0, 0.7, facing)) * (1.0 - hoop * 0.3) * 0.26;
      }`);
  };
  m.customProgramCacheKey = () => 'lampling-paper';
  return m;
}

function brassGeometry(studs = 8) {
  const cap = lathe([[0.13, 0.62], [0.196, 0.617], [0.208, 0.632], [0.198, 0.65], [0.168, 0.658], [0.158, 0.69], [0.164, 0.7], [0.15, 0.715], [0.1, 0.742], [0.045, 0.755], [0.04, 0.785], [0, 0.79]], 28);
  const foot = lathe([[0, -0.03], [0.13, -0.03], [0.172, -0.018], [0.182, 0.005], [0.172, 0.028], [0.14, 0.033]], 28);
  const rivets = Array.from({ length: studs }, (_, i) => { const a = (i / 8) * Math.PI * 2; return paint(at(new THREE.SphereGeometry(0.014, 8, 6), Math.sin(a) * 0.184, 0.656, Math.cos(a) * 0.184), 0xffd88a); });
  return merge([paint(cap, (_x, y, _z, c) => c.set(y > 0.67 ? 0xb8772f : 0xd89a45)), paint(foot, 0x8f5a26), ...rivets]);
}
function bootGeometry(side: number) {
  const leather = 0x7a3226, dark = 0x5a2424;
  return merge([
    paint(at(new THREE.SphereGeometry(1, 18, 12), 0, 0.078, 0.062, 0.092, 0.075, 0.115), (_x, y, _z, c) => c.set(y > 0.08 ? 0x8d3f2b : leather)),
    paint(at(new THREE.CylinderGeometry(0.068, 0.082, 0.13, 16), 0, 0.125, -0.02), leather),
    paint(at(new THREE.SphereGeometry(1, 14, 10), 0, 0.07, -0.03, 0.083, 0.068, 0.08), dark),
    paint(at(new THREE.TorusGeometry(0.067, 0.026, 8, 18), 0, 0.19, -0.02, 1, 1, 1, Math.PI / 2), 0xd8b98e),
    paint(at(new THREE.CylinderGeometry(1, 1, 0.034, 20), 0, 0.017, 0.035, 0.099, 1, 0.148), 0x35203a),
    paint(at(new THREE.SphereGeometry(0.02, 8, 6), 0.074 * side, 0.12, 0.012), 0xffc766),
  ]);
}
function mittGeometry(side: number) {
  const wool = 0xe0463a;
  return merge([
    paint(at(new THREE.SphereGeometry(1, 16, 12), 0, -0.02, 0, 0.066, 0.08, 0.06), wool),
    paint(at(new THREE.SphereGeometry(1, 10, 8), -0.045 * side, -0.005, 0.038, 0.029, 0.045, 0.029, 0.5), wool),
    paint(at(new THREE.TorusGeometry(0.044, 0.02, 8, 14), 0, 0.052, 0, 1, 1, 1, Math.PI / 2), 0xd8b98e),
  ]);
}
function wrapGeometry() {
  const g = new THREE.TorusGeometry(1, 0.2, 12, 60), p = g.attributes.position, R = radius(SCARF_Y / BODY) + 0.012;
  at(g, 0, 0, 0, 1, 1, 1, Math.PI / 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), l = Math.hypot(x, z), knit = 0.006 * Math.sin(a * 26 + y * 16);
    const r = R + (l - 1) * 0.17 + knit;
    p.setXYZ(i, Math.sin(a) * r, SCARF_Y + y * 0.33 + Math.sin(a * 2 + 0.7) * 0.012 - Math.cos(a) * 0.022, Math.cos(a) * r);
  }
  g.computeVertexNormals();
  const col = (_x: number, y: number, _z: number, c: THREE.Color) => { c.set(y > SCARF_Y + 0.02 ? 0xe9483a : 0xc9322f); };
  return merge([paint(g, col), paint(at(new THREE.SphereGeometry(1, 14, 10), 0.05, SCARF_Y + 0.02, -R - 0.045, 0.075, 0.07, 0.055), 0xdf3f35)]);
}

/** A trailing strip of cloth: verlet points in the group's space, drawn as a smooth double-sided band. */
class Ribbon {
  static N = 13; static ROWS = 40;
  p: Float32Array; q: Float32Array; seg: number;
  constructor(public len: number, public width: number, public seed: number, private pos: Float32Array, private nor: Float32Array, private off: number) {
    this.p = new Float32Array(Ribbon.N * 3); this.q = new Float32Array(Ribbon.N * 3); this.seg = len / (Ribbon.N - 1);
  }
  place(x: number, y: number, z: number, dir: number) {
    for (let i = 0; i < Ribbon.N; i++) { const o = i * 3; this.p[o] = this.q[o] = x - dir * i * this.seg * 0.5; this.p[o + 1] = this.q[o + 1] = y - i * this.seg * 0.85; this.p[o + 2] = this.q[o + 2] = z; }
  }
  step(h: number, x: number, y: number, z: number, wind: number, gust: number, t: number, floor: number) {
    const { p, q, seg } = this, N = Ribbon.N, drag = Math.exp(-4.2 * h);
    for (let i = 1; i < N; i++) {
      const o = i * 3, k = i / N;
      const flut = Math.sin(t * (7 + gust * 9) - i * 0.95 + this.seed) * (3 + gust * 30) * k;
      const vx = (p[o] - q[o]) * drag, vy = (p[o + 1] - q[o + 1]) * drag, vz = (p[o + 2] - q[o + 2]) * drag;
      q[o] = p[o]; q[o + 1] = p[o + 1]; q[o + 2] = p[o + 2];
      p[o] += vx + wind * 4.2 * h * h; p[o + 1] += vy + (-9.5 + flut) * h * h;
      p[o + 2] += vz + ((z - 0.03 - p[o + 2]) * 30 + Math.cos(t * 5 - i * 0.7 + this.seed) * 2) * h * h;
    }
    for (let n = 0; n < 7; n++) {
      p[0] = x; p[1] = y; p[2] = z;
      for (let i = 1; i < N; i++) {
        const a = i * 3 - 3, b = i * 3, dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2], l = Math.hypot(dx, dy, dz) || 1e-4;
        const e = (l - seg) / l, wa = i === 1 ? 0 : 0.5, wb = 1 - wa;
        p[a] += dx * e * wa; p[a + 1] += dy * e * wa; p[a + 2] += dz * e * wa; p[b] -= dx * e * wb; p[b + 1] -= dy * e * wb; p[b + 2] -= dz * e * wb;
      }
      for (let i = 1; i < N; i++) if (p[i * 3 + 1] < floor) p[i * 3 + 1] = floor;
    }
  }
  write(t: number) {
    const { p, pos, nor } = this, R = Ribbon.ROWS, N = Ribbon.N; let v = this.off * 3, py = 0, px = 1;
    for (let r = 0; r < R; r++) {
      const f = (r / (R - 1)) * (N - 1), i1 = Math.min(N - 2, Math.floor(f)), u = f - i1, i0 = Math.max(0, i1 - 1), i2 = i1 + 1, i3 = Math.min(N - 1, i1 + 2);
      const u2 = u * u, u3 = u2 * u, a = -0.5 * u3 + u2 - 0.5 * u, b = 1.5 * u3 - 2.5 * u2 + 1, c = -1.5 * u3 + 2 * u2 + 0.5 * u, d = 0.5 * u3 - 0.5 * u2;
      const da = -1.5 * u2 + 2 * u - 0.5, db = 4.5 * u2 - 5 * u, dc = -4.5 * u2 + 4 * u + 0.5, dd = 1.5 * u2 - u;
      const x = p[i0 * 3] * a + p[i1 * 3] * b + p[i2 * 3] * c + p[i3 * 3] * d, y = p[i0 * 3 + 1] * a + p[i1 * 3 + 1] * b + p[i2 * 3 + 1] * c + p[i3 * 3 + 1] * d, z = p[i0 * 3 + 2] * a + p[i1 * 3 + 2] * b + p[i2 * 3 + 2] * c + p[i3 * 3 + 2] * d;
      let tx = p[i0 * 3] * da + p[i1 * 3] * db + p[i2 * 3] * dc + p[i3 * 3] * dd, ty = p[i0 * 3 + 1] * da + p[i1 * 3 + 1] * db + p[i2 * 3 + 1] * dc + p[i3 * 3 + 1] * dd;
      const tl = Math.hypot(tx, ty); if (tl > 1e-4) { tx /= tl; ty /= tl; } else { tx = px; ty = py; } px = tx; py = ty;
      const k = r / (R - 1), tw = Math.sin(k * 7 - t * 3.2 + this.seed) * 0.6 * k, cw = Math.cos(tw), sw = Math.sin(tw);
      const w = this.width * (0.62 + 0.38 * smooth(k, 0, 0.35)) * 0.5, wx = -ty * cw, wy = tx * cw, wz = sw;
      const nx = ty * sw, ny = -tx * sw, nz = cw;
      for (let s = -1; s <= 1; s++) {
        const bow = s === 0 ? 0.022 : 0;
        pos[v] = x + wx * w * s + nx * bow; pos[v + 1] = y + wy * w * s + ny * bow; pos[v + 2] = z + wz * w * s + nz * bow;
        nor[v] = nx + wx * s * 0.55; nor[v + 1] = ny + wy * s * 0.55; nor[v + 2] = nz + wz * s * 0.55; v += 3;
      }
    }
  }
}
function ribbonMesh(mat: THREE.Material) {
  const R = Ribbon.ROWS, per = R * 3, pos = new Float32Array(per * 6), nor = new Float32Array(per * 6), col = new Float32Array(per * 6), idx: number[] = [], c = new THREE.Color();
  for (let b = 0; b < 2; b++) for (let r = 0; r < R; r++) {
    const k = r / (R - 1), stripe = (k > 0.76 && k < 0.82) || (k > 0.87 && k < 0.93);
    for (let s = 0; s < 3; s++) { c.set(stripe ? 0xffe9c4 : k > 0.93 ? 0xa82638 : 0xe5443a); if (s !== 1) c.multiplyScalar(0.86); col.set([c.r, c.g, c.b], (b * per + r * 3 + s) * 3); }
    if (r < R - 1) for (let s = 0; s < 2; s++) { const a = b * per + r * 3 + s; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); }
  }
  const g = new THREE.BufferGeometry(); g.setIndex(idx);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = mesh(g, mat); m.frustumCulled = false;
  return { m, g, long: new Ribbon(1.05, 0.17, 0, pos, nor, 0), short: new Ribbon(0.74, 0.14, 2.1, pos, nor, per) };
}

/** Ember shells: bright at the edge, nearly clear in the middle. */
const ghostMaterial = (many = false) => new THREE.ShaderMaterial({ defines: many ? { MANY: '' } : {},
  uniforms: { uA: { value: 0 } }, transparent: true, depthWrite: false,
  vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vA; uniform float uA;\n#ifdef MANY\nattribute float aA;\n#endif\nvoid main(){ mat4 mv = modelViewMatrix; vA = uA;\n#ifdef MANY\nmv = mv * instanceMatrix; vA = aA;\n#endif\nvec4 p = mv * vec4(position, 1.0); vN = normalize(mat3(mv) * normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
  fragmentShader: 'varying float vA; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 1.6); gl_FragColor = vec4(mix(vec3(1.0, 0.22, 0.05), vec3(1.7, 0.75, 0.2), f), vA * (0.42 + 0.58 * f)); }',
});

/** Limb placement targets; everything the poses drive. Feet are in the yaw frame, hands in the body frame. */
const KEYS = ['flx', 'fly', 'flz', 'flp', 'frx', 'fry', 'frz', 'frp', 'hlx', 'hly', 'hlz', 'hrx', 'hry', 'hrz', 'lean', 'whole', 'by', 'roll', 'sx', 'nod'] as const;
type Pose = Record<(typeof KEYS)[number], number>;
const rest: Pose = { flx: 0.125, fly: 0, flz: 0.02, flp: 0, frx: -0.125, fry: 0, frz: 0.02, frp: 0, hlx: 0.4, hly: 0.12, hlz: 0.07, hrx: -0.4, hry: 0.12, hrz: 0.07, lean: 0, whole: 0, by: 0, roll: 0, sx: 0, nod: 0 };

/** Whether it is the second player's turn: then he is the other lantern, everywhere he is drawn. */
export const second = { on: false };
export function createHero() {
  /** World 3 is full of things as it is: there his limbs are one drawing, and so are his afterimages. */
  const spare = isNight();
  const group = new THREE.Group(), root = new THREE.Group(), squash = new THREE.Group(), whole = new THREE.Group(), yawG = new THREE.Group(), body = new THREE.Group();
  group.add(root); root.add(squash); squash.add(whole); whole.add(yawG); yawG.add(body);
  whole.position.y = 0.5; yawG.position.y = -0.5;

  const u: PaperU = { uGlow: { value: 1 }, uEmber: { value: 0 }, uFlash: { value: 0 }, uSway: { value: 0 }, uT: { value: 0 } };
  const paperG = paperGeometry(), brassG = brassGeometry();
  const brass = rimmed(std(0xffffff, { vertexColors: true, metalness: 0.7, roughness: 0.32 }), { rim: 0xffb45e, fill: 0.16, edge: 0.5 });
  const cloth = rimmed(std(0xffffff, { vertexColors: true, roughness: 0.85 }), { rim: 0xd86a48, fill: 0.1, edge: 0.45 });
  const limb = rimmed(std(0x3a2a4c, { roughness: 0.8 }), { rim: 0xc08a9a, fill: 0.1, edge: 0.3 });
  const scarfMat = rimmed(std(0xffffff, { vertexColors: true, roughness: 0.8, side: THREE.DoubleSide, emissive: 0xff4a20, emissiveIntensity: 0 }), { rim: 0xff7a52, fill: 0.2, edge: 0.3 });
  const paper = paperMaterial(u); body.add(mesh(paperG, paper), mesh(brassG, brass), mesh(wrapGeometry(), scarfMat));
  const ring = mesh(merge([paint(at(new THREE.TorusGeometry(0.062, 0.017, 8, 22), 0, 0.055, 0), 0xf0bd68)]), brass); ring.position.y = 0.785; body.add(ring);

  // Eyes sit on pivots at the lantern's axis, so looking about slides them round the paper.
  const eyeMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  const EYE = 0.645, eyeR = radius(EYE);
  /** Wrap a flat eye shape onto the curve of the paper. */
  const wrap = (g: THREE.BufferGeometry) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) / eyeR, rr = radius(EYE + p.getY(i) / BODY) + p.getZ(i); p.setXYZ(i, Math.sin(a) * rr, p.getY(i), Math.cos(a) * rr - eyeR); } return g; };
  const open = wrap(merge([
    paint(at(new THREE.SphereGeometry(1, 20, 16), 0, 0, 0, 0.056, 0.094, 0.017), 0x150b1c),
    paint(at(new THREE.SphereGeometry(1, 10, 8), 0.018, 0.04, 0.013, 0.019, 0.025, 0.01), 0xfff6e2),
    paint(at(new THREE.SphereGeometry(1, 8, 6), -0.018, -0.044, 0.012, 0.01, 0.012, 0.008), 0xc98a6a),
  ]));
  const arc = wrap(paint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.062, -0.026, 0.0], [-0.034, 0.03, 0.014], [0, 0.046, 0.018], [0.034, 0.03, 0.014], [0.062, -0.026, 0.0]].map(p => new THREE.Vector3(...p as [number, number, number]))), 16, 0.02, 8), 0x150b1c));
  const eyes = [1, -1].map(side => {
    const pivot = new THREE.Group(), e = mesh(open, eyeMat, false), a = mesh(arc, eyeMat, false); a.visible = false;
    e.position.set(0, EYE * BODY, eyeR - 0.002); a.position.copy(e.position); pivot.add(e, a); body.add(pivot); return { pivot, e, a, side };
  });

  const limbG = new THREE.CylinderGeometry(1, 1, 1, 10); limbG.translate(0, 0.5, 0);
  const legs = [1, -1].map(side => { const leg = mesh(limbG, limb), boot = mesh(bootGeometry(side), cloth); boot.rotation.y = side * 0.14; boot.rotation.order = 'YXZ'; yawG.add(leg, boot); return { leg, boot, side }; });
  const arms = [1, -1].map(side => { const arm = mesh(limbG, limb), mitt = mesh(mittGeometry(side), cloth); body.add(arm, mitt); return { arm, mitt, side }; });
  let limbs: THREE.InstancedMesh | null = null;
  if (spare) {
    const all = [...legs.map(l => l.leg), ...arms.map(a => a.arm)], home = new THREE.Matrix4(), one = new THREE.Matrix4(), m = limbs = new THREE.InstancedMesh(limbG, limb, all.length); for (const o of all) o.layers.disableAll(); m.castShadow = true; m.frustumCulled = false;
    // It is the last thing in the group: when its turn comes to be placed, the limbs have been.
    m.updateMatrixWorld = function (force) { THREE.InstancedMesh.prototype.updateMatrixWorld.call(this, force); home.copy(this.matrixWorld).invert(); all.forEach((o, i) => m.setMatrixAt(i, one.multiplyMatrices(home, o.matrixWorld))); m.instanceMatrix.needsUpdate = true; };
  }
  const sleepy = nightcap(); body.add(sleepy.group);
  const scarf = ribbonMesh(scarfMat); group.add(scarf.m); const pattern = scarfPattern(scarf.g, Ribbon.ROWS); scarf.m.add(pattern.group); pattern.dress();
  const glow = halo(0xff8a35, 3.4, 0.3); glow.renderOrder = -1; root.add(glow); glow.position.set(0, 0.62, -0.55);

  // Afterimages: a small pool of ember silhouettes.
  const ghostG = merge([spare ? paperGeometry(4, 26) : paperG, spare ? brassGeometry(0) : brassG, at(bootGeometry(1), 0.11, -HIP, -0.04), at(bootGeometry(-1), -0.11, -HIP, -0.1)].map(g => { const n = paint(g.clone(), 0xffffff); n.deleteAttribute('color'); return n; }));
  const ghosts = Array.from({ length: 5 }, () => {
    const m = mesh(ghostG, ghostMaterial(), false); m.visible = false; m.matrixAutoUpdate = false; if (!spare) group.add(m); return { m, life: 0 };
  });
  const trail = spare ? new THREE.InstancedMesh(ghostG.clone(), ghostMaterial(true), ghosts.length) : null, fade = new THREE.InstancedBufferAttribute(new Float32Array(ghosts.length), 1), shift = new THREE.Matrix4(), one = new THREE.Matrix4();
  if (trail) { trail.geometry.setAttribute('aA', fade); trail.frustumCulled = trail.visible = false; group.add(trail); }
  let ghostAt = 0, ghostNext = 0;
  // The shade on his cap; and the second lantern, who takes turns with him, is made of blue paper.
  const wear = createWear(ghostG); body.add(wear.group); whole.add(wear.stone); wear.stone.position.y = -0.5 + HIP;
  const dye = { value: 0 }; for (const m of [paper, scarfMat, cloth]) { const was = m.onBeforeCompile, key = m.customProgramCacheKey; m.onBeforeCompile = (sh, r) => { was.call(m, sh, r); sh.uniforms.uDye = dye; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDye;').replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, outgoingLight.bgr, uDye);\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => key.call(m) + '|dye'; }

  if (limbs) group.add(limbs);

  const pose: Pose = { ...rest }, want: Pose = { ...rest };
  let yaw = 0.7, phase = 0, q = 0, qv = 0, fresh = true, lx = 0, ly = 0, acc = 0, ribT = 0, vxs = 0, vys = 0, wind = -1, idleT = 0, blinkT = 1.5, blink = 0, look = 0, lookY = 0, lookTo = 0, lookYTo = 0, lookT = 2, flash = 0, hurtT = 0, ringA = 0, ringV = 0, hpGlow = 1, seed = 7, winT = 0, spin = 0, px = 0, py = 0, pz = 0, airT = 0, /** he is nodding off, 0 to 1 */ tired = 0;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const v = new THREE.Vector3(), anchor = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), qy = new THREE.Quaternion(), qz = new THREE.Quaternion(), qi = new THREE.Quaternion(), inv = new THREE.Matrix4(), e0 = new THREE.Euler();

  const stretchTo = (o: THREE.Object3D, ax: number, ay: number, az: number, bx: number, by: number, bz: number, r: number) => {
    v.set(bx - ax, by - ay, bz - az); const l = v.length() || 1e-3; o.position.set(ax, ay, az); o.quaternion.setFromUnitVectors(Y, v.multiplyScalar(1 / l)); o.scale.set(r, l, r);
  };

  function choose(s: State, f: Frame, speed: number) {
    Object.assign(want, rest);
    const dir = s.face, T = f.time, run = smooth(speed, 0.4, 5);
    let rate = 18;
    if (s.won && !(s.vigil && winT > 4.5)) { // beside Old Vigil the cheering ends, and the lantern only sits up with him
      const c = (winT * 1.55) % 1, hop = Math.max(0, Math.sin(c * Math.PI * 2)) * (winT > 0.35 ? 1 : 0), side = Math.floor(winT * 1.55) % 2 ? 1 : -1;
      want.by = hop * 0.34; want.fly = want.fry = hop * 0.36; want.flp = want.frp = hop * 0.7; want.flz = side * hop * 0.12; want.frz = -side * hop * 0.12;
      want.hlx = 0.43; want.hrx = -0.43; want.hly = 0.66 + 0.07 * Math.sin(T * 17); want.hry = 0.66 - 0.07 * Math.sin(T * 17); want.hlz = want.hrz = 0.1; want.roll = side * 0.13 * hop; want.nod = -0.12; rate = 26;
    } else if (hurtT > 0) {
      want.lean = dir * 0.42; want.hlx = 0.47; want.hrx = -0.47; want.hly = 0.5; want.hry = 0.56; want.hlz = want.hrz = 0.18; want.fly = 0.12; want.fry = 0.05; want.flz = 0.24; want.frz = 0.16; want.flp = -0.7; want.frp = -0.5; rate = 30;
    } else if (s.dashT > 0) {
      want.whole = -dir * 0.72; want.sx = 0.32; want.nod = -0.3; want.flz = -0.05; want.frz = -0.12; want.fly = 0; want.fry = 0.05; want.flp = 1.2; want.frp = 1.3;
      want.hlx = 0.3; want.hrx = -0.24; want.hly = 0.02; want.hry = 0.7; want.hlz = -0.2; want.hrz = 0.3; rate = 45;
    } else if (!s.grounded) {
      const rise = smooth(s.vy, -3, 5), g = 1 - rise, kick = Math.sin(T * 21) * 0.05;
      want.flx = 0.125 + g * 0.05; want.frx = -want.flx; want.lean = -dir * (0.07 * rise + 0.02) * Math.min(1, speed / 4) + dir * 0.05 * g;
      want.fly = 0.17 * rise + (0.09 + kick) * g; want.flz = 0.19 * rise + 0.13 * g; want.flp = -0.1 * rise - 0.25 * g;
      want.fry = -0.03 * rise + (0.03 - kick) * g; want.frz = -0.15 * rise - 0.1 * g; want.frp = 0.95 * rise + 0.6 * g;
      want.hlx = 0.38 * rise + 0.48 * g; want.hly = 0.62 * rise + (0.55 + kick) * g; want.hlz = 0.18 * rise + 0.02 * g;
      want.hrx = -0.43 * rise - 0.48 * g; want.hry = 0.05 * rise + (0.6 - kick) * g; want.hrz = -0.12 * rise + 0.05 * g; want.nod = -0.12 * rise + 0.1 * g; rate = 22;
    } else if (speed > 1.5 && Math.sign(s.vx) !== dir) {
      const d = 1; want.lean = dir * -0.0 + Math.sign(s.vx) * -0.34; want.flz = -0.26 * d; want.frz = -0.1 * d; want.flp = 0.05; want.frp = 0.35; want.flx = 0.17; want.frx = -0.17; want.by = -0.05;
      want.hlx = 0.46; want.hly = 0.42; want.hrx = -0.46; want.hry = 0.3; want.hlz = -0.1; want.hrz = 0.12; rate = 26;
    } else {
      const c = Math.cos(phase), n = Math.sin(phase), foot = (co: number, si: number) => [-0.235 * co, 0.17 * Math.max(0, si) + Math.max(0, co) * 0.035, co > 0 ? 0.8 * co : 0.35 * co];
      const L = foot(c, n), R = foot(-c, -n), b = Math.sin(T * 2.3) * (1 - run);
      want.flz = 0.02 + run * L[0]; want.fly = run * L[1]; want.flp = run * L[2]; want.frz = 0.02 + run * R[0]; want.fry = run * R[1]; want.frp = run * R[2];
      want.flx = 0.125 - run * 0.03; want.frx = -want.flx;
      want.lean = -dir * run * 0.23; want.by = run * (Math.abs(n) * 0.085 - 0.02) + b * 0.008; want.roll = run * c * 0.07; want.nod = run * (0.05 - Math.abs(c) * 0.06) + b * 0.012;
      want.hlx = 0.4; want.hrx = -0.4; want.hly = 0.12 + b * 0.014 + run * (0.1 - c * 0.06); want.hry = 0.12 + b * 0.014 + run * (0.1 + c * 0.06);
      want.hlz = 0.07 + run * c * 0.25; want.hrz = 0.07 - run * c * 0.25; rate = run > 0.5 ? 34 : 16;
      // Left alone for a while, it lifts a hand and waves.
      const wave = smooth(idleT % 9, 5.6, 5.9) * (1 - smooth(idleT % 9, 7.3, 7.6)) * (1 - run) * (1 - tired);
      want.hrx -= 0.03 * wave; want.hry += wave * (0.48 + 0.03 * Math.sin(T * 13)); want.hrz += 0.06 * wave; want.hrx += wave * Math.sin(T * 13) * 0.05; want.roll += wave * 0.05;
    }
    return rate;
  }

  function update(s: State, f: Frame) {
    const dt = Math.min(f.dt, 0.05), T = f.time, x = f.hx, y = f.hy;
    if (dt <= 0 && !fresh) return;
    const jumped = fresh || Math.hypot(x - lx, y - ly) > 2.5;
    if (!jumped && dt > 0) { vxs = damp(vxs, (x - lx) / dt, 14, dt); vys = damp(vys, (y - ly) / dt, 14, dt); } else vxs = vys = 0;
    lx = x; ly = y;
    const speed = Math.abs(s.vx), dir = s.face, dashing = s.dashT > 0;
    idleT = s.grounded && speed < 0.3 && !s.won ? idleT + dt : 0; airT = s.grounded ? 0 : airT + dt; winT = s.won ? winT + dt : 0; hurtT = Math.max(0, hurtT - dt); flash = Math.max(0, flash - dt * 4);
    phase += speed * dt * 2.75;
    const rate = choose(s, f, speed), k = 1 - Math.exp(-rate * dt);
    for (const key of KEYS) pose[key] += (want[key] - pose[key]) * (jumped ? 1 : k);

    // Turning swings through the camera side, so the face is seen on every skid.
    const toYaw = s.won && !s.vigil ? Math.sin(winT * 2.1) * 0.25 : dir * (speed > 1 || !s.grounded ? 0.76 : idleT > 5.4 && idleT % 9 > 5.4 && idleT % 9 < 7.8 ? 0.2 : 0.62);
    yaw = jumped ? toYaw : damp(yaw, toYaw, 15, dt); spin = damp(spin, 0, 6, dt);
    root.position.set(x, y, 0); yawG.rotation.y = yaw + spin;

    // Squash and stretch: a spring kicked by jumps and landings.
    for (let i = 0; i < 4; i++) { const h = dt / 4; qv += (-420 * q - 21 * qv) * h; q += qv * h; } q = clamp(q, -0.42, 0.4);
    const air = s.grounded || dashing ? 0 : clamp(Math.abs(s.vy) * 0.007, 0, 0.12), sy = (1 + q + air) * (1 - pose.sx * 0.55), sxz = 1 / Math.sqrt(1 + q + air);
    squash.scale.set(sxz * (1 + pose.sx), sy, sxz);
    whole.rotation.z = pose.whole; squash.position.y = pose.sx * 0.3;
    qy.setFromAxisAngle(Y, yaw + spin); qz.setFromAxisAngle(Z, pose.lean); qi.copy(qy).invert();
    e0.set(pose.nod + tired * (0.13 + 0.05 * Math.sin(T * 1.6)), look * 0.3 * (1 - tired), pose.roll); body.quaternion.copy(qi).multiply(qz).multiply(qy).multiply(new_q.setFromEuler(e0));
    const breathe = idleT > 0 ? Math.sin(T * 2.3) * 0.012 : 0; body.position.y = HIP + pose.by; body.scale.set(1 - breathe * 0.6, 1 + breathe, 1 - breathe * 0.6);

    for (const l of legs) {
      const a = l.side > 0, bx = a ? pose.flx : pose.frx, by = a ? pose.fly : pose.fry, bz = a ? pose.flz : pose.frz, bp = a ? pose.flp : pose.frp;
      l.boot.position.set(bx, by, bz); l.boot.rotation.x = bp;
      stretchTo(l.leg, l.side * 0.1, HIP + pose.by + 0.02, 0, bx, by + 0.17 * Math.cos(bp), bz - 0.02 + 0.17 * Math.sin(bp), 0.046);
    }
    for (const a of arms) {
      const L = a.side > 0, bx = L ? pose.hlx : pose.hrx, by = L ? pose.hly : pose.hry, bz = L ? pose.hlz : pose.hrz, sx = a.side * 0.29, sY = 0.27;
      stretchTo(a.arm, sx, sY, 0, bx, by, bz, 0.034); a.mitt.quaternion.copy(a.arm.quaternion).multiply(flip); a.mitt.position.set(bx, by, bz);
    }
    // The carry-ring swings from its own weight.
    ringV += (-ringA * 130 - ringV * 5 - (want.lean - pose.lean) * 60 + clamp(s.vx - vxs, -4, 4) * 10) * dt; ringA = clamp(ringA + ringV * dt, -0.9, 0.9); ring.rotation.set(vys * 0.01, 0.5, ringA - vxs * 0.02);

    // Eyes
    tired = damp(tired, idleT > 0.2 ? sleepiness() : 0, idleT > 0.2 ? 2.2 : 16, dt);
    if (idleT > 0.4) { if ((lookT -= dt) < 0) { lookT = 1.1 + rand() * 2; const r = rand(); lookTo = r < 0.35 ? 0 : (rand() - 0.5) * 0.95; lookYTo = r < 0.35 ? 0 : (rand() - 0.4) * 0.045; } } else { lookTo = 0; lookYTo = s.grounded ? 0 : clamp(s.vy * 0.004, -0.045, 0.035); }
    look = damp(look, lookTo, 12, dt); lookY = damp(lookY, lookYTo, 14, dt);
    if ((blinkT -= dt) < 0) blinkT = rand() < 0.22 ? 0.2 : 1.6 + rand() * 2.6;
    blink = blinkT < 0.13 ? Math.sin((blinkT / 0.13) * Math.PI) : 0;
    const happy = s.won && winT > 0.2 && !(s.vigil && winT > 4.5), wince = hurtT > 0;
    const openY = (dashing ? 0.62 : !s.grounded && s.vy < -5 ? 1.14 : 1) * (1 - 0.92 * Math.max(blink, tired));
    for (const e of eyes) {
      e.pivot.rotation.y = e.side * 0.37 + look * 0.42; e.pivot.position.y = lookY; e.e.visible = !happy && !wince; e.a.visible = happy || wince; e.a.rotation.z = wince ? e.side * -0.35 : 0; e.a.scale.y = wince ? -0.7 : 1.1;
      e.e.scale.set(1 + 0.12 * blink, openY, 1); e.e.rotation.z = dashing ? e.side * -0.3 : 0;
    }

    // Light: three flames bright, one flame a guttering ember.
    hpGlow = damp(hpGlow, s.vigil && s.won ? 1 : [0.12, 0.2, 0.58, 1][clamp(s.hp, 0, 3)], 6, dt);
    const gutter = s.hp <= 1 ? 0.8 + 0.2 * Math.sin(T * 17) * Math.sin(T * 7.3) : 1;
    u.uGlow.value = hpGlow * gutter * (1 + 0.04 * Math.sin(T * 9)) * (s.won ? 1.06 : 1); u.uT.value = T; u.uFlash.value = flash * 0.75; u.uSway.value = damp(u.uSway.value, clamp(-(s.vx * Math.cos(yaw)) * 0.12, -1, 1), 8, dt);
    u.uEmber.value = damp(u.uEmber.value, dashing ? 1 : 0, dashing ? 60 : 9, dt);
    glow.material.opacity = (0.05 + 0.24 * hpGlow * gutter + u.uEmber.value * 0.3) * (1 - f.dawn * 0.72); glow.scale.setScalar(2.6 + 0.9 * hpGlow + u.uEmber.value * 0.9);
    scarfMat.emissiveIntensity = damp(scarfMat.emissiveIntensity, dashing ? 0.9 : s.hasDash && s.canDash ? 0.16 : 0, 16, dt);

    // Scarf
    group.updateWorldMatrix(true, false); root.updateMatrixWorld(true);
    anchor.set(0.05, SCARF_Y + 0.01, -radius(SCARF_Y / BODY) - 0.05).applyMatrix4(body.matrixWorld); inv.copy(group.matrixWorld).invert(); anchor.applyMatrix4(inv);
    if (jumped) { scarf.long.place(anchor.x, anchor.y, anchor.z, dir); scarf.short.place(anchor.x, anchor.y, anchor.z, dir); px = anchor.x; py = anchor.y; pz = anchor.z; }
    wind = damp(wind, -dir * (1.7 + 0.7 * Math.sin(T * 0.9)), 4, dt);
    const H = 1 / 120, gust = clamp(Math.hypot(vxs, vys) / 9, 0, 1.4), n = Math.min(8, Math.floor((acc += dt) / H)); acc = Math.min(H, acc - n * H);
    for (let i = 1; i <= n; i++) {
      const a = i / n, ax = px + (anchor.x - px) * a, ay = py + (anchor.y - py) * a, az = pz + (anchor.z - pz) * a, floor = s.grounded ? y + 0.03 : -1e9; ribT += H;
      scarf.long.step(H, ax, ay, az, wind, gust, ribT, floor); scarf.short.step(H, ax, ay, az - 0.04, wind * 0.75, gust, ribT + 3, floor);
    }
    if (n) { px = anchor.x; py = anchor.y; pz = anchor.z; }
    scarf.long.write(ribT); scarf.short.write(ribT + 1); scarf.g.attributes.position.needsUpdate = scarf.g.attributes.normal.needsUpdate = true; pattern.dress(); sleepy.dress(); sleepy.update(dt, T, -(s.vx * Math.cos(yaw)));

    // Afterimages
    if (dashing && T >= ghostNext) { const g = ghosts[ghostAt++ % ghosts.length]; g.life = 1; g.m.matrix.multiplyMatrices(inv, body.matrixWorld); g.m.matrixWorldNeedsUpdate = true; ghostNext = T + 0.038; }
    if (!dashing) ghostNext = 0;
    for (const g of ghosts) { g.life = Math.max(0, g.life - dt * 3.1); g.m.visible = g.life > 0; (g.m.material as THREE.ShaderMaterial).uniforms.uA.value = g.life * g.life; }
    if (trail) { // it stands where he is, so that it is sorted among the clear things as each of them would be
      let n = 0; trail.position.set(x, y, 0); shift.makeTranslation(-x, -y, 0); for (const g of ghosts) if (g.life > 0) { trail.setMatrixAt(n, one.multiplyMatrices(shift, g.m.matrix)); fade.setX(n++, g.life * g.life); }
      trail.count = n; trail.visible = n > 0; trail.instanceMatrix.needsUpdate = fade.needsUpdate = true;
    }

    wear.update(s, dt, T); dye.value = second.on ? 1 : 0; sleepy.group.visible = !!gifts.cap && !wear.worn; if (s.kit?.bright) u.uFlash.value = Math.max(u.uFlash.value, 0.35 + 0.25 * Math.sin(T * 14)); { const stone = !!s.kit && s.kit.stone > 0; yawG.visible = scarf.m.visible = !stone; }
    const shown = !(s.safe > 0 && !s.won && !unblinking(s) && Math.sin(s.safe * 44) < -0.25); squash.visible = shown; scarf.m.visible = shown && yawG.visible; if (limbs) limbs.visible = shown && yawG.visible;
    fresh = false;
  }
  const new_q = new THREE.Quaternion(), flip = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI);

  return {
    group, update,
    onEvent(e: GameEvent) {
      if (e.type === 'jump') { q = -0.12; qv = 7.5; } else if (e.type === 'drum' || e.type === 'spring') { q = -0.28; qv = 12; spin = Math.PI * 2 * Math.sign(yaw || 1); }
      else if (e.type === 'spin') spin = Math.PI * 2 * Math.sign(yaw || 1); else if (e.type === 'spark' || e.type === 'hammer' || e.type === 'flap') qv += 2.6; else if (e.type === 'stone-on' || e.type === 'rang') { q = 0.2; qv = -6; } else if (e.type === 'shade-on' || e.type === 'stone-off') { q = -0.2; qv = 6; } else if (e.type === 'shade-off') { hurtT = 0.3; qv = -4; }
      else if (e.type === 'land') qv -= 6.2; else if (e.type === 'stomp') { q = -0.2; qv = 7; } else if (e.type === 'dash') qv = 0;
      else if (e.type === 'hurt' || e.type === 'fall') { hurtT = 0.42; flash = 1; qv = -5; } else if (e.type === 'bloom' || e.type === 'relic' || e.type === 'power') qv += 3.5;
      else if (e.type === 'respawn') { fresh = true; hurtT = 0; q = -0.3; qv = 4; }
    },
    reset() { pattern.dress(); fresh = true; q = qv = spin = flash = hurtT = winT = idleT = 0; hpGlow = 1; u.uEmber.value = 0; for (const g of ghosts) { g.life = 0; g.m.visible = false; } if (trail) trail.visible = false; },
  };
}
