import { shared } from '../core/shared.js';
import { THINGS } from '../data/readableObjects.js';
import { panel } from '../ui/characterPanels.js';
import { ITEMS, iconUrl, bagCount } from '../ui/inventoryBag.js';

shared.goMarket = goMarket;

// Town market: buy gifts with coins.
THINGS.push({
  n: 'Market',
  x: 262,
  y: 550,
  r: 100,
  area: 'town',
  action: 'goMarket',
  verb: 'Shop at the ',
});
const SHOP = [
  ['biscuits', 20],
  ['flower', 30],
  ['pebble', 40],
  ['ink', 50],
  ['swatch', 60],
];
function goMarket(msg) {
  panel(
    'Town Market',
    (b) => {
      b.append(
        shared.el(
          'p',
          '',
          (typeof msg == 'string' ? msg + '\n' : '') +
            '🪙 ' +
            (shared.S.coins || 0) +
            ' coins · study to earn more (1 XP = 1 coin)',
        ),
      );
      for (const [id, cost] of SHOP) {
        const it = ITEMS[id],
          btn = shared.el('button'),
          i = new Image();
        i.src = iconUrl(id);
        i.style.cssText = 'float:left;width:40px;margin:0 10px 0 0;image-rendering:pixelated';
        btn.style.textAlign = 'left';
        btn.append(
          i,
          shared.el(
            'b',
            '',
            it.n + ' · ' + cost + ' coins' + (bagCount(id) ? ' (have ' + bagCount(id) + ')' : ''),
          ),
          shared.el('div', 'sub', it.d.replace(' Somebody left them on a classroom desk.', '')),
        );
        btn.onclick = () => {
          if ((shared.S.coins || 0) < cost) return goMarket('Not enough coins yet.');
          if (!shared.addItem(id)) return goMarket('Your Bag is full.');
          shared.S.coins -= cost;
          goMarket('You bought ' + it.n + '.');
        };
        b.append(btn);
      }
    },
    [['Leave', shared.resume]],
  );
}
