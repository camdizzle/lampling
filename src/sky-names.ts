/** What a drawing of seven stars is called. One rule: it has the name of the one of eight plain things to which it comes nearest, whichever way round it was drawn, and whether it looks left or right. Its size and place do not count. Pure. */
export interface Star { x: number; y: number }
export const STARS = 7;
/** Each thing in seven points and one line, the way a child would draw it. */
export const THINGS: { name: string; /** how far an ordinary scribble is from it */ usual: number; line: [number, number][] }[] = [
  { name: 'The Long Ladder', usual: .57, line: [[0, 0], [0.5, 0.75], [0.7, 1.6], [1.3, 2.3], [1.5, 3.2], [2.1, 3.9], [2.4, 4.8]] },
  { name: 'The Crooked Kettle', usual: .47, line: [[0, 1.5], [0.3, 0.2], [1.7, 0], [2.4, 1.1], [1.7, 2.2], [0.5, 2.1], [0.1, 1.2]] },
  { name: 'The Small Boat', usual: .44, line: [[0, 1.9], [0.8, 0.8], [1.9, 0.1], [3, 0], [4.1, 0.1], [5.2, 0.8], [6, 1.9]] },
  { name: 'The Open Door', usual: .5, line: [[0, 0], [0, 1.6], [0.1, 3.2], [1.1, 3.6], [2.1, 3.2], [2.2, 1.6], [2.2, 0]] },
  { name: 'The Hat', usual: .43, line: [[0, 0], [1.1, 0.1], [1.7, 1.9], [2.8, 2.1], [3.9, 1.9], [4.5, 0.1], [5.6, 0]] },
  { name: 'The Hill', usual: .43, line: [[0, 0], [1.2, 0.7], [2.3, 1.6], [3.4, 2.4], [4.5, 1.6], [5.6, 0.7], [6.8, 0]] },
  { name: 'The Spoon', usual: .33, line: [[0, 0.5], [1.7, 0.4], [3.3, 0.3], [4.5, 1], [5.4, 0.3], [4.6, -0.6], [3.6, 0]] },
  { name: 'The Long Way Home', usual: .345, line: [[0, 0.1], [1.6, 0.5], [3.1, 0], [4.7, 0.5], [6.2, 0], [7.8, 0.5], [9.3, 0.1]] },
];
/** Thirty points along its line, round its own middle, at a common size, and half way to a common width and height: a flat hat is still a hat. */
const N = 30;
function plain(p: Star[]) {
  const steps = p.slice(1).map((q, i) => Math.hypot(q.x - p[i].x, q.y - p[i].y)), length = steps.reduce((a, l) => a + l, 0) || 1, out: Star[] = [];
  for (let k = 0, i = 0, done = 0; k < N; k++) { const at = (length * k) / (N - 1); while (i < steps.length - 1 && done + steps[i] < at) done += steps[i++]; const u = steps[i] ? Math.min(1, (at - done) / steps[i]) : 0; out.push({ x: p[i].x + (p[i + 1].x - p[i].x) * u, y: p[i].y + (p[i + 1].y - p[i].y) * u }); }
  const mx = out.reduce((a, q) => a + q.x, 0) / N, my = out.reduce((a, q) => a + q.y, 0) / N, vx = out.reduce((a, q) => a + (q.x - mx) ** 2, 0) / N, vy = out.reduce((a, q) => a + (q.y - my) ** 2, 0) / N, all = Math.sqrt(vx + vy) || 1, wide = Math.sqrt(all * (Math.sqrt(vx) + all * 0.12)), high = Math.sqrt(all * (Math.sqrt(vy) + all * 0.12)); return out.map(q => ({ x: (q.x - mx) / wide, y: (q.y - my) / high }));
}
/** How far apart two drawings lie: from each point of the one to the nearest of the other, and back. */
const apart = (a: Star[], b: Star[], side: number) => { let sum = 0; for (const [p, q] of [[a, b], [b, a]]) for (const u of p) { let d = 99; for (const v of q) d = Math.min(d, (u.x - side * v.x) ** 2 + (u.y - v.y) ** 2); sum += d; } return Math.sqrt(sum / (2 * N)); };
const MODELS = THINGS.map(t => plain(t.line.map(([x, y]) => ({ x, y }))));
/** How far a drawing is from each thing, 0 for the thing itself and 1 for any old scribble. */
export function likeness(stars: Star[]) { const a = plain(stars); return MODELS.map((m, i) => Math.min(apart(a, m, 1), apart(a, m, -1)) / THINGS[i].usual); }
export function nameOf(stars: Star[]) { if (stars.length !== STARS) return ''; const far = likeness(stars); return THINGS[far.indexOf(Math.min(...far))].name; }
