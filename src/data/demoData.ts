import { DiaryNote, DiaryPhoto, TodayNote } from '../types/diary';
import { getTodayISO } from '../utils/banglaDate';

export const DEMO_PHOTOS: DiaryPhoto[] = [
  {
    id: 'demo-photo-1',
    src: '/src/assets/images/demo_rainy_tea_1797394403862.jpg',
    caption: 'বৃষ্টির বিকেলে তোমার সাথে এক কাপ উষ্ণ চা',
    date: '2026-10-12',
    rotation: -2,
    createdAt: 1760270400000,
  },
  {
    id: 'demo-photo-2',
    src: '/src/assets/images/demo_sunset_walk_1797394404084.jpg',
    caption: 'গোধূলির আলোয় হাতে হাত রেখে হাঁটা',
    date: '2026-11-25',
    rotation: 1.8,
    createdAt: 1764072000000,
  },
  {
    id: 'demo-photo-3',
    src: '/src/assets/images/demo_floral_diary_1797394405221.jpg',
    caption: 'সকালের রোদে গোলাপ আর আমাদের প্রথম ডায়েরি',
    date: '2026-12-04',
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
    createdAt: 1760270400000,
    updatedAt: 1760270400000,
  },
  {
    id: 'demo-note-2',
    title: 'গোধূলি বেলার নীরব হাঁটা',
    text: 'লেকপাড়ের সোনালি আলো যখন জলের ওপর ছড়িয়ে পড়েছিল, আমরা কোনো কথা না বলেই অনেকটা পথ হেঁটেছিলাম। কখনো কখনো নীরবতাই ভালোবাসার সবচেয়ে সুন্দর ভাষা হয়ে ওঠে।',
    date: '2026-11-25',
    createdAt: 1764072000000,
    updatedAt: 1764072000000,
  },
  {
    id: 'demo-note-3',
    title: 'তোমার জন্য ছোট্ট চিঠি',
    text: 'তুমি পাশে থাকলে সাধারণ দিনগুলোও উৎসব হয়ে যায়। আমাদের এই ছোট্ট পৃথিবীতে প্রতিটা সকাল, প্রতিটা বিকেল এভাবেই তোমার হাত ধরে কাটাতে চাই।',
    date: '2026-12-10',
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
