import { shared } from '../core/shared.js';
import { STAGES, STEPS } from '../data/story.js';
import { NPC } from '../data/characters.js';
import { CONVO } from '../data/conversations.js';
import { NPCS } from '../data/npcs.js';
import { TEXT } from '../data/uiText.js';
import { characterName } from '../render/drawScene.js';

shared.interact = interact;

// Affection + conversation system.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const shuffle = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const stageIdx = (n) => STAGES.reduce((k, s, i) => (n >= s[0] ? i : k), 0);
export const stage = (n) => STAGES[stageIdx(n)][1];
export const bondLv = (n) => Math.max(0, stageIdx(n) - 3);
export const signed = (n) => (n > 0 ? '+' : '') + n;

// Change affection and return a feedback line, e.g. "♥ Arthur +4"
export function mood(id, d) {
  const n = NPC[id],
    a = shared.S.friend[id],
    s0 = stageIdx(a);
  shared.S.friend[id] = clamp(a + d, -100, 100);
  const got = shared.S.friend[id] - a;
  if (!got) return '';
  let t = (got > 0 ? '♥ ' : '▼ ') + n.name + ' ' + (got > 0 ? '+' : '−') + Math.abs(got);
  const s1 = stageIdx(shared.S.friend[id]);
  if (s1 != s0)
    t += '\n' + (s1 > s0 ? '★ Bond improved: ' : '▼ Bond dropped: ') + stage(shared.S.friend[id]);
  return t;
}
export function gainXp(n) {
  const a = 1 + ((shared.S.xp / 100) | 0);
  shared.S.xp += n;
  shared.S.coins = (shared.S.coins || 0) + n;
  const b = 1 + ((shared.S.xp / 100) | 0);
  return b > a ? '\n★ Level up! You are now level ' + b + '.' : '';
}
export function advance(id) {
  shared.S.step++;
  gainXp(25);
  mood(id, 15);
  if (shared.S.step == 4) {
    shared.S.xp += 100;
    shared.addItem('crest');
  }
}

// Yuwanda's expression when the player walks up, based on affection.
const yuwandaGreetingFace = (a) =>
  a <= -25
    ? 'furious'
    : a <= -10
      ? 'disappointed'
      : a >= 80
        ? 'loving'
        : a >= 60
          ? 'shy'
          : a >= 40
            ? 'happy'
            : null;
// Yuwanda's expression after the player answers, based on the affection change.
const yuwandaReplyFace = (id, d) =>
  d <= -5
    ? 'furious'
    : d < 0
      ? 'disappointed'
      : d >= 8
        ? shared.S.friend[id] >= 45
          ? 'loving'
          : 'shy'
        : d >= 4
          ? 'happy'
          : null;

// Evelyn's expression when the player walks up, and after an answer.
const evelynGreetingFace = (a) =>
  a <= -25 ? 'grumpy' : a <= -10 ? 'aloof' : a >= 80 ? 'love' : a >= 55 ? 'smile' : null;
const evelynReplyFace = (d) =>
  d <= -8 ? 'cry' : d <= -5 ? 'angry' : d <= -3 ? 'grumpy' : d < 0 ? 'sad' : d >= 8 ? 'love' : d >= 4 ? 'smile' : null;

const greeting = (id) => {
  const n = NPC[id],
    a = shared.S.friend[id];
  return a <= -10 ? n.cold : n.talk[a < 25 ? 0 : a < 55 ? 1 : 2];
};

// Topics available right now: upset characters only offer "repair" topics.
function topics(id) {
  const a = shared.S.friend[id],
    low = a <= -10,
    done = shared.S.convo[id] || {};
  return (CONVO[NPCS[id]?.dialogue || id] || []).filter(
    (c) => !!c.repair == low && a >= c.min && (c.repair ? done[c.id] != shared.S.day : !done[c.id]),
  );
}

export function talk(id) {
  const n = NPC[id];
  if (shared.S.talked[id] != shared.S.day) {
    shared.S.talked[id] = shared.S.day;
    if (shared.S.friend[id] > -10) mood(id, 2);
  }
  let line = greeting(id),
    b = [];
  const q = STEPS[shared.S.step] == id && shared.ch1Ready();
  if (q && shared.S.step == 0) {
    line = 'You’re the new one! You have the look. Like someone counting doors.\n\n' + TEXT.questIntro;
    b.push([
      'I’d love to help',
      () => {
        advance(id);
        shared.resume();
      },
    ]);
  } else {
    if (q) b.push(['Help out (quest)', () => shared.questAsk(id)]);
    b.push([shared.S.friend[id] <= -10 ? 'Try to make peace' : 'Chat', () => chat(id)]);
    if (shared.S.friend[id] > -25) {
      b.push(['Learn: ' + shared.learnLabel(id), () => shared.learnEntry(id)]);
      b.push(['Quick quiz', () => shared.studyStart(id)]);
      if (id != 'vermonte' && shared.giftables().length)
        b.push(['Give a gift', () => shared.giftMenu(id)]);
    }
  }
  const cb = shared.ch1Btn(id);
  if (cb) b.unshift(cb);
  const sb = shared.sqBtn(id);
  if (sb) b.unshift(sb);
  b.push(['Profile', () => shared.profile(id, () => talk(id))], ['Goodbye', shared.resume]);
  shared.show(n.name + ', ' + n.role + ' · ' + stage(shared.S.friend[id]), line, b, shared.pf(id));
}

function interact(id) {
  if (NPC[id]) {
    if (id == 'sora') {
      shared.SI.act = false;
      shared.SI.timer = 0;
      const a = shared.S.friend.sora;
      shared.sx(a < 25 ? 'angry' : a < 55 ? 'grumpy' : 'shy');
    }
    if (id == 'vermonte')
      shared.vface(
        shared.S.friend[id] <= -10 ? 'grumpy' : shared.S.friend[id] >= 20 ? 'calm' : null,
      );
    if (id == 'yuwanda') shared.yface(yuwandaGreetingFace(shared.S.friend[id]));
    if (id == 'evelyn') shared.eface(evelynGreetingFace(shared.S.friend[id]));
    // Her performance has its own conversation, unless she is upset with the player.
    if (id == 'yuwanda' && shared.people.yuwanda?.play && shared.S.friend.yuwanda > -10)
      return shared.violinTalk();
    return talk(id);
  }
  const line =
    id == 'me'
      ? 'Hi! I’m the new student. I’m still figuring out my place here. Thanks for stopping by.'
      : 'Hello! I’m Aressaga, the academy’s architect. I’m always happy to talk about the school’s design.';
  shared.show(
    characterName(id),
    line,
    [
      ...(id == 'aressaga' ? [['Learn: Architecture', () => shared.learnEntry('aressaga')]] : []),
      ['Goodbye', shared.resume],
    ],
    shared.pf(id),
  );
}

function chat(id) {
  const n = NPC[id],
    t = topics(id);
  if (!t.length)
    return shared.show(
      n.name,
      shared.S.friend[id] <= -10 ? TEXT.noTopicsLow : TEXT.noTopics,
      [['Back', () => talk(id)]],
      shared.pf(id),
    );
  shared.show(
    n.name,
    'What would you like to talk about?',
    [
      ...shuffle(t)
        .slice(0, 3)
        .map((c) => [c.title, () => topic(id, c)]),
      ['Back', () => talk(id)],
    ],
    shared.pf(id),
  );
}

function topic(id, c) {
  shared.S.convo[id] = shared.S.convo[id] || {};
  shared.S.convo[id][c.id] = c.repair ? shared.S.day : 1;
  if (id == 'yuwanda') shared.yface(c.start.face);
  if (id == 'evelyn') shared.eface({ secret: 'teary', apology: 'sad', door: 'smile' }[c.id]);
  node(id, c, c.start);
}
function node(id, c, nd) {
  const n = NPC[id];
  shared.show(
    n.name,
    nd.say,
    nd.choices.map((ch) => [ch.t, () => answerChoice(id, c, ch)]),
    shared.pf(id),
  );
}
function answerChoice(id, c, ch) {
  const n = NPC[id],
    m = mood(id, ch.d);
  if (id == 'sora') shared.sx(ch.d < 0 ? 'angry' : ch.d >= 5 ? 'shy' : 'calm');
  if (id == 'vermonte') shared.vface(ch.d < 0 ? 'angry' : ch.d >= 6 ? 'smile' : 'calm');
  if (id == 'yuwanda') shared.yface(ch.face || yuwandaReplyFace(id, ch.d));
  if (id == 'evelyn') shared.eface(evelynReplyFace(ch.d));
  shared.show(
    n.name,
    ch.r + (m ? '\n\n' + m : ''),
    [
      [
        'Continue',
        ch.next
          ? () => node(id, c, ch.next)
          : () => {
              shared.S.xp += 3;
              talk(id);
            },
      ],
    ],
    shared.pf(id),
  );
}
