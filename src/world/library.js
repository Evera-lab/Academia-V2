import { shared } from '../core/shared.js';
import { IMG } from '../data/imageManifest.js';
import { AREAS, travel } from './townAndTravel.js';
import { THINGS } from '../data/readableObjects.js';

shared.goLibrary = goLibrary;
shared.leaveLibrary = leaveLibrary;

// The Library: an interior reached from the north-west house in town.
IMG.library = 'assets/maps/library/library.jpg';
AREAS.library = {
  walk: [
    [773, 614, 128, 268],
    [550, 462, 572, 194],
    [550, 268, 89, 388],
    [1033, 268, 89, 388],
    [550, 265, 572, 50],
    [434, 278, 205, 84],
    [1033, 278, 205, 84],
    [434, 346, 47, 47],
    [251, 373, 229, 268],
    [1180, 346, 58, 47],
    [1180, 373, 244, 275],
  ],
  solid: [
    [702, 304, 278, 189],
    [258, 430, 184, 147],
    [1235, 404, 189, 103],
    [1283, 530, 142, 86],
  ],
};
AREAS.town.walk.push([240, 278, 265, 135]);
AREAS.town.solid = AREAS.town.solid.map((r) =>
  r[0] == 294 && r[1] == 267 ? [350, 267, 132, 87] : r,
);
THINGS.push(
  { n: 'the Library', x: 276, y: 295, r: 60, area: 'town', action: 'goLibrary', verb: 'Enter ' },
  {
    n: 'the Library',
    x: 836,
    y: 858,
    r: 60,
    area: 'library',
    action: 'leaveLibrary',
    verb: 'Leave ',
  },
);
function goLibrary() {
  travel('library', 836, 795);
}
function leaveLibrary() {
  travel('town', 276, 345);
}
