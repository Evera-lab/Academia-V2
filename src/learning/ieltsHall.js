// IELTS Hall: opens ielts/index.html over the game. Add questions in that file.
import { shared } from '../core/shared.js';

shared.ieltsHall = () => {
  const wrap = shared.el('div');
  wrap.id = 'ieltsWin';
  wrap.style.cssText = 'z-index:99999;display:flex;flex-direction:column;overflow:hidden;background:#14264a';
  const bar = shared.el('div', 'dragbar', '⠿ IELTS Hall');
  bar.style.cssText = 'color:#fff;padding:12px;font-weight:bold';
  const close = shared.el('button', 'go', 'Back to the game');
  const frame = document.createElement('iframe');
  frame.src = 'ielts/index.html';
  frame.title = 'IELTS practice hall';
  frame.style.cssText = 'flex:1;width:100%;border:0';
  close.onclick = () => wrap.remove();
  wrap.append(bar, close, frame);
  document.body.append(wrap);
};
