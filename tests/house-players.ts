import { useHouse, type Pt } from '../src/level';
import { node } from '../src/boards/one/web';
import { BEDS, DRUM_AT, houseRoom } from '../src/levels/houses';
import { create, step, type GameEvent, type Input, type State } from '../src/sim';
import { SCREEN, SPOTS, flameOf, hang, mercy, misfit, nextDrum, showNext } from '../src/sim-house';
import { CREATURES } from '../src/house-creatures';

/** Four people who are not good at games. `late`: seconds between seeing and doing. `off`: how far beside the mark they aim. `wild`: how often in a hundred decisions they do any odd thing instead. `think`: seconds between decisions. `feel`: how well they allow for the way they still go before their thumb has moved. */
export const PEOPLE = {
  steady: { late: 0.12, off: 0.15, wild: 0, think: 0.15, feel: 1 },
  late: { late: 0.45, off: 0.3, wild: 4, think: 0.35, feel: 0.9 },
  clumsy: { late: 0.25, off: 0.75, wild: 22, think: 0.3, feel: 0.75 },
  child: { late: 0.3, off: 0.6, wild: 50, think: 0.45, feel: 0.7 },
  aimless: { late: 0.2, off: 0.5, wild: 88, think: 0.4, feel: 0.4 },
};
export type Who = keyof typeof PEOPLE;
export const random = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const still: Input = { x: 0, jump: false, dash: false };

/** Walks to `to` and, if that is higher than he stands, jumps there; near enough is near enough. */
function toward(s: State, to: Pt, near = 0.3): Input {
  const dx = to.x - s.x, up = to.y - s.y > 0.35;
  if (up && s.grounded && s.prevJump) return { x: 0, jump: false, dash: false };
  if (up && s.grounded && Math.abs(dx) < 4.2 && Math.abs(dx) > 0.2) return { x: Math.sign(dx), jump: true, dash: false };
  return { x: Math.abs(dx) < near ? 0 : Math.sign(dx), jump: up && (s.grounded || s.vy > 0), dash: false };
}
/** Seconds until the gift, or 0 if it was not reached. `leave`: walks out afterwards. */
export function play(stop: string, who: Who, seed: number, { turn = 0, limit = 240, leave = false, stay = 0, record, watch }: { /** seconds he stays after the gift */ stay?: number; watch?: (s: State) => void; turn?: number; limit?: number; leave?: boolean; record?: (i: Input) => void } = {}) {
  useHouse(houseRoom(node(stop).house, turn)!); const p = PEOPLE[who], r = random(seed), now = create(), s = now, h = s.house!, seen: GameEvent[] = [], line: Input[] = [];
  let plan: Input = still, think = 0, odd = 0, oddly = still, aim = 0, look = { best: 9, x: 7, level: 0, dir: 1, turns: 0 }, found = 0, mind = 0;
  const wants = (): Input => {
    const s = { ...now, x: now.x + line.reduce((a, i) => a + i.x, 0) * (8 / 120) * p.feel };
    if (h.shadow) {
      const q = { ...h.shadow }, spot = SPOTS[turn][q.found], floor = () => (r() < 0.6 ? [0, 1.7, 3.4].indexOf(spot.y) : Math.floor(r() * 3)), fresh = () => ({ best: 9, x: s.x, level: spot ? floor() : 0, dir: r() < 0.5 ? -1 : 1, turns: 0 });
      if (q.found !== found) { found = q.found; look = fresh(); } if (q.awake >= 0) return still; q.misfit = misfit(flameOf(s), hang(turn, q.found), CREATURES[turn]);
      // Stands still when it looks right to him, and goes to the light on the floor once it shows. Otherwise he walks up and down one floor, goes back to where it looked best, and then tries another.
      if (q.misfit < SCREEN.fits * 0.8 && s.grounded) return still;
      if (mercy(q) > 0.3 && who !== 'aimless') look.level = [0, 1.7, 3.4].indexOf(spot.y);
      const X = [[1.2, 12.9], [8.2, 10.9], [4.2, 6.9]][look.level], Y = [0, 1.7, 3.4][look.level];
      if (Math.abs(s.y - Y) > 0.4) { if (s.grounded && s.y > Y + 0.4) return { x: s.x > (s.y > 3 ? 5.8 : 9.5) ? 1 : -1, jump: false, dash: false }; return toward(s, look.level === 2 && s.y < (s.grounded ? 1.5 : 2) ? { x: 9.4 + aim, y: 1.7 } : { x: (X[0] + X[1]) / 2 + aim, y: Y }); }
      if (mercy(q) > 0.3 && who !== 'aimless') return toward(s, { x: spot.x + aim * 0.4, y: spot.y }, 0.25);
      if (look.turns < 2) { if (q.misfit < look.best) { look.best = q.misfit; look.x = s.x; } if (q.misfit > look.best + 0.5 || (look.dir > 0 ? s.x > X[1] : s.x < X[0])) { look.dir *= -1; look.turns++; } return { x: look.dir, jump: false, dash: false }; }
      if (Math.abs(s.x - look.x) > 0.3) return toward(s, { x: look.x, y: s.y }, 0.25); look = fresh(); return still;
    }
    if (h.moths) {
      // Fetches whoever waits, then walks to the beds, and looks round now and then.
      const waits = h.moths.map((c, i) => ({ c, i })).filter(o => o.c.mode === 'wait'), follow = h.moths.filter(c => c.mode === 'follow'), open = h.moths.findIndex(c => c.mode === 'wait' || c.mode === 'follow');
      if (open < 0) return still; const near = waits.sort((a, b) => Math.abs(a.c.x - s.x) - Math.abs(b.c.x - s.x))[0];
      if (near && (follow.length < 2 || who === 'steady' || near.c.x < s.x + 3)) return toward(s, { x: near.c.x + aim, y: s.y }, 0.6);
      const back = Math.max(0, ...follow.map(c => s.x - c.x)); if (back > (who === 'child' ? 9 : 3.4 + aim)) return still;
      const i = h.moths.findIndex(c => c.mode === 'follow'), bed = BEDS[i], y = bed.x > 19.3 ? 2.7 : bed.x > 16.9 ? 1.8 : bed.x > 13.6 ? 0.9 : 0, step = [13.9, 17.2, 19.6].find((x, k) => s.y < (k + 1) * 0.9 - 0.2 && bed.x > x - 0.4);
      return toward(s, step ? { x: step, y: s.y + 0.9 } : { x: bed.x - 0.6 + aim, y }, 0.5);
    }
    const d = h.drums!; if (d.phrase >= 3) return still;
    // Listens or looks first, then goes from drum to drum. Some forget the order and wait until the drum shows itself.
    if (d.hum >= 0 && d.at === 0 && who !== 'aimless') return still;
    const knows = who === 'steady' || (who === 'late' && d.at < 4) || showNext(d) > 0.4, i = knows ? nextDrum(d) : Math.floor(mind * 5), at = DRUM_AT[i];
    if (!knows && who !== 'aimless' && s.grounded) return still;
    const dx = at.x + aim - s.x; if (s.grounded && Math.abs(dx) > 2.8) return { x: Math.sign(dx), jump: s.y < 0.5 && Math.abs(dx) < 4, dash: false };
    return { x: Math.abs(dx) < 0.25 ? 0 : Math.sign(dx), jump: s.grounded || (s.vy > 0 && Math.abs(dx) > 1.5), dash: false };
  };
  for (let n = 0; n < limit * 120; n++) {
    const clock = n / 120;
    if (h.gift && leave) plan = { x: -1, jump: false, dash: false };
    else if (clock >= think) { think = clock + p.think * (0.7 + 0.6 * r()); if (r() < 0.4) { aim = (r() * 2 - 1) * p.off; mind = r(); } if (clock >= odd && r() * 100 < p.wild) { odd = clock + 0.2 + r() * 0.7; oddly = { x: Math.floor(r() * 3) - 1, jump: r() < 0.45, dash: r() < 0.12 }; } plan = clock < odd ? oddly : wants(); }
    line.push(plan); const inp = line.length > p.late * 120 ? line.shift()! : still; record?.(inp); step(s, inp); watch?.(s); seen.push(...s.events);
    if (s.hp < 3 || s.events.some(e => e.type === 'hurt' || e.type === 'fall')) throw new Error('hurt in a house');
    if (leave ? h.gift > 0 && h.left : h.gift > stay) return { t: clock - stay, s, seen };
  }
  return { t: 0, s, seen };
}
