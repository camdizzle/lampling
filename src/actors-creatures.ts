/** Creatures of the dusk: snuffers (walking brass candle-snuffers) and dustmoths. Model front is +z. */
import * as THREE from 'three';
import { lathe, merge, paint, rng, std, tube, once } from './art';
import { level } from './level';
import type { Frame } from './contracts';
import type { GameEvent, State } from './sim';
import { at, clamp, damp, mesh, rimmed, smooth } from './actors-kit';

function bellGeometry() {
  const prof: [number, number][] = [[0.37, -0.01], [0.44, -0.04], [0.472, -0.015], [0.468, 0.02], [0.43, 0.05], [0.405, 0.1], [0.38, 0.19], [0.365, 0.23], [0.378, 0.245], [0.37, 0.27], [0.34, 0.285], [0.285, 0.43], [0.215, 0.57], [0.135, 0.68], [0.085, 0.715], [0.066, 0.74], [0.086, 0.765], [0.07, 0.8], [0.028, 0.82], [0, 0.824]];
  const bell = lathe(prof, 36), p = bell.attributes.position;
  // Hand-beaten: shallow dents, and the front rim lifts like a hood.
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), r = Math.hypot(x, z), d = 1 - 0.016 * Math.max(0, Math.sin(a * 7 + y * 9)) * Math.sin(y * 21 + a * 3), lift = smooth(z / 0.46, 0.2, 1) * (1 - smooth(y, 0, 0.24)) * 0.12;
    p.setXYZ(i, Math.sin(a) * r * d, y + lift, Math.cos(a) * r * d);
  }
  bell.computeVertexNormals();
  // LatheGeometry has a seam at x = 0, z > 0; turn it to the back.
  const inside = lathe([[0.4, 0.0], [0.33, 0.2], [0.2, 0.5], [0, 0.62]], 24);
  const handle = tube([[0, 0.4, -0.27], [0, 0.44, -0.42], [0, 0.58, -0.55], [0, 0.8, -0.56], [0, 0.98, -0.46], [0, 1.03, -0.31], [0, 0.95, -0.22], [0, 0.86, -0.28], [0, 0.9, -0.36]], 0.036, 46, 9);
  const plate = at(new THREE.SphereGeometry(1, 12, 8), 0, 0.4, -0.27, 0.085, 0.085, 0.04, 0.5);
  return merge([
    paint(bell, (_x, y, _z, c) => { c.set(y < 0.055 ? 0xc98a3a : y > 0.225 && y < 0.275 ? 0xd9a04c : y > 0.7 ? 0xd09440 : 0x935c26); if (y > 0.055 && y < 0.225) c.lerp(new THREE.Color(0x3f7a68), 0.42); }),
    paint(inside, 0x140d1e), paint(handle, 0xb97f35), paint(plate, 0xb67a35), paint(at(new THREE.SphereGeometry(0.052, 12, 8), 0, 0.9, -0.36), 0xd9a04c),
  ]);
}
const eyePair = (sep: number, rx: number, ry: number, y: number, z: number, tilt: number, turn: number) =>
  merge([1, -1].map(s => paint(at(new THREE.SphereGeometry(1, 16, 12), s * sep, 0, z, rx, ry, 0.035, 0, s * turn, s * tilt), 0xffffff))).translate(0, y, 0);

function fur(rx: number, ry: number, rz: number, n: number, len: number, thick: number, seed: number, color: (y: number, r: number, out: THREE.Color) => void, droop = 0.35) {
  const r = rng(seed), out: THREE.BufferGeometry[] = [], d = new THREE.Vector3(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  const base = new THREE.ConeGeometry(1, 1, 5, 1, true); base.translate(0, 0.42, 0);
  const core = new THREE.SphereGeometry(1, 18, 14); core.scale(rx, ry, rz); out.push(paint(core, (_x, y, _z, o) => { color(y / ry, 0.35, o); o.multiplyScalar(0.72); }));
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996 + r() * 0.3, s = Math.sqrt(1 - y * y); d.set(Math.cos(a) * s, y, Math.sin(a) * s);
    const g = base.clone(), l = len * (0.7 + r() * 0.6), px = d.x * rx * 0.95, py = d.y * ry * 0.95, pz = d.z * rz * 0.95;
    d.x /= rx; d.y /= ry; d.z /= rz; d.normalize(); const nx = d.x, ny = d.y, nz = d.z; d.y -= droop; d.normalize(); q.setFromUnitVectors(up, d);
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(px, py, pz), q, new THREE.Vector3(thick, l, thick)));
    const v = r(), f = paint(g, (x, yy, z, o) => { color(y, v, o); o.multiplyScalar(0.7 + 0.5 * clamp(Math.hypot(x - px, yy - py, z - pz) / l, 0, 1)); });
    // Tufts take the body's normal, which shades them as one soft mass.
    const N = f.attributes.normal; for (let j = 0; j < N.count; j++) { c.setRGB(N.getX(j) * 0.35 + nx, N.getY(j) * 0.35 + ny, N.getZ(j) * 0.35 + nz); const m = Math.hypot(c.r, c.g, c.b) || 1; N.setXYZ(j, c.r / m, c.g / m, c.b / m); }
    out.push(f);
  }
  return merge(out);
}
function mothBody() {
  const lilac = new THREE.Color(0xa28bbf), pale = new THREE.Color(0xcfc0da), dusk = new THREE.Color(0x75618f);
  const abdomen = at(fur(0.17, 0.27, 0.17, 260, 0.06, 0.036, 4, (y, r, o) => { o.copy(Math.sin(y * 9 + 1) > 0 ? lilac : dusk).lerp(pale, r * 0.2); }, 0.5), 0, 0.2, -0.03, 1, 1, 1, 0.25);
  const chest = at(fur(0.23, 0.2, 0.21, 340, 0.085, 0.042, 9, (y, r, o) => { o.copy(pale).lerp(lilac, clamp(0.35 - y * 0.35 + r * 0.25, 0, 1)); }, 0.45), 0, 0.47, 0.02);
  const head = at(fur(0.165, 0.15, 0.15, 190, 0.045, 0.03, 21, (y, r, o) => { o.copy(lilac).lerp(y > 0 ? pale : dusk, 0.25 + r * 0.25); }, 0.1), 0, 0.7, 0.13);
  const parts = [abdomen, chest, head];
  for (const s of [1, -1]) {
    const pts: [number, number, number][] = [[s * 0.07, 0.8, 0.16], [s * 0.15, 0.95, 0.2], [s * 0.28, 1.06, 0.19], [s * 0.42, 1.08, 0.14]], curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
    parts.push(paint(tube(pts, 0.013, 14, 6), 0xcdb49f));
    for (let i = 2; i < 15; i++) for (const k of [1, -1]) {
      const p = curve.getPoint(i / 15), t = curve.getTangent(i / 15), l = 0.115 * Math.sin((i / 15) * Math.PI) + 0.025, a = Math.atan2(t.y, t.x) + k * 0.95;
      parts.push(paint(at(new THREE.ConeGeometry(0.0125, l, 4).translate(0, l / 2, 0), p.x, p.y, p.z, 1, 1, 1, 0, 0, a - Math.PI / 2), 0xc6a79f));
    }
    for (const [x, y] of [[0.09, 0.3], [0.13, 0.4]]) parts.push(paint(tube([[s * x, y, 0.16], [s * (x + 0.05), y - 0.09, 0.24], [s * x, y - 0.17, 0.22]], 0.017, 8, 5), 0x6b5588));
    // Heavy brows make the soft face a warning.
    parts.push(paint(at(new THREE.SphereGeometry(1, 10, 8), s * 0.085, 0.79, 0.25, 0.075, 0.024, 0.036, 0, 0, s * 0.42), 0x5a4674));
  }
  return merge(parts.map(g => (g.index ? g.toNonIndexed() : g)));
}
/** A wing as a polar fan from its root. u runs round the edge, v from root to rim, so the painted bands follow the outline. */
function wingGeometry(a0: number, a1: number, r: (k: number) => number, vBase: number) {
  const A = 30, R = 12, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= R; j++) for (let i = 0; i <= A; i++) {
    const k = i / A, t = j / R, a = a0 + (a1 - a0) * k, l = r(k) * t; pos.push(Math.cos(a) * l, Math.sin(a) * l, 0.05 * Math.sin(k * 15.7) * t * 0.35 - 0.12 * t * t); uv.push(k, vBase + t * 0.5);
    if (i < A && j < R) { const q = j * (A + 1) + i; idx.push(q, q + A + 1, q + 1, q + 1, q + A + 1, q + A + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}
/** Both wings share one painted sheet: hind wing in the lower half, fore wing in the upper. */
const wingTexture = once(() => {
  const W = 512, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!, r = rng(5);
  const half = (top: number, eyeU: number, eyeR: number) => {
    const Y = (t: number) => top + (1 - t) * 256, g = x.createLinearGradient(0, Y(0), 0, Y(1));
    g.addColorStop(0, '#6d5890'); g.addColorStop(0.35, '#a791c2'); g.addColorStop(0.72, '#d9c8dd'); g.addColorStop(0.8, '#8d76ab'); g.addColorStop(1, '#5a4680'); x.fillStyle = g; x.fillRect(0, top, W, 256);
    const wave = (t: number, amp: number, n: number, w: number, col: string) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); for (let i = 0; i <= W; i += 4) x.lineTo(i, Y(t + amp * Math.abs(Math.sin((i / W) * Math.PI * n)))); x.stroke(); };
    wave(0.8, 0.05, 6, 11, '#4a376b'); wave(0.86, 0.045, 6, 6, '#f6e3d2'); wave(0.34, 0.05, 4, 9, '#5d4880'); wave(0.39, 0.05, 4, 4, '#efdcdc');
    x.strokeStyle = 'rgba(80,58,112,.55)'; for (let i = 1; i < 8; i++) { x.lineWidth = 3; x.beginPath(); x.moveTo((i / 8) * W, Y(0.1)); x.lineTo((i / 8) * W, Y(0.8)); x.stroke(); }
    // Candle-flame eyespots.
    const ex = eyeU * W, ey = Y(0.6), flame = (s: number, col: string) => { x.fillStyle = col; x.beginPath(); x.moveTo(ex, ey - s * 0.62); x.bezierCurveTo(ex + s * 1.9, ey - s * 0.1, ex + s * 1.5, ey + s * 0.6, ex, ey + s * 0.6); x.bezierCurveTo(ex - s * 1.5, ey + s * 0.6, ex - s * 1.9, ey - s * 0.1, ex, ey - s * 0.62); x.fill(); };
    flame(eyeR * 1.35, '#3b2a5c'); flame(eyeR * 1.05, '#ffb48a'); flame(eyeR * 0.72, '#7b3563'); flame(eyeR * 0.36, '#ffe7c0');
    x.fillStyle = 'rgba(255,255,255,.2)'; for (let i = 0; i < 420; i++) x.fillRect(r() * W, top + r() * 256, 2, 5);
  };
  half(0, 0.42, 54); half(256, 0.5, 46);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
});

interface Actor { root: THREE.Group; tilt: THREE.Group; tick(e: State['enemies'][number], f: Frame, i: number, a: Actor): void; x: number; y: number; yaw: number; phase: number; dead: number; mode: 0 | 1 | 2; dir: number; rest(): void }

export function createCreatures() {
  const group = new THREE.Group();
  const brass = rimmed(std(0xffffff, { vertexColors: true, metalness: 0.62, roughness: 0.36, side: THREE.DoubleSide }), { rim: 0xffb066, power: 2.4, fill: 0.1, edge: 0.65 });
  const soot = rimmed(std(0x2a1f3d, { roughness: 1 }), { rim: 0x5b78c8, power: 2, fill: 0.15, edge: 0.3 });
  const cold = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x9fdcff).multiplyScalar(1.45) }), hot = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff4a2c).multiplyScalar(1.9) });
  const furMat = rimmed(std(0xffffff, { vertexColors: true, roughness: 1 }), { rim: 0xb59cff, power: 2.2, fill: 0.16, edge: 0.6 });
  const tex = wingTexture(), wingMat = rimmed(std(0xe4dcf0, { map: tex, roughness: 0.9, side: THREE.DoubleSide }), { rim: 0x9a86e0, power: 3, fill: 0.24, edge: 0.45 });
  const bellG = bellGeometry(), sootG = new THREE.SphereGeometry(1, 22, 16), coldG = eyePair(0.12, 0.066, 0.07, 0, 0, 0.45, 0.35), hotG = eyePair(0.078, 0.047, 0.055, 0, 0, 0.3, 0.3);
  const shoeG = merge([paint(at(new THREE.SphereGeometry(1, 14, 10), 0, 0.055, 0.04, 0.095, 0.058, 0.13), 0x6e4420), paint(at(new THREE.CylinderGeometry(0.04, 0.045, 0.14, 10), 0, 0.12, -0.02), 0x2a1f3d)]);
  const bodyG = mothBody(), fore = wingGeometry(-0.12, 1.12, k => 0.86 * (0.74 + 0.3 * Math.sin(k * 2.6 + 0.1)) * (1 - 0.035 * Math.abs(Math.sin(k * 19))), 0.5), hind = wingGeometry(-1.35, -0.02, k => 0.62 * (0.7 + 0.34 * Math.sin(k * 3 + 0.05)) * (1 - 0.05 * Math.abs(Math.sin(k * 16))), 0);

  const rig = (): { root: THREE.Group; tilt: THREE.Group } => { const root = new THREE.Group(), tilt = new THREE.Group(); root.add(tilt); group.add(root); return { root, tilt }; };
  function snuffer(x: number, y: number): Actor {
    const { root, tilt } = rig(), bell = mesh(bellG, brass), blob = mesh(sootG, soot), eyes = mesh(coldG, cold, false), feet = [1, -1].map(() => mesh(shoeG, furless));
    blob.scale.set(0.3, 0.25, 0.3); blob.position.y = 0.33; bell.position.y = 0.262; tilt.add(bell, blob, eyes, ...feet);
    const a: Actor = { root, tilt, x, y, yaw: -0.7, phase: x, dead: 0, mode: 0, dir: -1, rest() { bell.position.y = 0.262; },
      tick(_e, f, i) {
        const w = Math.sin(a.phase), alive = a.mode === 0, k = alive ? 1 : 0;
        tilt.rotation.z = w * 0.1 * k; bell.rotation.set(-0.24 + Math.abs(Math.cos(a.phase)) * 0.05, 0, Math.sin(a.phase - 0.9) * 0.09); bell.position.y = 0.262 + Math.abs(w) * 0.035; bell.position.z = -0.03;
        feet.forEach((s, j) => { const p = a.phase + (j ? Math.PI : 0); s.position.set(j ? -0.16 : 0.16, Math.max(0, Math.sin(p)) * 0.085 * k, 0.05 + Math.cos(p) * 0.09 * -1 * k); s.rotation.x = Math.max(0, Math.sin(p)) * -0.35 * k; });
        const c = (f.time + i * 1.37) % 3.7, blink = c < 0.14 ? 1 - Math.sin((c / 0.14) * Math.PI) * 0.92 : 1, peer = Math.sin(f.time * 0.8 + i * 2);
        eyes.position.set(peer * 0.025, 0.265, 0.3); eyes.scale.y = alive ? blink : 0.12;
      } };
    return a;
  }
  const furless = rimmed(std(0xffffff, { vertexColors: true, metalness: 0.3, roughness: 0.5 }), { rim: 0xb87840, fill: 0.08, edge: 0.5 });
  function moth(x: number, y: number): Actor {
    const { root, tilt } = rig(), b = mesh(bodyG, furMat), eyes = mesh(hotG, hot, false); eyes.position.set(0, 0.715, 0.285); tilt.add(b, eyes);
    const wings = [1, -1].map(s => { const h = new THREE.Group(), f = mesh(fore, wingMat), l = mesh(hind, wingMat); h.scale.x = s; h.position.set(s * 0.1, 0.5, -0.1); l.position.set(0, -0.04, -0.03); h.add(f, l); tilt.add(h); return { h, f, l, s }; });
    const a: Actor = { root, tilt, x, y, yaw: -0.4, phase: x, dead: 0, mode: 0, dir: -1, rest() {},
      tick(_e, f, i) {
        const p = f.time * 9.5 + i * 1.9, flap = a.mode ? 0.9 : 0.3 + 0.62 * Math.sin(p), lag = a.mode ? 0.8 : 0.26 + 0.5 * Math.sin(p - 0.75);
        for (const w of wings) { w.h.rotation.y = 0; w.f.rotation.set(0, flap, 0.1 * Math.cos(p)); w.l.rotation.set(0, lag, -0.06 * Math.cos(p)); }
        if (!a.mode) { tilt.position.y = -0.05 - 0.055 * Math.sin(p - 0.5); tilt.rotation.set(0.14 + 0.05 * Math.sin(p), 0, -a.dir * 0.12); }
        b.scale.setScalar(1 + 0.015 * Math.sin(p)); eyes.scale.y = a.mode ? 0.15 : 1;
      } };
    return a;
  }
  // Creatures that belong to one level are drawn by that level's extras.
  const actors = level.spawns.map(s => (s.kind === 'snuffer' ? snuffer(s.x, s.y) : s.kind === 'moth' ? moth(s.x, s.y) : null));
  let last: State | null = null, fresh = true;

  const kill = (a: Actor, mode: 1 | 2, dir: number) => { if (a.mode) return; a.mode = mode; a.dead = 0; a.dir = dir; };
  return {
    group,
    update(s: State, f: Frame) {
      last = s; const dt = Math.min(f.dt, 0.05);
      for (let i = 0; i < actors.length; i++) {
        const a = actors[i]; if (!a) continue; const e = s.enemies[i], walk = level.spawns[i].kind === 'snuffer';
        if (e.alive && (a.mode || fresh)) { a.mode = 0; a.dead = 0; a.x = e.x; a.y = e.y; a.dir = e.vx; a.root.scale.setScalar(1); a.root.rotation.set(0, 0, 0); a.tilt.position.set(0, 0, 0); a.tilt.rotation.set(0, 0, 0); a.rest(); }
        if (!e.alive && !a.mode) kill(a, 1, s.face);
        const T = a.mode === 2 ? 0.85 : 0.7;
        a.root.visible = Math.abs(e.x - f.hx) < 26 && Math.abs(e.y - f.hy) < 16 && a.dead < T; if (!a.root.visible) { if (a.mode) a.dead += dt; else { a.x = e.x; a.y = e.y; } continue; }
        if (!a.mode) {
          const ox = a.x; a.x = Math.abs(e.x - a.x) > 1 ? e.x : damp(a.x, e.x, 26, dt); a.y = damp(a.y, e.y, 26, dt); a.phase += Math.abs(a.x - ox) * 7.5; if (e.vx) a.dir = e.vx;
          a.yaw = damp(a.yaw, a.dir * (walk ? 0.72 : 0.42), 7, dt); a.root.position.set(a.x, a.y, 0); a.root.rotation.y = a.yaw;
        } else {
          a.dead += dt; const t = a.dead, out = 1 - smooth(t, T - 0.2, T);
          if (a.mode === 1) {
            const fl = walk ? 0.2 : 0.3, down = smooth(t, 0, 0.07), y = fl + (1 - fl) * (1 - down) + Math.sin(t * 38) * Math.exp(-t * 8) * 0.16 * down, w = 1 + (1 - y) * 0.55;
            a.root.scale.set(w * out, Math.max(0.05, y) * out, w * out); a.root.rotation.z = Math.sin(t * 30) * 0.14 * Math.exp(-t * 5); a.root.position.set(a.x, a.y - (walk ? 0 : t * t * 5), 0);
          } else {
            a.root.position.set(a.x + a.dir * t * 11 * (1 - t * 0.4), a.y + 7 * t - 13 * t * t, t * 2.2); a.tilt.position.y = -0.45; a.root.rotation.set(t * 5, a.yaw + t * 9, -a.dir * t * 15); a.root.scale.setScalar(out * (1 + 0.1 * Math.sin(t * 9)));
          }
        }
        a.tick(e, f, i, a);
      }
      fresh = false;
    },
    onEvent(e: GameEvent) {
      if (e.type !== 'stomp' || e.i === undefined || !actors[e.i]) return;
      const dash = !!last && (last.dashT > 0 || Math.abs(last.vx) > 12); kill(actors[e.i]!, dash ? 2 : 1, last ? (dash ? last.dashDir : last.face) : 1);
    },
    reset() { fresh = true; last = null; for (const a of actors) if (a) { a.mode = 1; a.dead = 9; a.root.visible = false; } },
  };
}
