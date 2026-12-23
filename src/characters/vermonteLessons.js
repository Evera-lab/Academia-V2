import { SUBJ } from '../data/courseContent.js';
import { TEACH } from '../learning/learningStudio.js';
import { ITEMS } from '../ui/inventoryBag.js';
import { PLAYABLE_HEROES, NPC } from '../data/characters.js';
import { TEXT } from '../data/uiText.js';

// Vermonte: lessons and playable hero.
SUBJ.crim = {
  teacher: 'vermonte',
  name: 'Criminology',
  short: 'Criminology',
  cls: 'paper',
  word: 'Case',
  badge: 'b_crim',
  tag: 'Evidence, traces, fair trials',
  line: 'Sit. A case is not solved by guessing. We observe, we record, and only then do we conclude.',
  fb: ['Correct. You were paying attention.', 'No. Look again, and assume nothing.'],
  done: ['Adequate. Recheck your notes.', 'Solid reasoning.', 'Flawless. I may have use for you.'],
  lessons: [
    {
      id: 'c1',
      t: 'Reading a scene',
      s: 'Traces and evidence',
      slides: [
        [
          'Every contact leaves a trace',
          'Locard’s exchange principle: a person takes something from a scene and leaves something behind.',
          'Fibres · soil · fingerprints',
        ],
        [
          'Protect first',
          'Secure the area and photograph it before anything is moved.',
          'Observe → record → collect',
        ],
        [
          'Chain of custody',
          'A written record of who held each item of evidence, and when.',
          'A gap in the record weakens the evidence.',
        ],
      ],
      qs: [
        {
          q: 'What do you do first at a scene?',
          o: ['Secure it', 'Pick up the evidence', 'Name a suspect'],
          a: 0,
          e: 'Protect the scene before anything changes.',
        },
        {
          q: 'Locard’s principle says every contact leaves…',
          o: ['A trace', 'A confession', 'A witness'],
          a: 0,
          e: 'Something is always exchanged.',
        },
        {
          q: 'Chain of custody records…',
          o: ['Who held evidence, and when', 'The suspect’s friends', 'The sentence'],
          a: 0,
          e: 'It shows the item was not swapped or altered.',
        },
      ],
    },
    {
      id: 'c2',
      t: 'Fair reasoning',
      s: 'Motive, bias and proof',
      slides: [
        [
          'Presumption of innocence',
          'A person is innocent until proven guilty. The accuser must prove the case.',
          '',
        ],
        [
          'Confirmation bias',
          'We tend to notice what supports our first idea. Look for what would disprove it.',
          'Ask: what else could explain this?',
        ],
        [
          'Motive is not proof',
          'A reason to act does not show that someone did it.',
          'Motive + evidence, never motive alone.',
        ],
      ],
      qs: [
        {
          q: 'Who must prove guilt?',
          o: ['The accuser', 'The accused', 'The witness'],
          a: 0,
          e: 'The burden is on the prosecution.',
        },
        {
          q: 'How do you counter confirmation bias?',
          o: ['Look for disproof', 'Trust your first idea', 'Ignore odd details'],
          a: 0,
          e: 'Test your theory against other explanations.',
        },
        {
          q: 'A strong motive alone…',
          o: ['Does not prove guilt', 'Proves guilt', 'Ends the case'],
          a: 0,
          e: 'Evidence is still needed.',
        },
      ],
    },
  ],
};
TEACH.vermonte = ['crim'];
ITEMS.b_crim = {
  n: 'Silver Magnifier',
  t: 'study',
  d: 'Mastery charm from Vermonte. You finished every Criminology lesson.',
};
PLAYABLE_HEROES.push('vermonte');
TEXT.heroNames.vermonte = 'Vermonte, Criminologist';
TEXT.heroDesc.vermonte = NPC.vermonte.desc;
