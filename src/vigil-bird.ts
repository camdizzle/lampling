/** Old Vigil himself: the rig, and one pose per mood. Only his head enters the play plane; the simulation says when, this says how. */
import * as THREE from 'three';
import type { Frame } from './contracts';
import { level } from './level';
import { VIGIL, type VigilState } from './sim';
import { clamp, damp, mesh, smooth } from './actors-kit';
import { Spring } from './props-kit';
import { eyeMat, plumeMat } from './vigil-plume';
import { BODY, HEAD, HINGE, NECK, billGeometry, bodyGeometry, browGeometry, crestGeometry, headGeometry, jawGeometry, legsGeometry, lidGeometry, neckGeometry, wingGeometry } from './vigil-build';

/** What the closing scene asks of him; every value 0..1. */
export interface Sleepy { /** head under his wing */ tuck: number; /** wing lifted to let it in */ lift: number; /** the one eye that checks */ peek: number; /** where that eye looks, 0 at nothing, 1 at the lantern */ find: number; /** slow deep breath */ deep: number }
const EASE = { x: 34, y: 34, z: 34, yaw: 40, pitch: 46, roll: 42 } as const;
type Axis = keyof typeof EASE; const AXES = Object.keys(EASE) as Axis[];
const STAND = { x: 172, y: 42.6, z: -28, yaw: -0.9 }, SIT = { x: 170.6, y: 37.2, z: -14, yaw: -1.33 };
const FEET: [number, number][] = [[168.7, -26], [174.4, -29.5]];
const Y = new THREE.Vector3(0, 1, 0);

/** A whole yawn over k = 0..1: how far the bill is open, how hard the eyes are squeezed, how high the head is carried. */
const yawn = { gape: 0, squeeze: 0, rise: 0 };
function yawnAt(k: number) {
  const inn = smooth(k, 0.02, 0.42), out = 1 - smooth(k, 0.70, 0.94), hold = k > 0.4 && k < 0.72 ? 0.05 * Math.sin(k * 90) : 0;
  yawn.gape = k <= 0 || k >= 1 ? 0 : inn * out * (0.95 + hold); yawn.squeeze = k <= 0 || k >= 1 ? 0 : smooth(k, 0.1, 0.36) * (1 - smooth(k, 0.78, 1)); yawn.rise = k <= 0 || k >= 1 ? 0 : smooth(k, 0, 0.4) * (1 - smooth(k, 0.66, 0.98));
}
const chew = (t: number) => (t > 0 && t < 0.75 ? 0.17 * Math.sin((t / 0.75) * Math.PI) * (0.5 + 0.5 * Math.sin(t * 25 - 1.2)) : 0);

/** The dark inside: no light shapes it, so it reads as a hollow and not a ball. */
const gulletMat = () => new THREE.ShaderMaterial({ fog: false, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'varying vec3 vP; void main(){ float r = length(vP.xy - vec2(0.0, 0.18)); vec3 c = mix(vec3(0.035, 0.008, 0.040), vec3(0.34, 0.07, 0.16), smoothstep(0.25, 1.0, r)); gl_FragColor = vec4(c, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });

export class Bird {
  group = new THREE.Group(); body = new THREE.Group(); head = new THREE.Group(); /** seconds since he was put to bed, or -1 */ calm = -1; /** 0 standing .. 1 lying down */ sit = 0; /** between his eyes, in the world */ gazeFrom = new THREE.Vector3(); /** tip of his bill, in the world */ tip = new THREE.Vector3();
  private wings: THREE.Group[]; private legs: THREE.Mesh; private neck: THREE.SkinnedMesh; private bones: THREE.Bone[] = []; private bill: THREE.Mesh; private jaw: THREE.Mesh; private gullet: THREE.Mesh; private brows: THREE.Mesh[]; private crest: THREE.Mesh; private balls: THREE.Group[]; private lids: { up: THREE.Mesh; low: THREE.Mesh }[] = [];
  private eyeU = { uLook: { value: new THREE.Vector2() }, uPupil: { value: 0.46 }, uWet: { value: 0 }, uCross: { value: 0 } };
  private s = Object.fromEntries(AXES.map(k => [k, new Spring(EASE[k], 9)])) as Record<Axis, Spring>; private w = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0 };
  private lid = [0.3, 0.3]; private low = 0; private brow = new Spring(90, 9); private flop = new Spring(48, 4.2); private sway = new Spring(48, 4.2); private puff = new Spring(120, 8); private nod = new Spring(150, 11); private gape = 0; private strike = 0; private look = new THREE.Vector2(); private pupil = 0.46; private wide = 0;
  private mode: VigilState['mode'] = 'sleep'; private touched = false; private blinkT = 2; private age = 0; private fresh = true; private lx = 0; private ly = 0; private drowsy = 0;
  private qa = new THREE.Quaternion(); private qb = new THREE.Quaternion(); private e = new THREE.Euler(0, 0, 0, 'YXZ'); private a = new THREE.Vector3(); private b = new THREE.Vector3(); private c = new THREE.Vector3(); private P = Array.from({ length: 5 }, () => new THREE.Vector3()); private at = Array.from({ length: NECK.bones }, () => new THREE.Vector3()); private one = new THREE.Vector3(1, 1, 1);

  constructor() {
    const mat = plumeMat(), far = (g: THREE.BufferGeometry) => { const m = mesh(g, mat, false); m.receiveShadow = false; return m; }, near = (g: THREE.BufferGeometry) => { const m = mesh(g, mat); m.receiveShadow = true; return m; };
    this.wings = [1, -1].map(s => { const g = new THREE.Group(); g.position.set(HINGE[0] * s, HINGE[1], HINGE[2]); g.add(far(wingGeometry(s))); return g; });
    this.body.rotation.order = 'YXZ'; this.body.add(far(bodyGeometry()), ...this.wings); this.legs = far(legsGeometry(FEET));
    // Neck: a chain of bones laid along a curve each frame.
    const g = neckGeometry(); for (let i = 0; i < NECK.bones; i++) { const b = new THREE.Bone(); b.position.y = i * NECK.seg; b.updateMatrixWorld(true); this.bones.push(b); }
    this.neck = new THREE.SkinnedMesh(g, mat); this.neck.castShadow = this.neck.receiveShadow = true; this.neck.frustumCulled = false; this.neck.bind(new THREE.Skeleton(this.bones), new THREE.Matrix4()); for (const b of this.bones) { b.matrixAutoUpdate = false; this.group.add(b); }
    // Head.
    this.head.rotation.order = 'YXZ'; const eye = eyeMat(this.eyeU), ball = new THREE.SphereGeometry(1, 32, 24);
    this.balls = [1, -1].map(s => {
      const h = new THREE.Group(); h.position.set(s * HEAD.eye[0], HEAD.eye[1], HEAD.eye[2]); h.rotation.set(0, s * HEAD.turn, 0); h.scale.setScalar(HEAD.ball); const own = ball.clone(); own.setAttribute('aSide', new THREE.Float32BufferAttribute(new Float32Array(own.attributes.position.count).fill(s), 1)); const e = mesh(own, eye, false), up = near(lidGeometry(true, s)), low = near(lidGeometry(false, s)); e.receiveShadow = true; h.add(e, up, low); this.lids.push({ up, low }); return h;
    });
    this.brows = [1, -1].map(s => { const m = near(browGeometry(s)); m.position.set(s * 0.46, 0.50, 0.70); return m; }); this.crest = near(crestGeometry()); this.crest.position.set(0, 0.88, 0.1);
    this.bill = near(billGeometry()); this.bill.position.set(...HEAD.bill); this.jaw = near(jawGeometry()); this.jaw.position.set(...HEAD.jaw);
    this.gullet = mesh(new THREE.SphereGeometry(1, 20, 14), gulletMat(), false); this.gullet.position.set(0, -0.26, 0.60);
    this.head.add(near(headGeometry()), ...this.balls, ...this.brows, this.crest, this.bill, this.jaw, this.gullet); this.head.scale.setScalar(HEAD.size);
    this.group.add(this.body, this.legs, this.neck, this.head); this.restart();
  }
  restart() { this.fresh = true; this.calm = -1; this.sit = 0; this.strike = 0; this.gape = 0; this.mode = 'sleep'; this.touched = false; this.wide = 0; this.drowsy = 0; }
  /** The lantern has sat with him: a soft start, not a fright. */
  touch() { this.touched = true; this.nod.v -= 2.4; }
  /** The bill has struck. */
  jolt() { this.nod.v -= 5; this.puff.v += 1.6; }

  update(v: VigilState, f: Frame, dt: number, z: Sleepy | null) {
    const a = level.boss!, mid = (a.x0 + a.x1) / 2, w = this.w, s = this.s, t = v.t, need = VIGIL.need[Math.min(2, 3 - v.hp)], full = clamp(v.dusk / need, 0, 1); this.age += dt; const T = this.age;
    if (v.mode !== this.mode) { if (v.mode === 'start' && this.mode === 'yawn' && !this.touched) { this.puff.v += 5; this.wide = 1; } if (v.mode !== 'start' && v.mode !== 'calm') this.touched = false; this.mode = v.mode; }
    this.calm = v.mode === 'calm' ? (this.calm < 0 ? 0 : this.calm + dt) : -1; const ct = this.calm;
    this.drowsy = damp(this.drowsy, v.mode === 'calm' ? 1 : full, 1.2, dt);

    // What he is looking at: the flower he means to put out, or, with none awake, the lantern.
    const flower = v.target >= 0 ? level.blooms[v.target] : null; let fx = flower ? flower.x * 0.7 + v.gaze * 0.3 : f.hx, fy = flower ? flower.y + 0.6 : f.hy + 0.6, fz = 0;
    let lidTo = 0.33 + 0.30 * full, lidRate = 6, lowTo = 0.1, browTo = -0.1, gapeTo = 0, pupilTo = 0.46, stiff = 1, wetTo = full * 0.5, hits = 0; w.roll = Math.sin(T * 0.6) * 0.04;
    if (v.mode === 'sleep') { // Not asleep at all: far up in the glare, staring out over the land.
      w.x = mid - 1.5; w.y = a.y + 13.4; w.z = -12; w.yaw = -0.55 + 0.1 * Math.sin(T * 0.3); w.pitch = 0.12; fx = f.hx - 6; fy = f.hy + 1; lidTo = 0.42; stiff = 0.35;
    } else if (v.mode === 'watch') {
      w.x = mid - 0.6 + (fx - mid) * 0.36; w.y = a.y + 7.8 + 0.22 * Math.sin(T * 0.9) - 0.5 * full; w.z = -5.2; w.yaw = clamp((fx - w.x) * 0.085, -0.62, 0.62); w.pitch = 0.44; w.roll += -w.yaw * 0.12; browTo = -0.12 - 0.12 * full;
      if (v.blink > 0) { lidTo = 1; lidRate = 26; lowTo = 0.45; w.pitch += 0.16; }
      // Sleep keeps nearly getting him.
      const nodOff = smooth(full, 0.55, 1) * Math.pow(Math.max(0, Math.sin(T * 1.7)), 6); lidTo += nodOff * 0.35; w.y -= nodOff * 0.5; w.pitch += nodOff * 0.14; if (v.wait < 0.5) stiff = 1.5;
    } else if (v.mode === 'tilt') { // Head on one side, one bright eye on the lantern's place; then up, and down.
      const side = v.px > mid ? -1 : 1, back = smooth(t, 0.42, 0.62); w.x = v.px + side * 1.3 * (1 - back); w.y = a.y + 7.3 + 1.0 * back; w.z = -4.2; w.yaw = side * 0.12; w.pitch = 0.52 + 0.1 * back; w.roll = side * 0.62 * (1 - back * 0.75); fx = v.px; fy = a.y + 0.3; lidTo = 0.08; lidRate = 14; browTo = 0.45; pupilTo = 0.34; stiff = 2.2; const q = clamp((t - 0.62) / (VIGIL.tilt - 0.62), 0, 1); hits = q * q * q;
    } else if (v.mode === 'stuck') { // Stuck fast. Three tugs, the last one works.
      hits = 1; w.x = v.px + (v.px > mid ? -0.7 : 0.7); w.y = a.y + 7.6; w.z = -4.6; w.pitch = 0.5; w.yaw = 0; lidTo = -0.62; lidRate = 30; lowTo = 0; browTo = 0.7; pupilTo = 0.26; fx = v.px; fy = a.y - 1; stiff = 1.6;
    } else if (v.mode === 'yawn') {
      // One vast yawn pulls the head up and back, then drops it on the floor beside the lamp; a second, smaller one follows if nobody comes.
      const fall = smooth(t, 0.26, VIGIL.sink), k2 = (t - 2.05) / 1.35; yawnAt(t / 1.62); const g1 = yawn.gape, q1 = yawn.squeeze; w.x = mid + 1.4 + 2.7 * fall; w.y = a.y + 7.8 + 0.7 * smooth(t, 0, 0.2) - (6.7 - 0.45 * g1) * fall * fall; w.z = -5 + 2.3 * fall; w.yaw = -0.34; w.pitch = 0.34 - 0.55 * g1 - 0.12 * fall; w.roll = 0.10 - 0.20 * fall + 0.10 * g1;
      yawnAt(k2); w.y += 0.5 * yawn.rise; w.pitch -= 0.34 * yawn.gape; gapeTo = Math.max(g1, yawn.gape * 0.72, chew(t - 1.62), chew(t - 3.35)); const sq = Math.max(q1, yawn.squeeze); lidTo = 0.62 + 0.16 * Math.sin(t * 2.1 - 1) + sq; lidRate = 12; lowTo = 0.12 + sq * 0.75; browTo = 0.5 * Math.max(g1, yawn.gape) - 0.35; wetTo = 1; stiff = 3.2; fx = f.hx; fy = f.hy + 0.5;
      const stir = smooth(t, VIGIL.yawn - 0.45, VIGIL.yawn); w.y += stir * 0.5; w.pitch -= stir * 0.2; lidTo = Math.max(0.1, Math.min(lidTo, 1) - stir * 0.6);
    } else if (v.mode === 'start') {
      const up = smooth(t, this.touched ? 0.45 : 0.05, this.touched ? 1.15 : 0.4); w.x = mid + 4.1 * (1 - up) - 0.4 * up; w.y = a.y + 1.85 + (this.touched ? 0.15 : 0) + 6.0 * up; w.z = -2.8 - 2.4 * up; w.yaw = -0.35 * (1 - up); w.pitch = 0.1 + 0.32 * up; w.roll = this.touched ? -0.22 * (1 - up) : 0.12 * Math.sin(t * 38) * Math.exp(-t * 3.5);
      fx = f.hx; fy = f.hy + 0.6; lidTo = this.touched ? 0.18 + 0.3 * up : -0.15 + 0.4 * smooth(t, 0.6, 1.2); lidRate = this.touched ? 9 : 40; browTo = this.touched ? 0.25 - 0.4 * up : 0.9; pupilTo = this.touched ? 0.58 : 0.26; stiff = this.touched ? 1.2 : 3.4;
    } else { // Put to bed. He looks at the small light, understands, yawns the yawn of ages, and lies down like a hill.
      const down = smooth(ct, 3.0, 6.4), k = (ct - 1.15) / 2.35; yawnAt(k); gapeTo = Math.max(yawn.gape, chew(ct - 3.6)); w.x = mid + 4.1 + 0.5 * down; w.y = a.y + 1.85 + 1.5 * yawn.rise + 3.1 * down; w.z = -2.8 - 4.2 * down; w.yaw = -0.42; w.pitch = 0.08 - 0.62 * yawn.gape + 0.26 * down; w.roll = -0.14 + 0.24 * yawn.rise + 0.08 * down; fx = f.hx; fy = f.hy + 0.6;
      lidTo = 0.22 + 0.42 * smooth(ct, 0.3, 1.1) + yawn.squeeze + 0.12 * down * Math.sin(T * 0.8); lowTo = 0.2 + yawn.squeeze * 0.75; browTo = 0.5 * yawn.gape - 0.3; wetTo = 1; pupilTo = 0.58; lidRate = 7; stiff = 0.9;
    }
    // The closing scene takes over from there.
    this.sit = v.mode === 'calm' ? smooth(ct, 2.8, 6.8) : 0; const tuck = z ? z.tuck : 0;
    if (z) {
      const arc = Math.sin(tuck * Math.PI), m = (x: number, y: number) => x + (y - x) * tuck; w.x = m(w.x, 164.9) - arc * 0.9; w.y = m(w.y, 37.55) + arc * 1.3; w.z = m(w.z, -6.9) + arc * 1.2; w.yaw = m(w.yaw, 1.12); w.pitch = m(w.pitch, 0.30); w.roll = m(w.roll, 0.20);
      lidTo = Math.max(lidTo, smooth(tuck, 0.2, 0.75)); lowTo = 0.32 * tuck + lowTo * (1 - tuck); browTo = m(browTo, -0.3); gapeTo *= 1 - tuck; pupilTo = 0.55; lidRate = 3.4; wetTo = 1; stiff = 0.8; w.pitch -= 0.20 * z.peek; w.y += 0.12 * z.peek;
    }

    // Springs carry the head; the strike itself is on the simulation's clock, not theirs.
    for (const k of AXES) { const q = s[k]; q.k = EASE[k] * stiff; q.c = 2 * Math.sqrt(q.k) * (v.mode === 'yawn' || z || v.mode === 'sleep' ? 0.95 : 0.72); q.to = w[k]; if (this.fresh) q.set(w[k]); else q.tick(dt); }
    this.strike = hits > 0 ? hits : damp(this.strike, 0, 9, dt); if (this.strike < 0.002) this.strike = 0;
    const h = this.head, st = this.strike, pull = v.mode === 'stuck' ? Math.pow(Math.max(0, Math.sin(t * 15.7)), 3) * (0.12 + t * 0.35) * (t < 0.55 ? 1 : 0) : 0; this.nod.to = 0; const nod = this.nod.tick(dt);
    this.e.set(s.pitch.x + nod * 0.3, s.yaw.x, s.roll.x); this.qa.setFromEuler(this.e); h.position.set(s.x.x, s.y.x + nod * 0.25, s.z.x);
    if (st > 0) { // The bill's tip goes exactly to the mark; the head follows from that.
      this.e.set(1.02 + pull * 0.35, (v.px > mid ? -1 : 1) * 0.22 + pull * 0.6 * Math.sin(t * 60), 0.05); this.qb.setFromEuler(this.e); this.a.set(...HEAD.tip).multiplyScalar(HEAD.size).applyQuaternion(this.qb); this.b.set(v.px, a.y - 0.16, -0.75).sub(this.a); this.b.y += pull * 0.5; h.position.lerp(this.b, st); this.qa.slerp(this.qb, st);
    }
    h.quaternion.copy(this.qa);

    // Face.
    const free = v.mode === 'watch' || v.mode === 'sleep' || v.mode === 'yawn'; if ((this.blinkT -= dt) < 0) this.blinkT = 1.7 + 2.6 * Math.abs(Math.sin(T * 7.7)); const blink = free && this.blinkT < 0.2 && v.blink <= 0 ? Math.sin((this.blinkT / 0.2) * Math.PI) : 0; this.wide = damp(this.wide, 0, 3, dt);
    this.a.set(fx, fy, fz).sub(h.position).applyQuaternion(this.qb.copy(h.quaternion).invert()).normalize(); let lx = clamp(this.a.x * 1.5, -1, 1), ly = clamp((this.a.y - 0.0) * 1.35, -0.95, 0.7); if (z) { lx = lx * z.find; ly = -0.15 + (ly + 0.15) * z.find; }
    const cross = v.mode === 'stuck' ? smooth(t, 0.02, 0.1) : 0; if (cross) ly = 1.35; /* he squints up over his own bill, at whoever is watching */ this.eyeU.uCross.value = damp(this.eyeU.uCross.value, cross, 14, dt);
    this.look.x = damp(this.look.x, lx, v.mode === 'tilt' ? 16 : 9, dt); this.look.y = damp(this.look.y, ly, cross ? 30 : 9, dt); this.eyeU.uLook.value.copy(this.look); this.pupil = damp(this.pupil, pupilTo - this.wide * 0.16, 9, dt); this.eyeU.uPupil.value = this.pupil; this.eyeU.uWet.value = damp(this.eyeU.uWet.value, wetTo, 2, dt);
    this.low = damp(this.low, lowTo, 10, dt);
    for (let i = 0; i < 2; i++) { // eye 1, his right, is the one the player sees when he sleeps
      const peek = z && i === 1 ? z.peek : 0; this.lid[i] = damp(this.lid[i], clamp(lidTo, -0.65, 1) * (1 - peek * 0.92), peek > 0 ? 9 : lidRate, dt); const l = clamp(this.lid[i] + (1 - this.lid[i]) * blink, -0.65, 1), low = 0.64 - 0.52 * this.low * (1 - peek * 0.8); this.lids[i].low.rotation.x = low; this.lids[i].up.rotation.x = -0.88 + (low + 0.94) * l;
      this.lids[i].up.rotation.z = (i ? 1 : -1) * (0.30 - 0.12 * l) + peek * 0.42;
    }
    this.gape = damp(this.gape, gapeTo, 22, dt); const g = this.gape; this.jaw.rotation.x = 0.03 + g * 0.86; this.jaw.position.z = HEAD.jaw[2] - g * 0.02; this.jaw.position.y = HEAD.jaw[1] - g * 0.26; this.jaw.scale.x = 1 + 0.16 * g; this.bill.rotation.x = -g * 0.42; this.gullet.scale.set(0.27 + 0.13 * g, 0.03 + 0.41 * g, 0.26 + 0.06 * g); this.gullet.position.y = -0.25 - 0.22 * g; this.gullet.visible = g > 0.03;
    const vx = dt > 0 ? clamp((h.position.x - this.lx) / dt, -14, 14) : 0, vy = dt > 0 ? clamp((h.position.y - this.ly) / dt, -16, 16) : 0; this.lx = h.position.x; this.ly = h.position.y; if (this.fresh) { this.flop.set(0); this.sway.set(0); }
    this.flop.to = clamp(-vy * 0.045, -0.6, 0.6); this.sway.to = clamp(-vx * 0.05, -0.6, 0.6); const fl = this.flop.tick(dt), sw = this.sway.tick(dt); this.brow.to = browTo; const br = this.brow.tick(dt), alive = 0.03 * Math.sin(T * 1.6);
    this.brows.forEach((m, i) => { const q = i ? -1 : 1; m.rotation.set(-0.15 * g - 0.55 * st, 0, q * (-0.24 + br * 0.55 + fl * 0.55 + alive + (z && i ? 0.75 * z.peek + 0.35 * tuck : 0)) + sw * 0.35); m.position.y = 0.50 + Math.max(0, br) * 0.10 + g * 0.05; }); this.crest.rotation.set(-0.2 + fl * 0.5, 0, sw * 0.8 + 0.04 * Math.sin(T * 1.1));
    h.scale.set(HEAD.size * (1 - 0.03 * g), HEAD.size * (1 + 0.055 * g), HEAD.size); h.updateMatrixWorld(true); this.gazeFrom.set(0, HEAD.eye[1], 1.02).applyMatrix4(h.matrixWorld); this.tip.set(...HEAD.tip).applyMatrix4(h.matrixWorld);

    // Body: leans after the head, breathes, and at last lies down.
    this.puff.to = 0; const deep = z ? z.deep : this.drowsy * 0.4, puff = this.puff.tick(dt), breath = Math.sin(T * (1.25 - 0.45 * deep)) * (0.010 + 0.016 * deep), k = this.sit, L = (p: number, q: number) => p + (q - p) * k, B = this.body, lean = clamp((h.position.x - mid) * 0.02, -0.12, 0.12) * (1 - k);
    B.position.set(L(STAND.x, SIT.x) + lean * 3, L(STAND.y, SIT.y) + Math.sin(k * Math.PI) * 0.8 - st * 0.7 + breath * 6, L(STAND.z, SIT.z)); B.rotation.set((1 - k) * (-0.16 + st * 0.10) + 0.02 * k, L(STAND.yaw, SIT.yaw) + lean, 0); B.scale.set(1 + puff * 0.06 + breath, 1 + puff * 0.06 + breath * 1.4 - 0.04 * k, 1 + puff * 0.04);
    const lift = z ? z.lift : 0, flut = clamp(Math.abs(puff), 0, 1); this.wings[0].rotation.z = 0.05 + breath * 1.5 + flut * 0.35 + lift * 0.62 + 0.20 * tuck; this.wings[0].rotation.y = -0.05 - 0.10 * lift; this.wings[1].rotation.z = -(0.05 + breath * 1.5 + flut * 0.35);
    this.legs.visible = k < 0.9; this.legs.position.y = -k * 12; B.updateMatrixWorld(true); this.bend(k, st, tuck); this.fresh = false;
  }
  /** Lays the neck along one smooth curve from the breast to the back of the skull. */
  private bend(sit: number, strike: number, tuck: number) {
    const [p0, p1, p2, p3, p4] = this.P, h = this.head, B = this.body; p0.set(0, BODY[1] * 0.42, BODY[2] * 0.62).applyMatrix4(B.matrixWorld);
    this.a.set(0, -0.12, -0.72).applyMatrix4(h.matrixWorld); p4.copy(this.a); this.b.set(0, 0.30 - 0.35 * sit, -1).applyQuaternion(h.quaternion); const reach = p0.distanceTo(p4); p3.copy(p4).addScaledVector(this.b, 2.2 + reach * 0.20 + strike * 2 - tuck * 1.2);
    this.c.set(0, 0.62, 1).transformDirection(B.matrixWorld); p1.copy(p0).addScaledVector(this.c, 4.0 + reach * 0.12 - sit * 1.8); p1.y += 0.6 * (1 - sit);
    // The bend at the top of the arch, thrown out to his front.
    p2.copy(p1).lerp(p3, 0.5); p2.y += 2.4 * (1 - sit) + 1.0 * sit * (1 - tuck); p2.x -= (5.4 - 2.4 * strike) * (1 - sit) + 4.6 * tuck + 1.5 * sit; p2.z += 1.5 * tuck;
    const N = NECK.bones; for (let i = 0; i < N; i++) { const u = i / (N - 1), o = 1 - u, c0 = o * o * o * o, c1 = 4 * u * o * o * o, c2 = 6 * u * u * o * o, c3 = 4 * u * u * u * o, c4 = u * u * u * u; this.at[i].set(c0 * p0.x + c1 * p1.x + c2 * p2.x + c3 * p3.x + c4 * p4.x, c0 * p0.y + c1 * p1.y + c2 * p2.y + c3 * p3.y + c4 * p4.y, c0 * p0.z + c1 * p1.z + c2 * p2.z + c3 * p3.z + c4 * p4.z); }
    this.qa.setFromUnitVectors(Y, this.a.copy(this.at[1]).sub(this.at[0]).normalize()); this.b.copy(this.a);
    for (let i = 0; i < N; i++) { // each bone turns the least it can from the one before
      const j = Math.min(N - 2, Math.max(0, i - 1)), k = Math.min(N - 1, i + 1); this.a.copy(this.at[k]).sub(this.at[j]).normalize(); this.qb.setFromUnitVectors(this.b, this.a); this.qa.premultiply(this.qb); this.b.copy(this.a); const long = this.at[Math.min(N - 1, i + 1)].distanceTo(this.at[Math.max(0, i - 1)]) / (NECK.seg * (i === 0 || i === N - 1 ? 1 : 2));
      this.one.set(1, clamp(long, 0.55, 1.9), 1); this.bones[i].matrix.compose(this.at[i], this.qa, this.one); this.bones[i].matrixWorldNeedsUpdate = true;
    }
  }
}


