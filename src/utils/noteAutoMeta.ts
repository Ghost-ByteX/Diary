import { findSuggestionByText } from '../data/dailySuggestions';
import { NoteMood } from '../types/diary';

interface TitleRule {
  test: (text: string) => boolean;
  title: string;
}

const TITLE_RULES: TitleRule[] = [
  {
    test: (t) => /(?:^|[\s,।—-])চা(?:য়ের|য়ে|[\s,।—-]|$)/.test(t),
    title: 'সকালের চা',
  },
  { test: (t) => t.includes('বৃষ্টি'), title: 'বৃষ্টিভেজা মন' },
  {
    test: (t) => t.includes('হাসি') || t.includes('হাসো') || t.includes('হাসলে'),
    title: 'তোমার হাসি',
  },
  {
    test: (t) =>
      t.includes('মিস') ||
      t.includes('মনে পড়ে') ||
      t.includes('মনে পড়ছে') ||
      t.includes('মনে পড়েছে'),
    title: 'তোমাকে মনে পড়ে',
  },
  {
    test: (t) => t.includes('রাত') || t.includes('চাঁদ'),
    title: 'চাঁদ আর তুমি',
  },
  {
    test: (t) => t.includes('সকাল') || t.includes('ভোর'),
    title: 'নতুন সকাল',
  },
  { test: (t) => t.includes('স্বপ্ন'), title: 'তোমাকে নিয়ে স্বপ্ন' },
  {
    test: (t) =>
      t.includes('রাগ') || t.includes('অভিমান') || t.includes('ঝগড়া'),
    title: 'অভিমান',
  },
  { test: (t) => t.includes('ক্লান্ত'), title: 'ক্লান্ত দিনে তুমি' },
  {
    test: (t) => t.includes('কবিতা') || t.includes('গান'),
    title: 'নীরব কবিতা',
  },
  { test: (t) => t.includes('হাত'), title: 'হাতটা ধরে রেখো' },
  { test: (t) => t.includes('চোখ'), title: 'তোমার চোখে' },
  {
    test: (t) => t.includes('দূরে') || t.includes('দূরত্ব'),
    title: 'দূরত্বের মাঝেও তুমি',
  },
  {
    test: (t) =>
      t.includes('মন খারাপ') || t.includes('কষ্ট') || t.includes('কান্না'),
    title: 'মন খারাপের কথা',
  },
  {
    test: (t) =>
      t.includes('সন্ধ্যা') || t.includes('গোধূলি') || t.includes('বিকেল'),
    title: 'গোধূলির সন্ধ্যা',
  },
  {
    test: (t) => t.includes('ভালোবাসা') || t.includes('ভালোবাসি'),
    title: 'নীরব ভালোবাসা',
  },
  { test: (t) => t.includes('স্মৃতি'), title: 'মিষ্টি স্মৃতি' },
];

const FALLBACK_MOOD_CYCLE: NoteMood[] = ['calm', 'love', 'happy'];

export function generateAutoNoteTitle(text: string): string {
  const clean = text.trim();
  if (!clean) return 'মনের কথা';

  const matchedSuggestion = findSuggestionByText(clean);
  if (matchedSuggestion) {
    return matchedSuggestion.title;
  }

  for (const rule of TITLE_RULES) {
    if (rule.test(clean)) {
      return rule.title;
    }
  }

  // Fallback: first 2 to 4 meaningful words, never "আজকের নোট"
  const rawWords = clean
    .replace(/[।,!?;:"'()—–-]+/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 0);

  const selectedWords = rawWords.slice(0, Math.min(4, Math.max(2, rawWords.length)));
  const candidate = selectedWords.join(' ').trim();

  if (!candidate || candidate === 'আজকের নোট') {
    return 'মনের কথা';
  }
  return candidate;
}

export function detectAutoNoteMood(
  text: string,
  previousMood?: NoteMood,
): NoteMood {
  const clean = text.trim();
  if (!clean) {
    return previousMood === 'calm' ? 'love' : 'calm';
  }

  const matchedSuggestion = findSuggestionByText(clean);
  if (matchedSuggestion) {
    return matchedSuggestion.mood;
  }

  const scores: Record<NoteMood, number> = {
    sad: 0,
    angry: 0,
    calm: 0,
    happy: 0,
    love: 0,
  };

  const countMatches = (keywords: string[]): number =>
    keywords.reduce((acc, kw) => (clean.includes(kw) ? acc + 1 : acc), 0);

  scores.sad = countMatches([
    'মন খারাপ',
    'কষ্ট',
    'কান্না',
    'মিস',
    'মনে পড়ে',
    'মনে পড়ছে',
    'একা',
  ]);
  scores.angry = countMatches(['রাগ', 'অভিমান', 'ঝগড়া']);
  scores.calm =
    countMatches(['শান্ত', 'প্রশান্তি', 'বৃষ্টি', 'বিকেল', 'সন্ধ্যা', 'ভোর', 'নীরব']) +
    (/(?:^|[\s,।—-])চা(?:য়ের|য়ে|[\s,।—-]|$)/.test(clean) ? 1 : 0);
  scores.happy = countMatches([
    'হাসি',
    'হাসো',
    'হাসলে',
    'খুশি',
    'আনন্দ',
    'ফুরফুরে',
    'সুন্দর',
    'উৎসব',
  ]);
  scores.love = countMatches(['ভালোবাসা', 'ভালোবাসি', 'প্রিয়', 'হৃদয়', 'স্বপ্ন']);

  const maxScore = Math.max(...Object.values(scores));

  if (maxScore > 0) {
    const candidates = (Object.keys(scores) as NoteMood[]).filter(
      (m) => scores[m] === maxScore,
    );
    if (candidates.length === 1) {
      return candidates[0];
    }
    const varied = candidates.find((m) => m !== previousMood);
    return varied ?? candidates[0];
  }

  // Fallback when no mood keyword matches: cycle so consecutive notes vary
  if (previousMood) {
    const nextIdx =
      (FALLBACK_MOOD_CYCLE.indexOf(previousMood) + 1) %
      FALLBACK_MOOD_CYCLE.length;
    return FALLBACK_MOOD_CYCLE[nextIdx];
  }
  return 'love';
}
