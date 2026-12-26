// IELTS Hall: opens ielts/index.html over the game. Add questions in that file.
import { shared } from '../core/shared.js';

shared.ieltsHall = () => {
  const wrap = shared.el('div');
  wrap.style.cssText =
    'position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;background:#14264a;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)';
  const close = shared.el('button', 'go', 'Back to the game');
  const frame = document.createElement('iframe');
  frame.src = 'ielts/index.html';
  frame.title = 'IELTS practice hall';
  frame.style.cssText = 'flex:1;width:100%;border:0';
  close.onclick = () => wrap.remove();
  wrap.append(close, frame);
  document.body.append(wrap);
};
