import { pics } from '../core/state.js';

// Which portrait goes with each of Vermonte's lines (matched by how the line starts).
const LINES = {
  "You paused before speaking": "calm",
  "Merry Christmas. Today": "calm",
  "Sensible. A witness": "calm",
  "We’ve already talked": "calm",
  "What would you like to learn": "calm",
  "One patrol round": "calm",
  "Sound reasoning": "calm",
  "Useful, though": "calm",
  "Fruit cake": "calm",
  "We already swapped": "calm",
  "I have nothing to say": "aloof",
  "I’d rather not talk": "aloof",
  "Aressaga measured": "aloof",
  "Hm. You are firmer": "aloof",
  "What would you like to talk about": "think",
  "A muddy footprint": "think",
  "Muddy footprints by": "think",
  "If catching the culprit": "think",
  "Ah, a witness": "think",
  "Cookies have vanished": "think",
  "A present exchange": "think",
  "I don’t share my case notes": "serious",
  "Careless. Cunning": "serious",
  "A guess is not": "serious",
  "Good. Evidence first": "serious",
  "Sit. A case": "serious",
  "You again. Good": "smile",
  "Now that is an answer": "smile",
  "A generous verdict": "smile",
  "A quiet year": "smile",
  "Correct!": "smile",
  "I’m glad you like it": "smile",
  "I once spent Christmas": "laugh",
  "On what proof": "angry",
  "What else shall we": "grumpy",
  "A student swears a cat ate the only copy of his essay. The cat is not available for comment. Your view?": "think",
  "Ha! A cat that refuses to testify. Highly suspicious.": "laugh",
  "You kept a straight face and still found the flaw. Well done.": "smile",
  "And if the cat eats your judgement as well?": "grumpy",
  "Someone rewrote a page of my case notes. In my own handwriting, badly. What now?": "angry",
  "Exactly. The forgery is now evidence. …Thank you.": "smile",
  "Destroy it? That page was the only trace we had!": "angry",
  "A sound question. The list is shorter than they think.": "think",
  "I have read this same line four times. Do not tell me to stop.": "tired",
  "…Very well. Slowly. I might miss something.": "smile",
  "Evidence keeps. My patience with loose ends does not. …Ten minutes.": "tired",
  "Persistent. There is a difference.": "grumpy",
};

export function vermonteFace(title, text) {
  const E = pics.vermonte.exp,
    key = Object.keys(LINES).find((k) => text.startsWith(k));
  if (key) return E[LINES[key]];
  if (title.startsWith('Correct')) return E.smile;
  if (title == 'Session complete') return E.smile;
  if (text.includes('Hint: ')) return E.serious;
  if (title.startsWith('Criminology')) return E.think;
  if (/^A .+! How did you know/.test(text)) return E.laugh;
  if (/^A .+ for me\?/.test(text)) return E.smile;
  return pics.vermonte.cur || E.calm;
}

