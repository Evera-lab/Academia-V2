import { shared } from '../core/shared.js';
import { shuffle, gainXp } from '../characters/affectionAndTalk.js';
import { lroot, lhead } from './learningStudio.js';
import { keep } from '../core/saveAndStart.js';
import { pick } from './difficultyLevels.js';
import { JPG, jpGenAsk } from './questionGenerators.js';

// ===== IELTS + JLPT practice =====
// Row: context~question|answer|wrong|wrong|wrong|explanation
export const EX = {
  ielts: {
    Vocabulary: [
      `Closest meaning to “significant”?|considerable|slight|doubtful|recent|`,
      `Closest meaning to “decline”?|decrease|expand|remain|recover|`,
      `Closest meaning to “crucial”?|essential|optional|harmful|common|`,
      `Closest meaning to “abundant”?|plentiful|scarce|costly|fragile|`,
      `Closest meaning to “mitigate”?|lessen|worsen|measure|ignore|`,
      `Closest meaning to “prevalent”?|widespread|rare|previous|private|`,
      `Opposite of “expand”?|contract|extend|enlarge|spread|`,
      `Governments should ___ measures to cut pollution.|implement|imply|impose on|involve|We implement measures.`,
      `Smoking has an adverse ___ on health.|effect|affect|effort|afford|“Effect” is the noun.`,
      `The survey was ___ out in 2020.|carried|taken|made|put|Carry out a survey.`,
      `Many people ___ to cities for work.|migrate|immigrate from|emit|mitigate|`,
      `The findings are ___ with earlier studies.|consistent|constant|considerate|consisting|Consistent with.`,
    ],
    Grammar: [
      `The number of students ___ risen.|has|have|are|were|“The number of” is singular.`,
      `If I ___ more time, I would read more.|had|have|will have|am having|Second conditional.`,
      `By 2030, the city ___ the new line.|will have completed|completed|has completed|completes|Future perfect.`,
      `Neither answer ___ correct.|is|are|were|be|`,
      `The report, ___ was published today, is long.|which|that|what|who|Use “which” after a comma.`,
      `She suggested ___ earlier.|leaving|to leave|leave|left|Suggest + -ing.`,
      `___ the rain, the match continued.|Despite|Although|However|Even|Despite + noun.`,
      `Sales have risen ___ 15% since May.|by|to|at|of|“By” shows the size of change.`,
      `Hardly ___ arrived when it started.|had we|we had|did we|we have|Inversion after “hardly”.`,
      `Much of the information ___ outdated.|is|are|were|have been|Uncountable noun.`,
    ],
    Writing: [
      `Which linker shows contrast?|Nevertheless|Furthermore|Therefore|For instance|`,
      `Which linker shows result?|Consequently|Whereas|Similarly|Meanwhile|`,
      `Best formal version of “Lots of kids”?|A large number of children|Loads of kids|Tons of children|Plenty of kiddos|`,
      `Best Task 1 verb for a sudden large rise?|surged|dipped|levelled off|fluctuated|`,
      `A line that goes up and down repeatedly…|fluctuates|plateaus|plummets|peaks|`,
      `A Task 1 overview should…|summarise the main trends|give your opinion|list every figure|suggest solutions|`,
      `Best thesis for “Discuss both views”?|This essay examines both views before giving mine.|I will write about this topic.|There are many things to say.|Everyone knows the answer.|`,
      `___, public transport reduces traffic.|For example|In contrast|Otherwise|Nonetheless|`,
    ],
    'Reading (True / False / Not Given)': [
      `The library opened in 1905 and was rebuilt after a fire in 1950.~The library was damaged by fire.|True|A rebuild after a fire means it was damaged.`,
      `The library opened in 1905 and was rebuilt after a fire in 1950.~The fire was caused by faulty wiring.|Not Given|No cause is mentioned.`,
      `Bees communicate the location of food by dancing. The longer the waggle, the farther the food.~A short waggle means food is far away.|False|Longer means farther.`,
      `Bees communicate the location of food by dancing. The longer the waggle, the farther the food.~Bees dance to share information.|True|The dance shows where food is.`,
      `Cycling in the city doubled after new lanes were built, although car use stayed the same.~Car use fell after the lanes opened.|False|It stayed the same.`,
      `Cycling in the city doubled after new lanes were built, although car use stayed the same.~The lanes were expensive to build.|Not Given|Cost is not mentioned.`,
      `Only one in five participants who started the course completed it.~Most participants finished the course.|False|Only 20% finished.`,
      `The museum is free on Sundays. Students pay half price on other days.~Students pay nothing on Sundays.|True|Entry is free on Sundays.`,
    ],
    Listening: [
      `The meeting has moved from Tuesday to Thursday at half past three.~When is the meeting?|Thursday 3:30|Tuesday 3:30|Thursday 2:30|Tuesday 3:00|`,
      `The total is fifty pounds, but members get ten pounds off.~What does a member pay?|£40|£50|£10|£60|`,
      `Please bring your passport. A driving licence will not be accepted.~What must you bring?|A passport|A driving licence|A photo|A bank card|`,
      `Take the second left after the bank, and the clinic is opposite the park.~Where is the clinic?|Opposite the park|Next to the bank|Behind the park|First on the left|`,
      `My surname is Harley. That is H, A, R, L, E, Y.~Which spelling is right?|Harley|Harly|Hartley|Harlie|`,
      `We expected thirty people, but nearly twice as many came.~About how many came?|60|30|15|45|`,
    ],
  },
  n5: {
    'Kanji 漢字': [
      `「山」の よみかた|やま|かわ|もり|そら|mountain`,
      `「川」の よみかた|かわ|やま|いけ|うみ|river`,
      `「水」の よみかた|みず|ひ|き|つち|water`,
      `「先生」の よみかた|せんせい|せんせ|せいと|がくせい|teacher`,
      `「今日」の よみかた|きょう|きのう|あした|まいにち|today`,
      `「友だち」の よみかた|ともだち|こども|かぞく|ひとたち|friend`,
      `「食べる」の よみかた|たべる|のべる|しらべる|くらべる|to eat`,
      `「がっこう」の かんじ|学校|学生|先校|字校|school`,
    ],
    'Grammar ぶんぽう': [
      `まいあさ 七時（　）おきます。|に|を|で|が|に marks a time.`,
      `バス（　）かいしゃへ いきます。|で|を|に|と|で marks the means.`,
      `いっしょに えいがを（　）。|みませんか|みましたか|みないです|みて|An invitation.`,
      `まどを（　）ください。|あけて|あける|あけた|あけ|て-form + ください`,
      `この へやは しずか（　）ありません。|じゃ|く|な|に|な-adjective negative.`,
      `きのうは（　）です。|さむかった|さむい|さむくて|さむいだった|Past い-adjective.`,
      `ここで しゃしんを（　）も いいですか。|とって|とる|とり|とった|てもいい`,
      `わたしは ねこ（　）すきです。|が|を|に|で|すき takes が.`,
    ],
    'Sentence order ならべかえ': [
      `Which comes 3rd?\nこれ / は / 母 / の / かばん / です|母|は|の|かばん|これは母のかばんです。`,
      `Which comes 3rd?\n日本語 / の / 本 / を / よみます|本|の|を|よみます|日本語の本をよみます。`,
      `Which comes 3rd?\nきのう / ともだち / と / あそびました|と|きのう|ともだち|あそびました|きのうともだちとあそびました。`,
    ],
    'Reading どっかい': [
      `たなかさんは まいにち 六時に おきて、こうえんを はしります。それから あさごはんを たべます。~たなかさんは はしる まえに 何を しますか。|おきます|あさごはんを たべます|ねます|しごとを します|`,
      `あしたは 雨です。ピクニックは 日よう日に します。~ピクニックは いつですか。|日よう日|あした|きょう|土よう日|`,
    ],
    'Listening ちょうかい': [
      `すみません、りんごを みっつ ください。~How many apples?|three|one|two|four|`,
      `としょかんは 九時から 五時まで です。~When does the library close?|5:00|9:00|4:00|6:00|`,
      `きょうは バスではなく、あるいて きました。~How did they come today?|on foot|by bus|by train|by bike|`,
    ],
  },
  n4: {
    'Kanji 漢字': [
      `「旅行」の よみかた|りょこう|りょうこう|りょこ|たびぎょう|travel`,
      `「準備」の よみかた|じゅんび|じゅうび|じゅんぴ|しゅんび|preparation`,
      `「経験」の よみかた|けいけん|けいげん|きょうけん|けけん|experience`,
      `「集める」の よみかた|あつめる|まとめる|きめる|はじめる|to collect`,
      `「便利」の よみかた|べんり|びんり|べんい|ふべん|convenient`,
    ],
    'Grammar ぶんぽう': [
      `雨が ふり（　）です。|そう|よう|らしい|みたい|Stem + そう: looks about to.`,
      `日本へ 行った（　）が あります。|こと|もの|の|ところ|Past experience.`,
      `薬を のま（　）なりません。|なければ|ないで|なくても|ずに|Must do.`,
      `先生に ほめ（　）。|られました|させました|れました|ました|Passive.`,
      `音楽を 聞き（　）勉強します。|ながら|まで|たり|し|While doing.`,
      `春に なる（　）、花が さきます。|と|を|で|が|Natural result.`,
    ],
    'Reading どっかい': [
      `会議は 三時からでしたが、部長が おくれるので、四時からに なりました。~会議が おそくなった 理由は？|部長が おくれるから|へやが ないから|雨だから|三時が 休みだから|`,
    ],
    'Listening ちょうかい': [
      `帰る前に、この書類をコピーしておいてください。~What must be done before leaving?|copy the documents|send the documents|sign the documents|throw them away|`,
    ],
  },
};
export function deal(key, len, n) {
  shared.S.deck = shared.S.deck || {};
  let d = (shared.S.deck[key] || []).filter((i) => i < len);
  const out = d.splice(0, n);
  if (out.length < Math.min(n, len)) {
    d = shuffle([...Array(len).keys()].filter((i) => !out.includes(i)));
    out.push(...d.splice(0, Math.min(n, len) - out.length));
  }
  shared.S.deck[key] = d;
  return out;
}
export function parseEx(row, sec) {
  const t = row.split('~'),
    ctx = t.length > 1 ? t.shift() : '',
    p = t[0].split('|'),
    tf = sec.startsWith('Reading (');
  return {
    ctx,
    q: p[0],
    a: p[1],
    e: tf ? p[2] : p[5],
    opts: tf ? ['True', 'False', 'Not Given'] : shuffle(p.slice(1, 5)),
    listen: /^Listening/.test(sec),
  };
}
const say = (t, l) => {
  try {
    const u = new SpeechSynthesisUtterance(t);
    u.lang = l;
    u.rate = 0.85;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  } catch (e) {}
};
function exam(lv, sec) {
  const bank = EX[lv][sec],
    qs = shared.examQs(lv, sec),
    en = lv == 'ielts';
  let i = 0,
    right = 0;
  const back = () => (en ? shared.learnHome('english') : shared.japaneseHub());
  const view = (title, build, btns) => {
    if (!en) return shared.jpPanel(title, build, btns);
    const r = lroot('english');
    lhead(r, 'english', title, back, '← Back');
    const m = shared.el('div', 'lm');
    build(m);
    btns.forEach(([t, f, c]) => {
      const b = shared.el('button', c || '', t);
      b.onclick = f;
      m.append(b);
    });
    r.append(m);
  };
  const ask = (pick) => {
    const x = qs[i],
      done = pick != null;
    view(
      sec + ' · ' + (i + 1) + '/' + qs.length,
      (m) => {
        if (x.listen) {
          const b = shared.el('button', 'spk', '🔊 Play');
          b.onclick = () => say(x.ctx, en ? 'en-GB' : 'ja-JP');
          m.append(b);
        }
        if (x.ctx && (!x.listen || done)) m.append(shared.el('div', 'exctx', x.ctx));
        m.append(shared.el('div', en ? 'lq' : 'jq small', x.q));
        const w = shared.el('div', en ? 'lopts' : 'opts');
        x.opts.forEach((o) => {
          const b = shared.el(
            'button',
            en ? (done ? (o == x.a ? 'right' : o == pick ? 'wrong' : '') : '') : 'jopt',
            (done && !en ? (o == x.a ? '✓ ' : o == pick ? '✗ ' : '') : '') + o,
          );
          b.disabled = done;
          b.onclick = () => {
            if (o == x.a) {
              right++;
              gainXp(6);
            }
            ask(o);
            keep();
          };
          w.append(b);
        });
        m.append(w);
        if (done)
          m.append(
            shared.el(
              'div',
              'exctx',
              (pick == x.a ? 'Correct. ' : 'Answer: ' + x.a + '. ') + (x.e || ''),
            ),
          );
      },
      done
        ? [
            [
              i + 1 < qs.length ? 'Next' : 'See score',
              () => {
                i++;
                i < qs.length
                  ? ask()
                  : view(
                      'Score',
                      (m) =>
                        m.append(
                          shared.el('div', 'exctx', right + ' of ' + qs.length + ' correct'),
                        ),
                      [
                        ['Next set', () => exam(lv, sec), 'go'],
                        ['Back', back],
                      ],
                    );
              },
              'go',
            ],
          ]
        : en
          ? []
          : [['Quit', back]],
    );
  };
  ask();
}
const exRow = (host, lv, label) => {
  host.append(shared.el('p', 'sub', label));
  Object.keys(EX[lv]).forEach((s) => {
    const b = shared.el('button', '', s + ' (' + (shared.examGen?.[lv]?.[s]?.length ? '∞' : EX[lv][s].length) + ')');
    b.style.cssText = 'display:block;width:100%;margin:6px 0';
    b.onclick = () => exam(lv, s);
    host.append(b);
  });
};
{
  const hub = shared.japaneseHub;
  shared.japaneseHub = function () {
    hub();
    const b = shared.$('box'),
      w = shared.el('div');
    const hallBtn = shared.el('button', 'go', '🎌 JLPT Hall · N5 → N1 practice and tests');
    hallBtn.onclick = () => shared.jlptHall();
    w.append(hallBtn);
    b.insertBefore(w, b.querySelector('.jcard'));
  };
  const home = shared.learnHome;
  shared.learnHome = function (s) {
    home(s);
    if (s != 'english') return;
    const m = document.querySelector('#learn .lm'),
      w = shared.el('div');
    const hallBtn = shared.el('button', 'go', '📝 IELTS Hall · 118 questions, 3 levels');
    hallBtn.onclick = () => shared.ieltsHall();
    w.append(hallBtn);
    exRow(w, 'ielts', 'IELTS practice');
    m.insertBefore(w, m.children[1]);
  };
  // Easy / Medium / Hard: skip questions seen in recent rounds
  shared.jpGen = function (lv) {
    shared.S.jp.recent = shared.S.jp.recent || [];
    const old = new Set(shared.S.jp.recent),
      q = [],
      seen = new Set();
    for (let t = 0; q.length < 20 && t < 1500; t++) {
      const x = pick(JPG[lv])(),
        k = x.prompt + x.ask + (x.right || '');
      if (seen.has(k) || x.opts.length < 2 || (old.has(k) && t < 1100)) continue;
      seen.add(k);
      q.push(x);
    }
    shared.S.jp.recent = [...shared.S.jp.recent, ...seen].slice(-150);
    keep();
    shared.JG = { q, i: 0, right: 0, xp: 0, lv };
    jpGenAsk();
  };
}
