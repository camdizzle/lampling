/** The Weather House: Mrs Foul has the rain, Mr Fair has the sun, and one is always indoors while the other is out. He steps on a pad to let either of them out (`LevelData.weather`). Each of the three pots wants rain first and then sun.
 * In the rain a big drop falls where he is standing; in the sun the light burns through the leaves in stripes. Both are announced on the floor. When the third pot is open they come out together. */
import { level } from './level';
import { HERO, type Rule } from './sim-base';
import type { State } from './sim';

export type WeatherMode = 'sleep' | 'on' | 'done';
declare module './sim-base' { interface NoonState { weather?: { mode: WeatherMode; t: number; /** 1 sun, 0 rain */ sun: number; /** which pot, how much it has drunk and how much light it has had, 0 to 1 each */ pot: number; wet: number; light: number;
  /** what comes down next: its clock, below 0 while it is announced, and where */ fall: number; at: number[]; turn: number } } }
export const WEATHER = { /** seconds of either weather a pot needs */ need: 4.2, /** the drop and the light: announced so long, there so long, then so long nothing; how wide */ warn: 0.95, there: 0.4, pause: 0.5, wide: 0.95, ray: 1.05, gap: 5 };
/** Whether something is striking just now. */
export const strikes = (s: State) => { const w = s.noon!.weather!; return w.mode === 'on' && w.fall >= 0 && w.fall < WEATHER.there; };
function aim(s: State) {
  const w = s.noon!.weather!, a = level.boss!; w.fall = -WEATHER.warn; w.turn++;
  if (!w.sun) { w.at = [Math.max(a.x0 + 1, Math.min(a.x1 - 1, s.x))]; if (w.pot > 1) w.at.push(w.at[0] + (w.turn % 2 ? 3.4 : -3.4)); }
  else { w.at = []; for (let x = a.x0 + 1.2 + (w.turn % 2) * (WEATHER.gap / 2); x < a.x1 - 0.4; x += WEATHER.gap) w.at.push(x); }
}
const pad = (s: State, p: { x: number; y: number }) => s.grounded && Math.abs(s.x - p.x) < 1.1 && Math.abs(s.y - p.y) < 0.2;
export const WEATHERS: Rule = {
  start(n) { n.weather = { mode: 'sleep', t: 0, sun: 1, pot: 0, wet: 0, light: 0, fall: -2, at: [], turn: 0 }; },
  step(s, _i, dt, emit) {
    const w = s.noon!.weather!, a = level.boss!, L = level.weather!; w.t += dt;
    if (w.mode === 'sleep') { if (s.x > a.x0 + 3 && s.x < a.x1) { w.mode = 'on'; w.t = 0; w.fall = -2.6; w.at = []; emit('weather-wake', (a.x0 + a.x1) / 2, a.y); } return; }
    if (w.mode === 'done') return; s.x = Math.max(a.x0 + 0.5, Math.min(a.x1 - 0.5, s.x));
    for (const [p, sun] of [[L.rain, 0], [L.sun, 1]] as const) if (w.sun !== sun && pad(s, p)) { w.sun = sun; w.fall = -WEATHER.warn - 0.7; w.at = []; emit(sun ? 'sun' : 'rain', p.x, p.y); }
    const p = L.pots[w.pot], rate = dt / WEATHER.need;
    if (w.wet < 1) { if (!w.sun && (w.wet += rate) >= 1) emit('bud-wet', p.x, p.y, undefined, w.pot); }
    else if (w.sun && (w.light += rate) >= 1) { emit('bud-open', p.x, p.y, undefined, w.pot); w.wet = w.light = 0; if (++w.pot >= L.pots.length) { w.mode = 'done'; w.t = 0; w.at = []; emit('weather-done', (a.x0 + a.x1) / 2, a.y); return; } }
    const was = w.fall; w.fall += dt; if (was < -WEATHER.warn && w.fall >= -WEATHER.warn) { aim(s); emit('omen', w.at[0], a.y, undefined, w.sun); }
    if (was < 0 && w.fall >= 0) emit('strike', w.at[0], a.y, undefined, w.sun); if (w.fall > WEATHER.there + WEATHER.pause) { aim(s); emit('omen', w.at[0], a.y, undefined, w.sun); }
  },
  touch(s) { if (!strikes(s)) return null; const w = s.noon!.weather!, r = (w.sun ? WEATHER.ray : WEATHER.wide) - 0.1; for (const x of w.at) if (Math.abs(s.x - x) < r + HERO.w / 2 - 0.1) return x; return null; },
  back(s, out) { const w = s.noon!.weather!; if (w.mode === 'done') return; Object.assign(w, { mode: 'sleep', t: 0, sun: 1, wet: 0, light: 0, fall: -2, at: [], pot: out && !s.gentle ? 0 : w.pot }); },
  over: s => s.noon!.weather!.mode === 'done',
  key: s => { const w = s.noon!.weather!; return w.mode === 'on' ? `${w.sun}${w.pot}${Math.round(w.wet * 8)}${Math.round(w.light * 8)}.${Math.round(w.fall * 15)}` : w.mode; },
};
