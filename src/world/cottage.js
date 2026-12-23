import { shared } from '../core/shared.js';
import { IMG } from '../data/imageManifest.js';
import { AREAS, travel } from './townAndTravel.js';
import { THINGS } from '../data/readableObjects.js';

shared.goCottage = goCottage;
shared.leaveCottage = leaveCottage;

IMG.cottage = 'assets/maps/cottage.png';
AREAS.cottage = {
  width: 1120,
  height: 896,
  walk: [
    [248, 575, 273, 129],
    [540, 586, 328, 121],
    [452, 690, 245, 130],
    [515, 610, 40, 50],
    [263, 226, 329, 99],
    [611, 205, 252, 144],
    [585, 255, 35, 70],
    [280, 315, 27, 50],
    [220, 575, 45, 55],
    {
      polygon: [
        [187, 420],
        [298, 361],
        [298, 486],
        [233, 628],
        [187, 628],
      ],
    },
  ],
  solid: [
    [330, 225, 150, 55],
    [526, 218, 68, 90],
    [690, 275, 112, 65],
    [316, 620, 76, 62],
    [369, 650, 83, 48],
    [610, 612, 132, 60],
    [760, 586, 78, 54],
  ],
};

THINGS.push(
  {
    n: 'the Cottage',
    x: 630,
    y: 820,
    r: 90,
    area: 'lower',
    action: 'goCottage',
    verb: 'Enter ',
  },
  {
    n: 'the Town',
    x: 560,
    y: 800,
    r: 65,
    area: 'cottage',
    action: 'leaveCottage',
    verb: 'Leave to ',
  },
);

function goCottage() {
  travel('cottage', 560, 700);
}

function leaveCottage() {
  travel('lower', 630, 880);
}
