// Open the game with ?npctest=1: three characters in Academy Town, with saving switched off.
import { shared } from '../core/shared.js';
import { NPCS } from '../data/npcs.js';
import { begin } from '../core/saveAndStart.js';
import { fresh } from '../core/state.js';

if (new URLSearchParams(location.search).get('npctest') == '1') {
  const write = Storage.prototype.setItem;
  Storage.prototype.setItem = function (key, value) {
    if (key != 'academia') write.call(this, key, value);
  };
  // Evelyn wanders, Vermonte patrols (both from npcs.js), Sora follows this quick schedule.
  NPCS.evelyn.schedule.splice(0, 9, [0, 'townSquare']);
  NPCS.sora.schedule.splice(0, 9, [0, 'townEast'], [8.25, 'library'], [9.25, 'townEast'], [10.25, 'library']);
  const menu = shared.menu;
  shared.menu = () => {
    menu();
    shared.$('title').hidden = true;
    begin({ ...fresh(), area: 'town', x: 850, y: 460 });
    for (const id in shared.people)
      if (!['evelyn', 'vermonte', 'sora'].includes(id)) delete shared.people[id];
  };
}
