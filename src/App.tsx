import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookHeart,
  Heart,
  Images,
  Pencil,
  Plus,
} from 'lucide-react';
import { AddPhotoSheet } from './components/AddPhotoSheet';
import { BottomNav } from './components/BottomNav';
import { DiaryNoteCard } from './components/DiaryNoteCard';
import { FloatingHearts } from './components/FloatingHearts';
import { LightboxModal } from './components/LightboxModal';
import { NoteEditorMode, NoteEditorSheet } from './components/NoteEditorSheet';
import { PolaroidCard } from './components/PolaroidCard';
import {
  createInitialTodayNote,
  DEMO_NOTES,
  DEMO_PHOTOS,
} from './data/demoData';
import { useLocalStorage } from './hooks/useLocalStorage';
import { DiaryNote, DiaryPhoto, TabId, TodayNote } from './types/diary';
import { formatBanglaDate, toBanglaDigits } from './utils/banglaDate';

const STORAGE_KEYS = {
  photos: 'priyo_diary_photos_v1',
  notes: 'priyo_diary_notes_v1',
  todayNote: 'priyo_diary_today_note_v1',
};

function compressDataUrlIfLarge(dataUrl: string): Promise<string> {
  return new Promise((resolve) => {
    // Keep smaller base64 images untouched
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
  const [todayNote, setTodayNote] = useLocalStorage<TodayNote>(
    STORAGE_KEYS.todayNote,
    createInitialTodayNote,
  );

  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null);
  const [pendingPhotoDataUrl, setPendingPhotoDataUrl] = useState<string | null>(
    null,
  );
  const [noteEditorMode, setNoteEditorMode] = useState<NoteEditorMode | null>(
    null,
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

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

  const orderedNotes = useMemo(
    () => [...notes].sort((a, b) => b.createdAt - a.createdAt),
    [notes],
  );

  const selectedPhotoIndex = useMemo(
    () => orderedPhotos.findIndex((p) => p.id === selectedPhotoId),
    [orderedPhotos, selectedPhotoId],
  );

  const selectedPhoto =
    selectedPhotoIndex >= 0 ? orderedPhotos[selectedPhotoIndex] : null;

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
    imageDataUrl: string,
  ) => {
    const tilts = [-2, 1.8, -1.4, 1.5];
    const newPhoto: DiaryPhoto = {
      id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      src: imageDataUrl,
      caption,
      date,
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

  const handleDeletePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((item) => item.id !== id));
    setSelectedPhotoId(null);
    showToast('ছবিটি মুছে ফেলা হয়েছে');
  };

  const handleSaveNote = (payload: {
    id?: string;
    title: string;
    text: string;
    date: string;
  }) => {
    if (payload.id) {
      const ok = setNotes((prev) =>
        prev.map((n) =>
          n.id === payload.id
            ? {
                ...n,
                title: payload.title,
                text: payload.text,
                date: payload.date,
                updatedAt: Date.now(),
              }
            : n,
        ),
      );
      if (ok) {
        setNoteEditorMode(null);
        showToast('ডায়েরির পাতা হালনাগাদ হয়েছে');
      }
    } else {
      const now = Date.now();
      const created: DiaryNote = {
        id: `note-${now}-${Math.random().toString(36).slice(2, 7)}`,
        title: payload.title,
        text: payload.text,
        date: payload.date,
        createdAt: now,
        updatedAt: now,
      };
      const ok = setNotes((prev) => [created, ...prev]);
      if (ok) {
        setNoteEditorMode(null);
        setActiveTab('notes');
        showToast('নতুন পাতা ডায়েরিতে যোগ হয়েছে');
      }
    }
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    showToast('নোটটি মুছে ফেলা হয়েছে');
  };

  const handleSaveTodayNote = (payload: { text: string; date: string }) => {
    const ok = setTodayNote({
      text: payload.text,
      date: payload.date,
      updatedAt: Date.now(),
    });
    if (ok) {
      setNoteEditorMode(null);
      showToast('আজকের নোট সংরক্ষণ করা হয়েছে');
    }
  };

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
      <header className="relative z-10 pt-6 pb-4 px-4 sm:px-6 border-b border-[#EED8DB]/80 bg-[#FFF9F6]/70 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto flex flex-col items-center text-center">
          <div className="inline-flex items-center justify-center gap-2 text-[#B86E71] mb-1">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#D59B9B]" />
            <Heart className="w-4 h-4 fill-[#D88D96] text-[#B86E71]" />
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#D59B9B]" />
          </div>
          <h1 className="font-handwriting text-3xl sm:text-4xl md:text-[2.6rem] leading-tight rose-gold-text text-balance">
            প্রিয় মানুষের ডায়েরি
          </h1>
          <p className="mt-1 text-sm sm:text-[15px] text-[#785A5E] font-medium">
            তুমি আর আমি — আমাদের ছোট্ট পৃথিবী
          </p>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-28">
        {/* HOME TAB */}
        {activeTab === 'home' && (
          <div key="home" className="space-y-8 animate-tab-in">
            {/* Highlighted Card: আজকের নোট */}
            <section aria-labelledby="today-note-heading">
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#FFFDFB] via-[#FDF1F3] to-[#FBE4E8] border border-[#E6BFC4] p-5 sm:p-7 shadow-[0_12px_30px_-10px_rgba(166,93,96,0.22)]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2
                      id="today-note-heading"
                      className="font-handwriting text-2xl sm:text-3xl text-[#8F4349]"
                    >
                      আজকের নোট
                    </h2>
                    <p className="text-xs sm:text-sm text-[#8C686C] mt-0.5 tabular-nums">
                      {formatBanglaDate(todayNote.date, true)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setNoteEditorMode({
                        type: 'today',
                        text: todayNote.text,
                        date: todayNote.date,
                      })
                    }
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full bg-white/85 hover:bg-white border border-[#E5C1C6] text-xs font-medium text-[#7C4147] shadow-xs transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>লিখুন</span>
                  </button>
                </div>

                <div className="my-4 h-px bg-gradient-to-r from-[#E6BFC4] via-[#F2DADF] to-transparent" />

                <p className="text-[15px] sm:text-base leading-[1.8] text-[#3A2427] whitespace-pre-line">
                  {todayNote.text}
                </p>
              </div>
            </section>

            {/* Quick Section: প্রিয় মুহূর্তগুলো */}
            <section aria-labelledby="home-photos-heading" className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2
                    id="home-photos-heading"
                    className="font-handwriting text-2xl sm:text-[1.75rem] text-[#6D3339]"
                  >
                    প্রিয় মুহূর্তগুলো
                  </h2>
                  <p className="text-xs text-[#8C686C] tabular-nums">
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
                    className="min-h-[44px] px-3 rounded-full text-xs font-medium text-[#8F4349] hover:bg-[#FBECEF] transition-colors cursor-pointer whitespace-nowrap"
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
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#DFB9BE] bg-[#FFF9F6]/80 p-8 text-center space-y-3">
                  <p className="text-sm text-[#785A5E]">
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
                    className="font-handwriting text-2xl sm:text-[1.75rem] text-[#6D3339]"
                  >
                    ডায়েরির পাতা
                  </h2>
                  <p className="text-xs text-[#8C686C] tabular-nums">
                    মোট {toBanglaDigits(orderedNotes.length)}টি পাতা
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setNoteEditorMode({ type: 'create' })}
                    className="min-h-[44px] px-3.5 rounded-full bg-[#FFFDFB] border border-[#E5C1C6] hover:bg-[#FBECEF] text-xs font-semibold text-[#8F4349] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>নতুন পাতা</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('notes')}
                    className="min-h-[44px] px-3 rounded-full text-xs font-medium text-[#8F4349] hover:bg-[#FBECEF] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    সব দেখুন
                  </button>
                </div>
              </div>

              {orderedNotes.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {orderedNotes.slice(0, 2).map((note) => (
                    <DiaryNoteCard
                      key={note.id}
                      note={note}
                      onEdit={(item) =>
                        setNoteEditorMode({
                          type: 'edit',
                          id: item.id,
                          title: item.title,
                          text: item.text,
                          date: item.date,
                        })
                      }
                      onDelete={handleDeleteNote}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#DFB9BE] bg-[#FFF9F6]/80 p-8 text-center space-y-3">
                  <p className="text-sm text-[#785A5E]">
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
            className="space-y-6 animate-tab-in"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('home')}
                  aria-label="হোমে ফিরে যান"
                  className="sm:hidden min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full hover:bg-[#FBECEF] text-[#785A5E] cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                  <h2
                    id="photos-page-heading"
                    className="font-handwriting text-3xl text-[#6D3339]"
                  >
                    প্রিয় মুহূর্তগুলো
                  </h2>
                  <p className="text-xs sm:text-sm text-[#8C686C] tabular-nums">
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

            {orderedPhotos.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 pt-3">
                {orderedPhotos.map((photo, index) => (
                  <PolaroidCard
                    key={photo.id}
                    photo={photo}
                    index={index}
                    onSelect={(item) => setSelectedPhotoId(item.id)}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-[#DFB9BE] bg-[#FFF9F6]/85 p-10 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#FBE8EC] flex items-center justify-center text-[#B86E71]">
                  <Images className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-handwriting text-2xl text-[#6D3339]">
                    কোনো ছবি সংরক্ষিত নেই
                  </h3>
                  <p className="text-sm text-[#785A5E] max-w-sm mx-auto">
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
            className="space-y-6 animate-tab-in"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('home')}
                  aria-label="হোমে ফিরে যান"
                  className="sm:hidden min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full hover:bg-[#FBECEF] text-[#785A5E] cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                  <h2
                    id="notes-page-heading"
                    className="font-handwriting text-3xl text-[#6D3339]"
                  >
                    ডায়েরির পাতা
                  </h2>
                  <p className="text-xs sm:text-sm text-[#8C686C] tabular-nums">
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

            {orderedNotes.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {orderedNotes.map((note) => (
                  <DiaryNoteCard
                    key={note.id}
                    note={note}
                    onEdit={(item) =>
                      setNoteEditorMode({
                        type: 'edit',
                        id: item.id,
                        title: item.title,
                        text: item.text,
                        date: item.date,
                      })
                    }
                    onDelete={handleDeleteNote}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-[#DFB9BE] bg-[#FFF9F6]/85 p-10 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#FBE8EC] flex items-center justify-center text-[#B86E71]">
                  <BookHeart className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-handwriting text-2xl text-[#6D3339]">
                    ডায়েরির পাতা এখনো শূন্য
                  </h3>
                  <p className="text-sm text-[#785A5E] max-w-sm mx-auto">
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

        {/* Footer */}
        <footer className="mt-12 pt-5 border-t border-[#EED6D9]/70 text-center">
          <p className="text-xs font-medium tracking-wide text-[#8C686C]">
            Developed by EMON
          </p>
        </footer>
      </main>

      {/* Android-style Floating "+" Action Button on Photos & Notes tabs */}
      {activeTab !== 'home' && (
        <button
          type="button"
          onClick={
            activeTab === 'photos'
              ? openFilePicker
              : () => setNoteEditorMode({ type: 'create' })
          }
          aria-label={
            activeTab === 'photos'
              ? 'গ্যালারি থেকে ছবি যোগ করুন'
              : 'নতুন ডায়েরির পাতা লিখুন'
          }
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
          className="fixed bottom-22 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#3A2427]/92 text-[#FFF8F5] text-xs font-medium shadow-lg backdrop-blur-sm whitespace-nowrap animate-modal-in"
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
          selectedPhotoIndex < orderedPhotos.length - 1
        }
        onClose={() => setSelectedPhotoId(null)}
        onPrev={() => {
          if (selectedPhotoIndex > 0) {
            setSelectedPhotoId(orderedPhotos[selectedPhotoIndex - 1].id);
          }
        }}
        onNext={() => {
          if (selectedPhotoIndex < orderedPhotos.length - 1) {
            setSelectedPhotoId(orderedPhotos[selectedPhotoIndex + 1].id);
          }
        }}
        onDelete={handleDeletePhoto}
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
        onClose={() => setNoteEditorMode(null)}
        onSaveNote={handleSaveNote}
        onSaveTodayNote={handleSaveTodayNote}
      />
    </div>
  );
}
