import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { DiaryNote } from '../types/diary';
import { formatBanglaDate } from '../utils/banglaDate';

interface DiaryNoteCardProps {
  note: DiaryNote;
  onEdit: (note: DiaryNote) => void;
  onDelete: (id: string) => void;
}

export function DiaryNoteCard({ note, onEdit, onDelete }: DiaryNoteCardProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  return (
    <article className="bg-[#FFFCFA] border border-[#EED6D9] rounded-2xl p-5 shadow-[0_6px_18px_-8px_rgba(92,48,54,0.12)] hover:shadow-[0_10px_24px_-8px_rgba(92,48,54,0.18)] transition-shadow duration-200 flex flex-col justify-between gap-4">
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-handwriting text-2xl leading-snug text-[#6D3339]">
            {note.title}
          </h3>
          <span className="text-xs text-[#8C686C] tabular-nums whitespace-nowrap pt-1">
            {formatBanglaDate(note.date)}
          </span>
        </div>

        <div className="h-px w-full bg-gradient-to-r from-[#F2DADF] via-[#E9C4CA] to-transparent" />

        <p className="text-[15px] leading-relaxed text-[#4B3135] whitespace-pre-line">
          {note.text}
        </p>
      </div>

      <div className="flex items-center justify-end gap-2 pt-1 border-t border-[#F7E9EB]">
        {!confirmingDelete ? (
          <>
            <button
              type="button"
              onClick={() => onEdit(note)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-xs font-medium text-[#7D4B50] hover:bg-[#FBECEF] transition-colors cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>সম্পাদনা</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-xs font-medium text-[#A44853] hover:bg-[#FDECEF] transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>মুছে ফেলুন</span>
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2 py-1">
            <span className="text-xs text-[#8C454D]">পাতাটি মুছবেন?</span>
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
              className="min-h-[38px] px-3 rounded-lg bg-[#F6E6E8] hover:bg-[#EDD6D9] text-xs font-medium text-[#5C3D41] transition-colors cursor-pointer"
            >
              বাতিল
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
