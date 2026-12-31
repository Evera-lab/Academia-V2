// Chapter 01 (MQ-0101 to MQ-0104). Progress lives in shared.S.ch1.
// s: 0 board, 1 welcome quest, 2 ask Evelyn, 3 visits, 4 bust, 5 Arthur, 6 show Evelyn, 7 done
import { shared } from '../core/shared.js';
import { mood } from '../characters/affectionAndTalk.js';

function st() {
  const S = shared.S,
    c = S.ch1 || (S.ch1 = { s: S.step > 0 ? 1 : 0, v: {} });
  if (c.s < 2 && S.step >= 4) c.s = 2;
  return c;
}
const name = { arthur: 'Arthur', evelyn: 'Evelyn', felix: 'Felix', sora: 'Sora', yuwanda: 'Yuwanda' };
const show = (who, text, btns) =>
  shared.show(name[who] || who, text, btns, name[who] ? shared.pf(who) : undefined);
// Lines one after another; progress is only stored by `end`, so a closed scene can be replayed.
function play(lines, end, i = 0) {
  const [who, text] = lines[i];
  show(who, text, [['Continue', () => (i + 1 < lines.length ? play(lines, end, i + 1) : end())]]);
}
// opts: [button, reply, friend, affection]
const choose = (who, text, opts, then) =>
  show(who, text, opts.map(([t, r, f, d]) => [t, () => {
    const note = f ? mood(f, d) : '';
    show(f || who, r + (note ? '\n\n' + note : ''), [['Continue', then]]);
  }]));
const step = (s, xp = 0) => {
  st().s = s;
  shared.S.xp += xp;
  shared.keep();
};

function board() {
  play([
    ['Narrator', 'A bell rings once. Everyone else seems to know where to go.'],
    ['You', 'A board by the language classroom. That’s a start.'],
    ['Board', 'LEARN LANGUAGES\n\nExplore cultures and build a global mind.'],
    ['Board', 'Arthur counts books in the Library in the morning. Felix starts his day among the plants in the Ancient Forest.'],
    ['You', 'Arthur, books, mornings. Felix, plants. I know two names and no faces.'],
  ], () => {
    step(1, 10);
    shared.resume();
  });
}

const VISIT = {
  library: () => choose('arthur', 'You found the Library. It is quiet. Please keep it that number of decibels.', [
    ['I can do quiet.', 'Good. You may stand there.', 'arthur', 3],
    ['What are you counting?', 'Books returned. Today the total is one more than it should be.', 'arthur', 3],
    ['Walk on', '…Quietly, please.'],
  ], () => visited('library')),
  forest: () => choose('felix', 'Welcome to the laboratory! It has no walls, so explosions are much cheaper.', [
    ['Show me an experiment.', 'This leaf might glow. It has not agreed yet.', 'felix', 3],
    ['Is it safe here?', 'From me? Stand two steps left.', 'felix', 3],
    ['Walk on', 'Come back when something explodes!'],
  ], () => visited('forest')),
  terrace: () => play([
    ['sora', 'Mind the tray. That’s four hours of labels.'],
    ['yuwanda', 'She means hello. Sit where the light is, if you like. People stay longer there.'],
  ], () => choose('You', 'Who do you stop to greet?', [
    ['Sora: What did you find?', '…Silt. It’s more interesting than it sounds.', 'sora', 3],
    ['Yuwanda: It does feel easy to stay.', 'You noticed. Most people only sit.', 'yuwanda', 3],
    ['Walk on', 'You leave them to the light and the labels.'],
  ], () => visited('terrace'))),
};
function visited(p) {
  const c = st();
  c.v[p] = 1;
  if (Object.keys(c.v).length < 3) {
    shared.keep();
    return shared.resume();
  }
  shared.S.coins = (shared.S.coins || 0) + 20;
  step(4, 30);
  show('Places to Remember', 'Quest complete! +30 XP, +20 coins.\n\nSomething in the Grand Hall is still waiting to be read.', [['Continue', shared.resume]]);
}
// Visits start when the player walks into each place.
setInterval(() => {
  if (!shared.run || !shared.S || st().s != 3) return;
  const S = shared.S,
    area = S.area || 'hall',
    p = area == 'hall' ? (Math.hypot(S.x - 1390, S.y - 420) < 130 ? 'terrace' : null) : area;
  if (VISIT[p] && !st().v[p]) VISIT[p]();
}, 300);

function bust() {
  play([
    ['Plaque', '“To the first librarian, who let every visitor borrow one more book.”'],
    ['You', 'One more than what?'],
  ], () => {
    step(5);
    shared.resume();
  });
}
function askArthur() {
  choose('arthur', 'The plaque? There was a Lending Book. You took an extra book and left a memory in it. My count today is still one over.', [
    ['Let’s find the extra book together.', 'Together. That halves the search.', 'arthur', 5],
    ['It’s probably a mistake.', 'Possibly. I have counted six times.'],
  ], () => {
    const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    play([
      ['arthur', 'This one. No shelf number. There is a borrowing card inside.'],
      ['Borrowing Card', 'The top lines are faded dates from many years. The newest line reads ' + today + ', in the same old-fashioned hand.'],
      ['arthur', 'The ink is dry. The date is today. I do not like those two facts together.'],
    ], () => {
      shared.addItem('borrow_card');
      step(6);
      shared.resume();
    });
  });
}
function showEvelyn() {
  choose('evelyn', 'Look at the loops on these letters. Nobody writes like that now.', [
    ['Who do you think wrote it?', 'Someone who expected an answer, I think.', 'evelyn', 5],
    ['Someone is playing a trick.', 'Then it’s a very patient trick.'],
  ], () => play([
    ['Narrator', 'You pass the golden armillary globe. The Academy Crest hums. The rings turn a little, then stop, pointing toward the Library.'],
    ['evelyn', 'You heard that too. Please say you heard that.'],
    ['You', 'I heard it.'],
  ], () => {
    step(7, 50);
    show('Chapter 01 complete', '+50 XP. New memory: “One More Book”.', [['Continue', shared.resume]]);
  }));
}

// Hooks used by the rest of the game.
shared.ch1Read = (t) => {
  const s = st().s;
  if (s == 0 && t.n == 'Language classroom board') return board(), true;
  if (s == 4 && t.n == 'Marble bust') return bust(), true;
  return false;
};
shared.ch1Ready = () => st().s > 0;
shared.ch1Btn = (id) => {
  const s = st().s;
  if (s == 2 && id == 'evelyn')
    return ['Places to Remember', () => play([['evelyn', 'A welcome note is only paper. Go and see where people actually spend the day. Library, Ancient Forest, Terrace.']], () => {
      step(3);
      shared.resume();
    })];
  if (s == 5 && id == 'arthur') return ['Ask about the plaque', askArthur];
  if (s == 6 && id == 'evelyn') return ['Show the card', showEvelyn];
};
// Extra lines around the welcome quest (C01-S02).
shared.ch1After = () =>
  ({
    2: 'Arthur: Correct. I will tell Evelyn the books are counted. You may tell her too. Redundancy is safe.',
    3: 'Felix: Yes! Light! Put that in the note. Also put “do not touch the purple one”.',
    4: 'Evelyn: “She walks to the academy every morning.” There. Now the note has someone in it. Maybe it’s you.',
  })[shared.S.step] || '';
shared.ch1Goal = () => {
  const c = st(),
    left = ['library', 'forest', 'terrace'].filter((p) => !c.v[p]);
  return {
    0: 'Read the classroom board',
    2: 'Talk to Evelyn',
    3: 'Visit: ' + left.map((p) => ({ library: 'Library', forest: 'Ancient Forest', terrace: 'East Language Classroom' })[p]).join(', '),
    4: 'Read the marble bust',
    5: 'Ask Arthur about the plaque',
    6: 'Show Evelyn the card',
    7: 'Chapter 01 complete!',
  }[c.s];
};
shared.ch1List = () => {
  const s = st().s,
    q = [['First Bell', 1], ['A Welcome to the Academia', 2], ['Places to Remember', 4], ['One More Book', 7]];
  return shared.el('div', 'qs', q.map(([n, d]) => (s >= d ? '☑ ' : '☐ ') + n).join('\n') + (s < 7 ? '\n✦ ' + (shared.ch1Goal() || 'Finish the welcome quest') : ''));
};
