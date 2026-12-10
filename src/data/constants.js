export const VIBE_MOODS = [
  { id: 'yapping', emoji: '🗣️', label: 'yapping' },
  { id: 'music', emoji: '🎧', label: 'music swap' },
  { id: 'venting', emoji: '😭', label: 'venting' },
  { id: 'memes', emoji: '💀', label: 'memes' },
];

export const POPULAR_TAGS = [
  '2am',
  'music',
  'vent',
  'films',
  'coding',
  'anime',
  'late-night',
  'books',
  'gaming',
  'hot-takes',
  'coffee',
  'college',
];

export const TARGET_COUNTRIES = [
  { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'IN', name: 'India', flag: '🇮🇳' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷' },
  { code: 'SG', name: 'Singapore', flag: '🇸🇬' },
  { code: 'PH', name: 'Philippines', flag: '🇵🇭' },
];

// 33 casual, specific, human questions across 3 tabs
export const ICEBREAKER_CATEGORIES = [
  {
    id: '2am-deep',
    label: '🌙 2am thoughts',
    prompts: [
      "what's keeping you up right now?",
      'honest rating of your day 1-10?',
      'what is a completely random memory from 2019 you still think about?',
      'are you actually tired or just avoiding tomorrow?',
      'what city would you move to tonight if rent was free?',
      'do you feel like yourself lately or just running on autopilot?',
      'what small thing made your whole week better?',
      'what is something you used to care way too much about?',
      'if you could pause time for 2 hours right now, what are you doing?',
      'what kind of energy are you bringing into next month?',
      'do you ever miss who you were during a specific summer?',
    ],
  },
  {
    id: 'hot-takes',
    label: '🔥 hot takes',
    prompts: [
      'defend your worst food opinion in 10 words or less.',
      'what movie or show did everyone pretend to like?',
      'replying in 2 seconds should never be seen as weird. agree?',
      'cold leftovers at 9am beat fresh takeout. yes or no?',
      'what app could vanish tonight and make everyone happier?',
      'voice notes over 45 seconds need a podcast link.',
      'what trend are you silently praying dies before summer?',
      'overrated travel spot that is literally just good lighting?',
      'what harmless opinion will you defend until the end?',
      'coffee is 80% personality 20% caffeine. thoughts?',
      'being left on read is fine when both people are busy.',
    ],
  },
  {
    id: 'music-pop',
    label: '🎧 music & films',
    prompts: [
      'what song have you had on repeat all week?',
      'last song you added to your liked playlist?',
      'pass the aux: one track nobody is allowed to skip.',
      'what album hits different after midnight?',
      'frank ocean or sza for a 1am drive?',
      'comfort movie you can watch half-asleep anytime?',
      'artist you have been gatekeeping that deserves way more love?',
      'one tv intro you never click skip on?',
      'if you could see any tour front-row tonight, who is it?',
      'what film actually changed how you look at life?',
      'drop a 10/10 song most people here probably havent heard.',
    ],
  },
];

export const THIS_OR_THAT_DUELS = [
  { id: 'talks-vs-reels', optionA: '2am deep talks', optionB: 'sending reels back & forth', emojiA: '🌙', emojiB: '📲' },
  { id: 'ios-vs-android', optionA: 'iphone', optionB: 'android', emojiA: '🍏', emojiB: '🤖' },
  { id: 'anime-vs-sitcoms', optionA: 'anime', optionB: 'comfort sitcoms', emojiA: '⚔️', emojiB: '🛋️' },
  { id: 'spotify-vs-apple', optionA: 'spotify', optionB: 'apple music', emojiA: '🎧', emojiB: '🎵' },
  { id: 'iced-vs-matcha', optionA: 'iced coffee', optionB: 'iced matcha', emojiA: '🧊', emojiB: '🍵' },
  { id: 'window-vs-aisle', optionA: 'window seat', optionB: 'aisle seat', emojiA: '☁️', emojiB: '🚶' },
  { id: 'text-vs-voicenote', optionA: 'fast texting', optionB: '3-min voice note', emojiA: '💬', emojiB: '🎙️' },
  { id: 'tokyo-vs-nyc', optionA: 'tokyo at night', optionB: 'nyc at night', emojiA: '🗼', emojiB: '🗽' },
  { id: 'cats-vs-dogs', optionA: 'weird cat', optionB: 'golden retriever', emojiA: '🐈', emojiB: '🐕' },
  { id: 'concert-vs-house', optionA: 'crowded gig', optionB: 'quiet rooftop', emojiA: '🎤', emojiB: '✨' },
];
