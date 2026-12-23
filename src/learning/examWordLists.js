import { shared } from '../core/shared.js';
import { EX, deal } from './examPractice.js';
import { shuffle } from '../characters/affectionAndTalk.js';
import { subjProg } from './learningStudio.js';
import { GEN, BANK, parseQ, pick } from './difficultyLevels.js';
import { SUBJ } from '../data/courseContent.js';
import { save } from '../core/saveAndStart.js';

// ===== 20-question rounds + word lists =====
export function pairs(lv, sec, list, ask) {
  const L = list.split(',').map((x) => x.split(':')),
    a = L.map((x) => x[1]);
  L.forEach(([w, r]) =>
    EX[lv][sec].push(
      [ask.replace('*', w), r, ...shuffle(a.filter((x) => x != r)).slice(0, 3), w + ' = ' + r].join(
        '|',
      ),
    ),
  );
}
pairs(
  'ielts',
  'Vocabulary',
  'rapid:swift,enhance:improve,obtain:acquire,sufficient:enough,diminish:dwindle,vital:indispensable,hazardous:dangerous,assist:aid',
  'Closest meaning to “*”?',
);
pairs(
  'n5',
  'Kanji 漢字',
  '学校:がっこう,電車:でんしゃ,新しい:あたらしい,古い:ふるい,高い:たかい,安い:やすい,会社:かいしゃ,天気:てんき,午後:ごご,毎週:まいしゅう,勉強:べんきょう,時間:じかん',
  '「*」の よみかた',
);
pairs(
  'n4',
  'Kanji 漢字',
  '説明:せつめい,予約:よやく,世界:せかい,研究:けんきゅう,料理:りょうり,運転:うんてん,病院:びょういん,特別:とくべつ,最近:さいきん,約束:やくそく,出発:しゅっぱつ,相談:そうだん,禁止:きんし,規則:きそく,習慣:しゅうかん',
  '「*」の よみかた',
);
shared.learnPlay = function (s, k) {
  const P = subjProg(s);
  P.tier = P.tier || {};
  const T = (P.tier[k] = P.tier[k] || { runs: 0, best: 0 });
  T.recent = T.recent || [];
  const g = (GEN[s] && GEN[s][k]) || [],
    pool = g.length
      ? [
          ...(SUBJ[s].lessons[k] ? SUBJ[s].lessons[k].qs : []),
          ...(BANK[s] && BANK[s][k] ? BANK[s][k] : []).map(parseQ),
        ]
      : SUBJ[s].lessons.flatMap((l) => l.qs || []),
    items = deal(s + k, pool.length, g.length ? 10 : 20).map((i) => ({
      ...pool[i],
      ord: null,
      tok: null,
      sel: null,
    })),
    id = (x) => x.q + '|' + (x.qh || '') + '|' + (x.o ? x.o[x.a] : x.a || ''),
    seen = new Set(items.map(id)),
    old = new Set(T.recent);
  for (let t = 0; g.length && items.length < 20 && t < 2000; t++) {
    const x = pick(g)(),
      key = id(x);
    if (seen.has(key) || (old.has(key) && t < 1500)) continue;
    seen.add(key);
    items.push(x);
  }
  for (const i of shuffle([...pool.keys()])) {
    if (items.length >= 20) break;
    if (!seen.has(id(pool[i]))) {
      seen.add(id(pool[i]));
      items.push({ ...pool[i], ord: null, tok: null, sel: null });
    }
  }
  T.recent = [...T.recent, ...seen].slice(-120);
  save();
  const q = shuffle(items).map((x, i) => ({ ...x, id: i }));
  shared.LQ = { s, li: k, tier: k, q, i: 0, first: 0, total: q.length, miss: new Set() };
  shared.learnAsk();
};
