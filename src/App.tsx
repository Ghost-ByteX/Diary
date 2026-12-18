import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import {
  ArrowLeft,
  BookHeart,
  CalendarHeart,
  Heart,
  Images,
  Moon,
  Plus,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { AddPhotoSheet } from './components/AddPhotoSheet';
import { BackupSection } from './components/BackupSection';
import { BottomNav } from './components/BottomNav';
import { DaysTogetherCard } from './components/DaysTogetherCard';
import { DiaryNoteCard } from './components/DiaryNoteCard';
import { FloatingHearts } from './components/FloatingHearts';
import { LightboxModal } from './components/LightboxModal';
import { NoteEditorMode, NoteEditorSheet } from './components/NoteEditorSheet';
import { PinLockScreen } from './components/PinLockScreen';
import { PolaroidCard } from './components/PolaroidCard';
import { ReasonsJarSection } from './components/ReasonsJarSection';
import { RestoreConfirmDialog } from './components/RestoreConfirmDialog';
import { SecretLettersSection } from './components/SecretLettersSection';
import { SecuritySettingsSection } from './components/SecuritySettingsSection';
import { SpecialDaysSection } from './components/SpecialDaysSection';
import { TodayNoteCard } from './components/TodayNoteCard';
import {
  DAILY_ROMANTIC_SUGGESTIONS,
  findSuggestionByText,
  getNextSuggestionOffset,
  getSuggestionIndexForDate,
} from './data/dailySuggestions';
import {
  DEFAULT_APP_SETTINGS,
  DEFAULT_TOGETHER_START_DATE,
  DEMO_NOTES,
  DEMO_PHOTOS,
  DEMO_REASONS,
  DEMO_SECRET_LETTERS,
  DEMO_SPECIAL_DAYS,
} from './data/demoData';
import { dispatchOpenOverlayBackHandler } from './hooks/useAndroidBackHandler';
import { useLocalStorage } from './hooks/useLocalStorage';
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
} from './types/diary';
import {
  createBackupPayload,
  DiaryBackupPayload,
  exportBackupFile,
  validateBackupJson,
} from './utils/backup';
import {
  getSpecialDayRemaining,
  getTodayISO,
  toBanglaDigits,
} from './utils/banglaDate';
import {
  detectAutoNoteMood,
  generateAutoNoteTitle,
} from './utils/noteAutoMeta';

const STORAGE_KEYS = {
  photos: 'priyo_diary_photos_v1',
  notes: 'priyo_diary_notes_v1',
  todayNote: 'priyo_diary_today_note_v1',
  dailyNotes: 'priyo_diary_daily_notes_v1',
  togetherStartDate: 'priyo_diary_together_start_v1',
  specialDays: 'priyo_diary_special_days_v1',
  secretLetters: 'priyo_diary_secret_letters_v1',
  reasons: 'priyo_diary_reasons_v1',
  settings: 'priyo_diary_settings_v1',
};

const LEGACY_DEFAULT_TODAY_TEXT =
  'আজ আকাশটা বেশ মায়াময়, ঠিক তোমার চোখের মতো শান্ত। দিনের সব ব্যস্ততার মাঝেও মনে হচ্ছে—সন্ধ্যায় তোমার সাথে একটু কথা বললেই সব ক্লান্তি নিমিষে মিলিয়ে যাবে।';

function normalizeLegacyNoteMeta(notesList: DiaryNote[]): DiaryNote[] {
  const chronological = [...notesList].sort((a, b) => a.createdAt - b.createdAt);
  let prevMood: NoteMood | undefined;
  const normalizedById = new Map<string, DiaryNote>();

  for (const note of chronological) {
    const rawTitle = note.title.trim();
    const needsTitle = !rawTitle || rawTitle === 'আজকের নোট';
    const needsMood = !note.mood || rawTitle === 'আজকের নোট';

    const nextTitle = needsTitle
      ? generateAutoNoteTitle(note.text)
      : note.title;
    const nextMood = needsMood
      ? detectAutoNoteMood(note.text, prevMood)
      : note.mood;

    prevMood = nextMood;
    normalizedById.set(note.id, {
      ...note,
      title: nextTitle,
      mood: nextMood,
    });
  }

  return notesList.map((n) => normalizedById.get(n.id) ?? n);
}

function mergeLegacyAndDeduplicateNotes(
  baseNotes: DiaryNote[],
  legacyDailyNotes?: DailyNotesMap,
  legacyTodayNote?: TodayNote,
): DiaryNote[] {
  const byId = new Set<string>();
  const result: DiaryNote[] = [];

  for (const note of baseNotes) {
    if (!note || !note.id || byId.has(note.id)) continue;
    byId.add(note.id);
    result.push(note);
  }

  const seenDates = new Set(result.map((n) => n.date));

  if (legacyDailyNotes && typeof legacyDailyNotes === 'object') {
    for (const [dateKey, entry] of Object.entries(legacyDailyNotes)) {
      if (!entry || typeof entry.text !== 'string') continue;
      const cleanText = entry.text.trim();
      const targetDate = entry.date || dateKey;
      if (!cleanText || !targetDate || seenDates.has(targetDate)) continue;
      seenDates.add(targetDate);
      const stamp = typeof entry.updatedAt === 'number' ? entry.updatedAt : Date.now();
      result.push({
        id: `note-daily-${targetDate}`,
        title: generateAutoNoteTitle(cleanText),
        text: cleanText,
        date: targetDate,
        mood: detectAutoNoteMood(cleanText),
        isDailyNote: true,
        createdAt: stamp,
        updatedAt: stamp,
      });
    }
  }

  if (legacyTodayNote && typeof legacyTodayNote.text === 'string') {
    const cleanText = legacyTodayNote.text.trim();
    const targetDate = legacyTodayNote.date;
    if (
      cleanText &&
      cleanText !== LEGACY_DEFAULT_TODAY_TEXT &&
      targetDate &&
      !seenDates.has(targetDate)
    ) {
      seenDates.add(targetDate);
      const stamp =
        typeof legacyTodayNote.updatedAt === 'number'
          ? legacyTodayNote.updatedAt
          : Date.now();
      result.push({
        id: `note-daily-${targetDate}`,
        title: generateAutoNoteTitle(cleanText),
        text: cleanText,
        date: targetDate,
        mood: detectAutoNoteMood(cleanText),
        isDailyNote: true,
        createdAt: stamp,
        updatedAt: stamp,
      });
    }
  }

  return normalizeLegacyNoteMeta(result);
}

function compressDataUrlIfLarge(dataUrl: string): Promise<string> {
  return new Promise((resolve) => {
    if (dataUrl.length < 750_000) {
      resolve(dataUrl);
      return;
    }

    const img = new Image();
    img.onload = () => {
      const maxDim = 1280;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [photos, setPhotos] = useLocalStorage<DiaryPhoto[]>(
    STORAGE_KEYS.photos,
    DEMO_PHOTOS,
  );
  const [notes, setNotes] = useLocalStorage<DiaryNote[]>(
    STORAGE_KEYS.notes,
    DEMO_NOTES,
  );
  const [togetherStartDate, setTogetherStartDate] = useLocalStorage<string>(
    STORAGE_KEYS.togetherStartDate,
    DEFAULT_TOGETHER_START_DATE,
  );
  const [specialDays, setSpecialDays] = useLocalStorage<SpecialDay[]>(
    STORAGE_KEYS.specialDays,
    DEMO_SPECIAL_DAYS,
  );
  const [secretLetters, setSecretLetters] = useLocalStorage<SecretLetter[]>(
    STORAGE_KEYS.secretLetters,
    DEMO_SECRET_LETTERS,
  );
  const [reasons, setReasons] = useLocalStorage<LoveReason[]>(
    STORAGE_KEYS.reasons,
    DEMO_REASONS,
  );
  const [appSettings, setAppSettings] = useLocalStorage<AppSettings>(
    STORAGE_KEYS.settings,
    DEFAULT_APP_SETTINGS,
  );

  const [todayISO, setTodayISO] = useState<string>(() => getTodayISO());
  const [suggestionOffset, setSuggestionOffset] = useState<number>(0);

  const [isUnlocked, setIsUnlocked] = useState<boolean>(
    () => !(appSettings.pinEnabled && /^\d{4}$/.test(appSettings.pinCode)),
  );

  const [photoSearch, setPhotoSearch] = useState('');
  const [photoFilter, setPhotoFilter] = useState<'all' | 'favorites'>('all');
  const [noteSearch, setNoteSearch] = useState('');

  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null);
  const [pendingPhotoDataUrl, setPendingPhotoDataUrl] = useState<string | null>(
    null,
  );
  const [noteEditorMode, setNoteEditorMode] = useState<NoteEditorMode | null>(
    null,
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isExportingBackup, setIsExportingBackup] = useState(false);
  const [backupError, setBackupError] = useState<string | null>(null);
  const [pendingRestoreBackup, setPendingRestoreBackup] =
    useState<DiaryBackupPayload | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const hasMigratedLegacyNotesRef = useRef(false);
  const lastHomeBackPressRef = useRef<number>(0);

  const isLocked =
    !isUnlocked &&
    appSettings.pinEnabled &&
    /^\d{4}$/.test(appSettings.pinCode);

  const activeTabRef = useRef<TabId>(activeTab);
  activeTabRef.current = activeTab;

  const isLockedRef = useRef<boolean>(isLocked);
  isLockedRef.current = isLocked;

  // One-time migration from legacy storage & auto-fill missing/placeholder note titles & moods
  useEffect(() => {
    if (hasMigratedLegacyNotesRef.current) return;
    hasMigratedLegacyNotesRef.current = true;

    try {
      const rawDaily = window.localStorage.getItem(STORAGE_KEYS.dailyNotes);
      const rawToday = window.localStorage.getItem(STORAGE_KEYS.todayNote);

      const parsedDaily = rawDaily
        ? (JSON.parse(rawDaily) as DailyNotesMap)
        : undefined;
      const parsedToday = rawToday
        ? (JSON.parse(rawToday) as TodayNote)
        : undefined;

      setNotes((prev) =>
        mergeLegacyAndDeduplicateNotes(prev, parsedDaily, parsedToday),
      );
      if (rawDaily) window.localStorage.removeItem(STORAGE_KEYS.dailyNotes);
      if (rawToday) window.localStorage.removeItem(STORAGE_KEYS.todayNote);
    } catch {
      setNotes((prev) => normalizeLegacyNoteMeta(prev));
    }
  }, []);

  // Automatically keep todayISO synchronized with real device date
  useEffect(() => {
    const syncDate = () => {
      const latest = getTodayISO();
      setTodayISO((prev) => {
        if (prev !== latest) {
          setSuggestionOffset(0);
          return latest;
        }
        return prev;
      });
    };

    const intervalId = window.setInterval(syncDate, 30_000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncDate();
      }
    };

    window.addEventListener('focus', syncDate);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', syncDate);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (appSettings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        appSettings.darkMode ? '#1A0F12' : '#FDF7F2',
      );
    }
  }, [appSettings.darkMode]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  const showToastRef = useRef(showToast);
  showToastRef.current = showToast;

  useEffect(() => {
    lastHomeBackPressRef.current = 0;
  }, [activeTab]);

  // Android hardware back button handling via @capacitor/app
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let isMounted = true;
    let removeHandle: (() => Promise<void>) | null = null;

    const handleHardwareBack = () => {
      // Locked screen: never unlock or reset PIN; use double-press exit
      if (isLockedRef.current) {
        const now = Date.now();
        if (
          lastHomeBackPressRef.current > 0 &&
          now - lastHomeBackPressRef.current <= 2000
        ) {
          void CapApp.exitApp();
        } else {
          lastHomeBackPressRef.current = now;
          showToastRef.current('আবার চাপ দিলে অ্যাপ বন্ধ হবে');
        }
        return;
      }

      // 1. Close topmost open dialog, modal, editor, viewer, PIN screen or confirmation popup
      if (dispatchOpenOverlayBackHandler()) {
        lastHomeBackPressRef.current = 0;
        return;
      }

      // 2. If not on home tab, navigate back to home tab
      if (activeTabRef.current !== 'home') {
        lastHomeBackPressRef.current = 0;
        setActiveTab('home');
        return;
      }

      // 3. On home tab: double back within 2 seconds exits the app
      const now = Date.now();
      if (
        lastHomeBackPressRef.current > 0 &&
        now - lastHomeBackPressRef.current <= 2000
      ) {
        void CapApp.exitApp();
      } else {
        lastHomeBackPressRef.current = now;
        showToastRef.current('আবার চাপ দিলে অ্যাপ বন্ধ হবে');
      }
    };

    void CapApp.addListener('backButton', handleHardwareBack).then((handle) => {
      if (!isMounted) {
        void handle.remove();
        return;
      }
      removeHandle = () => handle.remove();
    });

    return () => {
      isMounted = false;
      if (removeHandle) {
        void removeHandle();
      }
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const orderedPhotos = useMemo(
    () => [...photos].sort((a, b) => b.createdAt - a.createdAt),
    [photos],
  );

  const favoritePhotoCount = useMemo(
    () => orderedPhotos.filter((p) => Boolean(p.isFavorite)).length,
    [orderedPhotos],
  );

  const filteredPhotos = useMemo(() => {
    const q = photoSearch.trim().toLowerCase();
    return orderedPhotos.filter((p) => {
      if (photoFilter === 'favorites' && !p.isFavorite) return false;
      if (!q) return true;
      return (
        p.caption.toLowerCase().includes(q) ||
        (p.place ?? '').toLowerCase().includes(q)
      );
    });
  }, [orderedPhotos, photoFilter, photoSearch]);

  const orderedNotes = useMemo(
    () =>
      [...notes].sort((a, b) => {
        const aIsToday = a.date === todayISO;
        const bIsToday = b.date === todayISO;
        if (aIsToday !== bIsToday) return aIsToday ? -1 : 1;
        const dateCmp = b.date.localeCompare(a.date);
        if (dateCmp !== 0) return dateCmp;
        return b.createdAt - a.createdAt;
      }),
    [notes, todayISO],
  );

  const filteredNotes = useMemo(() => {
    const q = noteSearch.trim().toLowerCase();
    if (!q) return orderedNotes;
    return orderedNotes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) || n.text.toLowerCase().includes(q),
    );
  }, [orderedNotes, noteSearch]);

  const todayNotes = useMemo(
    () => orderedNotes.filter((n) => n.date === todayISO),
    [orderedNotes, todayISO],
  );

  const userTodayNote = todayNotes[0] ?? null;

  const todaySavedTexts = useMemo(
    () => todayNotes.map((n) => n.text.trim()),
    [todayNotes],
  );

  const homeNotesPreview = useMemo(() => {
    const pastNotes = orderedNotes.filter((n) => n.date !== todayISO);
    return (pastNotes.length > 0 ? pastNotes : orderedNotes).slice(0, 2);
  }, [orderedNotes, todayISO]);

  const todaySuggestionIndex = useMemo(
    () =>
      getSuggestionIndexForDate(
        todayISO,
        suggestionOffset,
        todaySavedTexts,
      ),
    [todayISO, suggestionOffset, todaySavedTexts],
  );

  const todaySuggestion = DAILY_ROMANTIC_SUGGESTIONS[todaySuggestionIndex];
  const todaySuggestedText = todaySuggestion.text;

  const nearestSpecialDay = useMemo(() => {
    if (specialDays.length === 0) return null;
    const upcoming = specialDays
      .map((item) => ({
        item,
        ...getSpecialDayRemaining(item.date, item.isYearly),
      }))
      .filter((entry) => entry.daysRemaining >= 0)
      .sort((a, b) => a.daysRemaining - b.daysRemaining);
    return upcoming[0] ?? null;
  }, [specialDays]);

  const lightboxList = activeTab === 'photos' ? filteredPhotos : orderedPhotos;

  const selectedPhotoIndex = useMemo(
    () => lightboxList.findIndex((p) => p.id === selectedPhotoId),
    [lightboxList, selectedPhotoId],
  );

  const selectedPhoto =
    selectedPhotoIndex >= 0 ? lightboxList[selectedPhotoIndex] : null;

  const openFilePicker = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('অনুগ্রহ করে একটি ছবির ফাইল বাছাই করুন');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        const optimizedDataUrl = await compressDataUrlIfLarge(reader.result);
        setPendingPhotoDataUrl(optimizedDataUrl);
      }
    };
    reader.onerror = () => {
      showToast('ছবিটি পড়তে সমস্যা হয়েছে, আবার চেষ্টা করুন');
    };
    reader.readAsDataURL(file);
  };

  const handleSavePhoto = (
    caption: string,
    date: string,
    place: string,
    imageDataUrl: string,
  ) => {
    const tilts = [-2, 1.8, -1.4, 1.5];
    const newPhoto: DiaryPhoto = {
      id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      src: imageDataUrl,
      caption,
      date,
      place: place || undefined,
      isFavorite: false,
      rotation: tilts[photos.length % tilts.length],
      createdAt: Date.now(),
    };

    const ok = setPhotos((prev) => [newPhoto, ...prev]);
    if (!ok) {
      showToast('স্টোরেজ পূর্ণ হয়ে গেছে — পুরনো কিছু ছবি মুছে চেষ্টা করুন');
      return;
    }

    setPendingPhotoDataUrl(null);
    setActiveTab('photos');
    showToast('নতুন মুহূর্ত সংরক্ষণ করা হয়েছে');
  };

  const handleTogglePhotoFavorite = (id: string) => {
    setPhotos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isFavorite: !p.isFavorite } : p)),
    );
  };

  const handleDeletePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((item) => item.id !== id));
    setSelectedPhotoId(null);
    showToast('ছবিটি মুছে ফেলা হয়েছে');
  };

  const upsertUnifiedNote = (
    prev: DiaryNote[],
    payload: {
      id?: string;
      title: string;
      text: string;
      date: string;
      mood?: NoteMood;
      isDailyNote?: boolean;
    },
  ): DiaryNote[] => {
    const now = Date.now();
    const targetDate = payload.date || todayISO;

    if (payload.id) {
      return prev.map((n) =>
        n.id === payload.id
          ? {
              ...n,
              title: payload.title,
              text: payload.text,
              date: targetDate,
              mood: payload.mood ?? n.mood,
              isDailyNote:
                payload.isDailyNote ??
                (targetDate === todayISO ? true : n.isDailyNote),
              updatedAt: now,
            }
          : n,
      );
    }

    const created: DiaryNote = {
      id: `note-${now}-${Math.random().toString(36).slice(2, 7)}`,
      title: payload.title,
      text: payload.text,
      date: targetDate,
      mood: payload.mood,
      isDailyNote: payload.isDailyNote ?? targetDate === todayISO,
      createdAt: now,
      updatedAt: now,
    };
    return [created, ...prev];
  };

  const handleSaveNote = (payload: {
    id?: string;
    title: string;
    text: string;
    date: string;
    mood?: NoteMood;
  }) => {
    const isEditing = Boolean(payload.id);
    const cleanTitle = payload.title.trim();
    const resolvedTitle =
      cleanTitle && cleanTitle !== 'আজকের নোট'
        ? cleanTitle
        : generateAutoNoteTitle(payload.text);
    const latestMood = orderedNotes[0]?.mood;
    const resolvedMood =
      payload.mood ?? detectAutoNoteMood(payload.text, latestMood);

    const ok = setNotes((prev) =>
      upsertUnifiedNote(prev, {
        ...payload,
        title: resolvedTitle,
        mood: resolvedMood,
      }),
    );
    if (ok) {
      setNoteEditorMode(null);
      if (!isEditing) {
        setActiveTab('notes');
      }
      showToast(
        isEditing ? 'ডায়েরির পাতা হালনাগাদ হয়েছে' : 'নতুন পাতা ডায়েরিতে যোগ হয়েছে',
      );
    }
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    showToast('নোটটি মুছে ফেলা হয়েছে');
  };

  const handleSaveTodayNote = (payload: {
    id?: string;
    title: string;
    text: string;
    date: string;
    mood?: NoteMood;
  }) => {
    const cleanTitle = payload.title.trim();
    const resolvedTitle =
      cleanTitle && cleanTitle !== 'আজকের নোট'
        ? cleanTitle
        : generateAutoNoteTitle(payload.text);
    const latestMood = orderedNotes[0]?.mood;
    const resolvedMood =
      payload.mood ?? detectAutoNoteMood(payload.text, latestMood);

    const ok = setNotes((prev) =>
      upsertUnifiedNote(prev, {
        ...payload,
        title: resolvedTitle,
        date: payload.date || todayISO,
        mood: resolvedMood,
        isDailyNote: true,
      }),
    );

    if (ok) {
      setNoteEditorMode(null);
      showToast('আজকের নোট সংরক্ষণ করা হয়েছে');
    }
  };

  const handleKeepSuggestionForToday = (suggestedText: string) => {
    const cleanSuggested = suggestedText.trim();
    const latestSavedNote =
      [...notes].sort((a, b) => b.createdAt - a.createdAt)[0] ?? null;

    if (
      (latestSavedNote && latestSavedNote.text.trim() === cleanSuggested) ||
      (userTodayNote && userTodayNote.text.trim() === cleanSuggested)
    ) {
      showToast('এই নোটটা ইতিমধ্যে সেভ করা আছে');
      return;
    }

    const matchedSuggestion = findSuggestionByText(cleanSuggested);
    const resolvedTitle =
      matchedSuggestion?.title ?? generateAutoNoteTitle(cleanSuggested);
    const resolvedMood =
      matchedSuggestion?.mood ??
      detectAutoNoteMood(cleanSuggested, latestSavedNote?.mood);

    const ok = setNotes((prev) =>
      upsertUnifiedNote(prev, {
        title: resolvedTitle,
        text: cleanSuggested,
        date: todayISO,
        mood: resolvedMood,
        isDailyNote: true,
      }),
    );

    if (ok) {
      setSuggestionOffset(
        getNextSuggestionOffset(todayISO, todaySuggestionIndex),
      );
      showToast('আজকের নোট সংরক্ষণ করা হয়েছে');
    }
  };

  const handleUpdateTogetherStartDate = (newDate: string) => {
    setTogetherStartDate(newDate);
    showToast('একসাথে পথচলার শুরুর দিন সংরক্ষিত হয়েছে');
  };

  const handleSaveSpecialDay = (payload: {
    id?: string;
    title: string;
    date: string;
    isYearly: boolean;
  }) => {
    if (payload.id) {
      setSpecialDays((prev) =>
        prev.map((d) =>
          d.id === payload.id
            ? {
                ...d,
                title: payload.title,
                date: payload.date,
                isYearly: payload.isYearly,
              }
            : d,
        ),
      );
      showToast('বিশেষ দিন হালনাগাদ হয়েছে');
    } else {
      const item: SpecialDay = {
        id: `special-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: payload.title,
        date: payload.date,
        isYearly: payload.isYearly,
        createdAt: Date.now(),
      };
      setSpecialDays((prev) => [item, ...prev]);
      showToast('নতুন বিশেষ দিন যোগ হয়েছে');
    }
  };

  const handleDeleteSpecialDay = (id: string) => {
    setSpecialDays((prev) => prev.filter((d) => d.id !== id));
    showToast('বিশেষ দিনটি মুছে ফেলা হয়েছে');
  };

  const handleAddSecretLetter = (payload: {
    title: string;
    text: string;
    unlockDate: string;
  }) => {
    const item: SecretLetter = {
      id: `letter-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: payload.title,
      text: payload.text,
      unlockDate: payload.unlockDate,
      createdAt: Date.now(),
    };
    setSecretLetters((prev) => [item, ...prev]);
    showToast('গোপন চিঠি লক করে সংরক্ষণ করা হয়েছে');
  };

  const handleDeleteSecretLetter = (id: string) => {
    setSecretLetters((prev) => prev.filter((l) => l.id !== id));
    showToast('গোপন চিঠিটি মুছে ফেলা হয়েছে');
  };

  const handleAddReason = (text: string) => {
    const item: LoveReason = {
      id: `reason-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      text,
      createdAt: Date.now(),
    };
    setReasons((prev) => [item, ...prev]);
    showToast('ভালোবাসার কারণ যোগ হয়েছে');
  };

  const handleDeleteReason = (id: string) => {
    setReasons((prev) => prev.filter((r) => r.id !== id));
    showToast('কারণটি মুছে ফেলা হয়েছে');
  };

  const handleToggleDarkMode = () => {
    setAppSettings((prev) => ({
      ...prev,
      darkMode: !prev.darkMode,
    }));
  };

  const handleSavePin = (newPin: string) => {
    setAppSettings((prev) => ({
      ...prev,
      pinEnabled: true,
      pinCode: newPin,
    }));
    showToast('৪ সংখ্যার পিন লক সংরক্ষণ করা হয়েছে');
  };

  const handleDisablePin = () => {
    setAppSettings((prev) => ({
      ...prev,
      pinEnabled: false,
      pinCode: '',
    }));
    showToast('পিন লক বন্ধ করা হয়েছে');
  };

  const handleExportBackup = async () => {
    setIsExportingBackup(true);
    setBackupError(null);
    try {
      const todaySummary: TodayNote = {
        text: userTodayNote?.text ?? '',
        date: todayISO,
        updatedAt: userTodayNote?.updatedAt ?? Date.now(),
      };
      const payload = await createBackupPayload({
        photos,
        notes,
        todayNote: todaySummary,
        togetherStartDate,
        specialDays,
        secretLetters,
        reasons,
        appSettings,
        activeTab,
      });
      await exportBackupFile(payload);
      showToast('ব্যাকআপ তৈরি হয়েছে');
    } catch {
      const errMsg = 'ব্যাকআপ তৈরি করতে সমস্যা হয়েছে, আবার চেষ্টা করুন';
      setBackupError(errMsg);
      showToast(errMsg);
    } finally {
      setIsExportingBackup(false);
    }
  };

  const handleSelectBackupFile = async (file: File) => {
    try {
      const text = await file.text();
      const validated = validateBackupJson(text);
      if (!validated) {
        setBackupError('এটা সঠিক ব্যাকআপ ফাইল না');
        showToast('এটা সঠিক ব্যাকআপ ফাইল না');
        return;
      }
      setBackupError(null);
      setPendingRestoreBackup(validated);
    } catch {
      setBackupError('এটা সঠিক ব্যাকআপ ফাইল না');
      showToast('এটা সঠিক ব্যাকআপ ফাইল না');
    }
  };

  const handleConfirmRestore = () => {
    if (!pendingRestoreBackup) return;

    const {
      photos: restoredPhotos,
      notes: restoredNotes,
      todayNote: restoredToday,
      dailyNotes: restoredDailyNotes,
      togetherStartDate: restoredStartDate,
      specialDays: restoredSpecialDays,
      secretLetters: restoredLetters,
      reasons: restoredReasons,
      settings: restoredSettings,
    } = pendingRestoreBackup.data;

    const photosSaved = setPhotos(restoredPhotos);
    if (!photosSaved) {
      setPendingRestoreBackup(null);
      const errMsg = 'ফোনের স্টোরেজ পূর্ণ থাকায় ব্যাকআপ ফিরিয়ে আনা যায়নি';
      setBackupError(errMsg);
      showToast(errMsg);
      return;
    }

    const unifiedRestoredNotes = mergeLegacyAndDeduplicateNotes(
      restoredNotes,
      restoredDailyNotes,
      restoredToday,
    );
    const notesSaved = setNotes(unifiedRestoredNotes);

    if (!notesSaved) {
      setPendingRestoreBackup(null);
      const errMsg = 'নোট সংরক্ষণে সমস্যা হয়েছে, আবার চেষ্টা করুন';
      setBackupError(errMsg);
      showToast(errMsg);
      return;
    }

    try {
      window.localStorage.removeItem(STORAGE_KEYS.dailyNotes);
      window.localStorage.removeItem(STORAGE_KEYS.todayNote);
    } catch {
      // Ignore storage cleanup error
    }

    if (restoredStartDate) {
      setTogetherStartDate(restoredStartDate);
    }
    if (restoredSpecialDays) {
      setSpecialDays(restoredSpecialDays);
    }
    if (restoredLetters) {
      setSecretLetters(restoredLetters);
    }
    if (restoredReasons) {
      setReasons(restoredReasons);
    }
    if (
      typeof restoredSettings.darkMode === 'boolean' ||
      typeof restoredSettings.pinEnabled === 'boolean'
    ) {
      setAppSettings((prev) => ({
        darkMode:
          typeof restoredSettings.darkMode === 'boolean'
            ? restoredSettings.darkMode
            : prev.darkMode,
        pinEnabled:
          typeof restoredSettings.pinEnabled === 'boolean'
            ? restoredSettings.pinEnabled
            : prev.pinEnabled,
        pinCode:
          typeof restoredSettings.pinCode === 'string'
            ? restoredSettings.pinCode
            : prev.pinCode,
      }));
    }

    setPendingRestoreBackup(null);
    setBackupError(null);
    setSelectedPhotoId(null);
    showToast('সব ফিরিয়ে আনা হয়েছে');
  };

  if (isLocked) {
    return (
      <>
        <PinLockScreen
          expectedPin={appSettings.pinCode}
          onUnlock={() => setIsUnlocked(true)}
        />
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#3A2427]/92 dark:bg-[#F7E8EA]/95 text-[#FFF8F5] dark:text-[#2A1518] text-xs font-medium shadow-lg backdrop-blur-sm whitespace-nowrap animate-modal-in"
          >
            {toastMessage}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen diary-canvas relative flex flex-col">
      <FloatingHearts />

      {/* Hidden device gallery / file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        aria-hidden="true"
      />

      {/* Romantic App Header */}
      <header className="relative z-10 pt-5 pb-4 px-4 sm:px-6 border-b border-[#EED8DB]/80 dark:border-[#462930] bg-[#FFF9F6]/70 dark:bg-[#221317]/80 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto relative flex flex-col items-center text-center">
          {/* Quick Dark Mode Toggle */}
          <button
            type="button"
            onClick={handleToggleDarkMode}
            aria-label={
              appSettings.darkMode
                ? 'হালকা থিম চালু করুন'
                : 'রাতের ডার্ক থিম চালু করুন'
            }
            className="absolute right-0 top-0 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-white/80 dark:bg-[#331C22] border border-[#EED6D9] dark:border-[#533239] text-[#7D4B50] dark:text-[#F4C4C9] shadow-xs hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          >
            {appSettings.darkMode ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          <div className="inline-flex items-center justify-center gap-2 text-[#B86E71] dark:text-[#E5A3A8] mb-1">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#D59B9B] dark:to-[#8C4E56]" />
            <Heart className="w-4 h-4 fill-[#D88D96] text-[#B86E71] dark:text-[#E5A3A8]" />
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#D59B9B] dark:to-[#8C4E56]" />
          </div>
          <h1 className="font-brand-title font-bold text-4xl sm:text-5xl md:text-[3.5rem] leading-tight text-center rose-gold-text text-balance px-10">
            Dear You
          </h1>
          <p className="mt-1 text-sm sm:text-[15px] text-[#785A5E] dark:text-[#C7A1A6] font-medium">
            তুমি আর আমি — আমাদের ছোট্ট পৃথিবী
          </p>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-28">
        {/* HOME TAB */}
        {activeTab === 'home' && (
          <div key="home" className="space-y-8 animate-tab-in">
            {/* Days Together Card: তুমি আর আমি */}
            <DaysTogetherCard
              startDate={togetherStartDate}
              onUpdateStartDate={handleUpdateTogetherStartDate}
            />

            {/* Highlighted Card: আজকের নোট */}
            <TodayNoteCard
              todayISO={todayISO}
              userTodayNote={userTodayNote}
              todayNotesCount={todayNotes.length}
              suggestedText={todaySuggestedText}
              onNextSuggestion={() =>
                setSuggestionOffset(
                  getNextSuggestionOffset(todayISO, todaySuggestionIndex),
                )
              }
              onKeepSuggestion={handleKeepSuggestionForToday}
              onWriteNewTodayNote={() =>
                setNoteEditorMode({
                  type: 'today',
                  text: '',
                  date: todayISO,
                })
              }
              onEditLatestTodayNote={(latestNote) =>
                setNoteEditorMode({
                  type: 'today',
                  id: latestNote.id,
                  title: latestNote.title,
                  text: latestNote.text,
                  date: latestNote.date,
                  mood: latestNote.mood,
                })
              }
              onViewAllTodayNotes={() => setActiveTab('notes')}
            />

            {/* Nearest Special Day Quick Banner */}
            {nearestSpecialDay && (
              <section aria-label="আসন্ন বিশেষ দিন">
                <button
                  type="button"
                  onClick={() => setActiveTab('ours')}
                  className="w-full text-left rounded-2xl bg-[#FFFCFA] dark:bg-[#27171B] border border-[#EED6D9] dark:border-[#492B31] p-4 shadow-[0_6px_18px_-8px_rgba(92,48,54,0.12)] hover:shadow-md transition-shadow flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-full bg-[#FBE8EC] dark:bg-[#3F2229] flex items-center justify-center text-[#A65D60] dark:text-[#F0B2B7] shrink-0">
                      <CalendarHeart className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs text-[#8C686C] dark:text-[#C7A1A6]">
                        আসন্ন বিশেষ দিন
                      </p>
                      <p className="font-handwriting text-xl text-[#6D3339] dark:text-[#F4C4C9] truncate">
                        {nearestSpecialDay.item.title}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-[#8F4349] dark:text-[#F5C0C6] shrink-0 tabular-nums">
                    {nearestSpecialDay.daysRemaining === 0
                      ? 'আজকেই সেই দিন'
                      : `আর ${toBanglaDigits(nearestSpecialDay.daysRemaining)} দিন বাকি`}
                  </span>
                </button>
              </section>
            )}

            {/* Quick Section: প্রিয় মুহূর্তগুলো */}
            <section aria-labelledby="home-photos-heading" className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2
                    id="home-photos-heading"
                    className="font-handwriting text-2xl sm:text-[1.75rem] text-[#6D3339] dark:text-[#F4C4C9]"
                  >
                    প্রিয় মুহূর্তগুলো
                  </h2>
                  <p className="text-xs text-[#8C686C] dark:text-[#C7A1A6] tabular-nums">
                    মোট {toBanglaDigits(orderedPhotos.length)}টি ছবি
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={openFilePicker}
                    aria-label="নতুন ছবি যোগ করুন"
                    className="min-h-[44px] min-w-[44px] px-3.5 rounded-full rose-gold-gradient text-white text-xs font-semibold shadow-sm shadow-[#C47D7E]/30 hover:opacity-95 active:scale-95 transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>ছবি যোগ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('photos')}
                    className="min-h-[44px] px-3 rounded-full text-xs font-medium text-[#8F4349] dark:text-[#F0B8BE] hover:bg-[#FBECEF] dark:hover:bg-[#3A2127] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    সব দেখুন
                  </button>
                </div>
              </div>

              {orderedPhotos.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
                  {orderedPhotos.slice(0, 3).map((photo, index) => (
                    <PolaroidCard
                      key={photo.id}
                      photo={photo}
                      index={index}
                      onSelect={(item) => setSelectedPhotoId(item.id)}
                      onToggleFavorite={handleTogglePhotoFavorite}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#DFB9BE] dark:border-[#55343B] bg-[#FFF9F6]/80 dark:bg-[#231418]/70 p-8 text-center space-y-3">
                  <p className="text-sm text-[#785A5E] dark:text-[#C7A1A6]">
                    এখনো কোনো ছবি যোগ করা হয়নি। প্রথম প্রিয় মুহূর্তটি যোগ করুন!
                  </p>
                  <button
                    type="button"
                    onClick={openFilePicker}
                    className="min-h-[44px] px-5 rounded-full rose-gold-gradient text-white text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>ছবি যোগ করুন</span>
                  </button>
                </div>
              )}
            </section>

            {/* Quick Section: ডায়েরির পাতা */}
            <section aria-labelledby="home-notes-heading" className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2
                    id="home-notes-heading"
                    className="font-handwriting text-2xl sm:text-[1.75rem] text-[#6D3339] dark:text-[#F4C4C9]"
                  >
                    ডায়েরির পাতা
                  </h2>
                  <p className="text-xs text-[#8C686C] dark:text-[#C7A1A6] tabular-nums">
                    মোট {toBanglaDigits(orderedNotes.length)}টি পাতা
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setNoteEditorMode({ type: 'create' })}
                    className="min-h-[44px] px-3.5 rounded-full bg-[#FFFDFB] dark:bg-[#2B181D] border border-[#E5C1C6] dark:border-[#56333B] hover:bg-[#FBECEF] dark:hover:bg-[#3A2127] text-xs font-semibold text-[#8F4349] dark:text-[#F0B8BE] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>নতুন পাতা</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('notes')}
                    className="min-h-[44px] px-3 rounded-full text-xs font-medium text-[#8F4349] dark:text-[#F0B8BE] hover:bg-[#FBECEF] dark:hover:bg-[#3A2127] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    সব দেখুন
                  </button>
                </div>
              </div>

              {homeNotesPreview.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {homeNotesPreview.map((note) => (
                    <DiaryNoteCard
                      key={note.id}
                      note={note}
                      isToday={note.date === todayISO}
                      onEdit={(item) =>
                        setNoteEditorMode({
                          type: 'edit',
                          id: item.id,
                          title: item.title,
                          text: item.text,
                          date: item.date,
                          mood: item.mood,
                        })
                      }
                      onDelete={handleDeleteNote}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#DFB9BE] dark:border-[#55343B] bg-[#FFF9F6]/80 dark:bg-[#231418]/70 p-8 text-center space-y-3">
                  <p className="text-sm text-[#785A5E] dark:text-[#C7A1A6]">
                    ডায়েরির পাতা এখনো খালি। মনের কথাগুলো লিখে রাখুন।
                  </p>
                  <button
                    type="button"
                    onClick={() => setNoteEditorMode({ type: 'create' })}
                    className="min-h-[44px] px-5 rounded-full rose-gold-gradient text-white text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>প্রথম পাতা লিখুন</span>
                  </button>
                </div>
              )}
            </section>
          </div>
        )}

        {/* PHOTOS TAB */}
        {activeTab === 'photos' && (
          <section
            key="photos"
            aria-labelledby="photos-page-heading"
            className="space-y-5 animate-tab-in"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('home')}
                  aria-label="হোমে ফিরে যান"
                  className="sm:hidden min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full hover:bg-[#FBECEF] dark:hover:bg-[#3A2127] text-[#785A5E] dark:text-[#CFA9AE] cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                  <h2
                    id="photos-page-heading"
                    className="font-handwriting text-3xl text-[#6D3339] dark:text-[#F4C4C9]"
                  >
                    প্রিয় মুহূর্তগুলো
                  </h2>
                  <p className="text-xs sm:text-sm text-[#8C686C] dark:text-[#C7A1A6] tabular-nums">
                    {toBanglaDigits(orderedPhotos.length)}টি পোলারয়েড স্মৃতি · দেখতে ছবিতে ট্যাপ করুন
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={openFilePicker}
                aria-label="নতুন ছবি যোগ করুন"
                className="min-h-[46px] px-4 rounded-full rose-gold-gradient text-white text-sm font-semibold shadow-md shadow-[#C47D7E]/25 hover:opacity-95 active:scale-95 transition-all inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Plus className="w-5 h-5" />
                <span>যোগ করুন</span>
              </button>
            </div>

            {/* Search & Favorites Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#9B777B] dark:text-[#BA9297] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={photoSearch}
                  onChange={(e) => setPhotoSearch(e.target.value)}
                  placeholder="ছবির ক্যাপশন বা জায়গা খুঁজুন..."
                  aria-label="ছবি খুঁজুন"
                  className="w-full min-h-[46px] pl-10 pr-10 py-2 rounded-xl bg-white dark:bg-[#27171B] border border-[#E6C7CB] dark:border-[#4D2E35] text-sm text-[#3A2427] dark:text-[#F7E8EA] placeholder:text-[#A98A8E] dark:placeholder:text-[#8E6A6F] focus:outline-none focus:ring-2 focus:ring-[#C47D7E]/40"
                />
                {photoSearch && (
                  <button
                    type="button"
                    onClick={() => setPhotoSearch('')}
                    aria-label="খোঁজা মুছুন"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[38px] min-w-[38px] flex items-center justify-center rounded-full text-[#8C686C] hover:bg-[#FBECEF] dark:hover:bg-[#3A2127] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F6E6E8] dark:bg-[#2B181D] border border-[#EED6D9] dark:border-[#492B31] self-start">
                <button
                  type="button"
                  onClick={() => setPhotoFilter('all')}
                  className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    photoFilter === 'all'
                      ? 'bg-white dark:bg-[#492830] text-[#6D3339] dark:text-[#F9DADF] shadow-xs'
                      : 'text-[#785A5E] dark:text-[#C7A1A6] hover:text-[#3A2427]'
                  }`}
                >
                  সব ছবি ({toBanglaDigits(orderedPhotos.length)})
                </button>
                <button
                  type="button"
                  onClick={() => setPhotoFilter('favorites')}
                  className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap tabular-nums ${
                    photoFilter === 'favorites'
                      ? 'bg-white dark:bg-[#492830] text-[#8F4349] dark:text-[#F9DADF] shadow-xs'
                      : 'text-[#785A5E] dark:text-[#C7A1A6] hover:text-[#3A2427]'
                  }`}
                >
                  <Heart className="w-3.5 h-3.5 fill-current text-[#D9536A]" />
                  <span>প্রিয় ({toBanglaDigits(favoritePhotoCount)})</span>
                </button>
              </div>
            </div>

            {filteredPhotos.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 pt-3">
                {filteredPhotos.map((photo, index) => (
                  <PolaroidCard
                    key={photo.id}
                    photo={photo}
                    index={index}
                    onSelect={(item) => setSelectedPhotoId(item.id)}
                    onToggleFavorite={handleTogglePhotoFavorite}
                  />
                ))}
              </div>
            ) : orderedPhotos.length > 0 ? (
              <div className="rounded-3xl border border-dashed border-[#DFB9BE] dark:border-[#55343B] bg-[#FFF9F6]/85 dark:bg-[#231418]/70 p-10 text-center space-y-3">
                <p className="text-sm text-[#785A5E] dark:text-[#C7A1A6]">
                  খোঁজার সাথে মেলে এমন কোনো ছবি পাওয়া যায়নি।
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setPhotoSearch('');
                    setPhotoFilter('all');
                  }}
                  className="min-h-[44px] px-5 rounded-full border border-[#DFB9BE] dark:border-[#56353D] bg-white dark:bg-[#2B181D] text-xs font-semibold text-[#6D3339] dark:text-[#F2D2D6] cursor-pointer"
                >
                  সব ছবি দেখুন
                </button>
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-[#DFB9BE] dark:border-[#55343B] bg-[#FFF9F6]/85 dark:bg-[#231418]/70 p-10 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#FBE8EC] dark:bg-[#3F2229] flex items-center justify-center text-[#B86E71] dark:text-[#F0B2B7]">
                  <Images className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-handwriting text-2xl text-[#6D3339] dark:text-[#F4C4C9]">
                    কোনো ছবি সংরক্ষিত নেই
                  </h3>
                  <p className="text-sm text-[#785A5E] dark:text-[#C7A1A6] max-w-sm mx-auto">
                    + বাটনে ট্যাপ করে গ্যালারি থেকে তোমার প্রিয় কোনো মুহূর্ত যোগ করো।
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openFilePicker}
                  className="min-h-[48px] px-6 rounded-full rose-gold-gradient text-white text-sm font-semibold shadow-md shadow-[#C47D7E]/25 inline-flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-5 h-5" />
                  <span>গ্যালারি থেকে ছবি নিন</span>
                </button>
              </div>
            )}
          </section>
        )}

        {/* NOTES TAB */}
        {activeTab === 'notes' && (
          <section
            key="notes"
            aria-labelledby="notes-page-heading"
            className="space-y-5 animate-tab-in"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('home')}
                  aria-label="হোমে ফিরে যান"
                  className="sm:hidden min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full hover:bg-[#FBECEF] dark:hover:bg-[#3A2127] text-[#785A5E] dark:text-[#CFA9AE] cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                  <h2
                    id="notes-page-heading"
                    className="font-handwriting text-3xl text-[#6D3339] dark:text-[#F4C4C9]"
                  >
                    ডায়েরির পাতা
                  </h2>
                  <p className="text-xs sm:text-sm text-[#8C686C] dark:text-[#C7A1A6] tabular-nums">
                    সংরক্ষিত {toBanglaDigits(orderedNotes.length)}টি ভালোবাসার নোট
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setNoteEditorMode({ type: 'create' })}
                className="min-h-[46px] px-4 rounded-full rose-gold-gradient text-white text-sm font-semibold shadow-md shadow-[#C47D7E]/25 hover:opacity-95 active:scale-95 transition-all inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Plus className="w-5 h-5" />
                <span>নতুন পাতা</span>
              </button>
            </div>

            {/* Notes Search Box */}
            <div className="relative">
              <Search className="w-4 h-4 text-[#9B777B] dark:text-[#BA9297] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={noteSearch}
                onChange={(e) => setNoteSearch(e.target.value)}
                placeholder="ডায়েরির পাতা খুঁজুন..."
                aria-label="নোট খুঁজুন"
                className="w-full min-h-[46px] pl-10 pr-10 py-2 rounded-xl bg-white dark:bg-[#27171B] border border-[#E6C7CB] dark:border-[#4D2E35] text-sm text-[#3A2427] dark:text-[#F7E8EA] placeholder:text-[#A98A8E] dark:placeholder:text-[#8E6A6F] focus:outline-none focus:ring-2 focus:ring-[#C47D7E]/40"
              />
              {noteSearch && (
                <button
                  type="button"
                  onClick={() => setNoteSearch('')}
                  aria-label="খোঁজা মুছুন"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[38px] min-w-[38px] flex items-center justify-center rounded-full text-[#8C686C] hover:bg-[#FBECEF] dark:hover:bg-[#3A2127] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {filteredNotes.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredNotes.map((note) => (
                  <DiaryNoteCard
                    key={note.id}
                    note={note}
                    isToday={note.date === todayISO}
                    onEdit={(item) =>
                      setNoteEditorMode({
                        type: 'edit',
                        id: item.id,
                        title: item.title,
                        text: item.text,
                        date: item.date,
                        mood: item.mood,
                      })
                    }
                    onDelete={handleDeleteNote}
                  />
                ))}
              </div>
            ) : orderedNotes.length > 0 ? (
              <div className="rounded-3xl border border-dashed border-[#DFB9BE] dark:border-[#55343B] bg-[#FFF9F6]/85 dark:bg-[#231418]/70 p-10 text-center space-y-3">
                <p className="text-sm text-[#785A5E] dark:text-[#C7A1A6]">
                  খোঁজার সাথে মেলে এমন কোনো নোট পাওয়া যায়নি।
                </p>
                <button
                  type="button"
                  onClick={() => setNoteSearch('')}
                  className="min-h-[44px] px-5 rounded-full border border-[#DFB9BE] dark:border-[#56353D] bg-white dark:bg-[#2B181D] text-xs font-semibold text-[#6D3339] dark:text-[#F2D2D6] cursor-pointer"
                >
                  সব নোট দেখুন
                </button>
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-[#DFB9BE] dark:border-[#55343B] bg-[#FFF9F6]/85 dark:bg-[#231418]/70 p-10 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#FBE8EC] dark:bg-[#3F2229] flex items-center justify-center text-[#B86E71] dark:text-[#F0B2B7]">
                  <BookHeart className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-handwriting text-2xl text-[#6D3339] dark:text-[#F4C4C9]">
                    ডায়েরির পাতা এখনো শূন্য
                  </h3>
                  <p className="text-sm text-[#785A5E] dark:text-[#C7A1A6] max-w-sm mx-auto">
                    ভালোবাসার ছোট ছোট অনুভূতি ও স্মৃতিগুলো এখানে লিখে রাখুন।
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setNoteEditorMode({ type: 'create' })}
                  className="min-h-[48px] px-6 rounded-full rose-gold-gradient text-white text-sm font-semibold shadow-md shadow-[#C47D7E]/25 inline-flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-5 h-5" />
                  <span>নতুন পাতা লিখুন</span>
                </button>
              </div>
            )}
          </section>
        )}

        {/* OURS TAB (বিশেষ দিন, গোপন চিঠি, ভালোবাসার কারণ, থিম ও নিরাপত্তা, ব্যাকআপ) */}
        {activeTab === 'ours' && (
          <div key="ours" className="space-y-10 animate-tab-in">
            <SpecialDaysSection
              specialDays={specialDays}
              onSaveSpecialDay={handleSaveSpecialDay}
              onDeleteSpecialDay={handleDeleteSpecialDay}
            />

            <SecretLettersSection
              letters={secretLetters}
              onAddLetter={handleAddSecretLetter}
              onDeleteLetter={handleDeleteSecretLetter}
              onShowToast={showToast}
            />

            <ReasonsJarSection
              reasons={reasons}
              onAddReason={handleAddReason}
              onDeleteReason={handleDeleteReason}
            />

            <div className="space-y-5">
              <SecuritySettingsSection
                settings={appSettings}
                onToggleDarkMode={handleToggleDarkMode}
                onSavePin={handleSavePin}
                onDisablePin={handleDisablePin}
              />

              <BackupSection
                photoCount={photos.length}
                noteCount={notes.length}
                specialDayCount={specialDays.length}
                letterCount={secretLetters.length}
                reasonCount={reasons.length}
                isExporting={isExportingBackup}
                errorMessage={backupError}
                onClearError={() => setBackupError(null)}
                onReportError={(msg) => {
                  setBackupError(msg);
                  showToast(msg);
                }}
                onExportBackup={handleExportBackup}
                onSelectBackupFile={handleSelectBackupFile}
              />
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="mt-12 pt-5 border-t border-[#EED6D9]/70 dark:border-[#462930] text-center">
          <p className="text-xs font-medium tracking-wide text-[#8C686C] dark:text-[#C7A1A6]">
            Developed by EMON
          </p>
        </footer>
      </main>

      {/* Android-style Floating "+" Action Button on Photos tab */}
      {activeTab === 'photos' && (
        <button
          type="button"
          onClick={openFilePicker}
          aria-label="গ্যালারি থেকে ছবি যোগ করুন"
          className="fixed bottom-20 right-4 sm:right-8 z-30 w-14 h-14 rounded-2xl rose-gold-gradient text-white shadow-[0_10px_24px_rgba(166,93,96,0.4)] hover:scale-105 active:scale-95 transition-transform flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F4349]"
        >
          <Plus className="w-6 h-6" strokeWidth={2.4} />
        </button>
      )}

      {/* Toast Feedback Banner */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-22 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#3A2427]/92 dark:bg-[#F7E8EA]/95 text-[#FFF8F5] dark:text-[#2A1518] text-xs font-medium shadow-lg backdrop-blur-sm whitespace-nowrap animate-modal-in"
        >
          {toastMessage}
        </div>
      )}

      {/* Android Bottom Navigation */}
      <BottomNav activeTab={activeTab} onChangeTab={setActiveTab} />

      {/* Modals & Bottom Sheets */}
      <LightboxModal
        photo={selectedPhoto}
        hasPrev={selectedPhotoIndex > 0}
        hasNext={
          selectedPhotoIndex >= 0 &&
          selectedPhotoIndex < lightboxList.length - 1
        }
        onClose={() => setSelectedPhotoId(null)}
        onPrev={() => {
          if (selectedPhotoIndex > 0) {
            setSelectedPhotoId(lightboxList[selectedPhotoIndex - 1].id);
          }
        }}
        onNext={() => {
          if (selectedPhotoIndex < lightboxList.length - 1) {
            setSelectedPhotoId(lightboxList[selectedPhotoIndex + 1].id);
          }
        }}
        onDelete={handleDeletePhoto}
        onToggleFavorite={handleTogglePhotoFavorite}
      />

      <AddPhotoSheet
        isOpen={pendingPhotoDataUrl !== null}
        initialImageDataUrl={pendingPhotoDataUrl}
        onPickAnother={openFilePicker}
        onClose={() => setPendingPhotoDataUrl(null)}
        onSave={handleSavePhoto}
      />

      <NoteEditorSheet
        mode={noteEditorMode}
        latestMood={orderedNotes[0]?.mood}
        onClose={() => setNoteEditorMode(null)}
        onSaveNote={handleSaveNote}
        onSaveTodayNote={handleSaveTodayNote}
      />

      <RestoreConfirmDialog
        pendingBackup={pendingRestoreBackup}
        onCancel={() => setPendingRestoreBackup(null)}
        onConfirm={handleConfirmRestore}
      />
    </div>
  );
}
