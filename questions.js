// Local question bank. No AI, no network.
// Slots: {app} {minutes} {opensToday} {topMove} {book} {page} {nextFinal} {daysToFinal} {weekGoal} {moreOf}
// Filters (all optional):
//   time: any of morning, afternoon, evening, night
//   late: true = only late night, false = never late night
//   reason: only when the latest scroll reason matches (tired, bored, avoiding, winding down, habit, fomo)
//   minNth: only from the nth check-in of the day onward
window.HUB_QUESTIONS = [
  // Reflective
  { id: 'rf1',  style: 'reflective', text: 'What were you hoping to find on {app} just now?' },
  { id: 'rf2',  style: 'reflective', text: 'Did the last {minutes} minutes on {app} actually feel good?' },
  { id: 'rf3',  style: 'reflective', text: 'What would make tonight feel like a win?', time: ['evening', 'night'] },
  { id: 'rf4',  style: 'reflective', text: 'What would make today feel like a win?', time: ['morning', 'afternoon'] },
  { id: 'rf5',  style: 'reflective', text: 'Is this a break you planned, or one that just happened?' },
  { id: 'rf6',  style: 'reflective', text: 'You said this week is about {weekGoal}. Is {app} helping with that?' },
  { id: 'rf7',  style: 'reflective', text: 'How do you want to feel in an hour?' },
  { id: 'rf8',  style: 'reflective', text: 'What are you avoiding right now, if anything?', reason: 'avoiding' },
  { id: 'rf9',  style: 'reflective', text: 'Tired, or just restless?', reason: 'tired' },
  { id: 'rf10', style: 'reflective', text: 'Would future you thank you for the next {minutes} minutes?' },
  { id: 'rf11', style: 'reflective', text: 'Is there something better you could be winding down with?', reason: 'winding down' },
  { id: 'rf12', style: 'reflective', text: 'What is one thing you would rather remember about today?', time: ['evening', 'night'] },

  // Redirect
  { id: 'rd1',  style: 'redirect', text: 'Up for {topMove} instead?' },
  { id: 'rd2',  style: 'redirect', text: 'How about {book} from p. {page} instead?', time: ['evening', 'night'] },
  { id: 'rd3',  style: 'redirect', text: 'Want to do 10 minutes of {topMove} first, then decide?' },
  { id: 'rd4',  style: 'redirect', text: 'You wanted more {moreOf} this week. Want to start that now?' },
  { id: 'rd5',  style: 'redirect', text: 'Could the next {minutes} minutes go to {nextFinal} instead?', late: false },
  { id: 'rd6',  style: 'redirect', text: 'Make something instead of watching?', reason: 'bored' },
  { id: 'rd7',  style: 'redirect', text: 'Bored enough to try {topMove}?', reason: 'bored' },
  { id: 'rd8',  style: 'redirect', text: 'One business idea before you scroll?' },
  { id: 'rd9',  style: 'redirect', text: 'Want to text someone you actually know instead?' },
  { id: 'rd10', style: 'redirect', text: 'Read a few pages of {book} and call it a night?', late: true },
  { id: 'rd11', style: 'redirect', text: 'Sleep now and feel human tomorrow?', late: true },
  { id: 'rd12', style: 'redirect', text: 'Quick gym session to reset?', time: ['morning', 'afternoon'] },

  // Stat based
  { id: 'st1',  style: 'stat', text: 'That is open number {opensToday} today. Still worth it?' },
  { id: 'st2',  style: 'stat', text: '{opensToday} opens so far today. Want to make this one count for something else?', minNth: 2 },
  { id: 'st3',  style: 'stat', text: '{nextFinal} is in {daysToFinal} days. Can {app} wait?', late: false },
  { id: 'st4',  style: 'stat', text: '{daysToFinal} days to {nextFinal}. One study block first?', late: false },
  { id: 'st5',  style: 'stat', text: 'You have been on {app} {opensToday} times today. Is it getting better each time?', minNth: 2 },
  { id: 'st6',  style: 'stat', text: 'Another {minutes} minutes would be how many reels you will not remember?' },
  { id: 'st7',  style: 'stat', text: 'Page {page} of {book} is waiting. Ten pages instead?' },
  { id: 'st8',  style: 'stat', text: 'Check-in number {opensToday} today. Notice a pattern?', minNth: 3 },
  { id: 'st9',  style: 'stat', text: 'It is late and {nextFinal} is {daysToFinal} days out. Sleep instead?', late: true },
  { id: 'st10', style: 'stat', text: 'Is open number {opensToday} going to be different from the others?', minNth: 3 },
  { id: 'st11', style: 'stat', text: 'Fifteen minutes is about 45 reels. Want those, or 15 minutes of {topMove}?' },
  { id: 'st12', style: 'stat', text: 'Your week goal is {weekGoal}. Did today move it forward yet?', time: ['afternoon', 'evening'] },

  // Light humor
  { id: 'hm1',  style: 'humor', text: 'The algorithm misses you. Do you miss it?' },
  { id: 'hm2',  style: 'humor', text: 'Breaking news: the feed is the same as an hour ago. Still going in?', minNth: 2 },
  { id: 'hm3',  style: 'humor', text: 'Is {topMove} jealous yet?', reason: 'bored' },
  { id: 'hm4',  style: 'humor', text: 'Would someone who wants more {moreOf} be doing this right now?' },
  { id: 'hm5',  style: 'humor', text: 'Rate the last scroll out of 10. Honestly?' },
  { id: 'hm6',  style: 'humor', text: '{book} has been on page {page} for a while. Want to rescue it?' },
  { id: 'hm7',  style: 'humor', text: 'Your thumb has done enough cardio today. Give it a rest?', minNth: 2 },
  { id: 'hm8',  style: 'humor', text: 'What if the best reel today is the one you skip?' },
  { id: 'hm9',  style: 'humor', text: 'Would your pillow like a word?', late: true },
  { id: 'hm10', style: 'humor', text: 'Is anyone on {app} going to take {nextFinal} for you?', late: false },
  { id: 'hm11', style: 'humor', text: 'Morning scroll or morning win?', time: ['morning'] },
  { id: 'hm12', style: 'humor', text: 'Is {app} the plan, or just the default?' },

  // Blunt
  { id: 'bl1',  style: 'blunt', text: 'Do you actually want this, or is it habit?' },
  { id: 'bl2',  style: 'blunt', text: 'Is this the best use of the next {minutes} minutes?' },
  { id: 'bl3',  style: 'blunt', text: 'You know how this ends. Still want in?', minNth: 2 },
  { id: 'bl4',  style: 'blunt', text: 'You are avoiding {nextFinal}, right?', reason: 'avoiding' },
  { id: 'bl5',  style: 'blunt', text: 'Open number {opensToday}. What is different this time?', minNth: 3 },
  { id: 'bl6',  style: 'blunt', text: 'Scrolling will not fix tired. Bed?', reason: 'tired' },
  { id: 'bl7',  style: 'blunt', text: 'It is late. Is anything on {app} worth less sleep?', late: true },
  { id: 'bl8',  style: 'blunt', text: 'Did you open this on purpose?' },
  { id: 'bl9',  style: 'blunt', text: 'What does {weekGoal} need from you right now?' },
  { id: 'bl10', style: 'blunt', text: 'Would you show someone the last {minutes} minutes you spent here?', minNth: 2 },
  { id: 'bl11', style: 'blunt', text: '{topMove} or {app}. Which one would you pick tomorrow?' },
  { id: 'bl12', style: 'blunt', text: 'Is this rest, or is this hiding?' }
];

// Follow-up wording rotates so the tree does not read the same every time.
window.HUB_FOLLOWUPS = {
  yes:      ['Good. Pick one:', 'Nice. Which one?', 'Love that. Go with:', 'Easy. Choose one:'],
  nudgeLead:['Okay. Smaller ask:', 'Hear me out.', 'Fair. What about this:', 'One more try.'],
  whatsup:  ["What's going on?", "What's actually up?", 'Real talk, what is pulling you here?', 'Okay. What is behind it?'],
  tired:    ['Then read or sleep, not scroll.', 'Tired brains do not need more feed. Read or sleep.', 'Scrolling will make you more tired. Read or sleep.'],
  avoiding: ['Smallest step: open {nextFinal} notes for 5 minutes.', 'Just 5 minutes on {nextFinal}. Open the notes, that is it.', 'Tiny version: {nextFinal} notes open, 5 minute timer.'],
  bored:    ['Bored is fuel. Pick one:', 'Boredom fix, no feed:', 'Something with a pulse:'],
  chill:    ["Fair. Here's a {minutes} minute pass.", 'Okay, {minutes} minutes. The timer will tell you when.', 'You got it. {minutes} minutes, then we talk.']
};
