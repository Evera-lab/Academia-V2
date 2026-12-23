import { shared } from '../core/shared.js';
import { IMG } from '../data/imageManifest.js';
import { AREAS, travel } from './townAndTravel.js';
import { THINGS } from '../data/readableObjects.js';

// Cottage interior. The artwork is the supplied two-floor Tiled map, rendered as one scene.
// Walk zones connect the lower rooms, staircase landing, upper rooms and front entrance.
IMG.cottage = 'assets/images/cottage.webp';
AREAS.cottage = {
  walk: [
    [263, 226, 329, 99], // upper bedroom floor
    [230, 300, 75, 90], // landing connecting the bedroom to the staircase
    [530, 220, 80, 110], // upper landing by the conservatory
    [611, 205, 252, 144], // upper study floor
    [248, 575, 273, 129], // lower living room floor
    [540, 586, 328, 121], // lower kitchen floor
    [865, 575, 100, 145], // bathroom access
    [435, 700, 245, 160], // front hall and entrance
    [187, 361, 111, 267], // staircase between floors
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
