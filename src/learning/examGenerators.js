import { shared } from '../core/shared.js';
import { shuffle } from '../characters/affectionAndTalk.js';
import { rnd, pick } from './difficultyLevels.js';
import { pairs } from './examWordLists.js';
import { EX, deal, parseEx } from './examPractice.js';
import { keep } from '../core/saveAndStart.js';

shared.examQs = examQs;
// Lets the menu show which sections are endless.
queueMicrotask(() => (shared.examGen = x_G));

// ===== endless generated exam questions =====
const x_d3 = (a, x) => shuffle(a.filter((y) => y != x)).slice(0, 3),
  x_row = (q, a, w, e) => [q, a, ...w, e || ''].join('|'),
  x_Y = () => rnd(2005, 2018),
  x_VB = [
    ['rise', 'risen', 'rose', 'rising'],
    ['grow', 'grown', 'grew', 'growing'],
    ['fall', 'fallen', 'fell', 'falling'],
  ],
  x_LK = {
    contrast: ['However', 'Nevertheless', 'In contrast'],
    result: ['As a result', 'Consequently', 'Therefore'],
    addition: ['Moreover', 'Furthermore', 'In addition'],
    example: ['For example', 'For instance', 'In particular'],
  },
  x_mut = (n) => {
    const i = rnd(1, n.length - 1),
      c = pick('aeiouyrltnmsk'.split('').filter((x) => x != n[i]));
    return n.slice(0, i) + c + n.slice(i + 1);
  },
  x_VF = [
    ['たべる', 'たべない', 'たべて', 'たべた', 'たべられる'],
    ['のむ', 'のまない', 'のんで', 'のんだ', 'のめる'],
    ['かく', 'かかない', 'かいて', 'かいた', 'かける'],
    ['いく', 'いかない', 'いって', 'いった', 'いける'],
    ['よむ', 'よまない', 'よんで', 'よんだ', 'よめる'],
    ['はなす', 'はなさない', 'はなして', 'はなした', 'はなせる'],
    ['みる', 'みない', 'みて', 'みた', 'みられる'],
    ['する', 'しない', 'して', 'した', 'できる'],
    ['くる', 'こない', 'きて', 'きた', 'こられる'],
    ['あそぶ', 'あそばない', 'あそんで', 'あそんだ', 'あそべる'],
    ['まつ', 'またない', 'まって', 'まった', 'まてる'],
    ['かう', 'かわない', 'かって', 'かった', 'かえる'],
  ],
  x_FN = ['', 'ない形', 'て形', 'た形', 'かのう形'],
  x_vform = (mx) => () => {
    const v = pick(x_VF),
      i = rnd(1, mx);
    return x_row(
      '「' + v[0] + '」の ' + x_FN[i] + 'は？',
      v[i],
      x_d3(v, v[i]),
      v[0] + ' → ' + v[i],
    );
  },
  x_tm = () => {
    const h = rnd(1, 11),
      m = pick([10, 15, 20, 40, 45, 50]),
      m2 = pick([10, 15, 20, 40, 45, 50].filter((x) => x != m));
    return { h, m, w: [h + ':' + m2, (h % 12) + 1 + ':' + m, ((h + 10) % 12) + 1 + ':' + m] };
  },
  x_NM = ['たなか', 'やまだ', 'すずき', 'さとう'],
  x_VH = ['バス', 'でんしゃ', 'くるま', 'じてんしゃ', 'タクシー'],
  x_PL = ['えき', 'がっこう', 'かいしゃ', 'びょういん'];
const x_G = {
  ielts: {
    Grammar: [
      () => {
        const [a, b, c] = pick([
          ['The number of visitors', 'is', 'are'],
          ['A number of visitors', 'are', 'is'],
          ['Each of the students', 'is', 'are'],
          ['Neither of the options', 'is', 'are'],
          ['Both of the answers', 'are', 'is'],
          ['The people in the survey', 'were', 'was'],
          ['The news about prices', 'is', 'are'],
        ]);
        return x_row(a + ' ___ unclear.', b, [c, 'being', 'be'], 'Check the true subject.');
      },
      () => {
        const v = pick(x_VB),
          n = pick(['Prices', 'Sales', 'Rents']);
        return x_row(
          n + ' ___ steadily since ' + x_Y() + '.',
          'have ' + v[1],
          [v[2], 'are ' + v[3], 'will ' + v[0]],
          '“Since” takes present perfect.',
        );
      },
      () => {
        const v = pick(x_VB),
          n = pick(['Prices', 'Sales', 'Rents']);
        return x_row(
          'In ' + x_Y() + ', ' + n.toLowerCase() + ' ___ by ' + rnd(5, 40) + '%.',
          v[2],
          ['have ' + v[1], 'are ' + v[3], 'will ' + v[0]],
          'A finished year takes past simple.',
        );
      },
      () => {
        const a = rnd(10, 30);
        return x_row(
          'Sales rose ___ ' + a + '% to ' + (a + rnd(5, 30)) + '%.',
          'from',
          ['by', 'at', 'of'],
          'from … to …',
        );
      },
      () =>
        x_row(
          'Sales rose ___ ' + rnd(5, 40) + '%.',
          'by',
          ['from', 'at', 'in'],
          '“By” gives the size of change.',
        ),
    ],
    Writing: [
      () => {
        const a = rnd(10, 50) * 10,
          up = Math.random() < 0.5,
          b = up ? a + rnd(3, 20) * 10 : a - rnd(2, 9) * 10;
        return x_row(
          'Sales went from ' + a + ' to ' + b + ' units. Best Task 1 verb?',
          up ? 'increased' : 'decreased',
          [up ? 'decreased' : 'increased', 'remained stable', 'fluctuated'],
          a + ' → ' + b,
        );
      },
      () => {
        const m = pick([
          [25, 'a quarter'],
          [50, 'half'],
          [75, 'three quarters'],
          [10, 'a small minority'],
          [90, 'the vast majority'],
        ]);
        return x_row(
          m[0] + '% of respondents chose cycling. Best phrase?',
          m[1],
          x_d3(
            ['a quarter', 'half', 'three quarters', 'a small minority', 'the vast majority'],
            m[1],
          ),
          '',
        );
      },
      () => {
        const t = pick(Object.keys(x_LK)),
          l = pick(x_LK[t]),
          o = Object.keys(x_LK)
            .filter((x) => x != t)
            .flatMap((x) => x_LK[x]),
          p = pick(
            [
              ['Cars are convenient', 'they cause pollution', 'contrast'],
              ['Fuel prices rose', 'fewer people drove', 'result'],
              ['Cycling is cheap', 'it is healthy', 'addition'],
              ['Some cities limit cars', 'Paris bans old vehicles', 'example'],
            ].filter((x) => x[2] == t),
          );
        return x_row(
          p[0] + '. ___, ' + p[1] + '.',
          pick(x_LK[p[2]]),
          x_d3(o, ''),
          'Fits a ' + p[2] + ' link.',
        );
      },
    ],
    'Reading (True / False / Not Given)': [
      () => {
        const c = pick(['Leeds', 'Oslo', 'Perth', 'Lyon', 'Turin']),
          m = pick(['bicycle', 'bus', 'train', 'tram']),
          p = pick([rnd(12, 48), rnd(52, 88)]),
          k = rnd(0, 2),
          x =
            'In ' +
            c +
            ', ' +
            p +
            '% of commuters use the ' +
            m +
            '. The council intends to expand the service next year.~';
        return k == 0
          ? x +
              'Fewer than half of commuters in ' +
              c +
              ' use the ' +
              m +
              '.|' +
              (p < 50 ? 'True' : 'False') +
              '|Compare ' +
              p +
              '% with 50%.'
          : k == 1
            ? x + 'The council plans to grow the ' + m + ' service.|True|Stated directly.'
            : x +
              'Commuters in ' +
              c +
              ' think the ' +
              m +
              ' is too expensive.|Not Given|Opinion is not mentioned.';
      },
    ],
    Listening: [
      () => {
        const a = rnd(20, 90),
          b = rnd(5, 15);
        return x_row(
          'The ticket costs ' +
            a +
            ' pounds, but students get ' +
            b +
            ' pounds off.~What does a student pay?',
          '£' + (a - b),
          ['£' + a, '£' + b, '£' + (a + b)],
          a + ' − ' + b,
        );
      },
      () => {
        const t = x_tm();
        return x_row(
          'The tour starts at ' + t.h + ':' + t.m + ' in the main hall.~When does the tour start?',
          t.h + ':' + t.m,
          t.w,
          '',
        );
      },
      () => {
        const n = pick(['Harley', 'Morgan', 'Fisher', 'Bennett', 'Walker', 'Turner']);
        return x_row(
          'My surname is ' + n.split('').join(', ') + '.~Which spelling is right?',
          n,
          [
            x_mut(n),
            x_mut(n) + 'e',
            x_mut(n.toLowerCase()).replace(/^./, (c) => c.toUpperCase()),
          ].map((x, i) => (x == n ? x + i : x)),
          '',
        );
      },
    ],
  },
  n5: {
    'Kanji 漢字': [],
    'Grammar ぶんぽう': [
      x_vform(3),
      () => {
        const p = pick([
          [['がっこう', 'えき', 'としょかん', 'かいしゃ', 'うみ'], 'いきます', 'に'],
          [['りんご', 'パン', 'さかな', 'ごはん'], 'たべます', 'を'],
          [['みず', 'おちゃ', 'ジュース'], 'のみます', 'を'],
          [['ほん', 'てがみ', 'しんぶん'], 'よみます', 'を'],
          [['ともだち', 'かぞく', 'せんせい'], 'はなします', 'と'],
          [['バス', 'でんしゃ', 'タクシー'], 'いきます', 'で'],
        ]);
        return x_row(
          pick(p[0]) + '（　）' + p[1] + '。',
          p[2],
          x_d3(['に', 'を', 'で', 'が', 'と', 'は'], p[2]),
          '',
        );
      },
    ],
    'Sentence order ならべかえ': [
      () => {
        const A = pick(['わたし', 'たなかさん', 'ともだち']),
          P = pick(['うち', 'がっこう', 'としょかん']),
          o = pick([
            ['ほん', 'よみます'],
            ['ごはん', 'たべます'],
            ['しゅくだい', 'します'],
            ['テレビ', 'みます'],
          ]),
          c = [A + ' は', P + ' で', o[0] + ' を', o[1]];
        return x_row(
          'Which comes 3rd?\n' + shuffle(c).join(' / '),
          c[2],
          x_d3(c, c[2]),
          c.join('').replace(/ /g, '') + '。',
        );
      },
    ],
    'Reading どっかい': [
      () => {
        const n = pick(x_NM),
          v = pick(x_VH),
          p = pick(x_PL);
        return x_row(
          n +
            'さんは まいあさ ' +
            rnd(5, 8) +
            '時に おきて、' +
            v +
            'で ' +
            p +
            'へ いきます。~' +
            n +
            'さんは 何で ' +
            p +
            'へ いきますか。',
          v,
          x_d3(x_VH, v),
          '',
        );
      },
    ],
    'Listening ちょうかい': [
      () => {
        const h = rnd(1, 11),
          m = pick([0, 10, 20, 30, 40, 50]),
          f = (a, b) => a + '時' + (b ? b + '分' : '');
        return x_row(
          'いま、' + f(h, m) + 'です。~What time is it?',
          h + ':' + String(m).padStart(2, '0'),
          [
            (h % 12) + 1 + ':' + String(m).padStart(2, '0'),
            h + ':' + String((m + 30) % 60).padStart(2, '0'),
            ((h + 10) % 12) + 1 + ':' + String(m).padStart(2, '0'),
          ],
          '',
        );
      },
      () => {
        const n = rnd(2, 9);
        return x_row(
          'これは ' + n + '百円です。~How much is it?',
          n * 100 + ' yen',
          [(n + 1) * 100 + ' yen', n * 10 + ' yen', n * 1000 + ' yen'],
          '',
        );
      },
    ],
  },
  n4: {
    'Kanji 漢字': [],
    'Grammar ぶんぽう': [
      x_vform(4),
      () => {
        const v = pick(x_VF.slice(0, 7));
        return x_row(
          v[2] + '（　）、休みます。',
          pick(['から']),
          ['まで', 'ながら', 'ので'],
          'て-form + から = after doing.',
        );
      },
    ],
    'Reading どっかい': [
      () => {
        const n = pick(x_NM),
          p = pick(x_PL),
          a = pick(x_VH),
          b = pick(x_VH.filter((x) => x != a));
        return x_row(
          n +
            'さんは ふつう ' +
            a +
            'で ' +
            p +
            'へ いきますが、きょうは 雨なので ' +
            b +
            'で いきます。~' +
            n +
            'さんは きょう 何で いきますか。',
          b,
          x_d3(x_VH, b),
          '',
        );
      },
    ],
    'Listening ちょうかい': [
      () => {
        const D = ['月', '火', '水', '木', '金'],
          a = pick(D),
          b = pick(D.filter((x) => x != a));
        return x_row(
          'かいぎは ' + a + '曜日から ' + b + '曜日に かわりました。~When is the meeting now?',
          b + '曜日',
          x_d3(D, b).map((x) => x + '曜日'),
          '',
        );
      },
    ],
  },
};
pairs(
  'ielts',
  'Vocabulary',
  'reluctant:unwilling,feasible:achievable,adequate:sufficient,reveal:disclose,boost:increase,flexible:adaptable,tackle:address,obvious:evident,maintain:preserve,vast:enormous,scarce:limited,reduce:cut',
  'Closest meaning to “*”?',
);
pairs(
  'n5',
  'Kanji 漢字',
  '大きい:おおきい,小さい:ちいさい,車:くるま,魚:さかな,花:はな,雨:あめ,友達:ともだち,電話:でんわ,言葉:ことば,名前:なまえ',
  '「*」の よみかた',
);
pairs(
  'n4',
  'Kanji 漢字',
  '意見:いけん,関係:かんけい,心配:しんぱい,留学:りゅうがく,試合:しあい,必要:ひつよう,覚える:おぼえる,届ける:とどける,続ける:つづける,比べる:くらべる',
  '「*」の よみかた',
);
function examQs(lv, sec) {
  const bank = EX[lv][sec],
    g = (x_G[lv] || {})[sec] || [],
    key = lv + sec;
  shared.S.exr = shared.S.exr || {};
  const old = new Set(shared.S.exr[key] || []),
    rows = deal(key, bank.length, g.length ? Math.min(bank.length, 6) : 20).map((i) => bank[i]),
    seen = new Set(rows);
  for (let t = 0; g.length && rows.length < 20 && t < 900; t++) {
    const r = pick(g)(),
      pp = r.split('~').pop().split('|');
    if (!sec.startsWith('Reading (') && new Set(pp.slice(1, 5)).size < 4) continue;
    if (seen.has(r) || (old.has(r) && t < 600)) continue;
    seen.add(r);
    rows.push(r);
  }
  shared.S.exr[key] = [...old, ...seen].slice(-150);
  keep();
  return shuffle(rows).map((r) => parseEx(r, sec));
}
