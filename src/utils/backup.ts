import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import {
  AppSettings,
  DailyNotesMap,
  DiaryNote,
  DiaryPhoto,
  LoveReason,
  NoteMood,
  SecretLetter,
  SpecialDay,
  TabId,
  TodayNote,
} from '../types/diary';
import { getTodayISO } from './banglaDate';

export const BACKUP_APP_NAME = 'priyo-manusher-diary';
export const BACKUP_VERSION = 3;

const VALID_MOODS: NoteMood[] = ['happy', 'sad', 'angry', 'calm', 'love'];

export interface DiarySettings {
  language: 'bn';
  theme: 'romantic-rose-gold';
  darkMode?: boolean;
  pinEnabled?: boolean;
  pinCode?: string;
  lastTab?: TabId;
}

export interface DiaryBackupData {
  photos: DiaryPhoto[];
  notes: DiaryNote[];
  todayNote: TodayNote;
  dailyNotes?: DailyNotesMap;
  togetherStartDate?: string;
  specialDays?: SpecialDay[];
  secretLetters?: SecretLetter[];
  reasons?: LoveReason[];
  settings: DiarySettings;
}

export interface DiaryBackupPayload {
  appName: typeof BACKUP_APP_NAME;
  backupVersion: number;
  exportDate: string;
  data: DiaryBackupData;
}

async function ensureBase64Image(src: string): Promise<string> {
  if (!src || src.startsWith('data:')) {
    return src;
  }

  try {
    const response = await fetch(src);
    if (!response.ok) return src;
    const blob = await response.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          resolve(src);
        }
      };
      reader.onerror = () => resolve(src);
      reader.readAsDataURL(blob);
    });
  } catch {
    return src;
  }
}

export async function createBackupPayload(params: {
  photos: DiaryPhoto[];
  notes: DiaryNote[];
  todayNote: TodayNote;
  dailyNotes?: DailyNotesMap;
  togetherStartDate: string;
  specialDays: SpecialDay[];
  secretLetters: SecretLetter[];
  reasons: LoveReason[];
  appSettings: AppSettings;
  activeTab: TabId;
}): Promise<DiaryBackupPayload> {
  const photosWithBase64 = await Promise.all(
    params.photos.map(async (photo) => ({
      ...photo,
      src: await ensureBase64Image(photo.src),
    })),
  );

  return {
    appName: BACKUP_APP_NAME,
    backupVersion: BACKUP_VERSION,
    exportDate: new Date().toISOString(),
    data: {
      photos: photosWithBase64,
      notes: params.notes,
      todayNote: params.todayNote,
      dailyNotes: params.dailyNotes,
      togetherStartDate: params.togetherStartDate,
      specialDays: params.specialDays,
      secretLetters: params.secretLetters,
      reasons: params.reasons,
      settings: {
        language: 'bn',
        theme: 'romantic-rose-gold',
        darkMode: params.appSettings.darkMode,
        pinEnabled: params.appSettings.pinEnabled,
        pinCode: params.appSettings.pinCode,
        lastTab: params.activeTab,
      },
    },
  };
}

function triggerBrowserDownload(jsonString: string, fileName: string): void {
  const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportBackupFile(
  payload: DiaryBackupPayload,
): Promise<{ fileName: string; method: 'capacitor' | 'browser' }> {
  const datePart = getTodayISO();
  const fileName = `priyo-diary-backup-${datePart}.json`;
  const jsonString = JSON.stringify(payload, null, 2);

  if (Capacitor.isNativePlatform()) {
    try {
      const writeResult = await Filesystem.writeFile({
        path: fileName,
        data: jsonString,
        directory: Directory.Cache,
        encoding: Encoding.UTF8,
      });

      await Share.share({
        title: 'প্রিয় মানুষের ডায়েরি — ব্যাকআপ',
        text: 'আমাদের ডায়েরির সব ছবি ও নোটের ব্যাকআপ ফাইল',
        url: writeResult.uri,
        dialogTitle: 'ব্যাকআপ সংরক্ষণ বা শেয়ার করুন',
      });

      return { fileName, method: 'capacitor' };
    } catch (error) {
      const message = error instanceof Error ? error.message.toLowerCase() : '';
      if (message.includes('cancel')) {
        return { fileName, method: 'capacitor' };
      }
      triggerBrowserDownload(jsonString, fileName);
      return { fileName, method: 'browser' };
    }
  }

  triggerBrowserDownload(jsonString, fileName);
  return { fileName, method: 'browser' };
}

export function validateBackupJson(rawText: string): DiaryBackupPayload | null {
  try {
    const parsed: unknown = JSON.parse(rawText);
    if (!parsed || typeof parsed !== 'object') return null;

    const record = parsed as Record<string, unknown>;
    if (record.appName !== BACKUP_APP_NAME) return null;
    if (
      typeof record.backupVersion !== 'number' ||
      !Number.isFinite(record.backupVersion) ||
      record.backupVersion < 1
    ) {
      return null;
    }
    if (typeof record.exportDate !== 'string') return null;

    const data = record.data;
    if (!data || typeof data !== 'object') return null;
    const dataObj = data as Record<string, unknown>;

    if (!Array.isArray(dataObj.photos) || !Array.isArray(dataObj.notes)) {
      return null;
    }

    const validatedPhotos: DiaryPhoto[] = [];
    for (let i = 0; i < dataObj.photos.length; i++) {
      const p = dataObj.photos[i];
      if (!p || typeof p !== 'object') return null;
      const item = p as Record<string, unknown>;
      if (
        typeof item.id !== 'string' ||
        typeof item.src !== 'string' ||
        typeof item.caption !== 'string' ||
        typeof item.date !== 'string'
      ) {
        return null;
      }
      validatedPhotos.push({
        id: item.id,
        src: item.src,
        caption: item.caption,
        date: item.date,
        place: typeof item.place === 'string' ? item.place : undefined,
        isFavorite: typeof item.isFavorite === 'boolean' ? item.isFavorite : false,
        rotation: typeof item.rotation === 'number' ? item.rotation : 0,
        createdAt:
          typeof item.createdAt === 'number' ? item.createdAt : Date.now() - i,
      });
    }

    const validatedNotes: DiaryNote[] = [];
    for (let i = 0; i < dataObj.notes.length; i++) {
      const n = dataObj.notes[i];
      if (!n || typeof n !== 'object') return null;
      const item = n as Record<string, unknown>;
      if (
        typeof item.id !== 'string' ||
        typeof item.title !== 'string' ||
        typeof item.text !== 'string' ||
        typeof item.date !== 'string'
      ) {
        return null;
      }
      const createdAt =
        typeof item.createdAt === 'number' ? item.createdAt : Date.now() - i;
      const mood =
        typeof item.mood === 'string' && VALID_MOODS.includes(item.mood as NoteMood)
          ? (item.mood as NoteMood)
          : undefined;
      validatedNotes.push({
        id: item.id,
        title: item.title,
        text: item.text,
        date: item.date,
        mood,
        isDailyNote:
          typeof item.isDailyNote === 'boolean' ? item.isDailyNote : undefined,
        createdAt,
        updatedAt:
          typeof item.updatedAt === 'number' ? item.updatedAt : createdAt,
      });
    }

    const todayRaw = dataObj.todayNote;
    if (!todayRaw || typeof todayRaw !== 'object') return null;
    const todayObj = todayRaw as Record<string, unknown>;
    if (
      typeof todayObj.text !== 'string' ||
      typeof todayObj.date !== 'string'
    ) {
      return null;
    }

    const validatedTodayNote: TodayNote = {
      text: todayObj.text,
      date: todayObj.date,
      updatedAt:
        typeof todayObj.updatedAt === 'number' ? todayObj.updatedAt : Date.now(),
    };

    let validatedDailyNotes: DailyNotesMap | undefined;
    if (dataObj.dailyNotes && typeof dataObj.dailyNotes === 'object') {
      validatedDailyNotes = {};
      for (const [dateKey, val] of Object.entries(
        dataObj.dailyNotes as Record<string, unknown>,
      )) {
        if (!val || typeof val !== 'object') return null;
        const entry = val as Record<string, unknown>;
        if (typeof entry.text !== 'string' || typeof entry.date !== 'string') {
          return null;
        }
        validatedDailyNotes[dateKey] = {
          text: entry.text,
          date: entry.date,
          updatedAt:
            typeof entry.updatedAt === 'number' ? entry.updatedAt : Date.now(),
        };
      }
    }

    const togetherStartDate =
      typeof dataObj.togetherStartDate === 'string'
        ? dataObj.togetherStartDate
        : undefined;

    let validatedSpecialDays: SpecialDay[] | undefined;
    if (Array.isArray(dataObj.specialDays)) {
      validatedSpecialDays = [];
      for (let i = 0; i < dataObj.specialDays.length; i++) {
        const s = dataObj.specialDays[i];
        if (!s || typeof s !== 'object') return null;
        const item = s as Record<string, unknown>;
        if (
          typeof item.id !== 'string' ||
          typeof item.title !== 'string' ||
          typeof item.date !== 'string'
        ) {
          return null;
        }
        validatedSpecialDays.push({
          id: item.id,
          title: item.title,
          date: item.date,
          isYearly: Boolean(item.isYearly),
          createdAt:
            typeof item.createdAt === 'number' ? item.createdAt : Date.now() - i,
        });
      }
    }

    let validatedSecretLetters: SecretLetter[] | undefined;
    if (Array.isArray(dataObj.secretLetters)) {
      validatedSecretLetters = [];
      for (let i = 0; i < dataObj.secretLetters.length; i++) {
        const l = dataObj.secretLetters[i];
        if (!l || typeof l !== 'object') return null;
        const item = l as Record<string, unknown>;
        if (
          typeof item.id !== 'string' ||
          typeof item.title !== 'string' ||
          typeof item.text !== 'string' ||
          typeof item.unlockDate !== 'string'
        ) {
          return null;
        }
        validatedSecretLetters.push({
          id: item.id,
          title: item.title,
          text: item.text,
          unlockDate: item.unlockDate,
          createdAt:
            typeof item.createdAt === 'number' ? item.createdAt : Date.now() - i,
        });
      }
    }

    let validatedReasons: LoveReason[] | undefined;
    if (Array.isArray(dataObj.reasons)) {
      validatedReasons = [];
      for (let i = 0; i < dataObj.reasons.length; i++) {
        const r = dataObj.reasons[i];
        if (!r || typeof r !== 'object') return null;
        const item = r as Record<string, unknown>;
        if (typeof item.id !== 'string' || typeof item.text !== 'string') {
          return null;
        }
        validatedReasons.push({
          id: item.id,
          text: item.text,
          createdAt:
            typeof item.createdAt === 'number' ? item.createdAt : Date.now() - i,
        });
      }
    }

    const settingsRaw =
      dataObj.settings && typeof dataObj.settings === 'object'
        ? (dataObj.settings as Record<string, unknown>)
        : {};

    const lastTab =
      settingsRaw.lastTab === 'home' ||
      settingsRaw.lastTab === 'photos' ||
      settingsRaw.lastTab === 'notes' ||
      settingsRaw.lastTab === 'ours'
        ? settingsRaw.lastTab
        : undefined;

    return {
      appName: BACKUP_APP_NAME,
      backupVersion: record.backupVersion,
      exportDate: record.exportDate,
      data: {
        photos: validatedPhotos,
        notes: validatedNotes,
        todayNote: validatedTodayNote,
        dailyNotes: validatedDailyNotes,
        togetherStartDate,
        specialDays: validatedSpecialDays,
        secretLetters: validatedSecretLetters,
        reasons: validatedReasons,
        settings: {
          language: 'bn',
          theme: 'romantic-rose-gold',
          darkMode:
            typeof settingsRaw.darkMode === 'boolean'
              ? settingsRaw.darkMode
              : undefined,
          pinEnabled:
            typeof settingsRaw.pinEnabled === 'boolean'
              ? settingsRaw.pinEnabled
              : undefined,
          pinCode:
            typeof settingsRaw.pinCode === 'string'
              ? settingsRaw.pinCode
              : undefined,
          lastTab,
        },
      },
    };
  } catch {
    return null;
  }
}
