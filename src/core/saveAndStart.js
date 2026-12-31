import { shared } from './shared.js';
import { fresh, reset } from './state.js';
import { TEXT } from '../data/uiText.js';
import { setArea } from '../world/townAndTravel.js';
import { walkable } from '../world/collisionAndObjects.js';
import { START } from '../world/mapLayout.js';

export function load() {
  try {
    const d = JSON.parse(localStorage.getItem('academia'));
    if (d && d.friend) {
      const f = fresh();
      return {
        ...f,
        ...d,
        friend: { ...f.friend, ...d.friend },
        quiz: d.quiz || {},
        convo: d.convo || {},
        jp: { ...f.jp, ...(d.jp || {}) },
      };
    }
  } catch (e) {}
  return null;
}
// Save without opening the "Game saved" box, for use in the middle of a lesson.
shared.keep = keep;
export function keep() {
  try {
    localStorage.setItem('academia', JSON.stringify(shared.S));
  } catch (e) {}
}
export function save() {
  let ok = true;
  try {
    localStorage.setItem('academia', JSON.stringify(shared.S));
  } catch (e) {
    ok = false;
  }
  shared.show('Save', ok ? TEXT.saved : TEXT.saveFailed, [['Continue', shared.resume]]);
}
export function begin(d) {
  shared.S = d || fresh();
  shared.migrateSave();
  if (shared.S.hero == 'sora' && !shared.S.sq.s) shared.S.sq.s = 1;
  setArea(shared.S.area || 'hall');
  reset();
  if (!walkable(shared.S.x, shared.S.y)) {
    [shared.S.x, shared.S.y] =
      shared.rooms[shared.S.area] ? shared.rooms[shared.S.area].entry : shared.S.area == 'witch' ? shared.WITCH_ENTRY : shared.S.area == 'forest' ? [821, 899] : shared.S.area == 'lower' ? shared.LOWER_ENTRY : shared.S.area == 'house' ? shared.HOUSE_ENTRY : shared.S.area == 'dorm' ? shared.DORM_ENTRY : shared.S.area == 'cottage' ? shared.COTTAGE_ENTRY : START;
  }
  shared.resume();
}
