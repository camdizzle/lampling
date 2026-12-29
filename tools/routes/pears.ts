import { level } from '../../src/level';
import { H } from '../../src/levels/pears';
import { at, awake, near, post, relic, win, type Way } from './ways';
/** Into this pear. */
const into = (i: number): Way => ({ name: `pear ${i + 1}`, ...level.globes![i], done: s => s.noon!.globe!.in === i });
/** Inside the glass past this point. */
const glass = (name: string, x: number, y: number, r = 1.2): Way => ({ name, x, y, done: s => s.noon!.globe!.in >= 0 && Math.hypot(s.x - x, s.y - y) < r, score: s => Math.hypot(s.x - x, s.y - y) + (s.noon!.globe!.in >= 0 ? 0 : 30) });
/** Out of it at the surface, or by himself. */
const free = (name: string, x: number, y: number, r = 1.6): Way => ({ name, x, y, done: s => s.noon!.globe!.in < 0 && Math.hypot(s.x - x, s.y - y) < r, score: s => Math.hypot(s.x - x, s.y - y) + (s.noon!.globe!.in >= 0 ? 6 : 0) });
export const route = (): Way[] => [
  awake(0), near('over the edge', 11, 9), near('under the trunk', 11.6, 1.8), awake(1), into(0), free('up with it', 23.6, 11), near('down again', 25, 1.4), near('under the crown', 29, 0.4), near('over the nettles', 34.6, -0.6), near('past the umbrella', 38, -4), near('in at the foot', 43.6, -4.6), awake(2), into(1), glass('through the curtain', 49.2, 4), at('ledge', 53, H.ledge), post(0),
  near('the stream', 65.4, 9), near('down with it', 65.4, 1), awake(3), into(2), glass('over the stump', 76.4, 1.6), relic(0), free('out on top', 80, 11, 2.4), near('second stream', 81.6, 7), near('and down', 82, -1), awake(4), into(3), free('and out', 94, 11, 2.4), near('over the stump', 97.4, 7), near('down behind it', 99.8, 2), near('under the wood', 101.4, -4.4), into(4), glass('three deep', 108, 5.2), relic(1), free('round room', 108, 11, 2), awake(5), near('up the well', 108.4, 9.4), at('ledge', 109.3, H.ledge), post(2),
  near('the glade', 117.4, 10), near('its floor', 126, 0), awake(6), near('under the wood', 129.6, -4.4), awake(7), into(11), glass('first curtain', 132.2, 2.6), glass('second', 140.4, 7), at('ledge', 140.6, H.ledge), post(3),
  near('by hand', 153.4, 8), near('between the boughs', 154.6, 2), near('and under', 156, -3.6), post(4), near('in at the foot', 161.4, -4.4), near('over the cellar', 174, -5), near('cellar', 174, -9.4, 0.9), relic(2), near('back', 174, -9.4, 0.9), into(12), glass('first curtain', 164.4, 2.6), free('out of the glass', 169.4, 2, 1.2), awake(8), near('through the knot', 169.5, 5.8, 0.9), into(13), glass('last curtain', 174.2, 8.6), at('ledge', 174.8, H.ledge), awake(9), win(),
];
