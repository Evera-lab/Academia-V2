// Dialog tambahan. Salin satu blok addTopic(...) untuk membuat topik baru.
// id    : harus unik per karakter (dipakai untuk mencatat topik yang sudah dibahas)
// min   : afeksi minimum agar topik muncul (-100 = selalu)
// d     : perubahan afeksi,  t: pilihan pemain,  r: balasan karakter
import { CONVO } from './conversations.js';

function addTopic(character, id, title, min, say, choices) {
  CONVO[character].push({
    id,
    title,
    min,
    start: { say, choices: choices.map(([t, d, r]) => ({ t, d, r })) },
  });
}

addTopic('arthur', 'new_clock', 'The old clock', 0,
  'The hall clock is forty seconds slow. Nobody else has noticed. Should I tell someone?', [
    ['Yes, and I’ll come with you.', 4, 'With you… then it is a much smaller problem.'],
    ['Fix it quietly yourself.', 2, 'Discreet. I can work with discreet.'],
    ['Who cares about forty seconds?', -3, 'I do. Every single one of them.'],
  ]);

addTopic('evelyn', 'new_letter', 'An unsigned letter', 0,
  'I found a letter in a library book with no name on it! What do we do?', [
    ['Look for clues about who wrote it.', 4, 'A mystery! I knew you were my kind of person.'],
    ['Put it back. It’s private.', 3, 'Kind and careful. You’re right, of course.'],
    ['Throw it away.', -5, 'Throw away someone’s words? Oh no.'],
  ]);

addTopic('felix', 'new_seed', 'A mystery seed', 0,
  'I planted a seed with no label. Any guesses how we find out what it is?', [
    ['Grow it and record every change.', 5, 'A proper experiment! You get the second notebook.'],
    ['Ask a gardener.', 2, 'Sensible. Less fun, but sensible.'],
    ['Dig it up and check.', -3, 'Poor thing! It only just got comfortable.'],
  ]);

addTopic('sora', 'new_pocket', 'The rock in her pocket', 0,
  'You keep staring at my pocket. It is a rock. Got a problem with that?', [
    ['No. What kind is it?', 5, '…Basalt. You actually asked. Fine, you can hold it.'],
    ['Is it your lucky rock?', 1, 'Luck is not a mineral property. …Maybe.'],
    ['It’s just a rock.', -4, '“Just.” Get out of my light.'],
  ]);

addTopic('yuwanda', 'new_corner', 'An empty corner', 0,
  'This corner feels forgotten. What would you put here?', [
    ['A chair and a warm lamp.', 5, 'A place to stay a while. Lovely choice.'],
    ['A big plant.', 3, 'Something alive. That softens the whole room.'],
    ['More boxes.', -3, 'Then it would be forgotten twice.'],
  ]);

addTopic('vermonte', 'new_footprints', 'Muddy footprints', 0,
  'Muddy footprints by the town gate. What is your first step?', [
    ['Record them before anything changes.', 5, 'Good. Evidence first, theories later.'],
    ['Ask who passed by.', 3, 'Useful, though memory needs checking.'],
    ['Guess who did it.', -4, 'A guess is not a finding.'],
  ]);

addTopic('vermonte', "new_alibi", "The cat alibi", -100,
  "A student swears a cat ate the only copy of his essay. The cat is not available for comment. Your view?", [
    ["Ask to see the cat’s statement.", 5, "Ha! A cat that refuses to testify. Highly suspicious."],
    ["Check for a draft somewhere else.", 4, "You kept a straight face and still found the flaw. Well done."],
    ["Just believe him.", -3, "And if the cat eats your judgement as well?"],
  ]);

addTopic('vermonte', "new_tamper", "Altered notes", -100,
  "Someone rewrote a page of my case notes. In my own handwriting, badly. What now?", [
    ["Compare the ink and keep the page.", 5, "Exactly. The forgery is now evidence. …Thank you."],
    ["Tear it out and forget it.", -5, "Destroy it? That page was the only trace we had!"],
    ["Ask who had access.", 3, "A sound question. The list is shorter than they think."],
  ]);

addTopic('vermonte', "new_latenight", "Lamp still on", -100,
  "I have read this same line four times. Do not tell me to stop.", [
    ["Then let me read it to you.", 5, "…Very well. Slowly. I might miss something."],
    ["Rest. The case will keep.", 2, "Evidence keeps. My patience with loose ends does not. …Ten minutes."],
    ["You are just being stubborn.", -3, "Persistent. There is a difference."],
  ]);
