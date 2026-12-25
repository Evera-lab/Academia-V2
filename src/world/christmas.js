// Christmas party in Lower Town, 25 December 2026 only (device date). Add ?xmas=1 to the URL to preview.
import { shared } from '../core/shared.js';
import { pics } from '../core/state.js';
import { NPC } from '../data/characters.js';
import { characterName } from '../render/drawScene.js';
import { mood } from '../characters/affectionAndTalk.js';

const on = () => {
  const d = new Date();
  return /[?&]xmas=1/.test(location.search) || (d.getFullYear() == 2026 && d.getMonth() == 11 && d.getDate() == 25);
};
// Where everyone stands, around the tree on the plaza.
const SEAT = {
  me: [1074, 798], arthur: [1138, 816], evelyn: [1010, 816], felix: [1114, 870], sora: [954, 786], yuwanda: [1202, 798], vermonte: [1186, 858], aressaga: [1250, 840],
};
// [greeting, question, [answer, reply, affection] x2]
const TALK = {
  arthur: ['Merry Christmas. There are 147 lights on that tree. I counted twice.', 'Is it strange that I would rather count than sing?',
    ['Count with me, then we sing one line.', 'One line. Two, if you stand next to me.', 6], ['Counting is your way of celebrating.', '…Yes. Nobody has put it that kindly before.', 4]],
  evelyn: ['Merry Christmas! I wrote a card for everyone. Yours has the longest story!', 'What word sounds most like Christmas to you?',
    ['Home.', 'Oh, that one is going straight into my notebook.', 6], ['Together.', 'Together! Look around. It fits perfectly.', 6]],
  felix: ['Happy Christmas! I made sparklers. Probably safe. Mostly safe.', 'Green flame or red flame for the finale?',
    ['Green, with a bucket of water ready.', 'Festive AND responsible. You’re promoted to lab partner.', 6], ['Both at once!', 'I knew you were a true scientist. Stand back!', 4]],
  sora: ['D-don’t stare. I only came because the plaza stones are interesting.', '…Fine. I brought a present. It’s a rock. Do you want it or not?',
    ['I’ll treasure it.', 'G-good. It’s quartz. It looks like snow. Merry Christmas.', 7], ['Did you pick it for me?', 'W-who else would I pick it for?! Just take it!', 5]],
  yuwanda: ['Merry Christmas. Snow, lamps, everyone in one place… it feels like a song.', 'What should I play for everyone tonight?',
    ['Something soft and warm.', 'Then stay close. The soft parts are easy to miss.', 6], ['Something everyone can sing.', 'Even Arthur? Now that I would love to hear.', 5]],
  vermonte: ['Merry Christmas. Today I am off duty. Almost.', 'Cookies have vanished from the table. Your first step?',
    ['Check Felix for crumbs.', 'Sound reasoning. There is also soot on the plate.', 6], ['Let it go. It’s Christmas.', 'A generous verdict. Case closed, for today.', 4]],
  aressaga: ['Merry Christmas! The fountain square is perfect for a party. I studied the angles.', 'Where would you put a second tree?',
    ['By the harbour.', 'Lights on the water. Excellent eye.', 0], ['At the Academy gate.', 'A welcome for anyone arriving late. I love it.', 0]],
  me: ['Merry Christmas! It’s my first one here, and I already feel at home.', 'What are you wishing for this year?',
    ['More days like this.', 'Me too. Let’s make sure we get them.', 0], ['Good exam results.', 'Ha! Tonight we celebrate. Tomorrow we study.', 0]],
};

// The tree and presents are painted into the Christmas map. These are its extra outlines.
const DIR = 'assets/images/xmas/';
const CUT = [[[907, 127], [933, 167], [993, 313], [1047, 333], [1047, 447], [773, 447], [773, 333], [824, 313], [880, 167]], [[1109, 651], [1149, 643], [1187, 616], [1240, 616], [1251, 693], [1171, 744], [1112, 727]], [[1260, 607], [1291, 607], [1304, 637], [1304, 687], [1253, 687], [1251, 637]]];
const BLOCK = [[[773, 363], [827, 327], [993, 327], [1047, 363], [1047, 433], [987, 460], [833, 460], [773, 433]], [[753, 533], [789, 527], [856, 620], [856, 667], [753, 593]], [[1096, 533], [1060, 523], [971, 633], [971, 669], [1093, 593]], [[1109, 693], [1193, 651], [1247, 660], [1247, 696], [1167, 741], [1109, 727]], [[1253, 660], [1304, 660], [1304, 688], [1253, 688]]];
const inside = (x, y, p) =>
  p.reduce((hit, [ax, ay], i) => {
    const [bx, by] = p[(i + 1) % p.length];
    return ay > y != by > y && x < ax + ((bx - ax) * (y - ay)) / (by - ay) ? !hit : hit;
  }, false);
const walk = shared.lm;
shared.lm = (x, y) => walk(x, y) && !(on() && BLOCK.some((p) => inside(x, y, p)));

const art = new Image();
art.src = DIR + 'lower-town.webp';
let dressed = false;
// Swap in the Christmas art. Walk-behind cutouts reuse the normal cutouts' shapes.
function dress() {
  const props = shared.lowerProps;
  if (!art.complete || !art.width || !props.every((p) => pics[p.key])) return;
  dressed = true;
  const cut = (key, x, y, w, h, shape) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    shape(g);
    g.globalCompositeOperation = 'source-in';
    g.drawImage(art, -x, -y);
    pics[key] = c;
    return { key, x, y };
  };
  const list = props.map((p, i) => {
    const old = pics[p.key];
    return cut('xmasCut' + i, p.x, p.y, old.width, old.height, (g) => g.drawImage(old, 0, 0));
  });
  CUT.forEach((pts, i) => {
    const xs = pts.map((p) => p[0]),
      ys = pts.map((p) => p[1]),
      x = Math.min(...xs),
      y = Math.min(...ys);
    list.push(
      cut('xmasNew' + i, x, y, Math.max(...xs) - x, Math.max(...ys) - y, (g) => {
        g.beginPath();
        pts.forEach((p) => g.lineTo(p[0] - x, p[1] - y));
        g.fill();
      }),
    );
  });
  props.splice(0, props.length, ...list);
  pics.lower = art;
}

let invited = false;
const step = shared.roamStep;
// roamStep runs last in update(), so this overrides every schedule for today.
shared.roamStep = () => {
  step();
  if (!on()) return;
  if (!dressed) dress();
  for (const id in shared.people)
    if (SEAT[id]) {
      const [x, y] = SEAT[id];
      Object.assign(shared.people[id], { area: 'lower', x, y, at: null, route: [], dir: [0, 0], t: 0, play: false });
    }
  if (!invited) {
    invited = true;
    shared.show('🎄 Merry Christmas!', 'Everyone is gathering in Lower Town to celebrate together. Today only!', [
      ['Join the party', () => { shared.resume(); shared.goLower(); }],
      ['Later', shared.resume],
    ]);
  }
};

// [their memory, their wish, the present they give back, the present they love]
const MORE = {
  arthur: ['Last year I solved puzzles alone until midnight. This is louder. I prefer it.', 'One more evening where nobody needs me to be quick.', 'cookie', 'snowglobe'],
  evelyn: ['I once read the same winter story to anyone who would listen. Even the cat.', 'That everyone gets at least one letter that makes them smile.', 'card', 'letter'],
  felix: ['I tried to bake gingerbread with a burner. The gingerbread did not survive.', 'Snow that glows. I’m working on it.', 'lantern', 'gingerbread'],
  sora: ['I found my first fossil on a Christmas walk. …Don’t make that face.', '…That people stay. Forget I said that.', 'jar', 'lantern'],
  yuwanda: ['My first song for an audience was a carol. My hands shook the whole time.', 'A night where the music does not have to end early.', 'bell', 'bell'],
  vermonte: ['I once spent Christmas solving who ate the pudding. It was the host.', 'A quiet year. Though I would miss the mysteries.', 'pudding', 'cocoa'],
  aressaga: ['I built a paper town with lit windows every winter.', 'A square that always feels like tonight.', 'wreath', 'scroll'],
  me: ['I don’t have a Christmas memory here yet. This is going to be the first.', 'That next year we are all here again.', 'gingerbread', 'cupcake'],
};
const LABEL = { cocoa: 'Hot cocoa', gingerbread: 'Gingerbread', letter: 'Sealed letter', snowglobe: 'Snow globe',
  lantern: 'Lantern', bell: 'Golden bell', scroll: 'Ribbon scroll', cupcake: 'Cupcake',
  cookie: 'Star cookie', card: 'Christmas card', jar: 'Treasure jar', pudding: 'Pudding', wreath: 'Wreath' };
const OFFER = ['cocoa', 'gingerbread', 'letter', 'snowglobe', 'lantern', 'bell', 'scroll', 'cupcake'];
const picture = (n, size) => {
  const i = new Image();
  i.src = DIR + n + '.webp';
  i.alt = LABEL[n];
  i.style.cssText = `width:${size}px;height:${size}px;object-fit:contain;position:static;display:block;margin:auto`;
  return i;
};

const interact = shared.interact;
shared.interact = (id) => {
  if (!on() || shared.S.area != 'lower' || !TALK[id]) return interact(id);
  const [hello, ask, ...answers] = TALK[id],
    [memory, wish, back, love] = MORE[id],
    name = NPC[id]?.name || characterName(id);
  if (id == 'sora') shared.sx('shy');
  if (id == 'vermonte') shared.vface('calm');
  if (id == 'yuwanda') shared.yface('happy');
  // Same bottom bubble as a normal conversation.
  const say = (text, btns) => {
    shared.$('modal').classList.add('talk');
    shared.show(name, text, btns, shared.pf(id));
  };
  // Stored with the save, so each character swaps only once.
  const swapped = () => (shared.S.xmasGifts ||= {});
  const more = ['Talk about something else', () => menu('What else shall we talk about?')];
  const exchange = () => {
    if (swapped()[id]) return say('We already swapped presents. I’m keeping yours close.', [more]);
    say('A present exchange? Alright. What did you bring for me?', [more]);
    const row = document.createElement('div');
    row.className = 'xmas-gift';
    row.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:6px;width:100%;grid-column:1/-1';
    for (const n of OFFER) {
      const b = document.createElement('button');
      b.title = LABEL[n];
      b.append(picture(n, 30), LABEL[n]);
      b.style.cssText = 'font-size:12px;padding:4px;margin:0';
      b.onclick = () => {
        const bonus = NPC[id] ? mood(id, n == love ? 12 : 6) : '';
        swapped()[id] = back;
        say(
          (n == love ? `A ${LABEL[n].toLowerCase()}! How did you know? I love it.` : `A ${LABEL[n].toLowerCase()} for me? Thank you.`) +
            `\n\nAnd this is for you: ${LABEL[back]}. Merry Christmas.` + (bonus ? '\n\n' + bonus : ''),
          [['Thank you!', () => menu('I’m glad you like it.')]],
        );
        const got = document.createElement('div');
        got.className = 'xmas-gift';
        got.append(picture(back, 56));
        shared.$('box').querySelector('p').after(got);
      };
      row.append(b);
    }
    shared.$('box').querySelector('p').after(row);
  };
  const menu = (text) =>
    say(text, [
      ['🎄 Under the tree', () => say(ask, [...answers.map((a) => [a[0], () => say(a[1], [more])]), more])],
      ['❄️ A Christmas memory', () => say(memory, [more])],
      ['⭐ Your Christmas wish', () => say(wish, [more])],
      ['🎁 Exchange presents', exchange],
      ['Normal chat', () => interact(id)],
      ['Goodbye', shared.resume],
    ]);
  menu(hello);
};
