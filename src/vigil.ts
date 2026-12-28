/** Old Vigil, the bird who holds the sun up; his arena, the sunset he lets go of, and the closing scene. Only made when the level's boss is his. */
import * as THREE from 'three';
import type { Extras, Frame } from './contracts';
import { U } from './art';
import { sunDown, type GameEvent, type State } from './sim';
import { damp, smooth } from './actors-kit';
import { ArenaMarks } from './vigil-arena';
import { Bird } from './vigil-bird';
import { Ending, LINES } from './vigil-ending';
import { DUSK, EveningSky, STAGING, SUN, SunTail, clouds, tone } from './vigil-light';
export { duskLight } from './vigil-light';

/** Where the sun stands at noon, and how far it sinks. */
const SUN_AT = new THREE.Vector3(160, 46, -37), SINK = 16.5;
export function createVigil(): Extras {
  const group = new THREE.Group(), bird = new Bird(), tail = new SunTail(), sky = new EveningSky(), bank = clouds(), marks = new ArenaMarks(), end = new Ending(), sun = new THREE.Vector3().copy(SUN_AT), rump = new THREE.Vector3();
  let hp = 3, night = 0, /** 1 while he has not noticed anybody: the sun is gentler, and he stands dark against it */ hush = 1, fresh = true, live = false; group.add(sky.mesh, bank.mesh, tail.group, bird.group, marks.group, end.group); bird.body.add(end.back);
  const reset = () => { hp = 3; night = 0; hush = 1; fresh = true; live = false; DUSK.value = STAGING.peep = STAGING.close = 0; SUN.uRim.value.setScalar(0); bird.restart(); tail.snap(3); marks.reset(); end.reset(); };
  reset();
  return {
    group,
    update(s: State, f: Frame) {
      // Nothing of him is seen from the lower half of the level.
      const v = s.vigil; group.visible = !!v && (end.on || (f.hx > 66 && f.hy > 20)); if (!v || !group.visible) return;
      const dt = Math.min(f.dt, 0.05), k = sunDown(v), calm = v.mode === 'calm'; if (fresh) { DUSK.value = k; tail.snap(v.hp); fresh = false; }
      // As the lantern comes up onto the bank the picture draws back; the fight's own framing then takes over at the same pace.
      STAGING.peep = damp(STAGING.peep, v.mode === 'sleep' ? smooth(f.hx, 139.5, 146) : 0, v.mode === 'sleep' ? 2.4 : 1.8, dt); hush = damp(hush, v.mode === 'sleep' ? 1 : 0, 1.8, dt); STAGING.close = end.on ? smooth(end.t, 0, 3) : 0;
      SUN.uShade.value.setRGB(0.70 - 0.20 * hush, 0.74 - 0.16 * hush, 0.92); hp = v.hp; DUSK.value = damp(DUSK.value, k, calm ? 1.1 : k < DUSK.value - 0.2 ? 1.4 : 2.2, dt); tone('rim', DUSK.value, SUN.uRim.value);
      if (end.on && !live) end.hold(dt); live = false;
      bird.update(v, f, dt, end.on ? end.z : null);
      // Night comes up from the bell as soon as he shuts his eyes; the bell itself then takes it over.
      if (calm) { night = Math.min(260, night + dt * (bird.calm < 0.5 ? 0 : 3 + night * 1.25)); const q = U.uNights.value[1]; if (q.z < night) q.z = night; }
      const lie = smooth(bird.calm, 3.2, 7); sun.copy(SUN_AT); sun.y -= SINK * DUSK.value; tail.group.position.copy(sun).lerp(rump.set(0, 0.9, -6.6).applyMatrix4(bird.body.matrixWorld), lie); tail.group.scale.setScalar(0.82 - 0.20 * lie); tail.group.rotation.set(0, 0.35 * lie, 0); tail.update(v.hp, dt, lie, hush);
      const lone = smooth(bird.calm, 1, 6); sky.update(sun, lone, end.on ? 0.34 * smooth(end.t, 20, 36) + 0.10 * lone : 0.10 * lone); SUN.uLamp.value.set(f.hx, f.hy + 0.6, 0.6, calm ? 0.35 + 0.75 * smooth(bird.calm, 0, 3) : 0.35); bank.update(sun); bank.mesh.position.y = end.on ? 0 : -16 * (1 - smooth(f.hx, 68, 108)); bird.group.visible = tail.group.visible = sky.mesh.visible = end.on || f.hx > 104; marks.update(s, v, dt, bird.gazeFrom);
    },
    onEvent(e: GameEvent) {
      const { loose } = marks;
      // The sun slips down a notch, and the ring that will fold next shivers.
      if (e.type === 'open' && e.i === undefined && hp > 0) tail.touch(hp - 1, 0.32);
      if (e.type === 'boss-swoop') { bird.jolt(); marks.strike(e.x); loose.shed(e.x, e.y + 0.4, -0.6, 7, 3.2, 1.2, 0.42); }
      if (e.type === 'boss-land') { bird.jolt(); marks.strike(e.x + 4); loose.shed(e.x + 4, e.y + 0.5, -1.4, 9, 3.4, 3, 0.5); }
      if (e.type === 'boss-hit') { hp--; bird.touch(); if (hp >= 0) tail.touch(hp); loose.shed(e.x + 1.6, e.y + 6, -5, 22, 3, 11, 0.7); }
    },
    reset,
    ending: { start: (flames, great) => end.start(flames, great), update(dt, _time, camera) { live = true; return end.step(dt, camera); }, lines: LINES },
  };
}
