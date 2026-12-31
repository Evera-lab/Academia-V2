import { shared } from '../core/shared.js';

// Character conversations sit at the bottom so the scene stays visible.
const talkTo = shared.interact,
  backToGame = shared.resume;
shared.interact = (id) => {
  shared.$('modal').classList.add('talk');
  shared.talkId = id;
  talkTo(id);
};
shared.resume = () => {
  shared.$('modal').classList.remove('talk');
  backToGame();
};
