/** Under Tall Tobias's nose stand three dandelion clocks (`LevelData.sneeze`), and the only thing that wakes him is a sneeze. He touches the clock that is ripe; Tobias breathes in, and everything leans towards him; then it comes. Whoever stands behind one of the thick hairs (`hides`), on the floor, keeps his feet. After the third Tobias opens his eyes. */
import { level } from './level';
import { HERO, type Rule } from './sim-base';
import type { State } from './sim';

export type SneezeMode = 'sleep' | 'wait' | 'in' | 'out' | 'sniff' | 'done';
declare module './sim-base' { interface NoonState { sneeze?: { mode: SneezeMode; t: number; /** how many he has sneezed */ n: number; /** he was blown over by this one */ hit: boolean } } }
export const SNEEZE = { in: [2.4, 2.1, 1.8], out: 1.3, sniff: 1.4, pull: 3, blow: 13, /** how near a hair he has to be */ behind: 0.95 };
export const hidden = (s: State) => s.grounded && level.sneeze!.hides.some(x => Math.abs(s.x - x) < SNEEZE.behind) && Math.abs(s.y - level.boss!.y) < 0.2;
const set = (s: State, mode: SneezeMode) => { const q = s.noon!.sneeze!; q.mode = mode; q.t = 0; };
export const SNEEZES: Rule = {
  start(n) { n.sneeze = { mode: 'sleep', t: 0, n: 0, hit: false }; },
  step(s, _i, dt, emit) {
    const q = s.noon!.sneeze!, a = level.boss!, L = level.sneeze!; q.t += dt; if (q.mode === 'done') return;
    if (q.mode === 'sleep') { if (s.x > a.x0 + 3 && s.x < a.x1) { set(s, 'wait'); emit('tobias-near', a.x1, a.y + 3); } return; }
    s.x = Math.max(a.x0 + 0.5, Math.min(a.x1 - 0.5, s.x));
    if (q.mode === 'wait') { const c = L.clocks[q.n]; if (q.t > 0.6 && Math.abs(s.x - c.x) < 1.1 && s.y < c.y + 0.9 && s.y + HERO.h > c.y - 0.9) { emit('tickle', c.x, c.y, undefined, q.n); emit('inhale-nose', a.x1, a.y + 3, undefined, q.n); set(s, 'in'); } return; }
    if (q.mode === 'in') { if (!s.grounded || !hidden(s)) s.x += SNEEZE.pull * dt * 0.5; if (q.t > SNEEZE.in[q.n] * (s.gentle ? 1.5 : 1)) { q.hit = false; emit('sneeze', a.x1, a.y + 3, undefined, q.n); set(s, 'out'); } return; }
    if (q.mode === 'out') { if (!hidden(s)) s.x = Math.max(a.x0 + 0.5, s.x - SNEEZE.blow * dt * (1 - q.t / SNEEZE.out)); if (q.t > SNEEZE.out) { set(s, 'sniff'); emit('sniff', a.x1, a.y + 3, undefined, q.n); } return; }
    if (q.t > SNEEZE.sniff) { if (++q.n >= L.clocks.length) { set(s, 'done'); emit('tobias-wakes', a.x1, a.y + 6); } else set(s, 'wait'); }
  },
  // It bruises him once at most: the first moment it finds him in the open. It takes a tenth of a second to arrive.
  touch(s) { const q = s.noon!.sneeze!; if (q.mode !== 'out' || q.hit || q.t < 0.1 || q.t > 0.8 || hidden(s)) return null; q.hit = true; return level.boss!.x1; },
  back(s, out) { const q = s.noon!.sneeze!; if (q.mode === 'done') return; Object.assign(q, { mode: 'sleep', t: 0, hit: false, n: out && !s.gentle ? 0 : q.n }); },
  over: s => s.noon!.sneeze!.mode === 'done',
  key: s => { const q = s.noon!.sneeze!; return `${q.mode}${q.n}${q.mode === 'sleep' || q.mode === 'done' ? '' : Math.round(q.t * 15)}`; },
};
