/** Which drawing code belongs to which level. */
import type { World } from '../contracts';
import { createScenery as orchard } from '../scenery';
import { createScenery as downs } from './downs';
import { createExtras as downsX } from './downs-extras';
import { createScenery as sorting } from './sorting';
import { createExtras as sortingX } from './sorting-extras';
import { createScenery as fall } from './fall';
import { createExtras as fallX } from './fall-extras';
import { createScenery as glasshouse } from './glasshouse';
import { createScenery as harbor } from './harbor';
import { createScenery as nest } from './nest';
import { createScenery as hauler } from './hauler';
import { createExtras as haulerX } from './hauler-extras';
import { createScenery as reef } from './reef';
import { createScenery as flats } from './flats';
import { createScenery as hours } from './hours';
import { createExtras as hoursX } from './hours-extras';
import { createExtras as flatsX } from './flats-extras';
import { createExtras as glasshouseX } from './glasshouse-extras';
import { createExtras as harborX } from './harbor-extras';
import { createExtras as nestX } from './nest-extras';
import { createExtras as reefX } from './reef-extras';
import { createScenery as legs } from './legs';
import { createExtras as legsX } from './legs-extras';
import { createScenery as shadow, createExtras as shadowX } from './house-shadow';
import { createScenery as moths, createExtras as mothsX } from './house-moths';
import { createScenery as drums, createExtras as drumsX } from './house-drums';
import { createScenery as stare } from './stare';
import { createExtras as stareX } from './stare-extras';
import { createScenery as sheep } from './sheep';
import { createExtras as sheepX } from './sheep-extras';
import { createScenery as folds } from './folds';
import { createExtras as foldsX } from './folds-extras';
import { createScenery as stones } from './stones';
import { createExtras as stonesX } from './stones-extras';
import { createScenery as toes } from './toes';
import { createExtras as toesX } from './toes-extras';
import { createScenery as drowsy, createExtras as drowsyX } from './house-drowsy';
import { createScenery as dreams, createExtras as dreamsX } from './house-dreams';
import { createScenery as spare, createExtras as spareX } from './house-spare';
import { createScenery as town } from './town';
import { createExtras as townX } from './town-extras';
import { createScenery as beds } from './beds';
import { createExtras as bedsX } from './beds-extras';
import { createScenery as ferry } from './ferry';
import { createExtras as ferryX } from './ferry-extras';
import { createScenery as doors } from './doors';
import { createExtras as doorsX } from './doors-extras';
import { createScenery as upstairs } from './upstairs';
import { createExtras as upstairsX } from './upstairs-extras';
import { createScenery as pears } from './pears';
import { createExtras as pearsX } from './pears-extras';
import { createScenery as letters } from './letters';
import { createExtras as lettersX } from './letters-extras';
import { createScenery as market } from './market';
import { createExtras as marketX } from './market-extras';
import { createScenery as gorge } from './gorge';
import { createExtras as gorgeX } from './gorge-extras';
import { createScenery as cloaks } from './cloaks';
import { createExtras as cloaksX } from './cloaks-extras';
import { createScenery as stairs } from './stairs';
import { createExtras as stairsX } from './stairs-extras';
import { createScenery as fathom } from './fathom';
import { createExtras as fathomX } from './fathom-extras';
import { createScenery as sail, createExtras as sailX } from './house-sail';
import { createScenery as cup, createExtras as cupX } from './house-cup';
import { createScenery as post, createExtras as postX } from './house-post';
import { createScenery as lost, createExtras as lostX } from './house-lost';
import { createScenery as odd, createExtras as oddX } from './house-odd';
import { createScenery as stove, createExtras as stoveX } from './house-stove';
import { createScenery as practice, createExtras as practiceX } from './house-practice';
import { createScenery as tangle, createExtras as tangleX } from './house-tangle';
import { createScenery as globes, createExtras as globesX } from './house-globes';
import { createScenery as drawers, createExtras as drawersX } from './house-drawers';
import { createScenery as row, createExtras as rowX } from './house-row';
import { createScenery as chest, createExtras as chestX } from './house-chest';
import { createExtras as tallExtras } from './tall-extras';
import { place, themeOf } from './tall-places';
import { createExtras as airyExtras } from './airy-extras';
import { airyPlace } from './airy-places';
import { createExtras as coldExtras } from './cold-extras';
import { coldPlace } from './cold-places';
import { createExtras as pipedExtras } from './piped-extras';
import { pipedPlace } from './piped-places';
import { createExtras as duskExtras } from './dusk-extras';
import { duskPlace } from './dusk-places';
const dusk = (id: string): World => ({ scenery: duskPlace(id), extras: duskExtras });
const piped = (id: string): World => ({ scenery: pipedPlace(id), extras: pipedExtras });
const cold = (id: string): World => ({ scenery: coldPlace(id), extras: coldExtras });
const airy = (id: string): World => ({ scenery: airyPlace(id), extras: airyExtras });
const tall = (id: string): World => ({ scenery: place(id), extras: () => tallExtras(themeOf(id)) });
export const worlds: Record<string, World> = {
  orchard: { scenery: orchard }, downs: { scenery: downs, extras: downsX }, sorting: { scenery: sorting, extras: sortingX }, fall: { scenery: fall, extras: fallX }, glasshouse: { scenery: glasshouse, extras: glasshouseX }, harbor: { scenery: harbor, extras: harborX }, nest: { scenery: nest, extras: nestX }, hauler: { scenery: hauler, extras: haulerX },
  reef: { scenery: reef, extras: reefX }, hours: { scenery: hours, extras: hoursX }, flats: { scenery: flats, extras: flatsX }, legs: { scenery: legs, extras: legsX },
  stare: { scenery: stare, extras: stareX }, sheep: { scenery: sheep, extras: sheepX }, folds: { scenery: folds, extras: foldsX }, stones: { scenery: stones, extras: stonesX }, toes: { scenery: toes, extras: toesX },
  // The bonus houses (levels/houses.ts), which are not in the list of levels.
  shadow: { scenery: shadow, extras: shadowX }, moths: { scenery: moths, extras: mothsX }, drums: { scenery: drums, extras: drumsX },
  drowsy: { scenery: drowsy, extras: drowsyX }, dreams: { scenery: dreams, extras: dreamsX }, spare: { scenery: spare, extras: spareX },
  // World 3, and its two houses.
  town: { scenery: town, extras: townX }, beds: { scenery: beds, extras: bedsX }, ferry: { scenery: ferry, extras: ferryX }, doors: { scenery: doors, extras: doorsX }, upstairs: { scenery: upstairs, extras: upstairsX }, pears: { scenery: pears, extras: pearsX }, letters: { scenery: letters, extras: lettersX }, market: { scenery: market, extras: marketX }, gorge: { scenery: gorge, extras: gorgeX }, cloaks: { scenery: cloaks, extras: cloaksX }, stairs: { scenery: stairs, extras: stairsX }, fathom: { scenery: fathom, extras: fathomX },
  // World 4.
  ...Object.fromEntries(['grass', 'dew', 'pots', 'comb', 'roots', 'clocks', 'weather', 'sizes', 'tobias', /* on no board: levels/tumbling.ts */ 'tumbling'].map(id => [id, tall(id)])),
  // World 5.
  ...Object.fromEntries(['green', 'chute', 'pins', 'mangle', 'winding', 'airers', 'suds', 'geese', 'linen', 'copper', 'burrs', 'skyline', 'flatiron'].map(id => [id, airy(id)])),
  // World 6.
  ...Object.fromEntries(['rink', 'flurry', 'panes', 'cellar', 'pillars', 'burrow', 'under', 'slope', 'breath', 'knolls', 'blue', 'still', 'works', 'sledge'].map(id => [id, cold(id)])),
  // World 7.
  ...Object.fromEntries(['mouths', 'twice', 'bright', 'deep', 'maze', 'reeds', 'windchest', 'contrary', 'thistles', 'choir', 'cracks', 'lowrank', 'last', 'bellows'].map(id => [id, piped(id)])),
  // World 8.
  ...Object.fromEntries(['engines', 'barges', 'grasp', 'grope', 'clutch', 'balloons', 'ashes', 'quicksoot', 'halves', 'greatengine', 'darkhouse'].map(id => [id, dusk(id)])),
  sail: { scenery: sail, extras: sailX }, cup: { scenery: cup, extras: cupX }, post: { scenery: post, extras: postX }, drawers: { scenery: drawers, extras: drawersX },
  lost: { scenery: lost, extras: lostX }, odd: { scenery: odd, extras: oddX }, stove: { scenery: stove, extras: stoveX }, globes: { scenery: globes, extras: globesX }, tangle: { scenery: tangle, extras: tangleX }, practice: { scenery: practice, extras: practiceX },
  // The hidden rooms, which no board knows.
  row: { scenery: row, extras: rowX }, chest: { scenery: chest, extras: chestX },
};
