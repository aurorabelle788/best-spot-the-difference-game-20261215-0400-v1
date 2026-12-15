// The campaign: six paintings, each hiding more differences than the last.
// Times are generous early and tight late; every find buys a few seconds.

import { paintHarbourDawn, paintMarketAlley, HARBOUR_DIFFERENCES, MARKET_DIFFERENCES } from './scenes-harbour-and-market.js';
import { paintAlpineCabin, paintGreenhouse, ALPINE_DIFFERENCES, GREENHOUSE_DIFFERENCES } from './scenes-alpine-and-greenhouse.js';
import { paintDesertCaravan, paintObservatoryNight, DESERT_DIFFERENCES, OBSERVATORY_DIFFERENCES } from './scenes-desert-and-observatory.js';

export const LEVELS = [
  {
    name: 'Harbour at Dawn', short: 'Harbour', paint: paintHarbourDawn,
    differences: HARBOUR_DIFFERENCES, seconds: 130, hints: 3,
    intro: 'Warm up on the dock — six changes hide in the morning light.',
  },
  {
    name: 'Alpine Cabin', short: 'Alpine', paint: paintAlpineCabin,
    differences: ALPINE_DIFFERENCES, seconds: 140, hints: 3,
    intro: 'Snow hides everything kindly. Seven changes to find.',
  },
  {
    name: 'Lantern Market', short: 'Market', paint: paintMarketAlley,
    differences: MARKET_DIFFERENCES, seconds: 150, hints: 3,
    intro: 'The market is busy on purpose. Nine changes among the stalls.',
  },
  {
    name: 'The Fern House', short: 'Fern House', paint: paintGreenhouse,
    differences: GREENHOUSE_DIFFERENCES, seconds: 155, hints: 2,
    intro: 'Glass, leaves and small creatures. Ten changes.',
  },
  {
    name: 'Desert Caravan', short: 'Caravan', paint: paintDesertCaravan,
    differences: DESERT_DIFFERENCES, seconds: 160, hints: 2,
    intro: 'Dusk makes liars of shadows. Eleven changes.',
  },
  {
    name: 'Observatory Night', short: 'Night', paint: paintObservatoryNight,
    differences: OBSERVATORY_DIFFERENCES, seconds: 170, hints: 2,
    intro: 'The final painting. Twelve changes under the aurora.',
  },
];

export function differenceCount(levelIndex) {
  return LEVELS[levelIndex].differences.length;
}

export function findDifferenceAt(level, pictureX, pictureY) {
  let best = null, bestDistance = Infinity;
  for (const diff of level.differences) {
    const d = Math.hypot(pictureX - diff.x, pictureY - diff.y);
    if (d <= diff.r && d < bestDistance) { best = diff; bestDistance = d; }
  }
  return best;
}
