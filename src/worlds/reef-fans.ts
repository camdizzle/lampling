/** Coral buds that open into fans you can stand on, and the thin roots that carry each flower's light to them. */
import * as THREE from 'three';
import { rng } from '../art';
import { level, type Solid } from '../level';
import { Spring } from '../props-kit';
import { isOpen, type State } from '../sim';
import { HUE, Heap, TAU, curve, lerp, reefDepth, reefMat, type P3 } from './reef-kit';

/** Height of a fan from its hinge to the flat top. */
const TALL = 1.05, RIBS = 12, SHOW = 26;
const HUES = [HUE.rose, HUE.cyan, HUE.magenta, HUE.mint, HUE.violet, HUE.pink, HUE.blue];
export const hueOf = (flower: number) => HUES[(flower * 3 + 1) % HUES.length];

/** One formula for both ends of its life. ps goes round, s from the hinge to the rim; sheet 1 is the walkable top, from the rim to the middle. */
const SHAPE = /* glsl */ `
attribute vec4 iSeat; attribute vec4 iState; attribute vec3 iHue;
vec3 fanAt(float ps, float s, float sheet){
  float o = iState.x, a0 = ps * 6.28318, sc = abs(sin(a0 * ${(RIBS / 2).toFixed(1)})), e = sheet > 0.5 ? 1.0 : s, in1 = sheet > 0.5 ? 1.0 - s : 1.0;
  float k = o - 0.85 * e * o * (1.0 - o);
  float r = (0.045 + 0.955 * pow(e, 1.25)) * (1.0 + 0.10 * sqrt(sc) * e * e - 0.04 * e) * in1, y = -${TALL.toFixed(2)} * pow(1.0 - e, 1.9) * (1.0 - 0.18 * sc * e) - (0.03 + 0.21 * sqrt(sc)) * pow(e, 6.0) * pow(in1, 9.0);
  vec3 open = vec3(sin(a0) * r * iSeat.x, y, cos(a0) * r * iSeat.y);
  float a = a0 + (1.0 - o) * 1.9 * e, rc = (0.05 + 0.29 * sin(pow(e, 0.72) * 2.86)) * (0.72 + 0.28 * sc) * in1; vec3 shut = vec3(sin(a) * rc, -${TALL.toFixed(2)} + 1.32 * e, cos(a) * rc);
  shut.x += (0.05 * sin(uTime * 1.25 + iSeat.z) + iState.z * 0.12 * sin(uTime * 38.0)) * e; vec3 p = mix(shut, open, k); p.y -= iState.w * 0.10 * sin(min(1.0, e) * 1.57) * (1.0 - sheet); return p; }`;
function fanGeometry() {
  const h = new Heap(), cols = RIBS * 5; for (const [sheet, rows] of [[0, 7], [1, 2]]) h.sheet(cols, rows, (u, v, p) => { p.set(u, v, sheet); }, (_u, _v, _p, d) => { d.c.setScalar(1); d.grain = 0; }); return h.geometry();
}
export class Fans {
  group = new THREE.Group(); private mesh: THREE.InstancedMesh; private seat: THREE.InstancedBufferAttribute; private state: THREE.InstancedBufferAttribute; private hue: THREE.InstancedBufferAttribute; private m = new THREE.Matrix4();
  readonly list = level.solids.map((o, i) => ({ o, i })).filter(q => q.o.wake !== undefined && q.o.kind === 'leaf').map(({ o, i }) => ({ o, i, x: o.x + o.w / 2, y: o.y + o.h, sp: new Spring(150, 11), on: false, flash: 0, dip: new Spring(260, 15), hue: hueOf(o.wake!).clone().lerp(HUE.pearl, 0.06) }));
  constructor() {
    const g = fanGeometry(), at = (n: string, s: number) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(SHOW * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; }; this.seat = at('iSeat', 4); this.state = at('iState', 4); this.hue = at('iHue', 3);
    const mat = reefMat({ keep: 0.72, edge: 0.75, sway: false, key: 'fan',
      vert: { head: `${SHAPE} varying vec4 vFan; varying vec3 vHue; varying vec2 vLive;`, normal: /* glsl */ `{ float e = 0.004, s0 = clamp(position.y, 0.0, 1.0 - e); vec3 q = fanAt(position.x, s0, position.z), du = fanAt(position.x + e, max(s0, 0.02), position.z) - fanAt(position.x - e, max(s0, 0.02), position.z), dv = fanAt(position.x, s0 + e, position.z) - q; objectNormal = position.z > 0.5 && iState.x > 0.8 ? normalize(vec3(0.0, 1.0, 0.0) + 0.35 * normalize(cross(du, dv) + 1e-9)) : normalize(cross(du, dv) + vec3(0.0, 1e-9, 1e-9)); }`,
        place: 'transformed = fanAt(position.x, position.y, position.z); vFan = vec4(position, iState.x); vHue = iHue; vLive = iState.yz;' },
      frag: { head: 'varying vec4 vFan; varying vec3 vHue; varying vec2 vLive; float gRib, gRim;', colour: /* glsl */ `{ float q = abs(fract(vFan.x * ${RIBS}.0 + 0.5) - 0.5) * 2.0, q2 = abs(fract(vFan.x * ${RIBS * 3}.0 + 0.5) - 0.5) * 2.0, top = step(0.5, vFan.z), e = top > 0.5 ? 1.0 - vFan.y : vFan.y, w = max(0.02, fwidth(vFan.x) * ${RIBS}.0);
          gRib = max(smoothstep(0.17 + w, 0.10, q), 0.45 * smoothstep(0.30, 0.1, q2) * smoothstep(0.35, 0.7, e)); gRim = top > 0.5 ? smoothstep(0.90, 0.97, e) : smoothstep(0.86, 0.91, e);
          vec3 pale = mix(vHue, vec3(1.0, 0.94, 0.95), top > 0.5 ? 0.62 : 0.30 + 0.25 * e), ink = vec3(0.10, 0.10, 0.40); diffuseColor.rgb = mix(pale, mix(vHue, ink, 0.55), gRib * (top > 0.5 ? 0.35 : 0.8)); diffuseColor.rgb = mix(diffuseColor.rgb, ink, gRim * (top > 0.5 ? 0.15 : 0.85)); diffuseColor.rgb *= 0.75 + 0.25 * smoothstep(0.0, 0.6, e); }`,
        light: /* glsl */ `{ float o = clamp(vFan.w, 0.0, 1.0), e = vFan.z > 0.5 ? 1.0 - vFan.y : vFan.y; vec3 hot = vHue * (0.7 + 0.7 * vHue); totalEmissiveRadiance += gLife * (hot * (gRib * (1.15 - 0.4 * e) + gRim * 1.5 + 0.10 + 0.22 * (1.0 - o) + 0.35 * pow(e, 3.0) * step(vFan.z, 0.5)) * (vFan.z > 0.5 ? 0.6 : 1.0)) + vLive.x * (hot * (0.5 + 2.2 * gRib + 1.6 * gRim) + 0.25 * gRib); }` } }, { roughness: 0.6 });
    this.mesh = new THREE.InstancedMesh(g, mat, SHOW); this.mesh.name = 'fans'; this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.customDepthMaterial = reefDepth(SHAPE, 'transformed = fanAt(position.x, position.y, position.z);'); this.group.add(this.mesh);
  }
  /** Called for each fan as it opens, with its place and colour. */ onPop: (x: number, y: number, w: number, hue: THREE.Color) => void = () => {};
  update(s: State, dt: number, hx: number, hy: number) {
    let n = 0; for (const f of this.list) {
      const w = f.o.wake!, on = isOpen(s, w, f.o.after), near = Math.abs(f.x - hx) < 17.5 && Math.abs(f.y - hy) < 12;
      if (on !== f.on) { f.on = on; if (!near) f.sp.set(on ? 1 : 0); else if (on) { f.sp.v = 7; f.flash = 1; this.onPop(f.x, f.y, f.o.w, f.hue); } }
      f.sp.to = on ? 1 : 0; f.flash = Math.max(0, f.flash - dt * 1.5); if (!near) { f.dip.set(0); continue; } f.sp.tick(dt); f.dip.tick(dt); if (n >= SHOW) continue;
      // Just before it opens a bud shivers.
      const left = s.glow[w] > 0 && !on ? (f.o.after ?? 0) - s.woke[w] : 9, i = n++; this.mesh.setMatrixAt(i, this.m.makeTranslation(f.x, f.y, 0)); this.seat.setXYZW(i, f.o.w / 2 + 0.02, 1.0, f.i * 1.7, 0); this.state.setXYZW(i, f.sp.x, f.flash * f.flash, left < 0.45 ? 1 - left / 0.45 : 0, f.dip.x); this.hue.setXYZ(i, f.hue.r, f.hue.g, f.hue.b);
    }
    this.mesh.count = n; this.mesh.instanceMatrix.needsUpdate = this.seat.needsUpdate = this.state.needsUpdate = this.hue.needsUpdate = true;
  }
  /** Somebody landed here. */
  land(x: number, y: number) { for (const f of this.list) if (f.on && Math.abs(f.y - y) < 0.1 && Math.abs(f.x - x) < f.o.w / 2 + 0.4) { f.dip.v = 16; f.flash = Math.max(f.flash, 0.6); } }
  reset() { for (const f of this.list) { f.on = false; f.flash = 0; f.sp.set(0); f.dip.set(0); } }
}

/* ------------------------------------------------------------------ roots */

/** A root of flower `who`: its main line, which of the flower's fans it feeds, and which shoal. The buds hang on short branches, or stand on stalks where the root is far below. */
interface Root { who: number; line: P3[]; only?: (o: Solid) => boolean; none?: boolean; speed?: number }
const G = (y: number, z = 0.72) => (...xs: number[]): P3[] => xs.map(x => [x, y + 0.035, z] as P3), at = (...a: number[]): P3[] => { const o: P3[] = []; for (let i = 0; i < a.length; i += 3) o.push([a[i], a[i + 1], a[i + 2]]); return o; };
const from = (i: number): P3[] => { const b = level.blooms[i]; return [[b.x, b.y - 0.02, -0.8]]; };
/** Ring on the ground where a shoal rises. */
const ring = (x: number, y: number, r = 1.35): P3[] => Array.from({ length: 21 }, (_, i) => { const a = -Math.PI / 2 + (i / 20) * TAU; return [x + Math.sin(a) * r, y + 0.035, Math.cos(a) * r * 0.62] as P3; });
function roots(): Root[] {
  const under = (o: Solid) => o.y < 16;
  return [
    { who: 0, line: [...from(0), ...G(0)(8.2, 10, 12.5, 15, 17.6)] }, { who: 1, line: [...from(1), ...G(0)(35.2, 38, 42, 45, 48.6, 53.8)] }, { who: 1, line: [...G(0)(40.6), ...ring(43.5, 0)], none: true, speed: 30 },
    { who: 2, line: [...from(2), ...G(8, 0.5)(76.6, 74, 70.4, 66.4)] }, { who: 3, line: [...from(3), ...at(61.8, 14.03, 0.7, 63.6, 14.03, 0.8, 64.25, 13.5, 0.75, 64.3, 11.5, 0.3, 64.5, 9.4, 0.5, 65.3, 8.04, 0.98), ...G(8, 1.0)(69, 74, 79, 82.8)] },
    { who: 4, line: [...from(4), ...G(0)(100, 97.8, 95, 93.9), ...ring(92.5, 0).slice(0)], none: true, speed: 22 }, { who: 4, line: [...from(4), ...at(102.9, 0.04, 0.5, 103.8, 0.8, -0.2, 103.85, 3, -0.5, 103.8, 4.7, 0.3, 103.3, 5.04, 0.84), ...ring(101.9, 5)], none: true, speed: 22 },
    { who: 5, line: [...from(5), ...G(17)(109.6, 110.6), ...at(111.4, 16.5, 0.4, 113.2, 15.9, -0.3, 115.3, 16.1, -0.5, 118, 15.5, -0.5, 120.9, 16.5, -0.5, 123.4, 15.9, -0.4, 125.2, 16.3, -0.6)] },
    { who: 6, line: [...from(6), ...G(17)(129.6, 130.4), ...at(131.2, 16.5, 0.4, 132.8, 16, -0.3, 134.3, 16.3, -0.5, 137, 15.9, -0.5, 139.7, 16.9, -0.5, 142.2, 16.8, -0.4, 144.2, 17.6, -0.6)] },
    { who: 7, line: [...from(7), ...at(144.6, 19.6, -0.9, 142.6, 21, -1.1, 139.4, 21.2, -1.0, 135.6, 21.5, -0.6, 132.2, 22, -0.7, 128.9, 23.1, -0.6, 125.4, 23.2, -0.7, 122, 24.1, -0.6, 118.8, 24.2, -0.6, 116.2, 25.2, -0.7)] }, { who: 7, line: [...from(7), ...G(18.6)(145, 144.2), ...at(143.4, 17.9, 0.4, 142.8, 15, 0, 142.3, 11.8, 0), ...ring(140.5, 10).reverse()], none: true, speed: 26 },
    { who: 8, only: o => !under(o), line: [...from(8), ...G(27)(114.6, 116), ...at(117.2, 26.4, 0.3, 119, 26, -0.4, ...[27, 27.4, 27, 26.2, 25].flatMap((y, i) => [121.5 + i * 6.3, y - 0.25, -0.5, 124.65 + i * 6.3, y - 1.1 - 0.12 * i, -0.5]), 151.4, 23.7, -0.4)] },
    { who: 13, line: [...from(13), ...G(24.6)(154.4, 154.8), ...at(155.4, 23.9, 0.3, 157.2, 22.2, -0.4, 159.3, 21.7, -0.5, 162.6, 19.8, -0.5, 166.6, 18.3, -0.5, 170.2, 18.9, -0.4)] },
    { who: 8, only: under, line: [...from(8), ...G(27, 0.85)(114.2, 115.6), ...at(116.9, 26.3, 0.5, 117.3, 24, -0.5, 117.0, 20, -0.8, 117.4, 15.4, -0.8, 117.9, 12.1, -0.6, 120.2, 11.7, -0.6, 122.7, 11.5, -0.7, 126.4, 11.0, -0.5, 129.2, 10.6, -0.9)] },
    { who: 9, line: [...from(9), ...G(19.8)(186.4, 189, 191.9, 197)] },
    { who: 10, line: [...from(10), ...G(26.6)(203.6, 201.6), ...at(200.8, 26.0, 0.3, 199.5, 25.2, -0.4, 196.5, 24.9, -0.55, 193.5, 25.1, -0.5, 190.5, 24.9, -0.55, 187.5, 25.1, -0.5, 185.2, 24.6, -0.5, 182.4, 25.3, -0.5, 180.3, 26.7, -0.4)] },
    { who: 11, line: [...from(11), ...at(176.6, 27.64, 0.7, 175.6, 27.64, 0.7, 175, 27.4, 0.2, 174.7, 29.6, -0.7, 175.1, 32.8, -0.8, 177.4, 33.6, -0.6, 180, 33.7, -0.6, 182.7, 34.4, -0.6, 185.5, 34.1, -0.6, 188.3, 34.6, -0.6, 190.8, 34, -0.6, 193, 34.2, -0.6)] }, { who: 11, line: at(175.2, 27.3, 0.2, 174.5, 26.8, 0.2, 173.7, 26.5, 0.1, 172.7, 26.4, 0, 171.8, 26.5, -0.1, 171.6, 27, 0), none: true, speed: 20 },
    { who: 12, line: [...from(12), ...G(35.4)(204.6, 203, 199)] },
  ];
}
/** Colour carries, instead of paint: r, seconds after which the light arrives; g, the flower. */
export class Roots {
  group = new THREE.Group(); private woke = { value: new Array<number>(16).fill(-1) };
  constructor() {
    const bins = new Map<number, Heap>(), r = rng(88), put = (pts: P3[], t: (v: number) => number, who: number, r0: number, r1: number, bulb = false) => {
      let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); const k = Math.floor(pts[pts.length >> 1][0] / 32), seg = Math.max(4, Math.round(L / 0.22)), h = bins.get(k) ?? new Heap(); bins.set(k, h);
      h.limb(pts, v => (bulb && v > 0.9 ? lerp(r1, 0.12, Math.sin((v - 0.9) * 15.7)) : lerp(r0, r1, v)) * (1 + 0.3 * Math.pow(Math.abs(Math.sin(v * L * 1.6)), 10)), seg, 6, (_u, v, _p, d) => { d.c.setRGB(t(v), who, 0); d.tip = v; });
    };
    for (const q of roots()) {
      const n = Math.max(20, q.line.length * 10), len = [0], P = Array.from({ length: n + 1 }, (_, i) => curve(q.line, i / n, new THREE.Vector3())); for (let i = 1; i <= n; i++) len.push(len[i - 1] + P[i].distanceTo(P[i - 1]));
      const fans = q.none ? [] : level.solids.filter(o => o.wake === q.who && (!q.only || q.only(o))), stops: [number, number][] = [[0, 0]], arms: { pts: P3[]; t0: number; t1: number }[] = [];
      for (const o of fans) {
        const x = o.x + o.w / 2, y = o.y + o.h - TALL, after = o.after ?? 0; let b = 0, best = 1e9; P.forEach((p, i) => { const e = Math.abs(p.x - x) + 0.25 * Math.abs(p.y - y); if (e < best) { best = e; b = i; } });
        const a = P[b], up = y - a.y, pts: P3[] = up > 1.3 ? [[a.x, a.y, a.z], [x + 0.06, a.y + 0.03, a.z - 0.55], [x + 0.10, a.y + Math.min(1, up * 0.22), -0.55], [x + 0.16 * Math.sin(x), a.y + up * 0.6, -0.6], [x - 0.03, y - 0.35, -0.2], [x, y + 0.06, 0]] : [[a.x, a.y, a.z], [x - 0.1, a.y + up * 0.35, a.z * 0.6], [x, y + 0.06, 0]]; let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
        const t0 = (after * len[b]) / (len[b] + L); stops.push([len[b], t0]); arms.push({ pts, t0, t1: after }); if (up > 3) for (let k = 1; k < up / 1.5; k++) { const u = k / (up / 1.5), c = curve(pts, 0.35 + u * 0.55, new THREE.Vector3()), s = k % 2 ? 1 : -1, tt = lerp(t0, after, 0.35 + u * 0.55); put([[c.x, c.y, c.z], [c.x + s * 0.24, c.y + 0.2, c.z + 0.06], [c.x + s * 0.36, c.y + 0.42, c.z + 0.1], [c.x + s * 0.26, c.y + 0.5, c.z + 0.12]], () => tt, q.who, 0.035, 0.018); }
      }
      stops.sort((a, b) => a[0] - b[0]); const last = stops[stops.length - 1], pace = q.speed ?? (last[1] > 0 ? last[0] / last[1] : 20), total = len[n];
      const when = (v: number) => { const f = v * n, i = Math.min(n - 1, Math.floor(f)), l = lerp(len[i], len[i + 1], f - i); if (l >= last[0]) return last[1] + (l - last[0]) / pace; let k = 1; while (stops[k][0] < l) k++; const a = stops[k - 1], b = stops[k]; return lerp(a[1], b[1], (l - a[0]) / Math.max(1e-3, b[0] - a[0])); };
      put(q.line, when, q.who, q.line[Math.min(q.line.length - 1, 6)][2] < 0 ? 0.07 : 0.085, 0.05); for (const a of arms) put(a.pts, v => lerp(a.t0, a.t1, v), q.who, 0.062, 0.05, true);
      // Rootlets that reach out sideways and stop.
      if (!q.none) for (let l = 1.2; l < total; l += 1.1 + r() * 1.6) { const v = l / total, i = Math.min(n - 1, Math.floor(v * n)), p = P[i], d = P[i + 1].clone().sub(p).normalize(), s = r() < 0.5 ? 1 : -1, k = 0.25 + r() * 0.35, flat = Math.abs(d.y) < 0.12 && p.z > 0.3, t = when(v); put(flat ? [[p.x, p.y, p.z], [p.x + d.x * k * 0.6, p.y, p.z - s * k * 0.35], [p.x + d.x * k, p.y - 0.01, p.z - s * k * 0.7]] : [[p.x, p.y, p.z], [p.x + d.x * k * 0.4, p.y - k * 0.7, p.z + 0.05], [p.x + d.x * k * 0.3 + s * 0.08, p.y - k * 1.5, p.z + 0.08]], u => t + u * 0.12, q.who, 0.04, 0.014); }
    }
    const mat = reefMat({ keep: 1, edge: 0.3, sway: false, key: 'root', vert: { head: 'uniform float uWoke[16]; varying vec2 vRun;', normal: '', place: 'vRun = vec2(uWoke[int(color.g + 0.5)] - color.r, color.r * 10.0 + aLit.y * 6.0);' },
      frag: { head: 'varying vec2 vRun;', colour: 'float gOn = smoothstep(0.0, 0.10, vRun.x); diffuseColor.rgb = mix(vec3(0.17, 0.13, 0.36), vec3(0.06, 0.24, 0.92), gOn);',
        light: 'float on = smoothstep(0.0, 0.10, vRun.x), head = exp(-pow((vRun.x - 0.05) * 9.0, 2.0)) * step(-0.05, vRun.x), beat = pow(0.5 + 0.5 * sin(vRun.y * 1.4 - uTime * 3.2), 10.0); totalEmissiveRadiance += vec3(0.25, 0.80, 1.0) * head * 5.0 + on * (vec3(0.05, 0.36, 0.95) * mix(0.16, 0.9, gLife) + vec3(0.3, 0.9, 1.0) * beat * mix(0.35, 1.5, gLife)) + vec3(0.05, 0.05, 0.2) * gLife * (1.0 - on);' } });
    const prev = mat.onBeforeCompile; mat.onBeforeCompile = (s, x) => { prev.call(mat, s, x); s.uniforms.uWoke = this.woke; };
    for (const h of bins.values()) { const m = new THREE.Mesh(h.geometry(), mat); m.castShadow = true; m.receiveShadow = true; m.matrixAutoUpdate = false; this.group.add(m); }
  }
  update(s: State) { const u = this.woke.value; for (let i = 0; i < s.glow.length; i++) u[i] = s.glow[i] > 0 ? s.woke[i] : -1; }
}
