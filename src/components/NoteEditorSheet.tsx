import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { getTodayISO } from '../utils/banglaDate';

export type NoteEditorMode =
  | { type: 'create' }
  | { type: 'edit'; id: string; title: string; text: string; date: string }
  | { type: 'today'; text: string; date: string };

interface NoteEditorSheetProps {
  mode: NoteEditorMode | null;
  onClose: () => void;
  onSaveNote: (payload: { id?: string; title: string; text: string; date: string }) => void;
  onSaveTodayNote: (payload: { text: string; date: string }) => void;
}

export function NoteEditorSheet({
  mode,
  onClose,
  onSaveNote,
  onSaveTodayNote,
}: NoteEditorSheetProps) {
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [error, setError] = useState('');

  useEffect(() => {
    if (!mode) return;
    setError('');
    if (mode.type === 'create') {
      setTitle('');
      setText('');
      setDate(getTodayISO());
    } else if (mode.type === 'edit') {
      setTitle(mode.title);
      setText(mode.text);
      setDate(mode.date);
    } else if (mode.type === 'today') {
      setTitle('আজকের নোট');
      setText(mode.text);
      setDate(mode.date || getTodayISO());
    }
  }, [mode]);

  if (!mode) return null;

  const isToday = mode.type === 'today';
  const heading =
    mode.type === 'create'
      ? 'ডায়েরির নতুন পাতা'
      : mode.type === 'edit'
        ? 'ডায়েরির পাতা সম্পাদনা'
        : 'আজকের নোট লিখুন';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanText = text.trim();
    const cleanTitle = title.trim();

    if (!isToday && !cleanTitle) {
      setError('অনুগ্রহ করে একটি শিরোনাম লিখুন');
      return;
    }
    if (!cleanText) {
      setError('মনের কথাগুলো লিখে ফেলুন...');
      return;
    }

    if (isToday) {
      onSaveTodayNote({ text: cleanText, date: date || getTodayISO() });
    } else {
      onSaveNote({
        id: mode.type === 'edit' ? mode.id : undefined,
        title: cleanTitle,
        text: cleanText,
        date: date || getTodayISO(),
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
        className="w-full sm:max-w-lg bg-[#FFF9F6] border-t sm:border border-[#EED3D6] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <span className="w-10 h-1.5 rounded-full bg-[#DFBFC3]" />
        </div>

        <div className="flex items-center justify-between px-5 py-3 border-b border-[#F2DFE1]">
          <h2 className="font-handwriting text-2xl text-[#8F4349]">{heading}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-[#FBECEF] text-[#785A5E] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[82vh] overflow-y-auto">
          {!isToday && (
            <div>
              <label
                htmlFor="note-title"
                className="block text-sm font-medium text-[#523539] mb-1.5"
              >
                শিরোনাম
              </label>
              <input
                id="note-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError('');
                }}
                placeholder="যেমন: তোমার সাথে কাটানো সন্ধ্যা..."
                maxLength={80}
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-white border border-[#E6C7CB] text-sm text-[#3A2427] placeholder:text-[#A98A8E] focus:outline-none focus:ring-2 focus:ring-[#C47D7E]/40 focus:border-[#C47D7E]"
                autoFocus
              />
            </div>
          )}

          <div>
            <label
              htmlFor="note-text"
              className="block text-sm font-medium text-[#523539] mb-1.5"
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
              className="w-full px-3.5 py-3 rounded-xl bg-white border border-[#E6C7CB] text-sm leading-relaxed text-[#3A2427] placeholder:text-[#A98A8E] focus:outline-none focus:ring-2 focus:ring-[#C47D7E]/40 focus:border-[#C47D7E] resize-none"
              autoFocus={isToday}
            />
          </div>

          <div>
            <label
              htmlFor="note-date"
              className="block text-sm font-medium text-[#523539] mb-1.5"
            >
              তারিখ
            </label>
            <input
              id="note-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-[46px] px-3.5 py-2 rounded-xl bg-white border border-[#E6C7CB] text-sm text-[#3A2427] focus:outline-none focus:ring-2 focus:ring-[#C47D7E]/40 focus:border-[#C47D7E]"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-[#B93E4A]">{error}</p>
          )}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[48px] px-4 rounded-xl border border-[#E6C7CB] bg-white hover:bg-[#FAF0E8] text-sm font-medium text-[#5C3D41] transition-colors cursor-pointer"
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
