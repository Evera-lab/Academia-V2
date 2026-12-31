// schedule: [hour, place, activity?] — the hour is when they set off.
// One entry per character. Pure data: no imports, safe to load from anywhere.
// anim.idle is a timeline of [frame, milliseconds] over set.idle; anim.walkRate scales walk frames.
// anim.scale multiplies the art's own size; anim.anchor is the feet point (0..1 of the frame).
const BREATHE = [[0, 2000], [2, 180], [1, 1420], [3, 1200]];

export const NPCS = {
  arthur: {
    behavior: 'activity', canWalk: false, // no front/back walk art yet speed: 70, radius: 70, dialogue: 'arthur',
    schedule: [[6, 'library'], [12, 'hall'], [17, 'libraryDesk']],
  },
  evelyn: {
    behavior: 'wander', range: 90, pause: 4, speed: 70, radius: 70, dialogue: 'evelyn',
    schedule: [[6, 'hall'], [12, 'libraryDesk'], [17, 'townSquare']],
    // Stands still and blinks every few seconds.
    anim: { idle: [[0, 3760], [1, 110], [2, 110], [3, 110], [4, 110]] },
  },
  felix: {
    behavior: 'activity', canWalk: false, speed: 70, radius: 70, dialogue: 'felix',
    schedule: [[6, 'forestPlants'], [12, 'hall'], [17, 'townEast']],
  },
  sora: {
    behavior: 'activity', speed: 70, radius: 70, dialogue: 'sora',
    poses: { reading: 'pose.book', studying: 'pose.think' },
    schedule: [[6, 'tunnelRocks'], [12, 'forestRocks'], [17, 'terrace']],
  },
  yuwanda: {
    behavior: 'activity', speed: 90, radius: 70, dialogue: 'yuwanda',
    schedule: [[6, 'lounge'], [12, 'tree'], [16, 'terrace'], [18, 'garden']],
    anim: {
      idle: BREATHE,
      // Violin: bow back and forth.
      play: [0, 1, 2, 1, 0, 3].map((f) => [f, 420]),
    },
  },
  vermonte: {
    behavior: 'patrol', speed: 60, radius: 70, dialogue: 'vermonte',
    poses: { reading: 'read' },
    spawn: { area: 'town', x: 600, y: 450 },
    pause: 6,
    points: [[600, 450], [800, 480], [830, 600], [800, 480]],
    anim: { idle: BREATHE, idleSet: 'stand' },
  },
  aressaga: {
    behavior: 'activity', speed: 70, radius: 70,
    schedule: [[0, 'lowerStreet'], [6, 'townEast'], [14, 'lowerStreet']],
    anim: { idle: [0, 1, 2, 3].map((f) => [f, 480]) },
  },
  me: { behavior: 'stationary', speed: 0, radius: 70 },
};
