// Branching conversations. Every choice changes the character's affection (d).
// Topic: {id, title, min (affection needed), repair:true (only offered when they are upset), start: node}
// Node:  {say: what they say, choices: [{t: your line, d: affection change, r: their reply, next: optional follow-up node}]}
const EV_FEAR = {
  say: 'And what should the girl be most afraid of?',
  choices: [
    {
      t: 'That the door will disappear.',
      d: 3,
      r: 'Ooh, I love that. A door that can vanish. Chills!',
    },
    { t: 'Nothing. She should be brave.', d: 2, r: 'Brave. Yes. Brave girls open the best doors.' },
    {
      t: 'Honestly, this all sounds boring.',
      d: -4,
      r: '…Boring. Hm. I’ll try to be more exciting, then.',
    },
  ],
};
const FX_BOTTLE = {
  say: 'I mixed vinegar and baking soda in a sealed bottle. What should I have done?',
  choices: [
    {
      t: 'Left it open so the gas could escape.',
      d: 5,
      r: 'Exactly! Gas needs somewhere to go. Pressure is no joke.',
    },
    { t: 'Not mixed them at all.', d: 1, r: 'Boring! But safe. I accept.' },
    { t: 'Used a bigger bottle!', d: -2, r: 'Bigger bottle, bigger boom. No.' },
  ],
};
const AR_SORT = {
  say: 'Now, should we sort by height or by thickness?',
  choices: [
    { t: 'Height. It looks tidier.', d: 2, r: 'Height. Clean lines. Good choice.' },
    {
      t: 'Thickness. It’s more useful.',
      d: 2,
      r: 'Thickness… efficient. I had not considered that.',
    },
    { t: 'Just toss them in a pile.', d: -3, r: 'A pile. That is… a great deal of entropy.' },
  ],
};
const AR_PROMISE = {
  say: 'Truly? You would sit quietly, and not talk, and not judge?',
  choices: [
    { t: 'I promise.', d: 4, r: 'Then… thank you. I will practise tomorrow.' },
    { t: 'Maybe I’ll talk a little.', d: 1, r: 'A little is acceptable. Within tolerance.' },
  ],
};

export const CONVO = {
  arthur: [
    {
      id: 'tiles',
      title: 'The floor tiles',
      min: -100,
      start: {
        say: 'There are 1,204 tiles in this hall. I recount them when I am nervous. Do you think that is strange?',
        choices: [
          {
            t: 'Not at all. Counting sounds calming.',
            d: 4,
            r: 'Calming. Yes. That is exactly the word. Thank you.',
          },
          {
            t: 'A little strange, but I like it.',
            d: 2,
            r: 'A little strange… I can accept that ratio.',
          },
          { t: 'Honestly? Yes, it’s weird.', d: -4, r: 'Oh. I see. I will count quietly, then.' },
        ],
      },
    },
    {
      id: 'books',
      title: 'Sorting the books',
      min: 0,
      start: {
        say: 'Would you help me sort these books by size? I keep changing my mind about the rules.',
        choices: [
          {
            t: 'Sure, let’s make a system together.',
            d: 5,
            r: 'A system! Yes. First rule: largest on the left.',
            next: AR_SORT,
          },
          { t: 'Sorry, I’m busy.', d: -2, r: 'Understood. Busy is a number I respect.' },
          {
            t: 'Sorting is boring.',
            d: -4,
            r: 'Boring… but necessary. Many important things are.',
          },
        ],
      },
    },
    {
      id: 'guess',
      title: 'Guessing vs. certainty',
      min: 10,
      start: {
        say: 'My teacher says guessing is how scientists begin. I say guessing is how mistakes begin. Who is right?',
        choices: [
          {
            t: 'Both. A good guess gets tested with numbers.',
            d: 5,
            r: 'Test the guess. Yes. That reconciles us. Thank you.',
          },
          {
            t: 'You. Always be certain first.',
            d: 1,
            r: 'Certain first… but how, without a guess? …I need to think.',
          },
          {
            t: 'Neither. Math is pointless.',
            d: -5,
            r: 'Pointless? Everything you own was measured by someone.',
          },
        ],
      },
    },
    {
      id: 'nerves',
      title: 'Feeling nervous',
      min: 25,
      start: {
        say: 'I get nervous when people watch me solve problems. Do you have any advice?',
        choices: [
          {
            t: 'Pretend I’m not there. Just solve for the numbers.',
            d: 2,
            r: 'Solve for the numbers. I can try that.',
          },
          {
            t: 'Practise with me. I’ll just sit quietly.',
            d: 6,
            r: 'You… would do that for me?',
            next: AR_PROMISE,
          },
          {
            t: 'You should just get over it.',
            d: -6,
            r: '“Just.” That word makes it sound easy. It is not.',
          },
        ],
      },
    },
    {
      id: 'dream',
      title: 'His big idea',
      min: 45,
      start: {
        say: 'I want to build a calculator that explains its steps. Like a teacher who never gets tired. Is that silly?',
        choices: [
          {
            t: 'Not silly. It could help everyone.',
            d: 5,
            r: 'Everyone… I hadn’t thought that big. Thank you.',
          },
          {
            t: 'I’d love to help you build it.',
            d: 8,
            r: 'You would? Then it has two inventors. That doubles its odds.',
          },
          {
            t: 'Sounds like a waste of time.',
            d: -8,
            r: '…I see. Then I will not tell you the other ideas.',
          },
        ],
      },
    },
    {
      id: 'apology',
      title: 'Clearing the air',
      min: -100,
      repair: true,
      start: {
        say: 'I am not very good at talking to people. I think I upset you, or you upset me. I computed both, and the result is inconclusive.',
        choices: [
          {
            t: 'I’m sorry. Let’s start over.',
            d: 8,
            r: 'Starting over. That is a valid reset. Hello.',
          },
          {
            t: 'It was my fault. I was unkind.',
            d: 10,
            r: 'Thank you for saying that. It is a very exact apology.',
          },
          { t: 'Whatever.', d: -3, r: '“Whatever.” I do not have a formula for that.' },
        ],
      },
    },
  ],
  evelyn: [
    {
      id: 'story',
      title: 'Your story',
      min: -100,
      start: {
        say: 'Everyone arrives at the academy with a different story. What is yours?',
        choices: [
          {
            t: 'I’m here to learn everything I can.',
            d: 4,
            r: 'A hungry reader! I like you already.',
          },
          {
            t: 'I’m not sure yet. Maybe you can help me find it?',
            d: 5,
            r: 'Oh, I would love that. The best stories start with “not sure yet”.',
          },
          {
            t: 'I’m only here because I had to be.',
            d: -4,
            r: 'Oh. Well… I hope you find something worth staying for.',
          },
        ],
      },
    },
    {
      id: 'word',
      title: 'Favourite words',
      min: 0,
      start: {
        say: 'I’m collecting favourite words. Mine is “serendipity”. What’s yours?',
        choices: [
          {
            t: 'Petrichor: the smell of rain.',
            d: 5,
            r: 'Oh! That is gorgeous! I’m writing it down right now.',
          },
          { t: 'Library.', d: 3, r: 'Library. Simple and true. I love that.' },
          { t: 'I don’t have one.', d: -2, r: 'Everyone has one. You just haven’t met yours yet.' },
        ],
      },
    },
    {
      id: 'note',
      title: 'Checking her note',
      min: 10,
      start: {
        say: 'I wrote a welcome note but the grammar feels off. Could you read it? “They is happy you are here.”',
        choices: [
          {
            t: 'It should be “They are happy…”',
            d: 5,
            r: 'Of course! Plural subject, plural verb. Thank you!',
          },
          { t: 'It sounds fine to me.', d: -2, r: 'Hm… maybe my ear has gone numb.' },
          {
            t: 'Rewrite the whole thing. It’s awful.',
            d: -6,
            r: 'Ouch. Okay. Okay… I’ll try again.',
          },
        ],
      },
    },
    {
      id: 'door',
      title: 'Her story idea',
      min: 25,
      start: {
        say: 'I’m writing a story about a girl who finds a door in the library. Should it lead to a garden or to the stars?',
        choices: [
          {
            t: 'The stars. Adventure!',
            d: 4,
            r: 'Stars! Yes! I can already hear the wind.',
            next: EV_FEAR,
          },
          {
            t: 'The garden. Quiet and mysterious.',
            d: 4,
            r: 'A secret garden. Ahh, lovely.',
            next: EV_FEAR,
          },
          {
            t: 'A door in a library? That’s cliché.',
            d: -5,
            r: 'Cliché?! …Maybe. But I still love it.',
          },
        ],
      },
    },
    {
      id: 'secret',
      title: 'A secret',
      min: 45,
      start: {
        say: 'Can I tell you a secret? Sometimes I talk so much because I’m afraid of the silence.',
        choices: [
          {
            t: 'I’ll stay with you, even when it’s quiet.',
            d: 8,
            r: '…Thank you. That is the nicest thing anyone has said all week.',
          },
          {
            t: 'That’s okay. We can talk about anything.',
            d: 5,
            r: 'Anything? Then let’s start with everything!',
          },
          { t: 'Maybe you should talk less.', d: -8, r: '…Right. I’ll be quiet, then.' },
        ],
      },
    },
    {
      id: 'apology',
      title: 'Clearing the air',
      min: -100,
      repair: true,
      start: {
        say: 'You barely look at me lately. Did I say something wrong? I talk too much, I know…',
        choices: [
          {
            t: 'No, you didn’t. I was in a bad mood. I’m sorry.',
            d: 8,
            r: 'Oh! Thank you for telling me. I was worried!',
          },
          {
            t: 'I’d like a fresh start. Hi, I’m glad to meet you.',
            d: 7,
            r: 'A fresh page! My favourite thing. Hello!',
          },
          { t: 'You do talk too much.', d: -6, r: '…Oh. Okay. I understand.' },
        ],
      },
    },
  ],
  felix: [
    {
      id: 'plant',
      title: 'The purple plant',
      min: -100,
      start: {
        say: 'Does this plant look purple to you? It was green yesterday.',
        choices: [
          {
            t: 'It does! What did you feed it?',
            d: 5,
            r: 'Excellent observation! Moon-soil and curiosity.',
          },
          { t: 'Maybe it’s sick. Should we ask someone?', d: 1, r: 'Sick? Pfft. It’s evolving.' },
          { t: 'Get that thing away from me.', d: -4, r: 'Hey! Don’t be rude to the subject.' },
        ],
      },
    },
    {
      id: 'boom',
      title: 'The explosion',
      min: 0,
      start: {
        say: 'Yesterday’s experiment went… loudly. Want to hear what went wrong?',
        choices: [
          {
            t: 'Yes! Tell me everything.',
            d: 5,
            r: 'Finally, someone with taste!',
            next: FX_BOTTLE,
          },
          {
            t: 'That sounds dangerous. Be careful.',
            d: 2,
            r: 'Careful is my middle name. (It is not.)',
          },
          { t: 'You shouldn’t be allowed near chemicals.', d: -5, r: 'Harsh! …Fair, but harsh.' },
        ],
      },
    },
    {
      id: 'idk',
      title: '“I don’t know”',
      min: 10,
      start: {
        say: 'The best part of science is saying “I don’t know”. Do you agree?',
        choices: [
          {
            t: 'Yes. That’s where discovery begins.',
            d: 5,
            r: 'YES. Put that on the wall of the lab!',
          },
          {
            t: 'Not really. I prefer having answers.',
            d: -1,
            r: 'Fair! Answers are nice. But questions are free.',
          },
          {
            t: 'Science is boring.',
            d: -5,
            r: 'Boring?! Let me show you something that will change your mind.',
          },
        ],
      },
    },
    {
      id: 'sky',
      title: 'Why is the sky blue?',
      min: 25,
      start: {
        say: 'Why is the sky blue? I have three theories and a lot of confidence.',
        choices: [
          {
            t: 'Sunlight scatters in the air, blue most of all.',
            d: 6,
            r: 'Scattering! Okay, you’ve been reading. I’m impressed.',
          },
          {
            t: 'Because the ocean reflects it?',
            d: 1,
            r: 'A common guess! Close, but no. Come look at a prism with me.',
          },
          { t: 'I really don’t care.', d: -4, r: 'Not caring is the only unscientific option.' },
        ],
      },
    },
    {
      id: 'glow',
      title: 'The glowing plant',
      min: 45,
      start: {
        say: 'I want to grow a plant that glows in the dark. Do you think I’ll succeed?',
        choices: [
          {
            t: 'You will, and I’ll help you.',
            d: 8,
            r: 'A lab partner! The paperwork is minimal. Mostly goggles.',
          },
          {
            t: 'Maybe. Some glowing bacteria already exist.',
            d: 4,
            r: 'Bioluminescence! Now we’re talking.',
          },
          { t: 'That’s impossible.', d: -7, r: '“Impossible” is just a hypothesis with no data.' },
        ],
      },
    },
    {
      id: 'apology',
      title: 'Clearing the air',
      min: -100,
      repair: true,
      start: {
        say: 'Okay, we’re not talking like friends right now. Did I blow something up? Besides the usual?',
        choices: [
          {
            t: 'No. I was rude, and I’m sorry.',
            d: 8,
            r: 'Apology accepted! Data point: you are honest.',
          },
          { t: 'Let’s forget it and start fresh.', d: 6, r: 'New experiment, clean slate. Deal.' },
          { t: 'Leave me alone.', d: -4, r: '…Sure. I’ll be over there. With the plant.' },
        ],
      },
    },
  ],
};
