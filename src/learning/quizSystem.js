import { shared } from '../core/shared.js';
import { QUIZ } from '../data/quizzes.js';
import { NPC } from '../data/characters.js';
import { shuffle, mood, advance, gainXp, talk } from '../characters/affectionAndTalk.js';
import { STEPS } from '../data/story.js';
import { TEXT } from '../data/uiText.js';

shared.questAsk = questAsk;
shared.studyStart = studyStart;

// Quiz system: study sessions (3 questions from the bank) and quest questions.
shared.QS = null;
export function quizStats(id) {
  const total = QUIZ[id].bank.length,
    done = Object.keys((shared.S.quiz || {})[id] || {}).length;
  return { done, total, pct: Math.round((done / total) * 100) };
}

// Ask one question. o.right(tries) is called when answered correctly.
export function ask(id, item, o, tries = 0) {
  const n = NPC[id];
  if (id == 'sora') shared.sx(tries ? 'angry' : 'calm');
  if (id == 'yuwanda') shared.yface(tries ? 'disappointed' : null);
  if (id == 'evelyn') shared.eface(tries > 1 ? 'grumpy' : tries ? 'sad' : null);
  o.order = o.order || shuffle(item.o.map((t, i) => [t, i]));
  shared.show(
    o.head,
    item.q + (tries ? '\n\nHint: ' + item.hint : ''),
    o.order.map(([t, i]) => [
      t,
      () => {
        if (i == item.a) {
          if (id == 'yuwanda') shared.yface('happy');
          if (id == 'evelyn') shared.eface('smile');
          return o.right(tries);
        }
        if (!tries) mood(id, -1);
        ask(id, item, o, tries + 1);
      },
    ]),
    shared.pf(id),
  );
}

function questAsk(id) {
  const item = QUIZ[id].quest;
  ask(id, item, {
    head: NPC[id].role + ' · Quest',
    right: () => {
      if (shared.S.step > 0 && STEPS[shared.S.step] == id) advance(id);
      shared.show(
        'Correct!',
        item.hint + (shared.ch1After() ? '\n\n' + shared.ch1After() : '') + (shared.S.step == 4 ? '\n\n' + TEXT.questDone : ''),
        [['Continue', shared.resume]],
        shared.pf(id),
      );
    },
  });
}

function studyStart(id) {
  shared.S.quiz[id] = shared.S.quiz[id] || {};
  const bank = QUIZ[id].bank;
  let pool = bank.map((q, i) => i).filter((i) => !shared.S.quiz[id][i]);
  const review = !pool.length;
  if (review) pool = bank.map((q, i) => i);
  shared.QS = { id, items: shuffle(pool).slice(0, 20), n: 0, right: 0, review };
  studyNext();
}

function studyNext() {
  const { id, items, n } = shared.QS;
  if (n >= items.length) return studyEnd();
  const i = items[n],
    item = QUIZ[id].bank[i];
  ask(id, item, {
    head: NPC[id].role + ' · Question ' + (n + 1) + '/' + items.length,
    right: (tries) => {
      let note;
      if (!tries) {
        shared.QS.right++;
        if (shared.QS.review) note = '+4 XP (review)' + gainXp(4);
        else {
          shared.S.quiz[id][i] = 1;
          note = '+10 XP' + gainXp(10) + '\n' + mood(id, 3);
        }
      } else note = '+3 XP. You needed a hint, so this question will come back later.' + gainXp(3);
      shared.QS.n++;
      shared.show(
        'Correct!',
        item.hint + '\n\n' + note,
        [[shared.QS.n < items.length ? 'Next question' : 'Finish', studyNext]],
        shared.pf(id),
      );
    },
  });
}

function studyEnd() {
  const { id, right, items } = shared.QS,
    st = quizStats(id);
  let extra = '';
  if (id == 'sora' && shared.S.sq.daily != shared.S.day) {
    shared.S.sq.daily = shared.S.day;
    extra += '\nDaily task done! +20 XP' + gainXp(20);
  }
  if (right == items.length && !shared.QS.review) {
    extra = '\nPerfect round! +10 XP' + gainXp(10) + '\n' + mood(id, 2);
  }
  shared.show(
    'Session complete',
    right +
      ' of ' +
      items.length +
      ' correct on the first try.' +
      extra +
      '\n\n' +
      NPC[id].role +
      ' mastery: ' +
      st.done +
      '/' +
      st.total,
    [
      ['Another round', () => studyStart(id)],
      ['Back', () => talk(id)],
      ['Goodbye', shared.resume],
    ],
    shared.pf(id),
  );
}
