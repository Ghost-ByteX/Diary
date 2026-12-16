export type TabId = 'home' | 'photos' | 'notes';

export interface DiaryPhoto {
  id: string;
  src: string;
  caption: string;
  date: string; // ISO YYYY-MM-DD or displayable date
  rotation: number; // Polaroid tilt in degrees (-2.5 to 2.5)
  createdAt: number;
}

export interface DiaryNote {
  id: string;
  title: string;
  text: string;
  date: string; // ISO YYYY-MM-DD
  createdAt: number;
  updatedAt: number;
}

export interface TodayNote {
  text: string;
  date: string; // ISO YYYY-MM-DD
  updatedAt: number;
}
