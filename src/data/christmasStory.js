// Cerita event. Format baris: "Speaker: teks". N = narasi, W = wish, @fanart1/2 = cutscene, # = judul scene.
export const ART = 'assets/events/christmas/memories/';
const SCRIPT = `
# A Little Christmas Gathering
N: The snow falls gently over The Academia.
N: The courtyard, usually filled with students rushing between classes, is now decorated with glowing lanterns, ribbons, and a magnificent Christmas tree.
N: Tonight, everyone has gathered to prepare for the academy's annual Christmas celebration.
Yuwanda: No, no! That ribbon goes a little higher. We need the whole tree to look balanced.
Aressaga: Yuwanda, I think you've adjusted that same ribbon at least five times.
Yuwanda: And I'll adjust it five more times if necessary!
Arthur: I suppose we shouldn't interfere with the artistic process.
Vermonte: An impressive amount of effort for a piece of ribbon.
N: Felix examines a small glowing ornament.
Felix: Interesting. The light inside this ornament seems to react to temperature.
Sora: Felix, it's a Christmas ornament. You're supposed to decorate with it, not conduct an experiment.
Felix: Understanding how something works doesn't make it any less beautiful.
Evelyn: I think both of you are right. It can be beautiful and interesting.
Arthur: Hey, New Student. Don't just stand there. We need your help.
Aressaga: Come on! There's still one empty spot near the top!
N: For a moment, you realize something.
N: Despite their different personalities, interests, and little disagreements, everyone seems unusually comfortable tonight.
N: Perhaps this is what Christmas at The Academia is supposed to feel like.
@fanart1
# The Missing Ornament
N: After finishing the decorations, everyone gathers to admire the tree.
Evelyn: It looks wonderful...
Vermonte: Something is missing.
Yuwanda: Missing? What do you mean? I checked every decoration!
Felix: Technically, the tree is structurally complete.
Sora: I think he means something more sentimental.
N: You discover a small wooden box beneath the tree.
N: Inside are eight blank pieces of paper and a golden pen.
Arthur: What's this?
Felix: A collection box, perhaps?
Evelyn: There is a little note attached.
New Student: (reads) Every Christmas, leave one wish beneath the tree. It doesn't have to be something you can achieve alone. It only needs to be something worth hoping for.
Yuwanda: That's actually rather sweet.
Sora: So... are we supposed to write something?
Aressaga: Obviously! But nobody gets to peek at anyone else's wish!
Arthur: Agreed. Some things are better kept secret.
Vermonte: For once, I agree with you.
N: Everyone takes a piece of paper.
N: One by one, they begin writing their wishes.
# Eight Little Wishes
W Felix: I hope we never stop discovering something new. Even in the simplest moments.
W New Student: I hope that one day, this place will feel just like home.
W Sora: I hope we always find something beautiful, even when life gets rough.
W Yuwanda: I hope every place we visit becomes a little warmer because we're together.
W Vermonte: I hope we have more time for the things that truly matter.
W Arthur: I hope nobody has to spend next Christmas alone.
W Aressaga: I hope we make enough memories to laugh about when we're older.
W Evelyn: I hope this little family of ours stays together, no matter where life takes us.
N: When the last note is placed inside, the little wooden box is closed.
N: No one asks what the others wrote.
N: For now, the wishes belong to the tree.
# Beneath the Christmas Star
Sora: I wonder what everyone wrote.
Aressaga: You just want to know everyone's secrets!
Sora: Maybe.
Felix: Statistically speaking, the probability of all eight wishes coming true is rather uncertain.
Yuwanda: Felix! You're ruining the moment!
Felix: ...Then perhaps I should simply say that I hope they come true.
N: Everyone laughs.
Arthur: Well, New Student. What about you? Did you make a wish?
N: You look at the golden star above the tree.
N: You think about all the little moments that brought everyone here.
N: The conversations, the disagreements, the laughter, and even the quiet days that seemed ordinary at the time.
N: You smile.
New Student: I already got what I wished for.
Evelyn: Oh? And what was that?
New Student: To have somewhere I belong.
@chibi
N: For a moment, nobody says anything.
Vermonte: Then I suppose we should make sure you never lose it.
Felix: Agreed.
N: The Christmas bells ring.
N: Eight wishes.
N: Eight different people.
N: One little Christmas gathering.
N: And a memory that none of you would want to forget.
N: MERRY CHRISTMAS, FROM THE ACADEMIA.
@fanart2`;
const face = (speaker) => {
  const slug = speaker.toLowerCase().replaceAll(' ', '-');
  const file = speaker == 'New Student' ? 'portrait.webp' : slug + '_portrait.' + (['sora', 'vermonte'].includes(slug) ? 'png' : 'webp');
  return 'assets/characters/' + slug + '/portrait/' + file;
};
const VFACE = { 'An impressive': 'aloof', 'Something is missing': 'think', 'For once': 'smile', 'I hope we have more time': 'smile', 'Then I suppose': 'smile' };
const vermonte = (text) => {
  const key = Object.keys(VFACE).find((k) => text.startsWith(k));
  return key && 'assets/characters/vermonte/expressions/vermonte_x_' + VFACE[key] + '.png';
};
let scene = 0, title = '';
export const STORY = SCRIPT.trim().split('\n').flatMap((line, id) => {
  if (line[0] == '#') { scene++; title = line.slice(2); return []; }
  if (line[0] == '@') return [{ scene, id, title, type: 'art', art: line.slice(1) + '.webp' }];
  const wish = line.startsWith('W '), [who, ...rest] = line.slice(wish ? 2 : 0).split(': ');
  const speaker = who == 'N' ? '' : who;
  return [{ scene, id, title, speaker, text: rest.join(': '), type: wish ? 'wish' : speaker ? 'dialogue' : 'narration',
    portrait: speaker && (vermonte(rest.join(': ')) && speaker == 'Vermonte' ? vermonte(rest.join(': ')) : face(speaker)) }];
});
