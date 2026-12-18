import { useState } from 'react';
import { Pencil, Sparkles, Trash2 } from 'lucide-react';
import { MOOD_LABEL_MAP } from '../data/demoData';
import { useAndroidBackHandler } from '../hooks/useAndroidBackHandler';
import { DiaryNote } from '../types/diary';
import { formatBanglaDate, formatBanglaTime } from '../utils/banglaDate';

interface DiaryNoteCardProps {
  note: DiaryNote;
  isToday?: boolean;
  onEdit: (note: DiaryNote) => void;
  onDelete: (id: string) => void;
}

export function DiaryNoteCard({
  note,
  isToday = false,
  onEdit,
  onDelete,
}: DiaryNoteCardProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  useAndroidBackHandler(confirmingDelete, () => setConfirmingDelete(false));

  const moodLabel = note.mood ? MOOD_LABEL_MAP[note.mood] : '';
  const timeLabel = formatBanglaTime(note.createdAt);

  return (
    <article
      className={`rounded-2xl p-5 transition-shadow duration-200 flex flex-col justify-between gap-4 border ${
        isToday
          ? 'bg-gradient-to-br from-[#FFFDFB] via-[#FDF3F5] to-[#FCE8EC] dark:from-[#2C181D] dark:via-[#261519] dark:to-[#331B21] border-[#E5B8BF] dark:border-[#5D363F] shadow-[0_10px_24px_-10px_rgba(166,93,96,0.22)]'
          : 'bg-[#FFFCFA] dark:bg-[#27171B] border-[#EED6D9] dark:border-[#492B31] shadow-[0_6px_18px_-8px_rgba(92,48,54,0.12)] dark:shadow-[0_8px_20px_-8px_rgba(0,0,0,0.4)] hover:shadow-[0_10px_24px_-8px_rgba(92,48,54,0.18)]'
      }`}
    >
      <div className="space-y-2.5">
        {isToday && (
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9F5256] dark:text-[#EAAAB0]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>আজকের নোট</span>
          </p>
        )}

        <div className="flex items-start justify-between gap-3">
          <h3 className="font-handwriting text-2xl leading-snug text-[#6D3339] dark:text-[#F4C4C9]">
            {note.title}
          </h3>
          <div className="text-xs text-[#8C686C] dark:text-[#C7A1A6] tabular-nums whitespace-nowrap pt-1 text-right">
            <div>
              {moodLabel ? `${moodLabel} · ` : ''}
              {formatBanglaDate(note.date)}
            </div>
            {timeLabel && (
              <div className="text-[11px] text-[#A27C80] dark:text-[#B48C92] mt-0.5">
                {timeLabel}
              </div>
            )}
          </div>
        </div>

        <div className="h-px w-full bg-gradient-to-r from-[#F2DADF] via-[#E9C4CA] to-transparent dark:from-[#523037] dark:via-[#43262C]" />

        <p className="text-[15px] leading-relaxed text-[#4B3135] dark:text-[#EAD8DA] whitespace-pre-line">
          {note.text}
        </p>
      </div>

      <div className="flex items-center justify-end gap-2 pt-1 border-t border-[#F7E9EB] dark:border-[#3D2328]">
        {!confirmingDelete ? (
          <>
            <button
              type="button"
              onClick={() => onEdit(note)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-xs font-medium text-[#7D4B50] dark:text-[#E5B8BD] hover:bg-[#FBECEF] dark:hover:bg-[#3A2127] transition-colors cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>সম্পাদনা</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-xs font-medium text-[#A44853] dark:text-[#F0929C] hover:bg-[#FDECEF] dark:hover:bg-[#3F1F25] transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>মুছে ফেলুন</span>
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2 py-1">
            <span className="text-xs text-[#8C454D] dark:text-[#F0A4AC]">পাতাটি মুছবেন?</span>
            <button
              type="button"
              onClick={() => onDelete(note.id)}
              className="min-h-[38px] px-3 rounded-lg bg-[#C94B57] hover:bg-[#B23A46] text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              হ্যাঁ, মুছুন
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(false)}
              className="min-h-[38px] px-3 rounded-lg bg-[#F6E6E8] dark:bg-[#3D2328] hover:bg-[#EDD6D9] dark:hover:bg-[#4B2B32] text-xs font-medium text-[#5C3D41] dark:text-[#EAD3D6] transition-colors cursor-pointer"
            >
              বাতিল
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
