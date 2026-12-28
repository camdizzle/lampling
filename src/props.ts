/** Interactive objects and platforms. Positions come from the level, state from the simulation. */
import * as THREE from 'three';
import type { Props } from './contracts';
import { level, isNight, isNoon, type Pt, type Side } from './level';
import { Blooms } from './props-bloom';
import { Goal } from './props-goal';
import { MorningBell, NightBlooms } from './props-night';
import { NightBell, NoonBlooms, NoonMotes, NoonPosts } from './props-noon';
import { Solids } from './props-solids';
import { Drums, Motes, Pedestal, Posts, Relics, thornsGroup } from './props-things';

const LIGHTS = 4;
function nightProps(): Props {
  const group = new THREE.Group(), motes = new NoonMotes(only(level.motes, 1)), relics = new Relics(only(level.relics, 1)); group.add(motes.group, relics.group);
  return { group, update(s, f) { const dt = Math.min(f.dt, 0.05); motes.update(s.motes, dt, f.time, f.hx, f.hy); relics.update(s.relics, dt, f.time); }, onEvent() {}, reset() {} };
}
/** Things of the other side of the mirror are kept far away, so that every list keeps its numbering. */
const only = (list: Pt[], side?: Side) => (side === undefined ? list : list.map(p => ((p.side ?? 0) === side ? p : { x: p.x, y: -900 })));
/** In worlds 2 and 3, and where a level says so (`own`), each level draws its own platforms. `side` 1 makes only the night things of a mirror level. */
export function createProps(side?: Side): Props {
  if (side === 1) return nightProps();
  // A bonus house is drawn whole by its own file.
  if (level.house) return { group: new THREE.Group(), update() {}, onEvent() {}, reset() {} };
  const mine = isNoon() || isNight() || !!level.own, group = new THREE.Group(), solids = new Solids(mine ? [] : level.solids), moon = isNoon() ? new NoonBlooms(level.blooms) : null, sea = isNight() ? new NightBlooms(level.blooms) : null, dusk = moon || sea ? null : new Blooms(level.blooms), blooms = (moon ?? sea ?? dusk)!, posts = new (isNoon() ? NoonPosts : Posts)(level.posts, level.blooms), motes = new (isNoon() ? NoonMotes : Motes)(only(level.motes, side)), relics = new Relics(only(level.relics, side)), drums = new Drums(level.drums), dash = level.dash && new Pedestal(level.dash), goal = new (isNoon() ? NightBell : isNight() ? MorningBell : Goal)(level.goal);
  group.add(solids.group, blooms.group, posts.group, motes.group, relics.group, drums.group, goal.group);
  /** There the captain is the lamp, or the snail. */ if (level.boss?.who === 'tallow' || level.boss?.who === 'fathom') goal.group.visible = false;
  if (dash) group.add(dash.group); if (level.thorns.length && !mine) group.add(thornsGroup(level.thorns));

  // Lamplight: four roaming lights serve the lit lamps nearest the hero. Lamps are numbered blooms, posts, goal.
  const nb = level.blooms.length, np = level.posts.length, total = nb + np + 1, best = new Int32Array(LIGHTS), dist = new Float32Array(LIGHTS), at = new THREE.Vector3();
  const lights = Array.from({ length: LIGHTS }, () => { const l = new THREE.PointLight(isNoon() ? 0x9db4ff : 0xffa050, 0, 9, 1.7); group.add(l); return { l, lamp: -1 }; });
  const power = (i: number) => (i < nb ? blooms.lit(i) : i < nb + np ? posts.lit(i - nb) * 0.8 : goal.light * 2.4);
  const where = (i: number) => (i < nb ? blooms.lampAt(i, at) : i < nb + np ? posts.lampAt(i - nb, at) : at.copy(goal.at));
  function shine(hx: number, hy: number, dt: number) {
    best.fill(-1); dist.fill(1e9);
    for (let i = 0; i < total; i++) {
      if (power(i) <= 0.01) continue; where(i); let d = Math.hypot(at.x - hx, at.y - hy), n = i; if (d > 24) continue;
      for (const l of lights) if (l.lamp === i) d -= 1.2; // hold on, so lights don't flit between equals
      for (let k = 0; k < LIGHTS; k++) if (d < dist[k]) { const pd = dist[k], pn = best[k]; dist[k] = d; best[k] = n; d = pd; n = pn; if (n < 0) break; }
    }
    for (const l of lights) { const k = l.lamp < 0 ? -1 : best.indexOf(l.lamp); if (k >= 0) best[k] = -1; else l.lamp = -1; }
    for (const l of lights) {
      if (l.lamp < 0) for (let k = 0; k < LIGHTS; k++) if (best[k] >= 0) { l.lamp = best[k]; best[k] = -1; if (l.l.intensity < 0.05) l.l.position.copy(where(l.lamp)); break; }
      let want = 0;
      if (l.lamp >= 0) { where(l.lamp); at.z += 1.5; at.y -= 0.25; l.l.position.lerp(at, 1 - Math.exp(-5 * dt)); want = (power(l.lamp) * 5) / (1 + l.l.position.distanceToSquared(at)); }
      l.l.intensity += (want - l.l.intensity) * (1 - Math.exp(-9 * dt));
    }
  }
  return {
    group,
    update(s, f) {
      const dt = Math.min(f.dt, 0.05), t = f.time;
      solids.update(s, dt, t, f.hy); moon?.update(s.glow, dt, t, f.hx); sea?.update(s, dt, t, f.hx); dusk?.update(s.blooms, dt, t, f.hx, s.t); posts.update(s.post, dt, t); motes.update(s.motes, dt, t, f.hx, f.hy); relics.update(s.relics, dt, t); drums.update(dt, t); dash?.update(s.hasDash, dt, t); goal.update(s.won, dt, t); shine(f.hx, f.hy, dt);
    },
    onEvent(e) { if (e.type === 'drum') drums.hit(e.i ?? level.drums.findIndex(d => Math.abs(d.x - e.x) < 1)); },
    reset() { solids.reset(); blooms.reset(); posts.reset(); drums.reset(); goal.reset(); for (const l of lights) { l.lamp = -1; l.l.intensity = 0; } },
  };
}
