/** Mother Hush herself: the rig, and one pose per mood that everything eases between. */
import * as THREE from 'three';
import { halo } from './art';
import type { Frame } from './contracts';
import { level } from './level';
import { BOSS, type BossState } from './sim';
import { clamp, damp, mesh, smooth } from './actors-kit';
import { Spring, flame, glowMat } from './props-kit';
import { EYE, LANTERN, antennaGeometry, bodyGeometry, browGeometry, eyesGeometry, headGeometry, lanternGeometry, mouthGeometry } from './boss-body';
import { eyeMat, furMat, hushUniforms, wingMat } from './boss-mat';
import { Wings, type WingPose } from './boss-wings';

/** Everything that eases from mood to mood. Angles in radians, lengths in units. */
const REST = {
  sink: 0, lean: 0, yaw: 0, roll: 0, tall: 1, headX: 0, headZ: 0, headY: 0, headF: 0, ant: 0, antX: 0, brow: 0,
  lid: 0.3, tilt: -0.35, happy: 0, eye: 1.2, pupil: 0.7, mouth: -0.8, gape: 0,
  turn: -0.1, curl: 0.12, sweep: 0.12, droop: 0.3, hTurn: -0.12, hSweep: 0, amp: 0, beat: 5.2, lift: 0, wind: 0.3,
  breathe: 0.02, breath: 2, glow: 0.5, aura: 0.06, warmAura: 0, mark: 0.55, depth: 0, tent: 0,
};
type Pose = typeof REST;
const KEYS = Object.keys(REST) as (keyof Pose)[];
const POSES: Record<'sleep' | 'wake' | 'hover' | 'aim' | 'swoop' | 'fall' | 'tired' | 'reel' | 'calm', Partial<Pose>> = {
  // Curled up small, wings pulled round her like a blanket.
  sleep: { sink: 1, tall: 0.8, lean: 0.1, yaw: -0.12, headX: 0.05, headZ: 0.24, headY: -0.42, headF: 0.36, ant: -0.75, antX: -0.2, brow: -0.2, lid: 1, eye: 0, mouth: -0.2, turn: 0.3, curl: 0.74, sweep: -0.72, droop: 0.3, hTurn: 0.4, hSweep: 0.5, wind: 0, breathe: 0.05, breath: 1.5, glow: 0.35, aura: 0.05, mark: 0.12, tent: 1 },
  wake: { tall: 1.1, headX: -0.2, headY: 0.08, ant: 0.3, brow: 0.35, lid: -0.1, tilt: 0, eye: 1.3, pupil: 0.25, mouth: -0.4, gape: 0.8, turn: -0.1, sweep: 0.25, amp: 0.75, beat: 7, lift: 0.35, wind: 1, glow: 1, aura: 0.12, mark: 1.5 },
  hover: { headX: 0.18, ant: 0.05, brow: -0.25, lid: 0.36, tilt: -0.3, eye: 0.75, pupil: 0.6, amp: 0.5, beat: 5, lift: 0.36, wind: 0.6, lean: 0.1, glow: 0.55, aura: 0.08, mark: 0.7 },
  // Drawn back like a bow: wings behind, ears flat, eyes two bright slits.
  aim: { lean: -0.2, tall: 0.92, headX: 0.3, headY: -0.1, headF: 0.18, ant: -0.42, antX: -0.5, brow: 0.62, lid: 0.56, tilt: 1.15, eye: 2, pupil: 0, mouth: -1, turn: -0.95, curl: -0.12, sweep: 0.62, droop: 0, hTurn: -0.95, hSweep: 0.35, amp: 0.05, beat: 40, wind: 1.4, glow: 0.25, aura: 0.2, mark: 2 },
  swoop: { lean: 0.5, headX: -0.32, headF: 0.12, ant: -0.5, antX: -0.7, brow: 0.5, lid: 0.36, tilt: 0.8, eye: 1.8, pupil: 0.05, mouth: -1, gape: 0.4, turn: -0.42, curl: -0.18, sweep: 0.38, droop: 0.1, hTurn: -0.6, hSweep: 0.1, amp: 0.07, beat: 17, wind: 2, glow: 0.3, aura: 0.14, mark: 1.8 },
  fall: { lean: 0.05, headX: 0.3, ant: -0.2, brow: -0.5, lid: 0.45, tilt: -0.6, eye: 0.8, turn: -0.1, sweep: 0.55, amp: 0.4, beat: 12, lift: 0.3, wind: 1.4, glow: 1.4, warmAura: 0.25, mark: 0.5 },
  // Worn out: slumped, wings spilled on the floor, the lantern shining between her arms.
  tired: { sink: 1, tall: 0.9, lean: 0.08, headX: 0.2, headZ: 0.09, headY: -0.16, headF: 0.05, ant: -0.62, antX: 0.35, brow: -0.62, lid: 0.55, tilt: -0.75, eye: 0.7, pupil: 0.9, mouth: -0.7, gape: 1, turn: -0.3, curl: 0.22, sweep: -0.5, droop: 0.9, hTurn: -0.2, hSweep: -0.05, wind: 0.1, breathe: 0.055, breath: 8.5, glow: 2.6, aura: 0.04, warmAura: 0.42, mark: 0.3 },
  reel: { lean: -0.35, tall: 1.08, headX: -0.35, ant: 0.42, brow: 0.45, lid: -0.15, tilt: -0.1, eye: 1.1, pupil: 0.15, mouth: -0.2, gape: 1.2, turn: 0.5, curl: 0.35, sweep: 0.5, amp: 0.4, beat: 19, wind: 1.6, glow: 2, warmAura: 0.4, mark: 1 },
  calm: { headX: 0.06, headZ: 0.1, ant: 0.16, brow: -0.12, lid: 0.3, tilt: -0.05, happy: 1, eye: 0.95, pupil: 1, mouth: 1, turn: -0.06, curl: 0.18, sweep: 0.16, amp: 0.5, beat: 3.6, lift: 0.3, wind: 0.5, glow: 0.75, aura: 0, warmAura: 0.17, mark: 1.1 },
};
const PIVOT = 1.25;
export interface View { x: number; y: number; vx: number; vy: number }

export class Hush {
  group = new THREE.Group(); u = hushUniforms(); /** 0..1 */ warm = 0;
  private p: Pose = { ...REST }; private root = new THREE.Group(); private tilt = new THREE.Group(); private head = new THREE.Group(); private brows: THREE.Mesh[]; private ants: THREE.Mesh[]; private mouth: THREE.Mesh; private body: THREE.Mesh; private lamp = new THREE.Group();
  private wings = new Wings(); private fire = flame(0xfff0c0, 0xff8a30, 1, 4); private brass = glowMat({ life: false }, { roughness: 0.4 }); private moonAura = halo(0x93a6ff, 8, 0); private warmAura = halo(0xff9a48, 7, 0); private lampHalo = halo(0xffb45c, 1.6, 0); private eyeHalos = [halo(0xa9c8ff, 1, 0), halo(0xa9c8ff, 1, 0)];
  private phase = 0; private breath = 0; private swayX = new Spring(60, 7); private swayY = new Spring(60, 7); private squash = new Spring(150, 11, 1); private antS = new Spring(45, 4.5); private mode: BossState['mode'] = 'sleep'; private was: BossState['mode'] = 'sleep'; private woke = 9; private spin = 0; private flash = 0; private grounded = true; private vx = 0; private vy = 0; private hot = new THREE.Color(0xffa04a); private cold = new THREE.Color(0x7fb0ff);
  private fore: WingPose = { turn: 0, curl: 0, sweep: 0, droop: 0, tent: 0 }; private hind: WingPose = { turn: 0, curl: 0, sweep: 0, droop: 0, tent: 0 };
  constructor() {
    const { u } = this, fur = furMat(u), w = this.wings;
    this.body = mesh(bodyGeometry(), fur); const wing = mesh(w.geo, wingMat(u, ...w.textures)); wing.frustumCulled = false;
    const eyes = mesh(eyesGeometry(), eyeMat(u), false), hd = mesh(headGeometry(), fur);
    this.brows = [1, -1].map(s => { const m = mesh(browGeometry(s), fur, false); m.position.set(s * 0.29, 0.31, 0.46); return m; });
    this.ants = [1, -1].map(s => { const m = mesh(antennaGeometry(s), fur); m.position.set(s * 0.2, 0.4, 0.12); return m; });
    this.mouth = mesh(mouthGeometry(), new THREE.MeshStandardMaterial({ color: 0x2a1836, roughness: 0.8 }), false); this.mouth.position.set(0, -0.22, 0.575);
    this.head.add(hd, eyes, this.mouth, ...this.brows, ...this.ants);
    this.lamp.position.set(...LANTERN); this.fire.position.y = -0.2; this.fire.renderOrder = 2; this.lampHalo.position.z = -0.24; this.lamp.add(mesh(lanternGeometry(), this.brass, false), this.fire, this.lampHalo); this.lamp.scale.setScalar(1.22);
    this.eyeHalos.forEach((h, i) => { h.position.set((i ? -1 : 1) * EYE.x * 1.05, EYE.y, 0.75); this.head.add(h); });
    this.moonAura.position.set(0, 1.5, -1.3); this.warmAura.position.set(0, 1.1, -0.9); this.moonAura.renderOrder = this.warmAura.renderOrder = -1;
    this.tilt.add(this.body, wing, this.head, this.lamp); this.tilt.position.y = -PIVOT; this.root.rotation.order = 'ZYX'; this.root.add(this.tilt); this.group.add(this.root, this.moonAura, this.warmAura); this.restart();
  }
  /** World position of the lantern she carries. */
  get lantern() { return this.u.uGlowPos.value; }
  hit() { this.flash = 1; this.squash.x = 0.72; this.squash.v = -2; this.spin = 1; }
  restart() { Object.assign(this.p, REST, POSES.sleep); this.mode = this.was = 'sleep'; this.warm = this.flash = this.spin = this.phase = 0; this.woke = 9; this.grounded = true; for (const s of [this.swayX, this.swayY, this.antS]) s.set(0); this.squash.set(1); }

  /** `jumped`: she was put somewhere else, so nothing should streak across the arena. */
  update(b: BossState, v: View, f: Frame, dt: number, jumped: boolean) {
    const a = level.boss!, p = this.p, u = this.u, rage = 3 - b.hp;
    if (b.mode !== this.mode) { this.was = this.mode; this.mode = b.mode; if (this.was === 'sleep' && b.mode === 'hover') { this.woke = 0; this.phase = 0.6; } if (b.mode === 'swoop') this.squash.v += 2.5; }
    if (jumped) { this.restart(); this.mode = this.was = b.mode; }
    this.woke += dt; const waking = b.mode === 'hover' && this.woke < 1.25, down = b.mode === 'tired' && b.y <= a.y + 0.02;
    const name = waking ? 'wake' : b.mode === 'tired' && !down ? 'fall' : b.mode, pose = POSES[name], toHero = clamp((f.hx - v.x) * 0.11, -0.5, 0.5);
    if (down && !this.grounded) { this.squash.x = 0.7; this.squash.v = -1; } this.grounded = down || b.mode === 'sleep';
    const rate = name === 'aim' ? 11 : name === 'swoop' ? 10 : name === 'reel' ? 14 : name === 'wake' ? 6 : name === 'calm' ? 2.2 : name === 'sleep' ? 3 : name === 'tired' ? 6 : 4;
    for (const k of KEYS) p[k] = damp(p[k], pose[k] ?? REST[k], k === 'yaw' ? 0 : rate, dt);
    this.vx = damp(this.vx, v.vx, 14, dt); this.vy = damp(this.vy, v.vy, 14, dt);
    const yaw = name === 'aim' ? b.dir * 0.86 : name === 'swoop' ? b.dir * 0.95 : name === 'sleep' ? -0.12 : name === 'calm' ? clamp(this.vx * 0.16, -0.55, 0.55) : toHero * (down ? 0.55 : 0.9); p.yaw = damp(p.yaw, yaw, name === 'aim' ? 12 : 6, dt);
    const roll = name === 'swoop' ? b.dir * Math.atan2(this.vy, Math.abs(this.vx) + 3) * 0.62 : name === 'aim' ? -b.dir * 0.2 : clamp(-this.vx * 0.045, -0.32, 0.32) * (this.grounded ? 0 : 1); p.roll = damp(p.roll, roll, 10, dt);

    // Wing beats: the tips and the hind wings follow late, and each downstroke lifts her.
    this.phase += dt * p.beat * (name === 'hover' ? 1 + rage * 0.1 : 1); this.breath += dt * p.breath; const w = this.phase, sn = Math.sin(w), cs = Math.cos(w), br = Math.sin(this.breath);
    const F = this.fore, H = this.hind; F.turn = p.turn + p.amp * sn; F.curl = p.curl - p.amp * 0.42 * Math.cos(w - 0.5); F.sweep = p.sweep + p.lift * cs; F.droop = p.droop; H.turn = p.turn + p.hTurn + p.amp * 0.8 * Math.sin(w - 0.7); H.curl = p.curl - p.amp * 0.3 * Math.cos(w - 1.1); H.sweep = p.hSweep + p.lift * 0.55 * Math.cos(w - 0.6); H.droop = p.droop * 0.6; F.tent = H.tent = p.tent;
    if (down) { const twitch = Math.max(0, Math.sin(b.t * 2.3 - 0.8)) ** 8 * 0.12, rise = smooth(b.t, BOSS.tired - rage * 0.3 - 0.5, BOSS.tired - rage * 0.3) * 0.5; F.sweep += twitch + rise + br * 0.02; H.sweep += rise * 0.4; }
    if (b.mode === 'sleep') { F.turn += br * 0.03; H.turn += br * 0.02; }

    // Placement. Beats bob her, and she settles onto the true floor while resting.
    const bob = -0.17 * (p.amp / 0.6) * Math.cos(w - 0.8) * (p.beat < 9 ? 1 : 0.3), y = v.y - p.sink * (b.y - a.y) + bob * (1 - p.sink), orbit = b.mode === 'calm' ? Math.cos(f.time * 0.9) * 1.7 : 0; p.depth = damp(p.depth, orbit, 1.5, dt);
    if (this.spin > 0) this.spin = Math.max(0, this.spin - dt / 1.05); const turn = this.spin > 0 ? (1 - Math.pow(this.spin, 2.2)) * Math.PI * 2 : 0, wob = this.spin * Math.sin(this.spin * 22) * 0.22;
    this.squash.to = 1; const q = clamp(this.squash.tick(dt), 0.6, 1.4) * p.tall * (1 + p.breathe * br), wide = 1 / Math.sqrt(q);
    this.root.position.set(v.x, y + PIVOT * (this.grounded ? 1 : 1), -0.3 + p.depth); this.root.rotation.set(p.lean, p.yaw + turn, p.roll + wob); this.tilt.scale.set(wide, q, wide); this.tilt.position.y = -PIVOT;
    if (this.grounded) this.tilt.position.y = -PIVOT * Math.cos(p.lean);

    // Soft parts trail behind: opposite to how she moves, in her own turned space.
    this.swayX.to = clamp(-this.vx * 0.022, -0.3, 0.3); this.swayY.to = clamp(-this.vy * 0.022, -0.22, 0.3); const sx = this.swayX.tick(dt), sy = this.swayY.tick(dt), cy = Math.cos(p.yaw + turn), sy2 = Math.sin(p.yaw + turn);
    u.uSway.value.set(sx * cy, sy + br * p.breathe * 0.4, sx * sy2);
    this.antS.to = clamp(-this.vy * 0.03, -0.35, 0.35); const an = p.ant + this.antS.tick(dt) + 0.05 * Math.sin(f.time * 1.7) + p.amp * 0.12 * Math.sin(w - 1);
    this.ants.forEach((m, i) => { const s = i ? -1 : 1; m.rotation.set(p.antX, 0, s * (an + 0.04 * Math.sin(f.time * 2.3 + i * 2))); });

    // Head, face and gaze.
    const shake = waking ? Math.sin(this.woke * 26) * 0.16 * smooth(this.woke, 0.15, 0.3) * (1 - smooth(this.woke, 0.5, 0.95)) : 0;
    this.head.position.set(0, 2.1 + p.headY + br * p.breathe * 1.3 - (q - 1) * 0.2, 0.34 + p.headF); this.head.rotation.set(p.headX + br * p.breathe * 0.7, shake + (this.grounded ? 0 : clamp((f.hx - v.x) * 0.05, -0.3, 0.3) * (name === 'hover' ? 1 : 0)), p.headZ + shake * 0.6); this.head.scale.set(1 / wide, 1 / q, 1 / wide).multiplyScalar(1 + (q - 1) * 0.15);
    this.brows.forEach((m, i) => { const s = i ? -1 : 1; m.rotation.z = s * p.brow; m.position.y = 0.31 - Math.max(0, p.brow - 0.4) * 0.12 + Math.max(0, -p.brow) * 0.03; });
    const cyc = (f.time + 0.7) % 4.3, blink = cyc < 0.24 && name !== 'aim' && name !== 'swoop' ? Math.sin((cyc / 0.24) * Math.PI) : 0;
    u.uLid.value = clamp(p.lid + (1 - p.lid) * blink * (1 - p.happy), -0.2, 1); u.uHappy.value = p.happy * (0.42 + 0.58 * smooth(Math.sin(f.time * 1.1 + 2.2), 0.1, 0.35)); u.uTilt.value = p.tilt; u.uPupil.value = p.pupil; u.uEye.value = p.eye;
    u.uLook.value.set(clamp((f.hx - v.x) * 0.16 - p.yaw * 0.8, -1, 1), b.mode === 'tired' ? 0.25 : clamp((f.hy + 0.5 - v.y - 2) * 0.13, b.mode === 'calm' ? -0.45 : -1, 0.6));
    this.mouth.scale.set(1.25 - p.gape * 0.25, Math.abs(p.mouth) < 0.12 ? 0.12 : p.mouth * -1, 1); this.mouth.scale.y *= 1 + p.gape * (0.6 + 0.4 * br); this.mouth.position.y = -0.225 + (p.mouth > 0 ? 0.03 : 0);

    // Warmth: a little more with every touch, then all at once.
    const goal = b.mode === 'calm' ? 1 : [1, 0.42, 0.24, 0][b.hp] ?? 0; this.warm = damp(this.warm, goal, b.mode === 'calm' ? 1.1 : 2.5, dt); this.flash = damp(this.flash, 0, 4.5, dt);
    u.uWarm.value = Math.min(1, this.warm + this.flash * 0.22); u.uFlash.value = this.flash * 0.75; u.uFray.value = damp(u.uFray.value, b.mode === 'calm' ? 0.4 : 0.08 + rage * 0.27, 6, dt); u.uMark.value = p.mark * (0.9 + 0.1 * Math.sin(f.time * 3));
    const beat = down ? 0.78 + 0.22 * Math.sin(b.t * 7.5) : 1, fade = down ? 1 - 0.8 * smooth(b.t, BOSS.tired - rage * 0.3 - 0.45, BOSS.tired - rage * 0.3) : 1, glow = p.glow * beat * fade * (1 + 0.06 * Math.sin(f.time * 13)), hot = clamp(Math.max(this.warm * 1.6, (glow - 0.6) * 0.8), 0, 1);
    u.uGlow.value = glow * (1 - 0.35 * f.dawn); u.uGlowCol.value.copy(this.cold).lerp(this.hot, hot); this.fire.material.uniforms.uCore.value.set(0xdcecff).lerp(CORE, hot); this.fire.material.uniforms.uEdge.value.copy(this.cold).lerp(this.hot, hot); this.fire.material.uniforms.uPow.value = 0.45 + glow * 0.2; this.fire.scale.setScalar(0.34 + Math.min(0.2, glow * 0.07)); this.brass.glow.value = 1;
    this.lampHalo.material.color.copy(u.uGlowCol.value); this.lampHalo.material.opacity = Math.min(0.85, 0.1 + glow * 0.13) * (1 - 0.4 * f.dawn); this.lampHalo.scale.setScalar(1.2 + glow * 0.55);
    this.moonAura.position.set(v.x, y + 1.6, -2.1 + p.depth); this.warmAura.position.set(v.x, y + 1.2, -1.9 + p.depth); this.moonAura.material.opacity = p.aura; this.moonAura.scale.setScalar(9.5); this.warmAura.material.opacity = p.warmAura * beat * fade * (1 - 0.5 * f.dawn); this.warmAura.scale.setScalar(8.5 + beat);
    const slit = clamp((p.eye - 1.2) * 0.75, 0, 0.6); for (let i = 0; i < 2; i++) { const h = this.eyeHalos[i]; h.material.rotation = (i ? -1 : 1) * p.tilt * 0.45 + p.roll; h.material.opacity = slit; h.visible = slit > 0.01; h.scale.set(1.5 + slit * 2.2, 0.75, 1); h.material.color.setRGB(0.6 + 0.4 * this.warm, 0.78, 1.1 - 0.7 * this.warm); }

    this.wings.bend(F, H, this.grounded || p.sink > 0.3 ? -0.0 : (a.y - y) / q, f.time, p.wind);
    this.root.updateMatrixWorld(true); this.lamp.getWorldPosition(u.uGlowPos.value);
  }
}
const CORE = new THREE.Color(0xffd070);
