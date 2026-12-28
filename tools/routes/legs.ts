import { at, awake, fan, near, post, relic, vigilRound, win, type Way } from './ways';

export const route = (): Way[] => [
  awake(0), fan('feather 1', 12.5, 2.6), fan('feather 2', 17.5, 5), at('ledge', 23, 6, 1.4), post(0),
  awake(1), fan('storey 1a', 47.3, 8.4), fan('storey 1b', 51.1, 10.4), awake(2), fan('sinks', 50.4, 14.2, 1.3), fan('behind you', 54.3, 16.2), awake(3),
  fan('outside 1', 37.1, 18.8), relic(0), fan('outside 1 again', 37.1, 18.8), awake(3), fan('stair a', 46.5, 19.8), fan('stair b', 49.1, 21.2), fan('stair c', 51.7, 22.6), post(1), awake(4), fan('towards the Step', 63, 24.6), fan('ribbon', 66.9, 25.8),
  { name: 'step', x: 66.9, y: 25.8, done: s => s.ride >= 0 }, { name: 'far side', x: 76, y: 28, score: s => Math.abs(s.x - 75.8) + (s.ride >= 0 ? 0 : 12), steps: 320, done: s => s.ride >= 0 && s.x > 74.6 }, post(2),
  awake(5), fan('gap 1', 91.7, 29.4), post(3), awake(6), fan('gap 2', 109, 32.2), fan('side feather', 103.6, 34.8), relic(1), at('side quill', 96, 37, 1.5), near('over the edge', 101.4, 35.5, 1), at('down again', 101.4, 30, 1.8), awake(6),
  fan('gap 2 again', 109, 32.2), at('high quill', 114, 34.6, 1.2), at('past the peep', 119, 34.6, 0.9), fan('gap 3', 124.1, 34.4), post(4), awake(7), fan('gap 4', 141.2, 32.9), at('sinking feather', 136, 35.5, 1.2), relic(2), awake(7), fan('gap 4 again', 141.2, 32.9), post(5),
  near('arena', 153, 34), vigilRound(2), vigilRound(1), vigilRound(0), win(),
];
