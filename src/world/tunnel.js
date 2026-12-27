import { shared } from '../core/shared.js';
import { IMG } from '../data/imageManifest.js';
import { AREAS, travel } from './townAndTravel.js';
import { THINGS } from '../data/readableObjects.js';

shared.goTunnel = goTunnel;
shared.leaveTunnel = leaveTunnel;

// The forest tunnel: an interior reached from the arched passage at the top of the outdoor town.
IMG.tunnel = 'assets/maps/tunnel/tunnel.jpg';
AREAS.tunnel = {
  walk: [
    [291, 60, 219, 232],
    [253, 283, 326, 472],
  ],
  solid: [
    [223, 287, 57, 65],
    [485, 317, 51, 47],
    [287, 429, 51, 34],
    [313, 501, 38, 38],
    [485, 655, 47, 43],
    [283, 712, 51, 38],
    [206, 531, 78, 154],
  ],
};
AREAS.town.walk.push([485, 66, 72, 100]);
THINGS.push(
  { n: 'the Tunnel', x: 521, y: 118, r: 55, area: 'town', action: 'goTunnel', verb: 'Enter ' },
  {
    n: 'the Town',
    x: 420,
    y: 730,
    r: 60,
    area: 'tunnel',
    action: 'leaveTunnel',
    verb: 'Leave to ',
  },
);
function goTunnel() {
  travel('tunnel', 420, 653);
}
function leaveTunnel() {
  travel('town', 521, 190);
}
