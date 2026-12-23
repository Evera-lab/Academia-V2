import { shared } from '../core/shared.js';
import { IMG } from '../data/imageManifest.js';
import { AREAS, travel } from './townAndTravel.js';
import { THINGS } from '../data/readableObjects.js';

// Cottage interior. The artwork is the supplied two-floor Tiled map, rendered as one scene.
// Walk zones connect the lower rooms, staircase landing, upper rooms and front entrance.
IMG.cottage = 'assets/images/cottage.webp';
AREAS.cottage = {
  walk: [
    [250, 220, 350, 120], // upper bedroom
    [230, 310, 130, 75], // upper stair landing
    [540, 300, 100, 60], // upper connecting passage
    [600, 45, 265, 165], // conservatory
    [600, 190, 275, 165], // study
    [240, 575, 285, 130], // living room
    [530, 585, 340, 125], // kitchen
    [865, 545, 100, 180], // bathroom
    [435, 690, 245, 170], // front hall and entrance
    [185, 360, 115, 215], // staircase between floors
    [215, 560, 65, 45], // lower stair landing
  ],
  solid: [
    [325, 115, 185, 115], // bed
    [520, 115, 65, 125], // wardrobe
    [685, 260, 145, 58], // study desk
    [815, 215, 50, 115], // study shelves
    [630, 95, 80, 65], // conservatory chair
    [275, 650, 235, 48], // living-room sofa
    [365, 610, 92, 55], // coffee table
    [690, 615, 145, 58], // kitchen island
    [875, 630, 78, 70], // bathroom tub
  ],
};
THINGS.push({
  n: 'Front door',
  x: 560,
  y: 805,
  r: 72,
  area: 'cottage',
  action: 'leaveCottage',
  verb: 'Exit to ',
});
shared.enterCottage = enterCottage;
shared.leaveCottage = leaveCottage;
function enterCottage() {
  travel('cottage', 560, 760);
}
function leaveCottage() {
  travel('lower', 280, 280);
}
