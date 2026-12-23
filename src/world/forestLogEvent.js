import { shared } from '../core/shared.js';
import { IMG } from '../data/imageManifest.js';
import { THINGS } from '../data/readableObjects.js';
import { panel } from '../ui/characterPanels.js';

shared.logEvent = logEvent;
shared.nextMap = nextMap;

// Forest event: clear the fallen log to open a trail east.
IMG.logPatch = 'assets/images/logPatch.webp';
{
  const hit = {
      n: 'fallen log',
      x: 1325,
      y: 655,
      r: 80,
      area: 'forest',
      action: 'logEvent',
      verb: 'Clear the ',
    },
    exit = {
      n: 'new trail',
      x: 1640,
      y: 570,
      r: 60,
      area: '',
      action: 'nextMap',
      verb: 'Follow the ',
    };
  THINGS.push(hit, exit);
  setInterval(() => {
    if (typeof shared.S == 'undefined' || !shared.S) return;
    hit.area = shared.S.logGone ? '' : 'forest';
    exit.area = shared.S.logGone ? 'forest' : '';
  }, 200);
}
function logEvent() {
  panel(
    'Fallen log',
    (b) =>
      b.append(
        shared.el(
          'p',
          '',
          'A heavy, mossy log lies where the old trail used to run. How will you clear it?',
        ),
      ),
    [
      ['Chop it', () => clearLog('Chop', 0)],
      ['Push it aside', () => clearLog('Push', 0)],
      ['Leave it', shared.resume],
    ],
  );
}
function clearLog(way, n) {
  if (n == 3) {
    shared.S.logGone = 1;
    shared.S.xp += 10;
    try {
      localStorage.setItem('academia', JSON.stringify(shared.S));
    } catch (e) {}
    return panel(
      'Trail opened',
      (b) =>
        b.append(
          shared.el(
            'p',
            '',
            (way == 'Chop' ? 'The log splits apart.' : 'The log rolls into the bushes.') +
              ' A trail now leads east. +10 XP',
          ),
        ),
      [['Continue', shared.resume]],
    );
  }
  panel(
    way + ' the log',
    (b) => b.append(shared.el('p', '', 'Progress: ' + '▰'.repeat(n) + '▱'.repeat(3 - n))),
    [
      [way, () => clearLog(way, n + 1)],
      ['Stop', shared.resume],
    ],
  );
}
// Replace this with travel('yourMap',x,y) when the next map is ready.
function nextMap() {
  panel('New trail', (b) => b.append(shared.el('p', '', 'The next area is still being built.')), [
    ['Go back', shared.resume],
  ]);
}
