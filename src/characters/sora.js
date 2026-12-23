import { shared } from '../core/shared.js';
import { TEXT } from '../data/uiText.js';
import { PATH } from '../world/mapLayout.js';
import { pics } from '../core/state.js';
import { tinted } from '../render/sprites.js';
import { THINGS } from '../data/readableObjects.js';
import { gainXp, mood } from './affectionAndTalk.js';
import { QUIZ } from '../data/quizzes.js';
import { ask } from '../learning/quizSystem.js';
import { NPC } from '../data/characters.js';
import { CONVO } from '../data/conversations.js';

shared.soraIdle = soraIdle;
shared.sqList = sqList;
shared.inv = inv;
shared.getGranite = getGranite;
shared.getQuartz = getQuartz;
shared.getLimestone = getLimestone;
shared.sqBtn = sqBtn;

// Sora: geologist. Quest, tasks, idle every 3 minutes, and expression portraits.
TEXT.heroNames.sora = 'Sora, Geologist';
TEXT.heroDesc.sora =
  'A prickly geologist who talks to rocks more than to people. Interrupt her and you will see her glare.';
PATH.hall.sora = [890, 610];
const IDLE_EVERY = 180;
const POSES = ['book', 'zzz', 'think', 'aura', 'planet'];
const SI = { timer: 0, act: false, t: 0, pose: 'book' };
shared.SI = SI;
function soraIdle(dt) {
  if (shared.S.hero != 'sora' && !shared.people.sora) return;
  const mv =
    shared.S.hero == 'sora'
      ? shared.path.length > 0
      : !!(shared.people.sora.dir[0] || shared.people.sora.dir[1]);
  if (SI.act) {
    if (mv) {
      SI.act = false;
      SI.timer = 0;
    } else {
      SI.t += dt;
      if (SI.t >= 9) {
        SI.act = false;
        SI.timer = 0;
      }
    }
  } else {
    SI.timer += dt;
    if (SI.timer >= IDLE_EVERY && !mv) {
      SI.act = true;
      SI.t = 0;
      SI.pose = POSES[(Math.random() * POSES.length) | 0];
    }
  }
}
const soraImg = () => (SI.t < 3 ? pics.sora.idle[((SI.t * 6) | 0) % 8] : pics.sora.pose[SI.pose]);
shared.soraImg = soraImg;
const sx = (k) => {
  pics.sora.cur = k == 'calm' ? pics.sora.portrait : pics.sora.exp[k];
};
shared.sx = sx;
const pf = (id) => pics[id].cur || pics[id].portrait;
shared.pf = pf;
export function buildSora(raw) {
  const P = pics.sora,
    T = (k) => tinted(raw['sora_' + k]);
  P.sides = 6;
  P.portrait.cls = 'calm';
  P.side4 = T('side4');
  P.side5 = T('side5');
  P.dnW = [0, 1, 2, 3, 4].map((i) => T('f' + i));
  P.upW = [0, 1, 2, 3, 4].map((i) => T('b' + i));
  P.idle = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => T('i' + i));
  P.pose = {};
  for (const k of POSES) {
    P.pose[k] = T('p_' + k);
    P.pose[k].sc = 0.49;
  }
  P.exp = {};
  for (const k of ['angry', 'grumpy', 'shy']) {
    const c = k == 'shy' ? tinted(P.portrait) : T('x_' + k);
    c.ex = false;
    c.cls = k;
    P.exp[k] = c;
  }
}
const LT = () =>
  THINGS.filter((t) => (t.area || 'hall') == (shared.S.area || 'hall') && (!t.when || t.when()));
shared.LT = LT;
// ---- Quest: Stones of the Academy
const SAMPLES = {
  granite: [
    'Granite chip',
    'Granite cooled slowly deep underground, so its crystals grew large enough to see.',
  ],
  quartz: ['Quartz crystal', 'Quartz is a hard, glassy crystal. It grows in six-sided columns.'],
  limestone: [
    'Fossil limestone',
    'Limestone is built from ancient shells and coral. A weak acid makes it fizz.',
  ],
};
const SQG = [
  'Talk to Sora about her survey',
  'Find 3 rock samples (granite, quartz, limestone)',
  'Show the samples to Sora',
  'Ask Arthur to measure the quartz',
  'Ask Felix to fizz-test the limestone',
  'Report back to Sora',
  'Complete',
];
const sqGoal = () => (shared.S.sq.s < 6 ? '\n✦ ' + SQG[shared.S.sq.s] : '');
shared.sqGoal = sqGoal;
function sqList() {
  const q = shared.S.sq,
    h = shared.S.hero == 'sora',
    n = Object.keys(q.got).length,
    t = [
      ['Talk to Sora', 1],
      ['Find 3 samples (' + n + '/3)', 2],
      ['Show the samples to Sora', 3],
      ['Ask Arthur to measure the quartz', 4],
      ['Ask Felix to fizz-test the limestone', 5],
      ['Report back to Sora', 6],
    ].filter((x) => !(h && (x[1] == 1 || x[1] == 3 || x[1] == 6)));
  const d = shared.el('div', 'qs', t.map((x) => (q.s >= x[1] ? '☑ ' : '☐ ') + x[0]).join('\n'));
  return d;
}
function inv() {
  const q = shared.S.sq,
    l = [];
  if (shared.S.step == 4) l.push('Academy Crest');
  if (q.s == 6) l.push('Sora’s Geode');
  else Object.keys(q.got).forEach((k) => l.push(SAMPLES[k][0]));
  return l.join(', ') || 'empty';
}
function getSample(k) {
  const q = shared.S.sq,
    h = shared.S.hero == 'sora';
  q.got[k] = 1;
  shared.addItem(k);
  const n = Object.keys(q.got).length;
  let t = SAMPLES[k][1] + '\n\nSamples: ' + n + '/3' + gainXp(5);
  shared.S.xp += 0;
  if (n == 3) {
    q.s = h ? 3 : 2;
    t += '\nAll three found! ' + (h ? 'Take the quartz to Arthur.' : 'Take them to Sora.');
  }
  shared.show(SAMPLES[k][0], t, [['Pocket it', shared.resume]]);
}
function getGranite() {
  getSample('granite');
}
function getQuartz() {
  getSample('quartz');
}
function getLimestone() {
  getSample('limestone');
}
THINGS.push(
  {
    n: 'Granite chip',
    x: 530,
    y: 382,
    verb: 'Collect: ',
    action: 'getGranite',
    when: () => shared.S.sq.s == 1 && !shared.S.sq.got.granite,
  },
  {
    n: 'Quartz crystal',
    x: 1200,
    y: 440,
    verb: 'Collect: ',
    action: 'getQuartz',
    when: () => shared.S.sq.s == 1 && !shared.S.sq.got.quartz,
  },
  {
    n: 'Fossil limestone',
    x: 250,
    y: 756,
    verb: 'Collect: ',
    action: 'getLimestone',
    when: () => shared.S.sq.s == 1 && !shared.S.sq.got.limestone,
  },
);
function sqBtn(id) {
  const q = shared.S.sq;
  if (id == 'sora' && q.s == 0) return ['Ask about her survey (quest)', sqStart];
  if (id == 'sora' && q.s == 2) return ['Show the rock samples (quest)', sqIdentify];
  if (id == 'sora' && q.s == 5) return ['Report the results (quest)', sqFinish];
  if (id == 'arthur' && q.s == 3)
    return ['Measure the quartz (Sora’s quest)', () => sqAsk('arthur')];
  if (id == 'felix' && q.s == 4)
    return ['Fizz-test the limestone (Sora’s quest)', () => sqAsk('felix')];
  return null;
}
function sqStart() {
  sx('grumpy');
  shared.show(
    'Sora, Geology',
    'Tch… fine. I’m cataloguing the stone this academy is built on, and I’m short three samples.\n\nGranite near the west library, a quartz crystal in the east classroom, and fossil limestone in the reading nook. Look for the ✦. And don’t drop anything!',
    [
      [
        'I’ll find them',
        () => {
          shared.S.sq.s = 1;
          shared.resume();
        },
      ],
    ],
    pf('sora'),
  );
}
function sqIdentify() {
  const it = QUIZ.sora.quest;
  ask('sora', it, {
    head: 'Geology · Quest',
    right: () => {
      shared.S.sq.s = 3;
      sx('shy');
      shared.show(
        'Correct!',
        it.hint +
          '\n\nSora: “…Not bad. Now take the quartz to Arthur. He can measure it.”' +
          gainXp(20) +
          '\n' +
          mood('sora', 8),
        [['Continue', shared.resume]],
        pf('sora'),
      );
    },
  });
}
function sqAsk(id) {
  const it = QUIZ[id].sq;
  ask(id, it, {
    head: NPC[id].role + ' · Sora’s Quest',
    right: () => {
      const a = id == 'arthur';
      shared.S.sq.s = a ? 4 : 5;
      gainXp(15);
      if (!a && shared.S.hero == 'sora') return sqFinish();
      shared.show(
        'Correct!',
        it.hint +
          '\n\n' +
          (a
            ? 'Next: ask Felix to fizz-test the limestone.'
            : 'Done! Return to Sora with the results.'),
        [['Continue', shared.resume]],
        pf(id),
      );
    },
  });
}
function sqFinish() {
  shared.S.sq.s = 6;
  shared.S.xp += 60;
  ['granite', 'quartz', 'limestone'].forEach((k) => shared.removeItem(k));
  shared.addItem('geode');
  const h = shared.S.hero == 'sora';
  sx('shy');
  shared.show(
    'Quest complete!',
    (h
      ? 'You finished the survey.'
      : 'Sora: “…Fine. The survey is complete. Here, take this geode. It’s not like I like you or anything.”') +
      '\n\nYou received Sora’s Geode! +60 XP' +
      gainXp(0) +
      (h ? '' : '\n' + mood('sora', 15)),
    [['Continue', shared.resume]],
    h ? undefined : pf('sora'),
  );
}
// ---- Conversations and quizzes
const SO_SECRET = {
  say: 'Do you think that’s sad?',
  choices: [
    { t: 'No. I’ll listen too.', d: 5, r: '…Then listen. This one is 300 million years old.' },
    { t: 'A little lonely.', d: 1, r: 'Maybe. But rocks are loyal.' },
  ],
};
CONVO.sora = [
  {
    id: 'rocks',
    title: 'Three kinds of rock',
    min: -100,
    start: {
      say: 'Do you even know the difference between igneous, sedimentary and metamorphic rock?',
      choices: [
        {
          t: 'Magma, layers, and heat plus pressure.',
          d: 5,
          r: 'Tch… correct. Don’t let it go to your head.',
        },
        { t: 'Rocks are just… rocks?', d: -5, r: 'JUST rocks?! Get out. …Not literally. Sit.' },
        { t: 'No. Could you teach me?', d: 2, r: 'Hmph. Fine. But no talking while I explain.' },
      ],
    },
  },
  {
    id: 'hammer',
    title: 'The hammer',
    min: 0,
    start: {
      say: 'Don’t touch my hammer. Do you know why geologists tap rocks?',
      choices: [
        {
          t: 'To see the fresh surface inside.',
          d: 4,
          r: 'Exactly. Weathered rock lies. The inside tells the truth.',
        },
        { t: 'To break them for fun?', d: -4, r: 'FUN?! This is science!' },
        { t: 'To listen to them ring?', d: 2, r: '…Weirdly close. A solid rock does ring.' },
      ],
    },
  },
  {
    id: 'volcano',
    title: 'Volcanoes',
    min: 10,
    start: {
      say: 'Obsidian is volcanic glass. Magma cooled so fast it never grew crystals. Pretty, right?',
      choices: [
        { t: 'Very. Like frozen lightning.', d: 5, r: '…Frozen lightning. I’m stealing that.' },
        { t: 'Is it dangerous?', d: 1, r: 'The edges. Not the rock’s fault.' },
        {
          t: 'It looks like plain black glass.',
          d: -3,
          r: 'Plain?! Obsidian can cut sharper than a surgeon’s scalpel.',
        },
      ],
    },
  },
  {
    id: 'fossil',
    title: 'Fossils',
    min: 25,
    start: {
      say: 'This fossil is a shell from an ancient sea. The sea is gone, but the shell stayed. Strange, isn’t it?',
      choices: [
        { t: 'Stone keeps memories.', d: 6, r: '…Yes. That. Exactly that.' },
        { t: 'How old is it?', d: 3, r: 'About 300 million years. Show some respect.' },
        { t: 'It’s just an old seashell.', d: -5, r: 'Old seashell?! Unbelievable.' },
      ],
    },
  },
  {
    id: 'secret',
    title: 'Why she talks to rocks',
    min: 45,
    start: {
      say: 'I talk to rocks because they never interrupt me. …Is that sad?',
      choices: [
        {
          t: 'Not sad. I’ll listen too.',
          d: 8,
          r: '…Then listen. This one is 300 million years old.',
        },
        { t: 'A little lonely.', d: 1, r: 'Maybe. But rocks are loyal.', next: SO_SECRET },
        { t: 'Yes, that’s weird.', d: -8, r: '…Right. Forget I said it.' },
      ],
    },
  },
  {
    id: 'apology',
    title: 'Clearing the air',
    min: -100,
    repair: true,
    start: {
      say: 'I… might have yelled. Again. You keep interrupting my work and I keep snapping. Annoying.',
      choices: [
        {
          t: 'I’m sorry I startled you.',
          d: 8,
          r: '…Tch. Apology accepted. Don’t sneak up on me.',
        },
        { t: 'You do yell a lot.', d: -4, r: 'Say that again and I’ll test the hammer on you.' },
        {
          t: 'Let’s start over. Hi, I’m glad to meet you.',
          d: 7,
          r: '…Hello. Fine. A fresh layer.',
        },
      ],
    },
  },
];
QUIZ.sora = {
  quest: {
    q: 'Which rock forms when magma cools slowly deep underground?',
    o: ['Granite', 'Limestone', 'Slate'],
    a: 0,
    hint: 'Granite cools slowly underground, so its crystals grow large.',
  },
  bank: [
    {
      q: 'Which rock type forms from cooled magma or lava?',
      o: ['Sedimentary', 'Igneous', 'Metamorphic', 'Organic'],
      a: 1,
      hint: 'Igneous means “from fire”.',
    },
    {
      q: 'Which rock type is formed in layers of sediment?',
      o: ['Igneous', 'Sedimentary', 'Metamorphic', 'Volcanic'],
      a: 1,
      hint: 'Sediment piles up and hardens into sedimentary rock.',
    },
    {
      q: 'Limestone heated and squeezed deeply becomes…',
      o: ['Granite', 'Marble', 'Obsidian', 'Sandstone'],
      a: 1,
      hint: 'Metamorphic: limestone becomes marble.',
    },
    {
      q: 'What is a fossil?',
      o: ['A crystal', 'A preserved trace of ancient life', 'A volcanic rock', 'A mineral vein'],
      a: 1,
      hint: 'Fossils preserve shells, bones and plants in stone.',
    },
    {
      q: 'On the Mohs scale, which mineral is hardest?',
      o: ['Talc', 'Quartz', 'Diamond', 'Calcite'],
      a: 2,
      hint: 'Diamond scores 10, the maximum.',
    },
    {
      q: 'What is the hot liquid rock below the surface called?',
      o: ['Lava', 'Magma', 'Ash', 'Basalt'],
      a: 1,
      hint: 'Underground it is magma; at the surface it is lava.',
    },
    {
      q: 'What layer of Earth do we live on?',
      o: ['Mantle', 'Core', 'Crust', 'Atmosphere'],
      a: 2,
      hint: 'The crust is Earth’s thin outer shell.',
    },
    {
      q: 'Which force slowly wears rocks into sand?',
      o: ['Weathering', 'Magnetism', 'Gravity only', 'Condensation'],
      a: 0,
      hint: 'Wind, water and ice break rocks down: weathering.',
    },
    {
      q: 'Which gas fizzes out when acid meets limestone?',
      o: ['Oxygen', 'Carbon dioxide', 'Helium', 'Hydrogen'],
      a: 1,
      hint: 'Carbonate rocks release carbon dioxide.',
    },
    {
      q: 'Tectonic plates are pieces of…',
      o: ['The crust and upper mantle', 'The core', 'The ocean', 'The atmosphere'],
      a: 0,
      hint: 'They slowly move and cause earthquakes and mountains.',
    },
  ],
};
QUIZ.arthur.sq = {
  q: 'The quartz crystal has a hexagonal base with 6 sides of 2 cm each. What is the perimeter?',
  o: ['8 cm', '12 cm', '16 cm'],
  a: 1,
  hint: '6 sides × 2 cm = 12 cm.',
};
QUIZ.felix.sq = {
  q: 'We drip vinegar, a weak acid, on the limestone and it fizzes. Which gas is bubbling out?',
  o: ['Oxygen', 'Carbon dioxide', 'Helium'],
  a: 1,
  hint: 'Limestone contains carbonate. Acid releases carbon dioxide.',
};
