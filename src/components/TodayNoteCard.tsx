import { BookmarkCheck, Pencil, RefreshCw, Sparkles } from 'lucide-react';
import { MOOD_LABEL_MAP } from '../data/demoData';
import { DiaryNote } from '../types/diary';
import {
  formatBanglaDate,
  formatBanglaTime,
  toBanglaDigits,
} from '../utils/banglaDate';

interface TodayNoteCardProps {
  todayISO: string;
  userTodayNote: DiaryNote | null;
  todayNotesCount: number;
  suggestedText: string;
  onNextSuggestion: () => void;
  onKeepSuggestion: (text: string) => void;
  onWriteNewTodayNote: () => void;
  onEditLatestTodayNote: (latestNote: DiaryNote) => void;
  onViewAllTodayNotes: () => void;
}

export function TodayNoteCard({
  todayISO,
  userTodayNote,
  todayNotesCount,
  suggestedText,
  onNextSuggestion,
  onKeepSuggestion,
  onWriteNewTodayNote,
  onEditLatestTodayNote,
  onViewAllTodayNotes,
}: TodayNoteCardProps) {
  const hasOwnNote = Boolean(userTodayNote && userTodayNote.text.trim().length > 0);
  const formattedToday = formatBanglaDate(todayISO, true);
  const moodLabel = userTodayNote?.mood ? MOOD_LABEL_MAP[userTodayNote.mood] : '';
  const timeLabel = userTodayNote ? formatBanglaTime(userTodayNote.createdAt) : '';
  const extraNotesCount = Math.max(0, todayNotesCount - 1);

  return (
    <section aria-labelledby="today-note-heading" className="space-y-3">
      {/* Primary Card: আজকের নোট */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#FFFDFB] via-[#FDF1F3] to-[#FBE4E8] dark:from-[#27171B] dark:via-[#241418] dark:to-[#321B21] border border-[#E6BFC4] dark:border-[#523138] p-5 sm:p-7 shadow-[0_12px_30px_-10px_rgba(166,93,96,0.22)] dark:shadow-[0_12px_30px_-10px_rgba(0,0,0,0.45)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="today-note-heading"
              className="font-handwriting text-2xl sm:text-3xl text-[#8F4349] dark:text-[#F4C4C9]"
            >
              আজকের নোট
            </h2>
            <p className="text-xs sm:text-sm text-[#8C686C] dark:text-[#C7A1A6] mt-0.5 tabular-nums">
              {formattedToday}
              {hasOwnNote && timeLabel ? ` · ${timeLabel}` : ''}
              {hasOwnNote && moodLabel ? ` · ${moodLabel}` : ''}
            </p>
          </div>

          <button
            type="button"
            onClick={onWriteNewTodayNote}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full bg-white/85 dark:bg-[#1E1114]/80 hover:bg-white dark:hover:bg-[#3A2127] border border-[#E5C1C6] dark:border-[#56333B] text-xs font-medium text-[#7C4147] dark:text-[#EED0D4] shadow-xs transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>লিখুন</span>
          </button>
        </div>

        <div className="my-4 h-px bg-gradient-to-r from-[#E6BFC4] via-[#F2DADF] to-transparent dark:from-[#523037] dark:via-[#43262C]" />

        {hasOwnNote && userTodayNote ? (
          <div className="space-y-3">
            <p className="text-[15px] sm:text-base leading-[1.8] text-[#3A2427] dark:text-[#F2E2E4] whitespace-pre-line">
              {userTodayNote.text}
            </p>

            <div className="pt-2 border-t border-[#E6BFC4]/60 dark:border-[#523138]/70 flex items-center justify-between gap-3 flex-wrap">
              {extraNotesCount > 0 ? (
                <button
                  type="button"
                  onClick={onViewAllTodayNotes}
                  className="min-h-[38px] text-xs font-medium text-[#8F4349] dark:text-[#F0B2B7] hover:underline underline-offset-4 cursor-pointer tabular-nums"
                >
                  আজ আরও {toBanglaDigits(extraNotesCount)}টি নোট আছে
                </button>
              ) : (
                <span />
              )}

              <button
                type="button"
                onClick={() => onEditLatestTodayNote(userTodayNote)}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl text-xs font-medium text-[#7C4147] dark:text-[#E5B8BD] hover:bg-white/75 dark:hover:bg-[#3A2127] transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>সম্পাদনা</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9F5256] dark:text-[#EAAAB0]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>আজকের সাজেশন</span>
              </p>
              <p className="text-[15px] sm:text-base leading-[1.8] text-[#3A2427] dark:text-[#F2E2E4] whitespace-pre-line">
                {suggestedText}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={onNextSuggestion}
                className="min-h-[44px] px-4 rounded-xl border border-[#DFB9BE] dark:border-[#56353D] bg-white/90 dark:bg-[#1E1114]/90 hover:bg-[#FAF0E8] dark:hover:bg-[#3A2228] text-xs sm:text-sm font-medium text-[#6D3339] dark:text-[#F2D2D6] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-4 h-4" />
                <span>আরেকটা দেখাও</span>
              </button>

              <button
                type="button"
                onClick={() => onKeepSuggestion(suggestedText)}
                className="min-h-[44px] px-4 rounded-xl rose-gold-gradient text-white text-xs sm:text-sm font-semibold shadow-sm shadow-[#C47D7E]/25 hover:opacity-95 active:scale-[0.98] transition-all inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <BookmarkCheck className="w-4 h-4" />
                <span>এই নোটটা রাখুন</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Smaller Suggestion Card when user has already written today's note */}
      {hasOwnNote && (
        <div className="rounded-2xl bg-[#FFF9F6]/90 dark:bg-[#231418]/90 border border-[#EED6D9] dark:border-[#492B31] p-4 sm:p-5 space-y-3 shadow-[0_6px_16px_-8px_rgba(92,48,54,0.1)]">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9F5256] dark:text-[#EAAAB0]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>আজকের সাজেশন</span>
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onNextSuggestion}
                className="min-h-[40px] px-3 rounded-xl text-xs font-medium text-[#7D4B50] dark:text-[#E5B8BD] hover:bg-[#FBECEF] dark:hover:bg-[#3A2127] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>আরেকটা দেখাও</span>
              </button>

              <button
                type="button"
                onClick={() => onKeepSuggestion(suggestedText)}
                className="min-h-[40px] px-3 rounded-xl border border-[#DFB9BE] dark:border-[#56353D] bg-white dark:bg-[#1E1114] hover:bg-[#FBECEF] dark:hover:bg-[#3A2127] text-xs font-semibold text-[#6D3339] dark:text-[#F2D2D6] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <BookmarkCheck className="w-3.5 h-3.5" />
                <span>এই নোটটা রাখুন</span>
              </button>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[#5C3D41] dark:text-[#DFC9CC]">
            {suggestedText}
          </p>
        </div>
      )}
    </section>
  );
}
