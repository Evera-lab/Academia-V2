// Quizzes. Each subject has one quest question and a bank of study questions.
// Question format: {q: text, o: [options], a: index of the correct option, hint: explanation}
// Add more questions to any "bank" array and they appear automatically.
export const QUIZ = {
  arthur: {
    quest: {
      q: 'A study table has 24 books. 3/8 of them are dictionaries. How many is that?',
      o: ['8', '9', '12'],
      a: 1,
      hint: 'Split 24 into 8 equal groups, then take 3 of those groups.',
    },
    bank: [
      {
        q: 'What is 7 × 8?',
        o: ['54', '56', '64', '48'],
        a: 1,
        hint: 'Remember “5, 6, 7, 8”: 56 = 7 × 8.',
      },
      {
        q: 'What is 3/4 of 20?',
        o: ['12', '15', '16', '5'],
        a: 1,
        hint: 'Split 20 into 4 groups of 5, then take 3 groups: 15.',
      },
      {
        q: 'Which fraction is the largest?',
        o: ['1/2', '1/3', '1/4', '1/8'],
        a: 0,
        hint: 'The smaller the bottom number, the bigger each piece.',
      },
      {
        q: 'A rectangle is 6 cm long and 4 cm wide. What is its area?',
        o: ['10 cm²', '20 cm²', '24 cm²', '48 cm²'],
        a: 2,
        hint: 'Area = length × width = 6 × 4.',
      },
      {
        q: 'Which fraction equals 0.5?',
        o: ['1/5', '1/2', '2/5', '5/2'],
        a: 1,
        hint: '0.5 is one half.',
      },
      {
        q: 'What comes next? 2, 4, 8, 16, …',
        o: ['18', '24', '32', '20'],
        a: 2,
        hint: 'Each number doubles, so 16 × 2 = 32.',
      },
      {
        q: 'What is the perimeter of a square with sides of 5 cm?',
        o: ['10 cm', '15 cm', '20 cm', '25 cm'],
        a: 2,
        hint: 'Perimeter is the distance around: 4 sides × 5 cm.',
      },
      {
        q: 'What is 15% of 200?',
        o: ['15', '20', '30', '35'],
        a: 2,
        hint: '10% of 200 is 20 and 5% is 10. Add them: 30.',
      },
      {
        q: 'Solve: x + 9 = 21. What is x?',
        o: ['11', '12', '13', '30'],
        a: 1,
        hint: 'Subtract 9 from both sides: 21 − 9 = 12.',
      },
      {
        q: 'The three angles of a triangle add up to…',
        o: ['90°', '180°', '270°', '360°'],
        a: 1,
        hint: 'A triangle’s angles always make a straight line: 180°.',
      },
    ],
  },
  evelyn: {
    quest: {
      q: 'Complete the welcome note: “She ___ to the academy every morning.”',
      o: ['walk', 'walks', 'walking'],
      a: 1,
      hint: '“She” is one person, so the present-tense verb takes an -s.',
    },
    bank: [
      {
        q: 'Which word is a noun?',
        o: ['quickly', 'happiness', 'jump', 'beautiful'],
        a: 1,
        hint: 'A noun names a person, place, thing or idea.',
      },
      {
        q: 'Choose the correct word: “They ___ going to the library.”',
        o: ['is', 'am', 'are', 'be'],
        a: 2,
        hint: '“They” is plural, so we use “are”.',
      },
      {
        q: 'What is the opposite (antonym) of “ancient”?',
        o: ['old', 'modern', 'tall', 'dusty'],
        a: 1,
        hint: 'Ancient means very old; the opposite is new or modern.',
      },
      {
        q: 'Which sentence is written correctly?',
        o: ['Lets go to the garden.', 'Let’s go to the garden.', 'Lets’ go to the garden.'],
        a: 1,
        hint: 'Let’s is short for “let us”, so it needs an apostrophe.',
      },
      {
        q: 'What is the past tense of “write”?',
        o: ['writed', 'wrote', 'written', 'writing'],
        a: 1,
        hint: 'An irregular verb: today I write, yesterday I wrote.',
      },
      {
        q: 'What does “gigantic” mean?',
        o: ['tiny', 'very big', 'quiet', 'quick'],
        a: 1,
        hint: 'Think of giants: gigantic means enormous.',
      },
      {
        q: 'Which word means the same as “happy”?',
        o: ['joyful', 'gloomy', 'angry', 'tired'],
        a: 0,
        hint: 'A synonym has a similar meaning. Joyful means full of joy.',
      },
      {
        q: 'Pick the correct spelling.',
        o: ['recieve', 'receive', 'receeve', 'riceive'],
        a: 1,
        hint: 'I before E, except after C.',
      },
      {
        q: 'In “The cat sat on the mat”, which word is the verb?',
        o: ['cat', 'sat', 'mat', 'on'],
        a: 1,
        hint: 'The verb shows the action: what the cat did.',
      },
      {
        q: 'Which one is a complete sentence?',
        o: [
          'Running down the hill.',
          'The bird sang loudly.',
          'Because of the rain.',
          'After the long day.',
        ],
        a: 1,
        hint: 'A sentence needs a subject and a verb and a complete thought.',
      },
    ],
  },
  felix: {
    quest: {
      q: 'Besides water and carbon dioxide, what do plants need to make food?',
      o: ['Soil sugar', 'Light energy', 'Nothing else'],
      a: 1,
      hint: 'Think of PHOTO-synthesis. “Photo” means light.',
    },
    bank: [
      {
        q: 'Which gas do plants release during photosynthesis?',
        o: ['Carbon dioxide', 'Oxygen', 'Nitrogen', 'Helium'],
        a: 1,
        hint: 'Plants release the oxygen that we breathe.',
      },
      {
        q: 'Which planet is closest to the Sun?',
        o: ['Venus', 'Mercury', 'Earth', 'Mars'],
        a: 1,
        hint: 'Mercury is the smallest planet and the nearest to the Sun.',
      },
      {
        q: 'What state of matter is water vapour?',
        o: ['Solid', 'Liquid', 'Gas', 'Plasma'],
        a: 2,
        hint: 'When water boils it becomes a gas called vapour.',
      },
      {
        q: 'Which part of a plant absorbs water from the soil?',
        o: ['Leaves', 'Roots', 'Flowers', 'Stem'],
        a: 1,
        hint: 'Roots drink up water and minerals.',
      },
      {
        q: 'Which force pulls objects toward the Earth?',
        o: ['Magnetism', 'Friction', 'Gravity', 'Wind'],
        a: 2,
        hint: 'Gravity is why dropped things fall.',
      },
      {
        q: 'Which of these conducts electricity well?',
        o: ['Rubber', 'Copper', 'Wood', 'Plastic'],
        a: 1,
        hint: 'Metals like copper let electric current flow easily.',
      },
      {
        q: 'What do we call animals that eat only plants?',
        o: ['Carnivores', 'Herbivores', 'Omnivores', 'Predators'],
        a: 1,
        hint: '“Herb” means plant: herbivores eat plants.',
      },
      {
        q: 'At what temperature does water freeze (in °C)?',
        o: ['0', '10', '32', '100'],
        a: 0,
        hint: 'Celsius is built around water: it freezes at 0 and boils at 100.',
      },
      {
        q: 'What is the centre of an atom called?',
        o: ['Orbit', 'Nucleus', 'Shell', 'Cell'],
        a: 1,
        hint: 'Protons and neutrons live in the nucleus.',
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
        hint: 'The Moon does not glow; it bounces back light from the Sun.',
      },
    ],
  },
};
