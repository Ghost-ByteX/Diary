import { useEffect, useState } from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import { MOOD_LABEL_MAP, MOOD_OPTIONS } from '../data/demoData';
import { NoteMood } from '../types/diary';
import { getTodayISO } from '../utils/banglaDate';
import {
  detectAutoNoteMood,
  generateAutoNoteTitle,
} from '../utils/noteAutoMeta';

export type NoteEditorMode =
  | { type: 'create' }
  | {
      type: 'edit';
      id: string;
      title: string;
      text: string;
      date: string;
      mood?: NoteMood;
    }
  | {
      type: 'today';
      id?: string;
      title?: string;
      text: string;
      date: string;
      mood?: NoteMood;
    };

interface NoteEditorSheetProps {
  mode: NoteEditorMode | null;
  latestMood?: NoteMood;
  onClose: () => void;
  onSaveNote: (payload: {
    id?: string;
    title: string;
    text: string;
    date: string;
    mood?: NoteMood;
  }) => void;
  onSaveTodayNote: (payload: {
    id?: string;
    title: string;
    text: string;
    date: string;
    mood?: NoteMood;
  }) => void;
}

export function NoteEditorSheet({
  mode,
  latestMood,
  onClose,
  onSaveNote,
  onSaveTodayNote,
}: NoteEditorSheetProps) {
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [mood, setMood] = useState<NoteMood | undefined>(undefined);
  const [isTitleManual, setIsTitleManual] = useState(false);
  const [isMoodManual, setIsMoodManual] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!mode) return;
    setError('');
    if (mode.type === 'create') {
      setTitle('');
      setText('');
      setDate(getTodayISO());
      setMood(undefined);
      setIsTitleManual(false);
      setIsMoodManual(false);
    } else if (mode.type === 'edit') {
      const hasCustomTitle =
        Boolean(mode.title.trim()) && mode.title.trim() !== 'আজকের নোট';
      setTitle(hasCustomTitle ? mode.title : '');
      setText(mode.text);
      setDate(mode.date);
      setMood(mode.mood);
      setIsTitleManual(hasCustomTitle);
      setIsMoodManual(Boolean(mode.mood));
    } else if (mode.type === 'today') {
      const rawTitle = mode.title?.trim() ?? '';
      const hasCustomTitle =
        Boolean(mode.id) && Boolean(rawTitle) && rawTitle !== 'আজকের নোট';
      setTitle(hasCustomTitle ? rawTitle : '');
      setText(mode.text);
      setDate(mode.date || getTodayISO());
      setMood(mode.id ? mode.mood : undefined);
      setIsTitleManual(hasCustomTitle);
      setIsMoodManual(Boolean(mode.id && mode.mood));
    }
  }, [mode]);

  if (!mode) return null;

  const isToday = mode.type === 'today';
  const isEditing =
    mode.type === 'edit' || (mode.type === 'today' && Boolean(mode.id));
  const heading =
    mode.type === 'create'
      ? 'ডায়েরির নতুন পাতা'
      : mode.type === 'edit'
        ? 'ডায়েরির পাতা সম্পাদনা'
        : mode.id
          ? 'আজকের নোট সম্পাদনা'
          : 'আজকের নোট লিখুন';

  const autoTitlePreview = text.trim() ? generateAutoNoteTitle(text) : '';
  const autoMoodPreview = text.trim()
    ? detectAutoNoteMood(text, isEditing ? undefined : latestMood)
    : undefined;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanText = text.trim();
    if (!cleanText) {
      setError('মনের কথাগুলো লিখে ফেলুন...');
      return;
    }

    const manualTitle = title.trim();
    const finalTitle =
      isTitleManual && manualTitle && manualTitle !== 'আজকের নোট'
        ? manualTitle
        : generateAutoNoteTitle(cleanText);

    const finalMood =
      isMoodManual && mood
        ? mood
        : detectAutoNoteMood(cleanText, isEditing ? undefined : latestMood);

    if (isToday) {
      onSaveTodayNote({
        id: mode.id,
        title: finalTitle,
        text: cleanText,
        date: date || getTodayISO(),
        mood: finalMood,
      });
    } else {
      onSaveNote({
        id: mode.type === 'edit' ? mode.id : undefined,
        title: finalTitle,
        text: cleanText,
        date: date || getTodayISO(),
        mood: finalMood,
      });
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={heading}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2A1518]/55 backdrop-blur-sm sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-[#FFF9F6] dark:bg-[#27171B] border-t sm:border border-[#EED3D6] dark:border-[#4D2E35] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <span className="w-10 h-1.5 rounded-full bg-[#DFBFC3] dark:bg-[#643C44]" />
        </div>

        <div className="flex items-center justify-between px-5 py-3 border-b border-[#F2DFE1] dark:border-[#43272D]">
          <h2 className="font-handwriting text-2xl text-[#8F4349] dark:text-[#F4C4C9]">
            {heading}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-[#FBECEF] dark:hover:bg-[#3B2127] text-[#785A5E] dark:text-[#CFA9AE] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[82vh] overflow-y-auto">
          <div>
            <label
              htmlFor="note-title"
              className="block text-sm font-medium text-[#523539] dark:text-[#EAD3D6] mb-1.5"
            >
              শিরোনাম
            </label>
            <input
              id="note-title"
              type="text"
              value={title}
              onChange={(e) => {
                const nextVal = e.target.value;
                setTitle(nextVal);
                setIsTitleManual(nextVal.trim().length > 0);
                if (error) setError('');
              }}
              placeholder="খালি রাখলে লেখা থেকেই শিরোনাম হবে..."
              maxLength={80}
              className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#1E1114] border border-[#E6C7CB] dark:border-[#54333A] text-sm text-[#3A2427] dark:text-[#F7E8EA] placeholder:text-[#A98A8E] dark:placeholder:text-[#8E6A6F] focus:outline-none focus:ring-2 focus:ring-[#C47D7E]/40 focus:border-[#C47D7E]"
            />
            {!isTitleManual && autoTitlePreview && (
              <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-[#9F5256] dark:text-[#EAAAB0]">
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>স্বয়ংক্রিয় শিরোনাম: {autoTitlePreview}</span>
              </p>
            )}
          </div>

          <div>
            <span className="block text-sm font-medium text-[#523539] dark:text-[#EAD3D6] mb-2">
              আজকের অনুভূতি কেমন?
            </span>
            <div className="flex flex-wrap gap-2">
              {MOOD_OPTIONS.map((option) => {
                const selected = isMoodManual && mood === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      if (selected) {
                        setMood(undefined);
                        setIsMoodManual(false);
                      } else {
                        setMood(option.id);
                        setIsMoodManual(true);
                      }
                    }}
                    aria-pressed={selected}
                    className={`min-h-[44px] px-3.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      selected
                        ? 'rose-gold-gradient text-white shadow-sm shadow-[#C47D7E]/25'
                        : 'bg-white dark:bg-[#1E1114] border border-[#E6C7CB] dark:border-[#54333A] text-[#5C3D41] dark:text-[#E8CFD2] hover:bg-[#FBECEF] dark:hover:bg-[#382026]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
            {!isMoodManual && autoMoodPreview && (
              <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-[#9F5256] dark:text-[#EAAAB0]">
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>স্বয়ংক্রিয় অনুভূতি: {MOOD_LABEL_MAP[autoMoodPreview]}</span>
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="note-text"
              className="block text-sm font-medium text-[#523539] dark:text-[#EAD3D6] mb-1.5"
            >
              {isToday ? 'আজকের অনুভূতি' : 'মনের কথা'}
            </label>
            <textarea
              id="note-text"
              rows={5}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (error) setError('');
              }}
              placeholder="তোমার জন্য জমানো কিছু কথা এখানে লিখো..."
              className="w-full px-3.5 py-3 rounded-xl bg-white dark:bg-[#1E1114] border border-[#E6C7CB] dark:border-[#54333A] text-sm leading-relaxed text-[#3A2427] dark:text-[#F7E8EA] placeholder:text-[#A98A8E] dark:placeholder:text-[#8E6A6F] focus:outline-none focus:ring-2 focus:ring-[#C47D7E]/40 focus:border-[#C47D7E] resize-none"
              autoFocus
            />
          </div>

          <div>
            <label
              htmlFor="note-date"
              className="block text-sm font-medium text-[#523539] dark:text-[#EAD3D6] mb-1.5"
            >
              তারিখ
            </label>
            <input
              id="note-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-[46px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E1114] border border-[#E6C7CB] dark:border-[#54333A] text-sm text-[#3A2427] dark:text-[#F7E8EA] focus:outline-none focus:ring-2 focus:ring-[#C47D7E]/40 focus:border-[#C47D7E]"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-[#B93E4A] dark:text-[#F28B95]">
              {error}
            </p>
          )}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[48px] px-4 rounded-xl border border-[#E6C7CB] dark:border-[#54333A] bg-white dark:bg-[#2F1B20] hover:bg-[#FAF0E8] dark:hover:bg-[#3A2228] text-sm font-medium text-[#5C3D41] dark:text-[#EED9DC] transition-colors cursor-pointer"
            >
              বাতিল
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[48px] px-4 rounded-xl rose-gold-gradient text-white text-sm font-semibold shadow-md shadow-[#C47D7E]/25 hover:opacity-95 active:scale-[0.98] transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>সংরক্ষণ করুন</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
