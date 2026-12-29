/** The scene of each world's board, by the name of its web. Only the drawing side asks here; a scene is built when its board is first shown. */
import type { BoardDef } from '../board/def';
import { BOARD_EIGHT } from './eight/scene';
import { BOARD_FIVE } from './five/scene';
import { BOARD_FOUR } from './four/scene';
import { BOARD_ONE } from './one/scene';
import { BOARD_SEVEN } from './seven/scene';
import { BOARD_SIX } from './six/scene';
import { BOARD_THREE } from './three/scene';
import { BOARD_TWO } from './two/scene';

export const SCENES: Record<string, BoardDef> = { one: BOARD_ONE, two: BOARD_TWO, three: BOARD_THREE, four: BOARD_FOUR, five: BOARD_FIVE, six: BOARD_SIX, seven: BOARD_SEVEN, eight: BOARD_EIGHT };
