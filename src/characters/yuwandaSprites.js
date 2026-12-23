import { IMG } from '../data/imageManifest.js';

// Current Yuwanda model and expression portraits supplied with the character update.
// The older files remain in the project for backwards compatibility, but the game
// now builds Yuwanda from this transparent PNG sprite set.
Object.assign(IMG, {
  yuwanda_new_portrait: 'assets/images/Yuwanda_portrait.png',
  yuwanda_new_portrait_happy: 'assets/images/Yuwanda_portrait_Happy.png',
  yuwanda_new_portrait_sad: 'assets/images/Yuwanda_portrait_Sad.png',
  yuwanda_new_portrait_shy: 'assets/images/Yuwanda_portrait_Shy.png',
  yuwanda_new_portrait_loving: 'assets/images/Yuwanda_portrait_loving.png',
  yuwanda_new_portrait_disappointed: 'assets/images/Yuwanda_portrait_Dissapointed.png',
  yuwanda_new_portrait_furious: 'assets/images/Yuwanda_portrait_Furious.png',
  ...Object.fromEntries(
    Array.from({ length: 4 }, (_, i) => [
      'yuwanda_new_idle_' + i,
      'assets/images/Yuwanda_idle_' + i + '.png',
    ]),
  ),
  ...Object.fromEntries(
    Array.from({ length: 4 }, (_, i) => [
      'yuwanda_new_violin_' + i,
      'assets/images/Yuwanda_idle_time_' + i + '.png',
    ]),
  ),
  ...Object.fromEntries(
    Array.from({ length: 4 }, (_, i) => [
      'yuwanda_new_front_' + i,
      'assets/images/Yuwanda_walk_front_' + i + '.png',
    ]),
  ),
  ...Object.fromEntries(
    Array.from({ length: 4 }, (_, i) => [
      'yuwanda_new_back_' + i,
      'assets/images/Yuwanda_walk_back_' + i + '.png',
    ]),
  ),
  ...Object.fromEntries(
    Array.from({ length: 4 }, (_, i) => [
      'yuwanda_new_side_' + i,
      'assets/images/Yuwanda_walk_side_' + i + '.png',
    ]),
  ),
});
