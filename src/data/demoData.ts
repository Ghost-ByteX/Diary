import {
  AppSettings,
  DiaryNote,
  DiaryPhoto,
  LoveReason,
  NoteMood,
  SecretLetter,
  SpecialDay,
  TodayNote,
} from '../types/diary';
import { getTodayISO } from '../utils/banglaDate';

export const MOOD_OPTIONS: {
  id: NoteMood;
  label: string;
}[] = [
  { id: 'love', label: 'ভালোবাসা' },
  { id: 'happy', label: 'খুশি' },
  { id: 'calm', label: 'শান্ত' },
  { id: 'sad', label: 'মন খারাপ' },
  { id: 'angry', label: 'অভিমান' },
];

export const MOOD_LABEL_MAP: Record<NoteMood, string> = {
  love: 'ভালোবাসা',
  happy: 'খুশি',
  calm: 'শান্ত',
  sad: 'মন খারাপ',
  angry: 'অভিমান',
};

export const DEMO_PHOTOS: DiaryPhoto[] = [
  {
    id: 'demo-photo-1',
    src: '/src/assets/images/demo_rainy_tea_1797394403862.jpg',
    caption: 'বৃষ্টির বিকেলে তোমার সাথে এক কাপ উষ্ণ চা',
    date: '2026-10-12',
    place: 'ছোট্ট চায়ের দোকান',
    isFavorite: true,
    rotation: -2,
    createdAt: 1760270400000,
  },
  {
    id: 'demo-photo-2',
    src: '/src/assets/images/demo_sunset_walk_1797394404084.jpg',
    caption: 'গোধূলির আলোয় হাতে হাত রেখে হাঁটা',
    date: '2026-11-25',
    place: 'লেকপাড়',
    isFavorite: false,
    rotation: 1.8,
    createdAt: 1764072000000,
  },
  {
    id: 'demo-photo-3',
    src: '/src/assets/images/demo_floral_diary_1797394405221.jpg',
    caption: 'সকালের রোদে গোলাপ আর আমাদের প্রথম ডায়েরি',
    date: '2026-12-04',
    place: 'বারান্দা',
    isFavorite: true,
    rotation: -1.4,
    createdAt: 1764849600000,
  },
];

export const DEMO_NOTES: DiaryNote[] = [
  {
    id: 'demo-note-1',
    title: 'প্রথম বৃষ্টির সন্ধ্যা',
    text: 'জানালার বাইরে ঝিরিঝিরি বৃষ্টি, আর আমার পাশে তুমি। দুই কাপ গরম চায়ের ধোঁয়ার ভেতর তোমার হাসিটা যেন সময়কে থামিয়ে দিয়েছিল। সেই সন্ধ্যাটা আজও মনের কোণে জীবন্ত হয়ে আছে।',
    date: '2026-10-12',
    mood: 'love',
    createdAt: 1760270400000,
    updatedAt: 1760270400000,
  },
  {
    id: 'demo-note-2',
    title: 'গোধূলি বেলার নীরব হাঁটা',
    text: 'লেকপাড়ের সোনালি আলো যখন জলের ওপর ছড়িয়ে পড়েছিল, আমরা কোনো কথা না বলেই অনেকটা পথ হেঁটেছিলাম। কখনো কখনো নীরবতাই ভালোবাসার সবচেয়ে সুন্দর ভাষা হয়ে ওঠে।',
    date: '2026-11-25',
    mood: 'calm',
    createdAt: 1764072000000,
    updatedAt: 1764072000000,
  },
  {
    id: 'demo-note-3',
    title: 'তোমার জন্য ছোট্ট চিঠি',
    text: 'তুমি পাশে থাকলে সাধারণ দিনগুলোও উৎসব হয়ে যায়। আমাদের এই ছোট্ট পৃথিবীতে প্রতিটা সকাল, প্রতিটা বিকেল এভাবেই তোমার হাত ধরে কাটাতে চাই।',
    date: '2026-12-10',
    mood: 'happy',
    createdAt: 1765368000000,
    updatedAt: 1765368000000,
  },
];

export function createInitialTodayNote(): TodayNote {
  return {
    text: 'আজ আকাশটা বেশ মায়াময়, ঠিক তোমার চোখের মতো শান্ত। দিনের সব ব্যস্ততার মাঝেও মনে হচ্ছে—সন্ধ্যায় তোমার সাথে একটু কথা বললেই সব ক্লান্তি নিমিষে মিলিয়ে যাবে।',
    date: getTodayISO(),
    updatedAt: Date.now(),
  };
}

export const DEFAULT_TOGETHER_START_DATE = '2025-08-15';

export const DEMO_SPECIAL_DAYS: SpecialDay[] = [
  {
    id: 'demo-special-1',
    title: 'আমাদের প্রথম দেখা',
    date: '2025-08-15',
    isYearly: true,
    createdAt: 1760000000000,
  },
  {
    id: 'demo-special-2',
    title: 'প্রিয় মানুষের জন্মদিন',
    date: '2002-02-14',
    isYearly: true,
    createdAt: 1760000001000,
  },
];

export const DEMO_SECRET_LETTERS: SecretLetter[] = [
  {
    id: 'demo-letter-1',
    title: 'নতুন বছরের জন্য একটি গোপন চিঠি',
    text: 'সময় যতই বদলাক, আমার প্রতিটা দিনের সবচেয়ে সুন্দর অংশ হয়ে থাকবে তুমি। এই নতুন বছরটাও আমাদের ভালোবাসায় ভরে উঠুক।',
    unlockDate: '2027-01-01',
    createdAt: 1765000000000,
  },
];

export const DEMO_REASONS: LoveReason[] = [
  {
    id: 'demo-reason-1',
    text: 'কারণ তুমি আমার সবচেয়ে কঠিন দিনেও পাশে দাঁড়িয়ে সাহস দাও।',
    createdAt: 1760000000000,
  },
  {
    id: 'demo-reason-2',
    text: 'কারণ তোমার একটা ছোট্ট হাসিই আমার সারাদিনের ক্লান্তি দূর করে দেয়।',
    createdAt: 1760000001000,
  },
  {
    id: 'demo-reason-3',
    text: 'কারণ তুমি আমার না বলা কথাগুলোও চোখ দেখেই বুঝে ফেলো।',
    createdAt: 1760000002000,
  },
  {
    id: 'demo-reason-4',
    text: 'কারণ তোমার সাথে চুপচাপ বসে থাকাটাও আমার কাছে সবচেয়ে প্রিয় সময়।',
    createdAt: 1760000003000,
  },
  {
    id: 'demo-reason-5',
    text: 'কারণ তুমি আমাকে প্রতিদিন একটু একটু করে আরও ভালো মানুষ হতে শেখাও।',
    createdAt: 1760000004000,
  },
];

export const DEFAULT_APP_SETTINGS: AppSettings = {
  darkMode: false,
  pinEnabled: false,
  pinCode: '',
};
