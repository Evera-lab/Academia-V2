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
    [187, 361, 111, 267],
    [263, 315, 372, 85],
    [263, 226, 329, 99],
    [611, 205, 252, 144],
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
    x: 1370,
    y: 500,
    r: 70,
    area: 'town',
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
  travel('cottage', 560, 755);
}

function leaveCottage() {
  travel('town', 1370, 500);
}
