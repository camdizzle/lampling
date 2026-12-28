/** Every number of its own that World 2's board follows, for the land and for its scenes. A slot eases to its goal, or runs evenly in `takes` seconds. `goals` in scene.ts says what each should come to, `finish` when it may begin (`News.wait`), and a scene cut short jumps to the goals. Read them as `S[SLOT.carpet]`, or in a shader as `uS[...]`. */
import type { OwnSlot } from '../../board/space';

export const OWN = {
  // ---- 1. the carpet of night, once N is lit
  /** her highest shutter, open */ shutter: { takes: 0.4 }, /** how far the carpet has unrolled, from the house to the peg */ carpet: { takes: 2.4 }, /** its end is tied round the peg */ peg: { takes: 0.4 }, /** the window of the house on the pillar, open by an eye's width */ peep: { takes: 0.5 }, /** she sits on the sill */ sill: { takes: 0.4 },
  // ---- 2. the rope, once R and N are lit
  /** she trots up the leg */ trot: { takes: 1.2 }, /** the long thin night that drops from his knee */ rope: { takes: 1.0 },
  // ---- 3 and 4. going in at the shell, and the climb
  /** the dark round the picture */ dark: {}, /** he is pulled up, and the land sinks away */ climb: { takes: 2.6 },
  // ---- 5. the corner
  /** Number One is on the board */ first: { takes: 0.5 }, /** the 1 on the first lantern glows brass */ brass: {}, /** she has lain down at 1 */ lain: { takes: 1.6 }, /** the yawn that drifts from her to the stone */ yawn: { takes: 1.1 }, /** the stone has tipped over and sleeps */ stone: { takes: 1.5 }, /** the corner has curled up */ curl: { takes: 1.3 },
  // ---- the late shadow, after 5
  shadow: { takes: 0.8 },
  // ---- the finale. The night that crosses the board is the machine's own `day`: it starts at K and leaves out every place still in daylight
  /** both legs folded */ fold: { takes: 1.7 }, /** he lies along the north edge */ bird: { takes: 2.6 }, /** the three rings of the sun, shut */ tail: { n: 3, takes: 0.5 }, /** the camera's one look up */ tilt: { takes: 2.0 }, /** her last folded night over his back */ tuck: { takes: 1.6 }, /** the buttons on its hem, one for each new Old Flame */ button: { n: 15, takes: 0.3 }, /** the hole where his foot stood */ hole: { takes: 0.9 }, /** a toe that sticks out of a place still in daylight */ toe: {}, /** her finest night, once all fifteen flames are found */ lights: {}, /** the drawing from the House of Spare Stars */ sky: {},
} satisfies Record<string, OwnSlot>;
export type Own = keyof typeof OWN;
