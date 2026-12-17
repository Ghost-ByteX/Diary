export type TabId = 'home' | 'photos' | 'notes' | 'ours';

export type NoteMood =
  | 'happy'
  | 'sad'
  | 'angry'
  | 'calm'
  | 'love';

export interface DiaryPhoto {
  id: string;
  src: string;
  caption: string;
  date: string; // ISO YYYY-MM-DD or displayable date
  place?: string;
  isFavorite?: boolean;
  rotation: number; // Polaroid tilt in degrees (-2.5 to 2.5)
  createdAt: number;
}

export interface DiaryNote {
  id: string;
  title: string;
  text: string;
  date: string; // ISO YYYY-MM-DD
  mood?: NoteMood;
  isDailyNote?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface TodayNote {
  text: string;
  date: string; // ISO YYYY-MM-DD
  updatedAt: number;
}

export type DailyNotesMap = Record<string, TodayNote>;

export interface SpecialDay {
  id: string;
  title: string;
  date: string; // ISO YYYY-MM-DD
  isYearly: boolean;
  createdAt: number;
}

export interface SecretLetter {
  id: string;
  title: string;
  text: string;
  unlockDate: string; // ISO YYYY-MM-DD
  createdAt: number;
}

export interface LoveReason {
  id: string;
  text: string;
  createdAt: number;
}

export interface AppSettings {
  darkMode: boolean;
  pinEnabled: boolean;
  pinCode: string; // 4-digit string when enabled, '' when disabled
}
