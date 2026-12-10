// Anti-Doom Hub public defaults. Nothing personal goes in this file.
// Personal settings (name, finals, book, your own moves and questions) are loaded
// on the phone from a private file and stay in Safari storage only.
window.HUB_CONFIG = {
  name: '',

  // Default covered apps. id must match what the Hub Gate automation passes in ?from=
  // Add, rename or remove apps in the Hub (Insights > Covered apps). Unknown ?from= ids get added automatically.
  apps: [
    { id: 'instagram', name: 'Instagram', reelsPerMin: 3, letter: 'IG' },
    { id: 'youtube',   name: 'YouTube',   reelsPerMin: 2, letter: 'YT' }
  ],

  finalsEnd: '2000-01-01',
  finals: [],
  book: { title: 'your book', page: 1 },

  passMinutes: 15,
  passOptions: [5, 10, 15],
  chillPasses: [15, 10, 5],
  questionnaireEveryDays: 3,
  lateNight: { start: '00:00', end: '06:00', passMax: 5 },
  // From this time until lateNight.end, the Hub shows a wind-down card (and plans tomorrow's first move).
  windDown: '23:00',
  backupEveryDays: 14,
  recapDay: 0,
  recapHour: 6,
  checkinWindowMin: 60,

  // Daily scroll budget in estimated minutes. Over it, unlocks get the full hold + type steps.
  dailyBudgetMin: 45,
  budgetOptions: [20, 30, 45, 60, 90],

  // "What do you want more of?" chips, each linked to a move id.
  moreOf: [
    { label: 'Study', move: 'study' }, { label: 'Reading', move: 'read' }, { label: 'Gym', move: 'gym' },
    { label: 'Business ideas', move: 'idea' }, { label: 'Sleep', move: 'sleep' }, { label: 'Friends', move: 'friend' }
  ],

  // Better moves. action.type: open | timer | log | capture | breathe | picker. cat picks the color.
  // core: true keeps the move even when personal settings bring their own list of moves.
  // night: 'yes' (shown late, boosted after 10:30pm) or 'no' (pushed down after 10:30pm)
  // reasons / tags: boost with a one-line why when the latest scroll reason or content tag matches.
  moves: [
    { id: 'study', title: 'Study block', sub: '25 minutes, phone face down', cat: 'study', base: 6, finals: true,
      action: { type: 'timer', minutes: 25, label: 'Study block' },
      nudge: 'Not even one 25 minute block on {nextFinal}?' },
    { id: 'smallstep', title: 'Smallest step', sub: 'Open {nextFinal} notes for 5 minutes', cat: 'study', base: 0, finals: true, onlyWhenReason: 'avoiding',
      action: { type: 'timer', minutes: 5, label: 'Smallest step' },
      reasons: { avoiding: 'Avoiding something? Start tiny.' },
      nudge: 'Just 5 minutes with your {nextFinal} notes open?' },
    { id: 'read', title: 'Read', sub: '{book}, from p. {page}', cat: 'read', base: 5, night: 'yes',
      action: { type: 'timer', minutes: 20, label: 'Reading' },
      reasons: { tired: 'You said you\'re tired.', 'winding down': 'Winding down? Pages beat reels.' },
      tags: { news: 'Swap headlines for a real book.' },
      nudge: 'Read {book} from p. {page}?' },
    { id: 'gym', title: 'Gym', sub: 'Even a short one counts', cat: 'gym', base: 4, night: 'no',
      action: { type: 'log' },
      reasons: { bored: 'Bored? Move.' },
      nudge: 'What about a quick gym session instead?' },
    { id: 'idea', title: 'Business idea', sub: 'Two minute capture, one line', cat: 'ideas', base: 3,
      action: { type: 'capture', kind: 'business' },
      nudge: 'Got one business idea in you? Two minutes.' },
    { id: 'friend', title: 'Text or call a friend', sub: 'Real people beat the feed', cat: 'social', base: 3,
      action: { type: 'open', app: 'Messages' },
      tags: { friends: 'Talk to an actual friend instead.', memes: 'Send the meme to a friend, then stay there.' },
      nudge: 'Text a friend instead of watching strangers?' },
    { id: 'breathe', title: 'Breathing reset', sub: 'One minute of box breathing', cat: 'calm', base: 3, night: 'yes', core: true,
      action: { type: 'breathe', seconds: 64 },
      reasons: { habit: 'On autopilot? One minute to reset.', fomo: 'FOMO passes. Breathe for a minute.', tired: 'Slow down before you decide.' },
      nudge: 'One minute of breathing first?' },
    { id: 'pick', title: 'Find me a book or movie', sub: 'Something better than the feed', cat: 'read', base: 3, night: 'yes', core: true,
      action: { type: 'picker' },
      reasons: { bored: 'Bored? Let it pick something good.', 'winding down': 'Wind down with something real.' },
      nudge: 'Want a book or movie pick instead?' },
    { id: 'sleep', title: 'Sleep', sub: 'Phone on the charger, across the room', cat: 'sleep', base: 2, after: '23:30', night: 'yes',
      action: { type: 'log' },
      reasons: { tired: 'Tired means sleep, not feed.' },
      nudge: 'Honestly, sleep?' }
  ],

  // Daily places (Unsplash photos, checked to load). g = fallback gradient.
  places: [
    { name: 'Rome, Italy',                 photo: '1552832230-c0197dd311b5', g: ['#3a2a1e', '#c98a4b'] },
    { name: 'Amalfi Coast, Italy',         photo: '1612698093158-e07ac200d44e', g: ['#0b3a5a', '#f0a868'] },
    { name: 'Kyoto, Japan',                photo: '1493976040374-85c8e12f0c0e', g: ['#2b1a14', '#d9824b'] },
    { name: 'Torres del Paine, Patagonia', photo: '1478827387698-1527781a4887', g: ['#0e3b4a', '#7cc3c9'] },
    { name: 'Seljalandsfoss, Iceland',     photo: '1476610182048-b716b8518aae', g: ['#1b3d2a', '#9fd0a0'] },
    { name: 'Santorini, Greece',           photo: '1613395877344-13d4a8e0d49e', g: ['#0d3b6e', '#e9eef5'] },
    { name: 'Vernazza, Cinque Terre',      photo: '1499678329028-101435549a4e', g: ['#1a2238', '#e08a4f'] },
    { name: 'Venice, Italy',               photo: '1514890547357-a9ee288728e0', g: ['#20425e', '#e6c08a'] },
    { name: 'Moraine Lake, Banff',         photo: '1503614472-8c93d56e92ce',    g: ['#0a3d5c', '#5fc1d8'] },
    { name: 'Lauterbrunnen, Switzerland',  photo: '1530122037265-a5f1f91d3b99', g: ['#1f3b26', '#8fc4e8'] },
    { name: 'Machu Picchu, Peru',          photo: '1587595431973-160d0d94add1', g: ['#1c3320', '#8fb87a'] },
    { name: 'Rome, the Tiber',             photo: '1529260830199-42c24126f198', g: ['#3b2c22', '#e4b37a'] },
    { name: 'Bali, Indonesia',             photo: '1537996194471-e657df975ab4', g: ['#1d2b22', '#9ab58c'] },
    { name: 'Monument Valley, Utah',       photo: '1509316785289-025f5b846b35', g: ['#4a1f10', '#e0844a'] }
  ]
};
