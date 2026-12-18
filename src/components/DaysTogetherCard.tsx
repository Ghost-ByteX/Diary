import { useEffect, useState } from 'react';
import { CalendarHeart, Check, Heart, Pencil, X } from 'lucide-react';
import { useAndroidBackHandler } from '../hooks/useAndroidBackHandler';
import {
  formatBanglaDate,
  getDaysBetweenISO,
  getTodayISO,
  toBanglaDigits,
} from '../utils/banglaDate';

interface DaysTogetherCardProps {
  startDate: string;
  onUpdateStartDate: (newDate: string) => void;
}

export function DaysTogetherCard({
  startDate,
  onUpdateStartDate,
}: DaysTogetherCardProps) {
  const [editing, setEditing] = useState(false);
  const [draftDate, setDraftDate] = useState(startDate);

  useEffect(() => {
    setDraftDate(startDate);
  }, [startDate]);

  useAndroidBackHandler(editing, () => setEditing(false));

  const todayISO = getTodayISO();
  const rawDays = getDaysBetweenISO(startDate, todayISO);
  const daysTogether = Math.max(0, rawDays);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftDate) return;
    onUpdateStartDate(draftDate);
    setEditing(false);
  };

  return (
    <section aria-labelledby="days-together-heading">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#FFF8FA] via-[#FCEEF1] to-[#F7DCE2] dark:from-[#2C181D] dark:via-[#261419] dark:to-[#351B22] border border-[#E7BFC5] dark:border-[#553139] p-5 sm:p-6 shadow-[0_12px_30px_-10px_rgba(166,93,96,0.22)] dark:shadow-[0_12px_30px_-10px_rgba(0,0,0,0.45)]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-full bg-[#FBE2E7] dark:bg-[#49252E] flex items-center justify-center text-[#A65D60] dark:text-[#F0B2B7]">
              <Heart className="w-4 h-4 fill-current" />
            </span>
            <div>
              <h2
                id="days-together-heading"
                className="font-handwriting text-2xl sm:text-3xl text-[#8F4349] dark:text-[#F4C4C9]"
              >
                তুমি আর আমি
              </h2>
              <p className="text-xs text-[#8C686C] dark:text-[#C7A1A6] tabular-nums">
                শুরুর দিন: {formatBanglaDate(startDate)}
              </p>
            </div>
          </div>

          {!editing && (
            <button
              type="button"
              onClick={() => {
                setDraftDate(startDate);
                setEditing(true);
              }}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full bg-white/85 dark:bg-[#1E1114]/80 hover:bg-white dark:hover:bg-[#3A2127] border border-[#E5C1C6] dark:border-[#56333B] text-xs font-medium text-[#7C4147] dark:text-[#EED0D4] shadow-xs transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>তারিখ বদলান</span>
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
          <p className="font-handwriting text-4xl sm:text-[2.75rem] leading-tight rose-gold-text tabular-nums">
            একসাথে {toBanglaDigits(daysTogether)} দিন
          </p>
          {rawDays < 0 && (
            <p className="text-xs text-[#8C686C] dark:text-[#C7A1A6] tabular-nums">
              শুরু হতে আর {toBanglaDigits(Math.abs(rawDays))} দিন বাকি
            </p>
          )}
        </div>

        {editing && (
          <form
            onSubmit={handleSave}
            className="mt-4 pt-4 border-t border-[#EBC7CD] dark:border-[#4D2C34] flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
          >
            <div className="flex-1">
              <label
                htmlFor="together-start-date"
                className="flex items-center gap-1.5 text-xs font-medium text-[#5C3D41] dark:text-[#EAD3D6] mb-1.5"
              >
                <CalendarHeart className="w-3.5 h-3.5" />
                <span>আমাদের পথচলার শুরুর তারিখ</span>
              </label>
              <input
                id="together-start-date"
                type="date"
                value={draftDate}
                onChange={(e) => setDraftDate(e.target.value)}
                required
                className="w-full min-h-[46px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E1114] border border-[#E6C7CB] dark:border-[#54333A] text-sm text-[#3A2427] dark:text-[#F7E8EA] focus:outline-none focus:ring-2 focus:ring-[#C47D7E]/40"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="min-h-[46px] px-4 rounded-xl border border-[#E6C7CB] dark:border-[#54333A] bg-white dark:bg-[#2F1B20] text-xs font-medium text-[#5C3D41] dark:text-[#EED9DC] inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span>বাতিল</span>
              </button>
              <button
                type="submit"
                className="min-h-[46px] px-4 rounded-xl rose-gold-gradient text-white text-xs font-semibold shadow-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>সংরক্ষণ</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
