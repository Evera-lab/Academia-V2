// ===== Course content. Slide: [heading, text, optional example]. Question types: mc, num, build, sw =====
// room(): tiny floor-plan pictures for the interior design lessons. Parts are [x,y,w,h,colour].
const room = (parts, note) =>
  '<svg viewBox="0 0 100 70" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="70" fill="#efe6d6"/><rect x="1" y="1" width="98" height="68" fill="#f9f4ea" stroke="#5a4a3a" stroke-width="2"/>' +
  '<rect x="6" y="67" width="16" height="3" fill="#6fa07a"/><text x="14" y="63" font-size="5" text-anchor="middle" fill="#3d6b49">door</text>' +
  parts
    .map(
      (p) =>
        '<rect x="' +
        p[0] +
        '" y="' +
        p[1] +
        '" width="' +
        p[2] +
        '" height="' +
        p[3] +
        '" rx="2" fill="' +
        p[4] +
        '" stroke="#0003"/>',
    )
    .join('') +
  (note || '') +
  '</svg>';
export const SUBJ = {
  math: {
    teacher: 'arthur',
    name: 'Mathematics',
    short: 'Mathematics',
    cls: 'chalk',
    word: 'Board',
    badge: 'b_math',
    tag: 'Fractions, shapes, patterns',
    line: 'Let us work through it slowly. One step at a time, and no guessing. Guessing is… allowed only after the first three steps.',
    fb: ['Correct. The numbers agree with you.', 'Not yet. Let us check the steps.'],
    done: [
      'Passed. Barely, but passed.',
      'Good work. The numbers approve.',
      'Perfect. Every figure in its place.',
    ],
    lessons: [
      {
        id: 'm1',
        t: 'Fractions of a number',
        s: 'Split into equal groups, then take some',
        slides: [
          [
            'What is a fraction?',
            'A fraction shows equal parts of a whole.\nThe bottom number (denominator) says how many equal parts.\nThe top number (numerator) says how many we take.',
            'Example: 3/4 means 4 equal parts, take 3.',
          ],
          [
            'A fraction of a number',
            'Divide by the bottom number, then multiply by the top number.',
            '3/4 of 20\n20 ÷ 4 = 5\n5 × 3 = 15',
          ],
          [
            'Which piece is bigger?',
            'When the top number is the same, the smaller bottom number gives the bigger piece.',
            '1/3 is bigger than 1/5, because thirds are cut into fewer pieces.',
          ],
        ],
        qs: [
          { t: 'num', q: 'What is 1/2 of 18?', a: '9', e: '18 ÷ 2 = 9.' },
          { t: 'num', q: 'What is 3/5 of 25?', a: '15', e: '25 ÷ 5 = 5, then 5 × 3 = 15.' },
          {
            q: 'Which fraction is the largest?',
            o: ['1/8', '1/4', '1/2', '1/3'],
            a: 2,
            e: 'The smallest bottom number gives the biggest piece: 1/2.',
          },
          { t: 'num', q: 'What is 2/3 of 12?', a: '8', e: '12 ÷ 3 = 4, then 4 × 2 = 8.' },
        ],
      },
      {
        id: 'm2',
        t: 'Perimeter and area',
        s: 'Walk around it, then cover it',
        slides: [
          [
            'Perimeter',
            'The perimeter is the distance around a shape. Add every side.',
            'Rectangle 6 by 4:\n6 + 4 + 6 + 4 = 20',
          ],
          [
            'Area',
            'The area is the space inside a shape, measured in square units.',
            'Rectangle: length × width\n6 × 4 = 24 cm²',
          ],
          [
            'Angles in a triangle',
            'The three angles of any triangle always add up to 180°.',
            'Angles 60°, 60°, and ?\n180 − 120 = 60°',
          ],
        ],
        qs: [
          {
            t: 'num',
            q: 'A rectangle is 7 cm by 3 cm. What is its area in cm²?',
            a: '21',
            e: '7 × 3 = 21.',
          },
          {
            t: 'num',
            q: 'A square has sides of 6 cm. What is its perimeter in cm?',
            a: '24',
            e: '4 sides × 6 cm = 24 cm.',
          },
          {
            q: 'The angles of a triangle add up to…',
            o: ['90°', '180°', '270°', '360°'],
            a: 1,
            e: 'Always 180°.',
          },
          {
            t: 'num',
            q: 'A rectangle is 5 cm by 9 cm. What is its perimeter in cm?',
            a: '28',
            e: '5 + 9 + 5 + 9 = 28.',
          },
        ],
      },
      {
        id: 'm3',
        t: 'Patterns and equations',
        s: 'Find the rule, then use it',
        slides: [
          [
            'Number patterns',
            'Look for the rule: do the numbers add, multiply, or follow a shape?',
            '2, 4, 8, 16 → each number doubles.',
          ],
          [
            'Balancing equations',
            'Whatever you do to one side, do to the other side.',
            'x + 7 = 20\nSubtract 7 from both sides:\nx = 13',
          ],
          [
            'Multiplying and dividing',
            'To undo multiplying, divide.',
            '5x = 35\nDivide both sides by 5:\nx = 7',
          ],
        ],
        qs: [
          {
            t: 'num',
            q: '3, 6, 12, 24, … What comes next?',
            a: '48',
            e: 'Each number doubles: 24 × 2 = 48.',
          },
          { t: 'num', q: 'x + 7 = 20. What is x?', a: '13', e: '20 − 7 = 13.' },
          { t: 'num', q: '5x = 35. What is x?', a: '7', e: '35 ÷ 5 = 7.' },
          {
            q: 'What comes next? 1, 4, 9, 16, …',
            o: ['20', '24', '25', '36'],
            a: 2,
            e: 'Square numbers: 5 × 5 = 25.',
          },
        ],
      },
    ],
  },
  english: {
    teacher: 'evelyn',
    name: 'English',
    short: 'English',
    cls: 'paper',
    word: 'Chapter',
    badge: 'b_english',
    tag: 'Grammar, tenses, vocabulary',
    line: 'Come, sit down. Every word has a story, and today we get to read a few of them together.',
    fb: ['Lovely. That reads beautifully.', 'Hm, not quite. Let’s read it again.'],
    done: [
      'A good first draft!',
      'A fine chapter, well told.',
      'Perfectly written. I’m framing this one.',
    ],
    lessons: [
      {
        id: 'e1',
        t: 'Nouns, verbs and adjectives',
        s: 'The building blocks of a sentence',
        slides: [
          ['Nouns', 'A noun names a person, place, thing or idea.', 'teacher, library, happiness'],
          ['Verbs', 'A verb shows an action or a state.', 'She reads. They are happy.'],
          ['Adjectives', 'An adjective describes a noun.', 'a quiet library · a golden globe'],
        ],
        qs: [
          {
            t: 'build',
            q: 'Put the words in order to make a sentence.',
            w: ['The', 'cat', 'sat', 'on', 'the', 'mat'],
            x: ['sit'],
            e: 'Subject, verb, then place: “The cat sat on the mat.”',
          },
          {
            q: 'Which word is an adjective?  “The tall tower stood alone.”',
            o: ['tall', 'tower', 'stood', 'alone'],
            a: 0,
            e: '“Tall” describes the tower.',
          },
          {
            q: 'In “Birds sing”, which word is the verb?',
            o: ['Birds', 'sing'],
            a: 1,
            e: '“Sing” is the action.',
          },
          {
            t: 'build',
            q: 'Build the sentence.',
            w: ['She', 'reads', 'a', 'book', 'every', 'day'],
            x: ['read'],
            e: 'With “she”, the verb takes an -s: reads.',
          },
        ],
      },
      {
        id: 'e2',
        t: 'Tenses',
        s: 'Past, present and future',
        slides: [
          [
            'Simple present',
            'We use it for habits and facts. With he, she and it, add -s.',
            'She walks to school.',
          ],
          [
            'Simple past',
            'Regular verbs add -ed. Irregular verbs change.',
            'walk → walked\nwrite → wrote\ngo → went',
          ],
          ['Future', 'Use will + verb for the future.', 'Tomorrow we will visit the library.'],
        ],
        qs: [
          {
            q: 'Yesterday I ___ to the library.',
            o: ['go', 'went', 'gone', 'going'],
            a: 1,
            e: 'The past of “go” is “went”.',
          },
          {
            q: 'What is the past tense of “write”?',
            o: ['writed', 'wrote', 'written', 'writing'],
            a: 1,
            e: 'Irregular verb: write → wrote.',
          },
          {
            t: 'build',
            q: 'Build the sentence.',
            w: ['They', 'are', 'playing', 'in', 'the', 'garden'],
            x: ['is'],
            e: '“They” is plural, so we use “are”.',
          },
          {
            q: 'Pick the correct sentence.',
            o: ['She walk to school.', 'She walks to school.', 'She walking to school.'],
            a: 1,
            e: 'He, she and it: add -s.',
          },
        ],
      },
      {
        id: 'e3',
        t: 'Words and meanings',
        s: 'Synonyms, antonyms and look-alikes',
        slides: [
          ['Synonyms', 'Words with a similar meaning.', 'happy ≈ joyful · big ≈ enormous'],
          ['Antonyms', 'Words with the opposite meaning.', 'ancient ↔ modern · hot ↔ cold'],
          [
            'Look-alikes',
            'Some words sound the same but mean different things.',
            'their (belongs to them)\nthere (a place)\nthey’re (they are)',
          ],
        ],
        qs: [
          {
            q: 'Which word means the same as “happy”?',
            o: ['joyful', 'gloomy', 'angry', 'tired'],
            a: 0,
            e: 'Joyful means full of joy.',
          },
          {
            q: 'What is the opposite of “ancient”?',
            o: ['old', 'modern', 'tall', 'dusty'],
            a: 1,
            e: 'Ancient means very old, so its opposite is modern.',
          },
          {
            q: '___ going to the garden. (They are)',
            o: ['Their', 'There', 'They’re'],
            a: 2,
            e: 'They’re = they are.',
          },
          {
            t: 'build',
            q: 'Build the sentence.',
            w: ['Every', 'word', 'has', 'a', 'story'],
            x: ['have'],
            e: '“Every word has a story.” Evelyn’s motto!',
          },
        ],
      },
    ],
  },
  science: {
    teacher: 'felix',
    name: 'Science',
    short: 'Science',
    cls: 'lab',
    word: 'Experiment',
    badge: 'b_science',
    tag: 'Plants, matter, forces',
    line: 'Welcome to the lab! Rule one: wear goggles. Rule two: there are no bad questions, only untested ones.',
    fb: ['HYPOTHESIS CONFIRMED.', 'UNEXPECTED RESULT. RE-RUN.'],
    done: [
      'Results logged. Needs more data!',
      'Solid experiment. No explosions!',
      'Flawless. Publish this immediately.',
    ],
    lessons: [
      {
        id: 's1',
        t: 'How plants make food',
        s: 'Photosynthesis, step by step',
        slides: [
          [
            'Photosynthesis',
            'Plants make their own food using light, water and carbon dioxide.',
            'light + water + CO₂ → sugar + oxygen',
          ],
          [
            'Where it happens',
            'Leaves hold chlorophyll, the green pigment that captures sunlight. Roots absorb water.',
            '',
          ],
          [
            'Why it matters',
            'Photosynthesis releases oxygen, the gas we breathe.',
            'No plants, no air to breathe.',
          ],
        ],
        qs: [
          {
            q: 'Which gas do plants release during photosynthesis?',
            o: ['Carbon dioxide', 'Oxygen', 'Nitrogen', 'Helium'],
            a: 1,
            e: 'Plants release oxygen.',
          },
          {
            q: 'Which part of a plant absorbs water from the soil?',
            o: ['Leaves', 'Roots', 'Flowers', 'Seeds'],
            a: 1,
            e: 'Roots drink up water and minerals.',
          },
          {
            t: 'build',
            q: 'Put the steps in the right order.',
            w: [
              'Light hits the leaf',
              'Chlorophyll captures it',
              'Water and CO₂ combine',
              'Sugar and oxygen form',
            ],
            x: [],
            e: 'Light → capture → combine → make food and oxygen.',
          },
          {
            q: 'What does chlorophyll do?',
            o: ['Captures sunlight', 'Absorbs water', 'Makes seeds', 'Smells nice'],
            a: 0,
            e: 'Chlorophyll is the green pigment that captures light.',
          },
        ],
      },
      {
        id: 's2',
        t: 'States of matter',
        s: 'Solid, liquid, gas',
        slides: [
          [
            'Three states',
            'Matter is solid, liquid or gas, depending on how fast its particles move.',
            'Solid: packed tight\nLiquid: sliding past\nGas: flying free',
          ],
          [
            'Changing state',
            'Heat gives particles energy. Melting: solid to liquid. Boiling: liquid to gas.',
            'Water freezes at 0 °C and boils at 100 °C.',
          ],
          [
            'Cooling down',
            'Cooling reverses it: gas condenses to liquid, liquid freezes to solid.',
            'Steam on a cold window turns back into drops.',
          ],
        ],
        qs: [
          {
            q: 'What state of matter is water vapour?',
            o: ['Solid', 'Liquid', 'Gas', 'Plasma'],
            a: 2,
            e: 'Vapour is water as a gas.',
          },
          {
            q: 'At what temperature does water freeze?',
            o: ['0 °C', '10 °C', '32 °C', '100 °C'],
            a: 0,
            e: '0 °C.',
          },
          {
            t: 'build',
            q: 'Heat ice step by step. Order the states.',
            w: ['Solid ice', 'Liquid water', 'Water vapour'],
            x: [],
            e: 'Solid → liquid → gas as it heats up.',
          },
          {
            q: 'What is it called when a gas turns into a liquid?',
            o: ['Melting', 'Condensing', 'Boiling', 'Freezing'],
            a: 1,
            e: 'Condensation, like drops on a cold glass.',
          },
        ],
      },
      {
        id: 's3',
        t: 'Forces and space',
        s: 'Gravity, light and the Moon',
        slides: [
          [
            'Gravity',
            'Gravity is the force that pulls objects toward each other. It keeps us on the ground.',
            '',
          ],
          [
            'The Solar System',
            'Mercury is the closest planet to the Sun. The Earth is third.',
            'Mercury, Venus, Earth, Mars…',
          ],
          ['Moonlight', 'The Moon makes no light of its own. It reflects sunlight.', ''],
        ],
        qs: [
          {
            q: 'Which force pulls objects toward the Earth?',
            o: ['Magnetism', 'Friction', 'Gravity', 'Wind'],
            a: 2,
            e: 'Gravity.',
          },
          {
            q: 'Which planet is closest to the Sun?',
            o: ['Venus', 'Mercury', 'Earth', 'Mars'],
            a: 1,
            e: 'Mercury.',
          },
          {
            q: 'Why can we see the Moon shine?',
            o: [
              'It makes its own light',
              'It reflects sunlight',
              'It is on fire',
              'It reflects the oceans',
            ],
            a: 1,
            e: 'It bounces back sunlight.',
          },
          {
            q: 'Which of these conducts electricity well?',
            o: ['Rubber', 'Copper', 'Wood', 'Plastic'],
            a: 1,
            e: 'Metals like copper let current flow.',
          },
        ],
      },
    ],
  },
  geology: {
    teacher: 'sora',
    name: 'Geology',
    short: 'Geology',
    cls: 'stone',
    word: 'Specimen',
    badge: 'b_geology',
    tag: 'Rocks, minerals, fossils',
    line: 'Tch. Fine. Sit. Don’t touch the samples, and don’t talk while I’m explaining the layers.',
    fb: ['…Correct. Don’t get smug.', 'Wrong. Look at the layers again.'],
    done: [
      'Hmph. A beginner’s specimen.',
      '…Not bad. I’ll allow it.',
      'Flawless. …I’m not impressed. (I am impressed.)',
    ],
    lessons: [
      {
        id: 'g1',
        t: 'Three rock families',
        s: 'Igneous, sedimentary, metamorphic',
        slides: [
          [
            'Igneous',
            'Formed from cooled magma or lava. Granite cooled slowly underground; obsidian cooled fast.',
            'Igneous = “from fire”.',
          ],
          [
            'Sedimentary',
            'Formed when layers of sand, mud and shells pile up and harden.',
            'Limestone, sandstone, shale.',
          ],
          [
            'Metamorphic',
            'Rock changed by heat and pressure.',
            'Limestone → marble\nShale → slate',
          ],
        ],
        qs: [
          {
            q: 'Which rock type forms from cooled magma?',
            o: ['Sedimentary', 'Igneous', 'Metamorphic', 'Organic'],
            a: 1,
            e: 'Igneous: from fire.',
          },
          {
            q: 'Limestone squeezed and heated deeply becomes…',
            o: ['Granite', 'Marble', 'Obsidian', 'Sandstone'],
            a: 1,
            e: 'Metamorphic: limestone → marble.',
          },
          {
            q: 'Which family forms in layers of sediment?',
            o: ['Igneous', 'Sedimentary', 'Metamorphic', 'Volcanic'],
            a: 1,
            e: 'Sediment piles up and hardens.',
          },
          {
            t: 'build',
            q: 'Order the steps that make a sedimentary rock.',
            w: [
              'Rock breaks into sediment',
              'Layers pile up',
              'Pressure compacts them',
              'Sedimentary rock forms',
            ],
            x: [],
            e: 'Weathering → deposition → compaction → rock.',
          },
        ],
      },
      {
        id: 'g2',
        t: 'Minerals and hardness',
        s: 'The Mohs scale',
        slides: [
          [
            'What is a mineral?',
            'A mineral is a natural solid with a fixed chemical makeup and crystal structure. Rocks are made of minerals.',
            'Quartz grows in six-sided columns.',
          ],
          [
            'The Mohs scale',
            'Hardness is measured from 1 (talc) to 10 (diamond). A harder mineral scratches a softer one.',
            'Talc 1 · Calcite 3 · Quartz 7 · Diamond 10',
          ],
          [
            'The acid test',
            'Limestone contains carbonate. A drop of weak acid makes it fizz with carbon dioxide.',
            '',
          ],
        ],
        qs: [
          {
            q: 'Which mineral is hardest?',
            o: ['Talc', 'Quartz', 'Diamond', 'Calcite'],
            a: 2,
            e: 'Diamond scores 10.',
          },
          {
            t: 'build',
            q: 'Order from softest to hardest.',
            w: ['Talc', 'Calcite', 'Quartz', 'Diamond'],
            x: [],
            e: 'Talc 1, calcite 3, quartz 7, diamond 10.',
          },
          {
            q: 'Which gas fizzes out when acid meets limestone?',
            o: ['Oxygen', 'Carbon dioxide', 'Helium', 'Hydrogen'],
            a: 1,
            e: 'Carbonate rocks release carbon dioxide.',
          },
          {
            q: 'A harder mineral will…',
            o: ['Scratch a softer one', 'Melt a softer one', 'Glow', 'Float'],
            a: 0,
            e: 'Hardness is scratch resistance.',
          },
        ],
      },
      {
        id: 'g3',
        t: 'Fossils and deep time',
        s: 'Stone remembers',
        slides: [
          [
            'What is a fossil?',
            'A fossil is the preserved trace of ancient life: a shell, bone, leaf or footprint.',
            'Most fossils are found in sedimentary rock.',
          ],
          [
            'Layers tell time',
            'Older layers lie beneath younger ones, unless the rock has been folded.',
            '',
          ],
          [
            'Moving ground',
            'Earth’s crust is broken into tectonic plates that slowly move, building mountains and causing earthquakes.',
            '',
          ],
        ],
        qs: [
          {
            q: 'What is a fossil?',
            o: [
              'A crystal',
              'A preserved trace of ancient life',
              'A volcanic rock',
              'A mineral vein',
            ],
            a: 1,
            e: 'Fossils preserve ancient life in stone.',
          },
          {
            q: 'In undisturbed layers, the oldest rock is…',
            o: ['At the bottom', 'At the top', 'In the middle', 'Everywhere'],
            a: 0,
            e: 'New layers pile on top of old.',
          },
          {
            q: 'What layer of the Earth do we live on?',
            o: ['Mantle', 'Core', 'Crust', 'Atmosphere'],
            a: 2,
            e: 'The crust is the thin outer shell.',
          },
          {
            q: 'Tectonic plates are pieces of…',
            o: ['The crust and upper mantle', 'The core', 'The ocean', 'The atmosphere'],
            a: 0,
            e: 'They slowly move and shape the planet.',
          },
        ],
      },
    ],
  },
  design: {
    teacher: 'yuwanda',
    name: 'Interior Design',
    short: 'Interior Design',
    cls: 'studio',
    word: 'Moodboard',
    badge: 'b_design',
    tag: 'Colour, light, layout',
    line: 'Welcome to my studio. We’ll start with how a room feels, and work our way to where each piece belongs.',
    fb: ['Beautifully chosen.', 'Hmm, let’s look at that again.'],
    done: [
      'A promising first sketch.',
      'A well-composed room.',
      'Gallery-worthy. I’d hang this one.',
    ],
    lessons: [
      {
        id: 'd1',
        t: 'Colour and palette',
        s: 'Warm, cool and complementary',
        slides: [
          [
            'The colour wheel',
            'Warm colours (red, orange, yellow) feel cosy. Cool colours (blue, green, purple) feel calm.',
            'Colours opposite on the wheel are complementary: blue ↔ orange.',
          ],
          [
            'The 60-30-10 rule',
            'Use a main colour for 60% of a room, a secondary colour for 30%, and an accent for 10%.',
            '60% walls · 30% sofa and curtains · 10% cushions and art',
          ],
          [
            'One-colour schemes',
            'A monochromatic room uses different shades of a single colour. Add texture to keep it interesting.',
            '',
          ],
        ],
        qs: [
          {
            t: 'sw',
            q: 'The walls are deep blue. Which cushion colour is its complement?',
            base: '#264b7a',
            o: ['#e0883a', '#4f9d6a', '#8a5fb0'],
            n: ['Burnt orange', 'Sage green', 'Violet'],
            a: 0,
            e: 'Orange sits opposite blue on the wheel, so it makes the blue pop.',
          },
          {
            q: 'In the 60-30-10 rule, what is the 10%?',
            o: ['Accent colour', 'Main wall colour', 'Flooring', 'Ceiling'],
            a: 0,
            e: 'The accent: cushions, art, small objects.',
          },
          {
            t: 'sw',
            q: 'Make this cold, grey living room feel cosy. Pick the sofa colour.',
            base: '#aeb7c2',
            o: ['#c9704a', '#7f9fbf', '#9aa0a6'],
            n: ['Terracotta', 'Ice blue', 'Cool grey'],
            a: 0,
            e: 'Terracotta is warm, and it brings the whole room up in temperature.',
          },
          {
            q: 'Which scheme uses shades of one colour?',
            o: ['Monochromatic', 'Complementary', 'Triadic', 'Random'],
            a: 0,
            e: 'Mono means one.',
          },
        ],
      },
      {
        id: 'd2',
        t: 'Light and mood',
        s: 'Layers of light',
        slides: [
          [
            'Three layers',
            'Ambient light fills the room, task light helps you work, accent light highlights art or texture.',
            'Ceiling light · desk lamp · picture light',
          ],
          [
            'Warm or cool?',
            'Warm white light (around 2700 K) feels cosy. Cool white light (above 4000 K) feels bright and alert.',
            'Bedrooms and living rooms: warm. Workrooms: cooler.',
          ],
          [
            'Natural light',
            'Keep windows clear. Mirrors across from a window bounce daylight deeper into a room.',
            '',
          ],
        ],
        qs: [
          {
            q: 'Which lighting makes a living room feel cosy?',
            o: ['Warm, soft lamps', 'One bright overhead tube', 'Cold blue spotlights', 'No light'],
            a: 0,
            e: 'Warm, layered lamps feel relaxing.',
          },
          {
            q: 'A reading lamp beside a chair is…',
            o: ['Task light', 'Ambient light', 'Accent light', 'Daylight'],
            a: 0,
            e: 'It helps you do a task: read.',
          },
          {
            q: 'A small, dark room feels bigger with…',
            o: [
              'Light colours and a mirror',
              'Dark walls',
              'More large furniture',
              'Thick curtains over the window',
            ],
            a: 0,
            e: 'Light colours and mirrors bounce light around.',
          },
          {
            q: 'Curtains hung near the ceiling make the room look…',
            o: ['Taller', 'Lower', 'Darker', 'Smaller'],
            a: 0,
            e: 'The eye follows the line upward.',
          },
        ],
      },
      {
        id: 'd3',
        t: 'Layout and flow',
        s: 'Where everything belongs',
        slides: [
          ['Walkways', 'Leave about 90 cm (3 feet) for main walkways. Never block the door.', ''],
          [
            'Anchor the group',
            'A rug should be big enough that at least the front legs of the sofa and chairs sit on it.',
            '',
          ],
          [
            'Focal point',
            'Every room needs one thing that pulls the eye: a window, a fireplace, a large painting. Arrange seating toward it.',
            '',
          ],
        ],
        qs: [
          {
            qh: 'Which layout leaves a clear path from the door?',
            h: true,
            o: [
              room([
                [5, 30, 70, 18, '#a9794a'],
                [60, 8, 34, 16, '#38598b'],
              ]),
              room([
                [60, 8, 34, 18, '#38598b'],
                [84, 32, 12, 26, '#a9794a'],
              ]),
              room([
                [10, 50, 60, 12, '#38598b'],
                [40, 26, 18, 16, '#a9794a'],
              ]),
            ],
            a: 1,
            e: 'In the middle layout, furniture hugs the walls and a clear lane runs from the door.',
          },
          {
            qh: 'Where should the rug go so the sofa and table feel like one group?',
            h: true,
            o: [
              room([
                [60, 5, 30, 22, '#c9604a'],
                [8, 34, 50, 14, '#38598b'],
              ]),
              room([
                [14, 34, 70, 22, '#c9604a'],
                [18, 30, 50, 14, '#38598b'],
                [32, 44, 22, 8, '#a9794a'],
              ]),
              room([
                [4, 44, 18, 16, '#c9604a'],
                [40, 10, 50, 14, '#38598b'],
              ]),
            ],
            a: 1,
            e: 'The rug sits under the front of the sofa and under the table, tying them together.',
          },
          {
            q: 'What does “focal point” mean?',
            o: [
              'The first thing the eye is drawn to',
              'The smallest object',
              'The door',
              'The ceiling light',
            ],
            a: 0,
            e: 'A fireplace, window or painting can anchor the room.',
          },
          {
            q: 'How much clear walkway is comfortable?',
            o: ['About 90 cm', 'About 10 cm', 'About 3 m', 'None'],
            a: 0,
            e: 'Around 90 cm lets two people pass.',
          },
        ],
      },
    ],
  },
  arch: {
    teacher: 'aressaga',
    name: 'Architecture',
    short: 'Architecture',
    cls: 'blue',
    word: 'Sheet',
    badge: 'b_arch',
    tag: 'Loads, plans, strong shapes',
    line: 'Every building is a lesson in how weight travels. Grab a pencil. We begin with the plan.',
    fb: ['Structurally sound.', 'There is a flaw in that design.'],
    done: [
      'A rough sketch. It stands.',
      'A solid set of drawings.',
      'Perfect. Approved for construction.',
    ],
    lessons: [
      {
        id: 'a1',
        t: 'Arches and loads',
        s: 'How weight travels',
        slides: [
          [
            'Load',
            'A load is the weight a structure must carry: people, books, furniture and the building itself.',
            'A library floor carries far more load than a bedroom floor.',
          ],
          [
            'The arch',
            'An arch turns downward weight into sideways and downward push along its curve, so it can carry big loads over wide openings.',
            'That’s why the academy’s tall windows are arched.',
          ],
          [
            'Foundations',
            'Foundations spread the building’s weight over a large area of ground.',
            '',
          ],
        ],
        qs: [
          {
            q: 'What is a “load” in architecture?',
            o: [
              'The weight a structure carries',
              'A type of window',
              'A paint colour',
              'A floor plan symbol',
            ],
            a: 0,
            e: 'Loads are the weights a building must carry.',
          },
          {
            q: 'Why are arches strong?',
            o: [
              'They push weight outward and down along the curve',
              'They are made of gold',
              'They are light',
              'They have no weight',
            ],
            a: 0,
            e: 'The curve guides weight down both sides.',
          },
          {
            q: 'What do foundations do?',
            o: [
              'Spread the weight over the ground',
              'Hold the roof tiles',
              'Provide windows',
              'Decorate the entrance',
            ],
            a: 0,
            e: 'They spread the load.',
          },
          {
            q: 'A library floor needs to be…',
            o: [
              'Stronger than a bedroom floor',
              'Weaker than a bedroom floor',
              'Made of glass',
              'Hung from the ceiling',
            ],
            a: 0,
            e: 'Full bookshelves are heavy.',
          },
        ],
      },
      {
        id: 'a2',
        t: 'Reading floor plans',
        s: 'Scale, walls and doors',
        slides: [
          [
            'Plans from above',
            'A floor plan is a drawing of a room as if the roof were removed.',
            'Thick lines = walls\nGaps with arcs = doors',
          ],
          [
            'Scale',
            'A scale shows how drawing size relates to real size.',
            '1 : 50 means 1 cm on paper = 50 cm in real life.',
          ],
          [
            'Measure and convert',
            'Multiply the drawing length by the scale number.',
            '4 cm × 50 = 200 cm = 2 m',
          ],
        ],
        qs: [
          {
            t: 'num',
            q: 'On a 1 : 50 plan, a wall is 6 cm long. How long is the real wall in cm?',
            a: '300',
            e: '6 × 50 = 300 cm.',
          },
          {
            t: 'num',
            q: 'On a 1 : 100 plan, a room is 5 cm wide. How many metres is it in real life?',
            a: '5',
            e: '5 × 100 = 500 cm = 5 m.',
          },
          {
            q: 'A floor plan shows a room…',
            o: ['From above', 'From the side', 'From inside a window', 'In 3D'],
            a: 0,
            e: 'It’s a view from above.',
          },
          {
            q: 'Which scale makes the drawing bigger?',
            o: ['1 : 20', '1 : 200', '1 : 2000'],
            a: 0,
            e: 'The smaller the second number, the larger the drawing.',
          },
        ],
      },
      {
        id: 'a3',
        t: 'Strong shapes',
        s: 'Triangles, columns, beams',
        slides: [
          [
            'Triangles don’t bend',
            'A triangle can’t change shape without changing the length of a side, so it’s the strongest shape for frames and bridges.',
            '',
          ],
          [
            'Columns and beams',
            'Columns carry weight down. Beams carry weight sideways to the columns.',
            '',
          ],
          [
            'Materials',
            'Stone and concrete are strong when squeezed (compression). Steel and timber are good when stretched (tension).',
            '',
          ],
        ],
        qs: [
          {
            q: 'Which shape is the most rigid?',
            o: ['Triangle', 'Square', 'Rectangle', 'Pentagon'],
            a: 0,
            e: 'A triangle can’t be pushed out of shape.',
          },
          {
            q: 'What does a column do?',
            o: ['Carries weight down', 'Lets light in', 'Hangs pictures', 'Holds water'],
            a: 0,
            e: 'Columns transfer load downward.',
          },
          {
            q: 'Stone is strongest when it is…',
            o: ['Squeezed (compression)', 'Stretched (tension)', 'Twisted', 'Heated'],
            a: 0,
            e: 'Stone resists squeezing very well.',
          },
          {
            t: 'build',
            q: 'Order how the weight of a roof reaches the ground.',
            w: ['Roof', 'Beam', 'Column', 'Foundation'],
            x: [],
            e: 'Roof → beam → column → foundation → ground.',
          },
        ],
      },
    ],
  },
  japanese: {
    teacher: 'evelyn',
    name: 'Japanese 日本語',
    short: 'Japanese',
    cls: 'jp',
    word: 'Lesson',
    special: true,
    tag: 'Kana, words, phrases',
  },
};
