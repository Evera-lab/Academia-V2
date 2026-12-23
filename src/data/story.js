// Story: quest steps (who to talk to, in order), goal text, and hero commentary.
export const STEPS = ['evelyn', 'arthur', 'felix', 'evelyn'];
export const GOAL = [
  'Greet Evelyn',
  'Solve Arthur’s book puzzle',
  'Answer Felix’s plant question',
  'Return to Evelyn',
  'Quest complete!',
];
export const NOTES = {
  'Great window':
    'Tall round arches carry the weight down to both sides, so the wall can hold a very large window.',
  'Word bookshelf':
    'Full bookshelves are heavy. A library floor must be designed for far more load than a bedroom floor.',
  Blackboard: 'These circles could be a floor plan. Every good drawing starts with a center line.',
};
// Affection stages: [minimum affection, name]. Affection ranges from -100 to 100.
export const STAGES = [
  [-100, 'Hostile'],
  [-50, 'Cold'],
  [-10, 'Wary'],
  [0, 'Stranger'],
  [20, 'Acquaintance'],
  [40, 'Friend'],
  [60, 'Close Friend'],
  [80, 'Best Friend'],
  [100, 'Deep Bond'],
];
