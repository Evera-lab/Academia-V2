import { shared } from '../core/shared.js';
import { sky } from '../world/seasonalMap.js';

// Panel for changing the game clock, the season and the weather.
const save = (k, v) => {
  try {
    localStorage.setItem('academia-' + k, v);
  } catch (e) {}
};
try {
  shared.freeze = localStorage.getItem('academia-freeze') == '1';
} catch (e) {}

const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);
const open = el('button', { id: 'skyb', textContent: '⛅', title: 'Time and weather' });
open.setAttribute('aria-label', open.title);
const panel = el('div', { id: 'sky', hidden: true });

const clock = el('p');
const slider = el('input', { type: 'range', min: 0, max: 1425, step: 15 });
slider.setAttribute('aria-label', 'Time of day');

const refresh = () => {
  if (!shared.S) return;
  const m = shared.S.min | 0,
    two = (v) => String(v).padStart(2, '0');
  clock.textContent = 'Time ' + two((m / 60) | 0) + ':' + two(m % 60);
  slider.value = m;
};
const setTime = (m) => {
  shared.S.min = m;
  refresh();
};
slider.oninput = () => setTime(+slider.value);
slider.onchange = () => slider.blur();

const row = (items, isOn, choose) => {
  const div = el('div', { className: 'row' });
  const buttons = items.map(([label, value]) => {
    const b = el('button', { textContent: label });
    b.onclick = () => {
      choose(value);
      mark();
      b.blur();
    };
    div.append(b);
    return [b, value];
  });
  const mark = () => buttons.forEach(([b, v]) => isOn && b.setAttribute('aria-pressed', isOn(v)));
  mark();
  return div;
};

const times = row([['Morning', 420], ['Noon', 720], ['Night', 1320]], null, setTime);
const freeze = row(
  [['Stop time', 1]],
  () => !!shared.freeze,
  () => {
    shared.freeze = !shared.freeze;
    save('freeze', shared.freeze ? '1' : '0');
  },
);
const seasons = row(
  [['Auto', 'auto'], ['Spring', 'spring'], ['Summer', 'summer'], ['Autumn', 'autumn'], ['Winter', 'winter']],
  (v) => sky.season == v,
  (v) => {
    if (sky.season == v) return;
    sky.season = v;
    save('season', v);
    shared.repaint?.();
  },
);
const weathers = row(
  [['Auto', 'auto'], ['Clear', 'clear'], ['Rain', 'rain'], ['Snow', 'snow'], ['Fog', 'fog']],
  (v) => sky.weather == v,
  (v) => {
    sky.weather = v;
    save('weather', v);
  },
);

panel.append(
  clock, slider, times, freeze,
  el('p', { textContent: 'Season' }), seasons,
  el('p', { textContent: 'Weather (outdoors)' }), weathers,
);
open.onclick = () => {
  panel.hidden = !panel.hidden;
  refresh();
  open.blur();
};
setInterval(() => !panel.hidden && refresh(), 500);
shared.$('zoom').append(open, panel);
