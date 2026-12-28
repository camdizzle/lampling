/** How far World 1 can have come, for the preview page and the tests. */
import type { Preset } from '../../board/presets';
import { ONE } from './web';

export const STATES: Record<string, Preset> = {
  new: { name: 'New game', done: [], walked: [], at: 'start', relics: {} },
  fork: { name: 'First fork', done: ['1'], walked: ['start-1', '1-X'], at: 'X', relics: { '1': 2 } },
  halfway: { name: 'Halfway', done: ['1', '2', '3', 'A', '4', 'N', '5'], walked: ['start-1', '1-X', 'X-2', 'X-3', '3-Y', 'A-Y', 'Y-4', 'Y-N', 'X-Z', 'Z-5'], at: 'Z', relics: { '1': 3, '2': 1, '3': 2, '4': 1, N: 1, '5': 2 } },
  tower: { name: 'At the fortress', done: ['1', '2', '3', 'A', '4'], walked: ['start-1', '1-X', 'X-2', 'X-3', '3-Y', 'A-Y', 'Y-4', 'Y-N'], at: 'N', relics: { '1': 3, '2': 1, '3': 2, '4': 1 } },
  gate: { name: 'Bridge open', done: ['1', '2', '3', '4', 'A', 'N'], walked: ['start-1', '1-X', 'X-2', '2-A', 'A-Y', 'X-3', '3-Y', 'Y-4', 'Y-N'], at: 'X', relics: { '1': 3, '2': 1, '3': 2, '4': 1, N: 3 } },
  last: { name: 'One to go', done: ['1', '2', '3', '4', 'N', '5'], walked: ['start-1', '1-X', 'X-2', 'X-3', '3-Y', 'Y-4', 'Y-N', 'X-Z', 'Z-5', '5-W', '6-W'], at: '6', relics: { '1': 3, '2': 1, '3': 2, N: 3, '5': 2 } },
  done: { name: 'All lit', done: ['1', '2', '3', '4', 'N', '5', '6', 'K', 'A', 'B', 'C'], walked: ONE.roads.map((_, i) => ONE.roadName(i)), at: 'K', relics: { '1': 3, '2': 3, '3': 2, '4': 3, N: 3, '5': 2, '6': 3, K: 3 } },
};
