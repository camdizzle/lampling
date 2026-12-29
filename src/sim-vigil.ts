/**
 * Old Vigil, the bird who won't let the day end. He is put to bed, not beaten.
 * He looks at the waking flower farthest from the hero, and his gaze puts it out. Every flower that is awake lets the dusk gather, and all three together
 * do it fastest: whoever is slow gets there too, whoever keeps all three awake gets there sooner. Dusk never drains while he watches.
 * Now and then he pecks where the hero stood; his gaze waits meanwhile. When the dusk is full his head sinks and his eyes droop:
 * sit anywhere from the bell to the far side of his head for half a second and a third of the sun goes down.
 * In gentle mode he goes on yawning until somebody comes.
 */
import { level } from './level';
import type { State } from './sim';

export type VigilMode = 'sleep' | 'watch' | 'tilt' | 'stuck' | 'yawn' | 'start' | 'calm';
export interface VigilState {
  hp: number; mode: VigilMode; t: number; /** where his gaze falls */ gaze: number; /** flower he is looking at, or -1 */ target: number; blink: number;
  /** seconds of dusk gathered this round */ dusk: number; /** seconds of watching since the last peck */ wait: number; /** where he will peck, or pecked */ px: number; /** seconds the hero has sat with him */ beside: number;
}
export const VIGIL = { gaze: [4.5, 5.5, 6.5], need: [4, 4.5, 5], /** how fast dusk gathers with none, one, two or three flowers awake, in seconds a second */ gather: [0, 0.3, 0.6, 1], every: [3.4, 3, 2.6], blink: 0.4, tilt: 0.8, stuck: 0.6, reach: 1.1, sink: 0.7, yawn: 4.2, /** where to sit, from the bell to past his head: measured from the middle of the arena */ seat: [-1.6, 7], sit: 0.5, start: 1.2 };
export const newVigil = (): VigilState => { const b = level.boss!; return { hp: 3, mode: 'sleep', t: 0, gaze: (b.x0 + b.x1) / 2, target: -1, blink: 0, dusk: 0, wait: 0, px: (b.x0 + b.x1) / 2, beside: 0 }; };
/** 0..1: how far the sun has gone down, over the whole fight. */
export const sunDown = (v: VigilState) => (v.mode === 'calm' ? 1 : (3 - v.hp + Math.min(1, v.dusk / VIGIL.need[3 - v.hp]) * 0.85) / 3);

/** How fast the dusk is gathering just now, 0..1. */
export const gathering = (s: State) => { let n = 0; for (const i of level.boss!.flowers!) if (s.glow[i] > 0) n++; return VIGIL.gather[n]; };

/** Whether x is beside him: under the bell, or anywhere along his head. */
export const besideVigil = (x: number) => { const a = level.boss!, d = x - (a.x0 + a.x1) / 2; return d > VIGIL.seat[0] && d < VIGIL.seat[1]; };

/** Returns true if his beak caught the hero. */
export function stepVigil(s: State, v: VigilState, dt: number, emit: (type: 'boss-wake' | 'boss-aim' | 'boss-swoop' | 'boss-land' | 'boss-hit' | 'boss-calm' | 'fade' | /** without a number: the sun slips down a notch */ 'open', x: number, y: number, i?: number) => void): boolean {
  const a = level.boss!, fl = a.flowers!, go = (m: VigilMode) => { v.mode = m; v.t = 0; }, mid = (a.x0 + a.x1) / 2, r = Math.min(2, 3 - v.hp);
  const out = (i: number) => { if (s.glow[i] > 0) { s.glow[i] = s.woke[i] = 0; emit('fade', level.blooms[i].x, level.blooms[i].y, i); } };
  v.t += dt; let hit = false;
  if (v.mode === 'sleep') { if (s.x > a.x0 + 2 && s.x < a.x1 && s.y >= a.y - 0.5) { go('watch'); emit('boss-wake', mid, a.y); } return false; }
  if (v.mode === 'calm') return false;
  if (v.mode === 'watch' || v.mode === 'tilt' || v.mode === 'stuck') {
    // The sun slips down in notches, a quarter of a round each, and each is heard: quick and climbing with all three flowers awake, one by one with fewer.
    const need = VIGIL.need[r], was = Math.floor((v.dusk / need) * 4); v.dusk += dt * gathering(s); if (Math.floor((v.dusk / need) * 4) > was) emit('open', mid, a.y + 8);
  }
  if (v.mode === 'watch') {
    if (v.blink > 0) v.blink -= dt;
    else {
      if (v.target < 0 || s.glow[v.target] <= 0) { v.target = -1; let far = -1; for (const i of fl) if (s.glow[i] > 0) { const d = Math.abs(level.blooms[i].x - s.x); if (d > far) { far = d; v.target = i; } } }
      if (v.target >= 0) {
        const d = level.blooms[v.target].x - v.gaze, m = VIGIL.gaze[r] * dt; v.gaze += Math.max(-m, Math.min(m, d));
        if (Math.abs(d) <= m) { out(v.target); v.target = -1; v.blink = VIGIL.blink; }
      }
    }
    v.wait += dt;
    if (v.dusk >= VIGIL.need[r]) { v.beside = 0; go('yawn'); }
    else if (v.wait >= VIGIL.every[r]) { v.wait = 0; /* never past the edge of his floor: the post and its sign are out of reach */ v.px = Math.max(a.x0, Math.min(a.x1, s.x)); go('tilt'); emit('boss-aim', v.px, a.y); }
  } else if (v.mode === 'tilt') {
    if (v.t >= VIGIL.tilt) { emit('boss-swoop', v.px, a.y); hit = Math.abs(s.x - v.px) < VIGIL.reach && s.y < a.y + 2.4; go('stuck'); }
  } else if (v.mode === 'stuck') { if (v.t >= VIGIL.stuck) go('watch'); }
  else if (v.mode === 'yawn') {
    if (v.t - dt < VIGIL.sink && v.t >= VIGIL.sink) emit('boss-land', mid, a.y);
    if (v.t > VIGIL.sink) {
      // Just being there is what works.
      v.beside = besideVigil(s.x) && s.y < a.y + 1.5 ? v.beside + dt : Math.max(0, v.beside - dt);
      if (v.beside >= VIGIL.sit) {
        v.hp--; v.dusk = 0; v.wait = 0; v.target = -1; emit('boss-hit', mid, a.y + 1);
        if (v.hp > 0) { for (const i of fl) out(i); go('start'); } else { go('calm'); emit('boss-calm', mid, a.y + 1); }
        return false;
      }
    }
    // Back to the start of his second, smaller yawn.
    if (s.gentle && v.t > 3.7) v.t -= 1.65;
    if (v.t > VIGIL.yawn) { v.dusk = VIGIL.need[r] / 2; v.wait = 0; go('start'); }
  } else if (v.t > VIGIL.start) go('watch');
  return hit;
}
