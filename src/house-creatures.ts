/** The three creatures of the Shadow House as cut paper: closed outlines, in units of the shadow they make. Pure shapes; the rules, the room and the scarf all draw from here. */
export type Ring = [number, number][];
/** One scrap. `at`: its middle within the creature. `rings`: outlines round that middle; they may overlap. `holes`: what is cut out of them, for the light to fall through. `m`: how many times larger its shadow is than the scrap, which says how far in front of the screen it hangs. */
export interface Part { at: [number, number]; m: number; rings: Ring[]; holes: Ring[] }
export interface Creature { id: string; /** as in "a hare" */ name: string; parts: Part[]; /** its eye, within the creature, and which part it sits in */ eye: [number, number, number] }

const spin = (x: number, y: number, u: number, v: number, turn: number): [number, number] => [x + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn)];
const oval = (x: number, y: number, rx: number, ry = rx, turn = 0, n = 26): Ring => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return spin(x, y, Math.cos(a) * rx, Math.sin(a) * ry, turn); });
/** A leaf: pointed at both ends, fuller towards its foot. */
const leaf = (x: number, y: number, len: number, wide: number, turn: number, n = 18): Ring => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, c = Math.cos(a); return spin(x, y, c * len, Math.sin(a) * wide * (1 - 0.55 * c * c) * (1 - 0.25 * c), turn); });
/** A smooth outline through the given points. */
const soft = (pts: Ring, k = 5): Ring => pts.flatMap((_, i) => { const n = pts.length, [a, b, c, d] = [-1, 0, 1, 2].map(o => pts[(i + o + n) % n]); return Array.from({ length: k }, (_, j) => { const t = j / k, t2 = t * t, t3 = t2 * t, f = (e: 0 | 1) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t2 + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t3); return [f(0), f(1)] as [number, number]; }); });
/** A bent slit, widest in its middle: from angle `a0` to `a1` round (x, y), its radius going from `r0` to `r1`. */
const slit = (x: number, y: number, r0: number, r1: number, a0: number, a1: number, wide: number, n = 12): Ring => { const p = (i: number, s: number): [number, number] => { const k = i / n, a = a0 + (a1 - a0) * k, r = r0 + (r1 - r0) * k + s * wide * Math.sin(Math.PI * (0.06 + 0.88 * k)); return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }; return [...Array.from({ length: n + 1 }, (_, i) => p(i, 0.5)), ...Array.from({ length: n + 1 }, (_, i) => p(n - i, -0.5))]; };
/** Petals round a middle. */
const flower = (x: number, y: number, r: number, n: number, turn = 0): Ring[] => Array.from({ length: n }, (_, i) => { const a = turn + (i / n) * Math.PI * 2; return leaf(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.42, r * 0.24, a + Math.PI, 12); });
/** Cuts a part out of outlines and holes given in the creature's own space. */
const cut = (m: number, at: [number, number], rings: Ring[], holes: Ring[] = []): Part => { const own = (r: Ring) => r.map(([x, y]) => [x - at[0], y - at[1]] as [number, number]); return { m, at, rings: rings.map(own), holes: holes.map(own) }; };

/** In the order in which they are met: the first is the easiest. All look to the right and are about 4.5 wide or high. */
export const CREATURES: Creature[] = [
  { id: 'hare', name: 'hare', eye: [1.36, 0.46, 1], parts: [
    // It sits: rump and haunch, one long foot, a straight foreleg and a round tail.
    cut(1.45, [-0.5, -1.05], [soft([[0.4, 0.22], [-0.45, 0.2], [-1.3, -0.12], [-1.9, -0.8], [-1.98, -1.5], [-1.62, -1.98], [-1.0, -2.12], [-0.1, -2.13], [0.42, -2.08], [0.4, -1.86], [-0.02, -1.74], [0.3, -1.48], [0.62, -1.5], [0.76, -1.86], [0.92, -2.1], [1.42, -2.13], [1.52, -1.96], [1.24, -1.82], [1.3, -1.3], [1.44, -0.72], [1.36, -0.14], [0.98, 0.14]]), oval(-2.06, -1.12, 0.38, 0.36)],
      [slit(-0.86, -1.24, 0.74, 0.68, 2.75, 0.1, 0.13), slit(-0.86, -1.24, 0.46, 0.2, 2.6, -1.5, 0.11), ...flower(0.62, -0.72, 0.42, 6, 0.3), leaf(-0.32, -0.2, 0.24, 0.12, 0.35), leaf(-1.02, -0.3, 0.22, 0.1, 0.6)]),
    cut(1.78, [0.95, 0.3], [soft([[0.24, 0.12], [0.34, 0.66], [0.78, 0.98], [1.26, 0.94], [1.72, 0.66], [2.06, 0.34], [2.08, 0.08], [1.82, -0.1], [1.4, -0.2], [0.98, -0.42], [0.5, -0.34]])], [oval(1.36, 0.46, 0.115, 0.13), slit(1.62, 0.34, 0.4, 0.4, -2.3, -1.05, 0.07), leaf(0.72, 0.42, 0.17, 0.09, 2.2)]),
    // One ear up, one that has flopped over at its tip.
    cut(2.12, [0.55, 1.6], [soft([[0.56, 0.6], [0.2, 1.3], [-0.14, 2.1], [-0.22, 2.74], [0.12, 2.6], [0.52, 1.98], [0.82, 1.2], [0.9, 0.7]]), soft([[0.86, 0.62], [0.86, 1.4], [1.02, 2.12], [1.36, 2.56], [1.84, 2.5], [2.14, 2.02], [2.02, 1.9], [1.66, 2.04], [1.46, 1.8], [1.36, 1.24], [1.24, 0.7]])], [leaf(0.28, 1.72, 0.6, 0.15, 1.98), leaf(1.13, 1.5, 0.48, 0.14, 1.5)]),
  ] },
  { id: 'snail', name: 'snail', eye: [2.95, 1.66, 3], parts: [
    cut(1.42, [0, -1.55], [soft([[-2.98, -1.94], [-2.2, -1.62], [-1.3, -1.26], [-0.2, -1.12], [1.0, -1.14], [1.72, -1.0], [2.3, -1.2], [2.44, -1.7], [2.1, -1.96], [1.0, -1.9], [0.2, -1.98], [-0.8, -1.9], [-1.8, -1.98]])], [leaf(-1.86, -1.7, 0.3, 0.1, 0.22), leaf(-1.05, -1.52, 0.27, 0.11, 0.12), leaf(-0.3, -1.44, 0.26, 0.11, 0), leaf(0.45, -1.45, 0.26, 0.11, 0), leaf(1.2, -1.46, 0.26, 0.11, 0.05)]),
    // The house on its back, with its spiral in five cuts.
    cut(1.66, [-0.35, 0], [oval(-0.35, 0.06, 1.56, 1.46, 0.1, 44), soft([[-1.4, -0.2], [-2.0, -0.86], [-1.9, -1.24], [-1.2, -1.34], [0.4, -1.4], [1.16, -1.16], [1.1, -0.6], [0.2, -0.4]])],
      [slit(-0.35, 0.06, 1.2, 1.12, -2.5, -4.15, 0.2), slit(-0.35, 0.06, 1.08, 0.98, -4.35, -5.95, 0.2), slit(-0.35, 0.06, 0.94, 0.78, -6.2, -7.95, 0.19), slit(-0.35, 0.06, 0.7, 0.5, -8.25, -10.3, 0.17), slit(-0.35, 0.06, 0.4, 0.12, -10.75, -14.2, 0.13)]),
    cut(1.9, [1.85, -0.35], [soft([[1.36, -1.3], [1.5, -0.5], [1.56, 0.24], [1.84, 0.66], [2.3, 0.72], [2.66, 0.42], [2.62, 0.04], [2.34, -0.18], [2.28, -0.7], [2.4, -1.36], [1.9, -1.6]])], [slit(2.36, 0.4, 0.34, 0.34, -2.4, -0.75, 0.08)]),
    cut(2.15, [2.25, 1.0], [soft([[1.8, 0.4], [1.72, 1.0], [1.62, 1.5], [1.74, 1.56], [1.9, 1.1], [2.06, 0.46]]), oval(1.64, 1.72, 0.25, 0.26), soft([[2.2, 0.42], [2.4, 0.98], [2.74, 1.44], [2.88, 1.36], [2.64, 0.88], [2.5, 0.36]]), oval(2.93, 1.62, 0.27, 0.28)], [oval(1.68, 1.75, 0.1, 0.11), oval(2.97, 1.66, 0.1, 0.11)]),
  ] },
  { id: 'whale', name: 'whale', eye: [1.72, -0.2, 0], parts: [
    // The great head, with a smile and a pleated throat.
    cut(1.42, [0.75, -0.45], [soft([[-1.02, 0.35], [-0.4, 0.6], [0.24, 0.84], [1.0, 0.98], [1.95, 0.78], [2.6, 0.24], [2.74, -0.42], [2.44, -1.02], [1.7, -1.42], [0.7, -1.56], [-0.3, -1.42], [-0.98, -1.1], [-1.12, -0.3]])],
      [oval(1.72, -0.2, 0.12, 0.13), slit(1.95, 0.2, 0.98, 0.94, -2.55, -0.7, 0.09), leaf(1.42, -1.0, 0.42, 0.075, 0.1), leaf(1.3, -1.2, 0.36, 0.065, 0.12), leaf(0.72, -0.88, 0.44, 0.075, -0.1), ...flower(0.42, 0.18, 0.4, 6, 0.2), oval(1.2, 0.52, 0.09), oval(1.52, 0.44, 0.06)]),
    cut(1.58, [-1.25, -0.35], [soft([[-0.4, 0.5], [-1.0, 0.34], [-1.7, 0.3], [-2.3, 0.46], [-2.66, 0.72], [-2.84, 0.5], [-2.5, -0.02], [-1.9, -0.58], [-1.2, -1.06], [-0.3, -1.42], [-0.1, -0.3]])], [leaf(-1.4, -0.06, 0.26, 0.12, -0.12), leaf(-1.92, 0.08, 0.17, 0.08, -0.35), oval(-2.24, 0.26, 0.06), leaf(-1.42, -0.62, 0.24, 0.06, -0.5)]),
    cut(1.76, [-2.75, 0.95], [soft([[-2.42, 0.34], [-2.36, 0.74], [-1.86, 0.98], [-1.5, 1.42], [-1.56, 1.78], [-2.1, 1.62], [-2.62, 1.22], [-3.0, 1.56], [-3.6, 1.84], [-3.86, 1.6], [-3.56, 1.14], [-3.02, 0.8], [-2.8, 0.36]])], [leaf(-2.0, 1.32, 0.3, 0.1, 0.72), leaf(-3.24, 1.32, 0.34, 0.1, 2.52)]),
    cut(1.94, [0.3, -1.65], [soft([[0.5, -1.12], [0.86, -1.3], [0.7, -1.8], [0.14, -2.26], [-0.5, -2.5], [-0.62, -2.34], [-0.28, -1.9], [0.0, -1.4], [0.16, -1.14]])], [leaf(0.12, -1.86, 0.36, 0.08, 0.9)]),
    // Its breath: two curls and a few drops.
    cut(2.14, [1.15, 1.75], [soft([[1.04, 0.84], [1.0, 1.4], [0.7, 1.86], [0.26, 2.0], [-0.04, 1.74], [0.0, 1.44], [0.2, 1.4], [0.24, 1.62], [0.46, 1.68], [0.7, 1.4], [0.86, 0.86]]), soft([[1.06, 0.84], [1.14, 1.5], [1.46, 2.06], [1.98, 2.26], [2.36, 1.98], [2.32, 1.62], [2.1, 1.58], [2.06, 1.84], [1.8, 1.9], [1.5, 1.58], [1.28, 0.86]]), leaf(1.06, 2.3, 0.24, 0.12, 1.57), leaf(0.7, 2.42, 0.15, 0.08, 1.9), leaf(1.44, 2.66, 0.17, 0.09, 1.3)]),
  ] },
];
export const creature = (id: string) => CREATURES.find(c => c.id === id);
