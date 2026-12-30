// Christmas party in Lower Town. Live on 25 December 2026 only (device date); afterwards it can be
// replayed from Pause > Archive Event. Add ?xmas=1 to the URL to preview.
import { shared } from '../core/shared.js';
import { THINGS } from '../data/readableObjects.js';
import { story, memories, hasMemory } from '../ui/memories.js';
import { pics } from '../core/state.js';
import { NPC } from '../data/characters.js';
import { characterName } from '../render/drawScene.js';
import { mood } from '../characters/affectionAndTalk.js';
import { panel } from '../ui/characterPanels.js';

export const eventOn = () => on();
// Replay from the archive lasts for this session only; it is never written to the save.
let replay = false,
  replayGifts = {};
const preview = () => /[?&]xmas=1/.test(location.search);
const live = () => new Date().toDateString() == new Date(2026, 11, 25).toDateString();
const ended = () => new Date() >= new Date(2026, 11, 26);
const on = () => replay || preview() || live();
// Pohon Natal: tekan F. Setelah tamat, membuka Memories (ada Replay).
shared.xmasStory = () => (hasMemory() ? memories() : story());
THINGS.push({ n: 'Christmas Memories', x: 1097, y: 575, r: 85, area: 'lower', action: 'xmasStory', verb: 'Open: ', when: on });

// Where everyone stands, around the tree on the plaza.
const SEAT = {
  me: [1080, 832], arthur: [850, 640], evelyn: [1300, 632], felix: [720, 760], sora: [1280, 832], yuwanda: [1778, 1192], vermonte: [1470, 640], aressaga: [1310, 1000],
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
  yuwanda: ['Merry Christmas. You found me. The harbour is quiet enough to hear the water keep time.', 'What should I play for everyone tonight?',
    ['Something soft and warm.', 'Then stay close. The soft parts are easy to miss.', 6], ['Something everyone can sing.', 'Even Arthur? Now that I would love to hear.', 5]],
  vermonte: ['Merry Christmas. Today I am off duty. Almost.', 'Cookies have vanished from the table. Your first step?',
    ['Check Felix for crumbs.', 'Sound reasoning. There is also soot on the plate.', 6], ['Let it go. It’s Christmas.', 'A generous verdict. Case closed, for today.', 4]],
  aressaga: ['Merry Christmas! The fountain square is perfect for a party. I studied the angles.', 'Where would you put a second tree?',
    ['By the harbour.', 'Lights on the water. Excellent eye.', 0], ['At the Academy gate.', 'A welcome for anyone arriving late. I love it.', 0]],
  me: ['Merry Christmas! It’s my first one here, and I already feel at home.', 'What are you wishing for this year?',
    ['More days like this.', 'Me too. Let’s make sure we get them.', 0], ['Good exam results.', 'Ha! Tonight we celebrate. Tomorrow we study.', 0]],
};

// The tree and presents are painted into the Christmas map. These are its extra outlines.
const DIR = 'assets/events/christmas/';
const CUT = [[[1094, 152], [1122, 194], [1137, 242], [1172, 312], [1198, 384], [1210, 441], [1198, 493], [1142, 502], [1038, 502], [990, 485], [981, 441], [1004, 377], [1028, 312], [1063, 239], [1070, 194]], [[1340, 782], [1385, 774], [1430, 744], [1499, 749], [1502, 848], [1416, 900], [1336, 879]], [[1530, 729], [1556, 729], [1575, 775], [1575, 834], [1516, 834], [1516, 775]]];
const BLOCK = [[[990, 441], [1038, 402], [1156, 402], [1208, 441], [1253, 453], [1253, 511], [1194, 550], [1004, 550], [945, 511], [945, 453]], [[912, 654], [952, 644], [1047, 762], [1047, 810], [912, 727]], [[1319, 654], [1277, 644], [1177, 762], [1177, 810], [1319, 727]], [[1336, 834], [1437, 793], [1502, 800], [1502, 852], [1416, 900], [1336, 879]], [[1518, 800], [1573, 800], [1573, 836], [1518, 836]]];
const inside = (x, y, p) =>
  p.reduce((hit, [ax, ay], i) => {
    const [bx, by] = p[(i + 1) % p.length];
    return ay > y != by > y && x < ax + ((bx - ax) * (y - ay)) / (by - ay) ? !hit : hit;
  }, false);
const walk = shared.lm;
shared.lm = (x, y) => walk(x, y) && !(on() && BLOCK.some((p) => inside(x, y, p)));

const art = new Image();
art.src = DIR + 'lower-town.webp';
let festive = null, // Christmas map art, built once
  normal = null; // the everyday map, kept while the Christmas one is showing
// Swap in the Christmas art. Walk-behind cutouts reuse the normal cutouts' shapes.
function dress() {
  const props = shared.lowerProps;
  if (!art.complete || !art.width || !props.every((p) => pics[p.key])) return;
  normal = { lower: pics.lower, props: [...props] };
  if (festive) return show(festive);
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
  festive = { lower: art, props: list };
  show(festive);
}
function show(look) {
  shared.lowerProps.splice(0, shared.lowerProps.length, ...look.props);
  pics.lower = look.lower;
}

// Where everyone was before the party, so they can go back when it ends.
let before = null;
function packUp() {
  if (normal) {
    show(normal);
    normal = null;
  }
  if (before?.people == shared.people)
    for (const [id, was] of Object.entries(before.spots)) {
      const p = shared.people[id];
      for (const k in p) delete p[k];
      Object.assign(p, was);
    }
  before = null;
}

let invited = false;
const step = shared.roamStep;
// roamStep runs last in update(), so this overrides every schedule for today.
shared.roamStep = () => {
  step();
  if (!on()) return packUp();
  if (!normal) dress();
  if (before?.people != shared.people)
    before = { people: shared.people, spots: Object.fromEntries(Object.entries(shared.people).map(([id, p]) => [id, { ...p }])) };
  for (const id in shared.people)
    if (SEAT[id]) {
      const [x, y] = SEAT[id];
      Object.assign(shared.people[id], { area: 'lower', x, y, at: null, route: [], dir: [0, 0], t: 0, play: false });
    }
  if (!invited) {
    invited = true;
    shared.show('🎄 Merry Christmas!', 'Everyone is gathering in Lower Town to celebrate together. Today only! Afterwards, find it in Pause → Archive Event.', [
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
// Extra chat: [another greeting, Christmas food, about a friend, tonight's plan]
const EXTRA = {
  arthur: ['You’re back. I have now counted the presents too.', 'I like gingerbread. Each one is nearly the same shape. Nearly. It bothers me, then I eat it.', 'Evelyn gave me a card with no numbers in it. I have read it four times anyway.', 'I’ll stay until the last lamp goes out. Somebody should count them.'],
  evelyn: ['Oh, good, it’s you! My fingers are freezing but my pen isn’t.', 'Pudding! Mostly because of the word. Say it slowly. Pud-ding. Lovely.', 'Sora pretended not to want a card. Then she asked whether hers had a rock on it.', 'I’m collecting one sentence from everyone for a Christmas story. Will you give me yours?'],
  felix: ['Perfect timing! Nothing has exploded for eleven whole minutes.', 'Hot cocoa is just delicious chemistry. I added cinnamon. And a second cinnamon.', 'Vermonte keeps watching my pockets. There is only one sparkler in there. Or five.', 'Midnight finale! Small, safe and green. Two of those are promises.'],
  sora: ['You again? …The bench next to me is not saved. It just happens to be empty.', 'The star cookie. It’s hard, like a good sample. That is a compliment.', 'Felix wanted to put glitter on my quartz. He will not be doing that twice.', 'I’m going to look at the snow. You can come. If you’re quiet.'],
  yuwanda: ['I saved you a place by the rail. The music carries better from here.', 'Something warm in both hands. My fingers need them before I play.', 'Arthur asked how many notes are in my carol. I told him to listen and find out.', 'When the lamps reach the water, I’ll play. Come and stand with me.'],
  vermonte: ['Ah, a witness. Where were you when the last cupcake disappeared?', 'Fruit cake. Nobody else takes it, so there is never a dispute.', 'Aressaga measured the tree twice. Suspicious? No. Merely thorough.', 'One patrol round the harbour, then I will sit down. That is the official plan.'],
  aressaga: ['Have you seen how the roofs hold the snow? Every one a little differently.', 'A gingerbread house, naturally. Though I keep redesigning the roof before I eat it.', 'Yuwanda chose the harbour. Water carries sound beautifully; she knew that.', 'I want to see the whole square from the top stairs after dark.'],
  me: ['Hi again! I still can’t believe how bright everything is.', 'Cupcakes. I may have had three. Don’t tell Vermonte.', 'Everyone has been so kind. Even Sora, in her own way.', 'I’m going to walk the whole town and look at every light.'],
};
const LABEL = { cocoa: 'Hot cocoa', gingerbread: 'Gingerbread', letter: 'Sealed letter', snowglobe: 'Snow globe',
  lantern: 'Lantern', bell: 'Golden bell', scroll: 'Ribbon scroll', cupcake: 'Cupcake',
  cookie: 'Star cookie', card: 'Christmas card', jar: 'Treasure jar', pudding: 'Pudding', wreath: 'Wreath' };
const OFFER = ['cocoa', 'gingerbread', 'letter', 'snowglobe', 'lantern', 'bell', 'scroll', 'cupcake'];
const picture = (n, size) => {
  const i = new Image();
  i.src = DIR + 'items/' + n + '.webp';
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
  if (id == 'evelyn') shared.eface('smile');
  // Same bottom bubble as a normal conversation.
  const say = (text, btns) => {
    shared.$('modal').classList.add('talk');
    shared.show(name, text, btns, shared.pf(id));
  };
  // Each character swaps once per save, or once per archive replay.
  const saved = () => (shared.S.xmasGifts ||= {}),
    swapped = () => (replay ? replayGifts : saved());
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
        // Affection only counts the first time, so replays cannot farm it.
        const bonus = NPC[id] && !saved()[id] ? mood(id, n == love ? 12 : 6) : '';
        saved()[id] = swapped()[id] = back;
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
  const menu = (text) => {
    say(text, [
      ['🎄 Under the tree', () => say(ask, [...answers.map((a) => [a[0], () => say(a[1], [more])]), more])],
      ['❄️ A Christmas memory', () => say(memory, [more])],
      ['⭐ Your Christmas wish', () => say(wish, [more])],
      ['🍪 Christmas treats', () => say(EXTRA[id][1], [more])],
      ['💬 About the others', () => say(EXTRA[id][2], [more])],
      ['🌙 Plans for tonight', () => say(EXTRA[id][3], [more])],
      ['🎁 Exchange presents', exchange],
      ['Normal chat', () => interact(id)],
      ['Goodbye', shared.resume],
    ]);
    shared.$('box').classList.add('xmas-menu');
  };
  menu(Math.random() < 0.5 ? hello : EXTRA[id][0]);
};

// Archive Event menu.
function playAgain() {
  replay = true;
  replayGifts = {};
  invited = true; // no invitation pop-up, the player just chose to go
  shared.resume();
  shared.goLower();
}
function endReplay() {
  replay = false;
  shared.resume();
}
shared.eventArchive = () =>
  panel(
    'Archive Event',
    (b) => {
      if (!ended() && !replay) return b.append(shared.el('p', 'sub', 'No finished events yet.'));
      b.append(
        shared.el('strong', '', '🎄 Christmas 2026'),
        shared.el('p', 'sub', replay ? 'You are replaying this event now.' : 'Ended on 25 December. Play it again any time.'),
      );
    },
    [
      ...(replay ? [['End replay', endReplay]] : ended() ? [['Play event again', playAgain]] : []),
      ['Back', shared.pause],
    ],
  );
// Going back to the title screen also ends a replay.
const toTitle = shared.menu;
shared.menu = () => {
  replay = false;
  toTitle();
};
