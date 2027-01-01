/** The Dusk Hauler's yards, rungs, tangle, pennants and wind, Captain Tallow with his hat, his wax and his crew, and the scene that closes the level. */
import * as THREE from 'three';
import type { Extras } from '../contracts';
import type { TallowState } from '../sim-tallow';
import { level } from '../level';
import { windOn } from '../sim';
import { Glows } from '../scenery-kit';
import { glowCards } from '../scenery-sky';
import { createTickers } from './nest-ticker';
import { createFish } from './harbor-extras';
import { blow, galeMesh } from './airy-extras';
import { SHIP, type V3 } from './hauler-kit';
import { gusts, pennants, type Flag } from './hauler-sails';
import { Crew, LINES } from './hauler-crew';
import { Rigging } from './hauler-solids';
import { Tallow } from './hauler-tallow';
import { Puffs, Shade, Wax } from './hauler-wax';

/** A sail gathers way with its yard, then runs on up to the masthead. */
const roll = (t: number) => { const k = Math.max(0, Math.min(1, t / 3.4)); return k * k * (3 - 2 * k); };
const FLAGS: Flag[] = ([[10.8, 13.4, -1.05], [15.5, 7.4, -2.8], [20.7, 5.9, -4.2], [25.4, 6.3, -4.2], [36.1, 7.6, -1.05], [46.5, 6.2, -3.2], [57, 3.4, -4.7], [73, 7.2, -2.8], [79.4, 7.6, -4.1], [84.6, 7.6, -4.1], [92.3, 9.0, -1.05], [104.8, 8.4, -1.05], [114, 3.6, -4.7], [126.5, 6.2, -3.2], [139, 3.6, -4.7], [146, 7.6, -2.8], [156.4, 10, -1.05], [168.5, 12.6, -1.05], [177.6, 9, -1.05], [184, 5.8, -4.6], [199, 10.4, -3.8], [214.8, 7.6, -4.8]] as V3[]).map(([x, y, z], i) => ({ x, y, z, l: 2.5 + 0.5 * (i % 3), c: i }));

export function createExtras(): Extras {
  const group = new THREE.Group(), air = { uOn: { value: 0 }, uWarn: { value: 0 } }, glows = new Glows(), rig = new Rigging(glows), tickers = createTickers(), fish = createFish(), puffs = new Puffs(), shade = new Shade(), wax = new Wax(puffs), captain = new Tallow(puffs), crew = new Crew(), W = level.winds[0], gale = galeMesh(); group.name = 'hauler things';
  group.add(rig.group, tickers.group, fish.group, glowCards(glows), pennants(FLAGS, air), gusts(air), puffs.mesh, shade.group, wax.group, captain.group, crew.group, gale); let lift = 0, hero = [0, 0], now = 0; const state = { b: null as TallowState | null };
  return {
    group,
    update(s, f) {
      const dt = Math.min(f.dt, 0.05), on = windOn(W, s.t), ph = (s.t / W.period!) % 1, left = (1 - ph) * W.period!, b = s.tallow!; state.b = b; hero[0] = f.hx; hero[1] = f.hy; now = f.time;
      air.uOn.value += ((on ? 1 : 0) - air.uOn.value) * (1 - Math.exp(-(on ? 16 : 7) * dt)); air.uWarn.value = !on && left < 1 ? 1 - left : 0; SHIP.gust.value = air.uOn.value; SHIP.trav.value += dt * 6 * air.uOn.value;
      for (let i = 0; i < 3; i++) SHIP.up[i].value = roll(s.blooms[i] ? s.woke[i] : 0);
      // The dusk draws back when he is lit, and the last of it goes when his crew are.
      lift = Math.max(0.30 * f.dawn, crew.lift); SHIP.lift.value = lift;
      blow(gale, s, f); rig.update(s, f, dt); tickers.update(s, f); fish.update(s, f);
      captain.group.visible = shade.group.visible = wax.group.visible = f.hx > 168; crew.update(b, f, dt); if (f.hx > 168) { shade.update(b, dt); wax.update(b, dt, now); captain.update(b, f, dt, crew.t >= 0 ? crew.pose : null); } else SHIP.flame.value.w = 0;
    },
    onEvent(e) {
      tickers.onEvent(e); fish.onEvent(e); const b = state.b; if (!b) return;
      if (e.type === 'boss-land') { captain.land(e.x, e.y); crew.onSlam(); } else if (e.type === 'boss-hit') captain.hit(b); else if (e.type === 'boss-aim') captain.toss(b); else if (e.type === 'hat') captain.snuff(b); else if (e.type === 'drip') wax.onDrip(e.i!); else if (e.type === 'set') wax.onSet(e.i!); else if (e.type === 'respawn') { captain.reset(); }
    },
    reset() { rig.reset(); tickers.reset(); fish.reset(); puffs.reset(); wax.reset(); captain.reset(); crew.reset(); lift = 0; SHIP.up.forEach(u => { u.value = 0; }); SHIP.flame.value.w = SHIP.lift.value = 0; },
    ending: { start() { crew.start(hero[0], hero[1], state.b!); }, update(dt, _time, camera) { return crew.film(dt, camera); }, lines: LINES },
  };
}
