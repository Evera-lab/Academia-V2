// Characters (NPCs): profile, personality, daily schedule [hour, place] and greeting lines.
// Quiz questions live in quizzes.js, branching conversations in dialogues.js.
export const NPC = {
  arthur: {
    name: 'Arthur',
    role: 'Mathematics',
    tint: '#8fb4ff',
    desc: 'A quiet, precise mathematician who counts everything: floor tiles, books, footsteps. Shy at first, but fiercely loyal once he trusts you.',
    traits: ['Shy', 'Logical', 'Loyal'],
    likes: ['Patterns', 'Quiet company', 'Honesty'],
    dislikes: ['Guessing', 'Being rushed', 'Mockery'],
    motto: '“Numbers don’t change their minds.”',
    sch: [
      [6, 'terrace'],
      [12, 'hall'],
      [17, 'lounge'],
    ],
    talk: [
      'Oh. Hello. I was counting the floor tiles.',
      'Numbers don’t change their minds. I like that.',
      '…You came back. That raises the probability we are friends.',
    ],
    cold: 'I… have calculations to finish. Please.',
  },
  evelyn: {
    name: 'Evelyn',
    role: 'English',
    tint: '#ffb0b0',
    desc: 'A warm, talkative lover of words who writes the academy’s welcome notes and secret stories. She hates being ignored but forgives quickly.',
    traits: ['Friendly', 'Curious', 'Expressive'],
    likes: ['Stories', 'Kind words', 'New faces'],
    dislikes: ['Rudeness', 'Spoilers', 'Being interrupted'],
    motto: '“Every word has a story.”',
    sch: [
      [6, 'hall'],
      [12, 'lounge'],
      [17, 'garden'],
    ],
    talk: [
      'Hi there! I love new faces.',
      'Every word has a story.',
      'You’re becoming my favourite person to chat with.',
    ],
    cold: 'Oh. Hello. I’m a bit busy with… words.',
  },
  felix: {
    name: 'Felix',
    role: 'Science',
    tint: '#a8ffb0',
    desc: 'A cheerful, reckless scientist whose experiments sometimes explode. He believes there are no bad questions, only untested ones.',
    traits: ['Bold', 'Curious', 'Chaotic'],
    likes: ['Questions', 'Experiments', 'Plants'],
    dislikes: ['Boredom', '“Because I said so”', 'Wasted samples'],
    motto: '“The best answer starts with: I don’t know.”',
    sch: [
      [6, 'garden'],
      [12, 'hall'],
      [17, 'terrace'],
    ],
    talk: [
      'Careful! That plant may be my experiment.',
      'Yesterday’s explosion was very educational.',
      'You ask good questions. Excellent. Stay.',
    ],
    cold: 'Not now. I’m busy not being annoyed.',
  },
  sora: {
    name: 'Sora',
    role: 'Geology',
    tint: '#c9b6ff',
    desc: 'A sharp-tongued geologist who talks to rocks more than to people. She hates being interrupted mid-survey, but she remembers every kindness.',
    traits: ['Prickly', 'Observant', 'Loyal'],
    likes: ['Crystals', 'Quiet fieldwork', 'Old fossils'],
    dislikes: ['Interruptions', 'Careless handling', 'Being rushed'],
    motto: '“Every stone remembers.”',
    sch: [
      [6, 'lounge'],
      [12, 'terrace'],
      [17, 'hall'],
    ],
    talk: [
      'W-what?! Don’t sneak up on me while I’m labelling!',
      'Tch. You again? I was in the middle of a sediment layer…',
      'I-it’s not like I was waiting for you! …Sit. Look at this crystal.',
    ],
    cold: 'Don’t. Touch. The samples.',
  },
};
export const PLAYABLE_HEROES = ['me', 'aressaga', ...Object.keys(NPC)];
