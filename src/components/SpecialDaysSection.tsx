import { useMemo, useState } from 'react';
import { CalendarHeart, Check, Pencil, Plus, Repeat, Trash2, X } from 'lucide-react';
import { useAndroidBackHandler } from '../hooks/useAndroidBackHandler';
import { SpecialDay } from '../types/diary';
import {
  formatBanglaDate,
  getSpecialDayRemaining,
  getTodayISO,
  toBanglaDigits,
} from '../utils/banglaDate';

interface SpecialDaysSectionProps {
  specialDays: SpecialDay[];
  onSaveSpecialDay: (payload: {
    id?: string;
    title: string;
    date: string;
    isYearly: boolean;
  }) => void;
  onDeleteSpecialDay: (id: string) => void;
}

export function SpecialDaysSection({
  specialDays,
  onSaveSpecialDay,
  onDeleteSpecialDay,
}: SpecialDaysSectionProps) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [isYearly, setIsYearly] = useState(true);
  const [error, setError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useAndroidBackHandler(editorOpen, () => setEditorOpen(false));
  useAndroidBackHandler(confirmDeleteId !== null, () =>
    setConfirmDeleteId(null),
  );

  const sortedDays = useMemo(() => {
    return [...specialDays]
      .map((item) => ({
        item,
        ...getSpecialDayRemaining(item.date, item.isYearly),
      }))
      .sort((a, b) => {
        const aPast = a.daysRemaining < 0;
        const bPast = b.daysRemaining < 0;
        if (aPast !== bPast) return aPast ? 1 : -1;
        if (aPast && bPast) return b.daysRemaining - a.daysRemaining;
        return a.daysRemaining - b.daysRemaining;
      });
  }, [specialDays]);

  const openCreate = () => {
    setEditingId(null);
    setTitle('');
    setDate(getTodayISO());
    setIsYearly(true);
    setError('');
    setEditorOpen(true);
  };

  const openEdit = (item: SpecialDay) => {
    setEditingId(item.id);
    setTitle(item.title);
    setDate(item.date);
    setIsYearly(item.isYearly);
    setError('');
    setEditorOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError('বিশেষ দিনটির নাম লিখুন');
      return;
    }
    if (!date) {
      setError('তারিখ নির্বাচন করুন');
      return;
    }
    onSaveSpecialDay({
      id: editingId ?? undefined,
      title: cleanTitle,
      date,
      isYearly,
    });
    setEditorOpen(false);
  };

  return (
    <section aria-labelledby="special-days-heading" className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2
            id="special-days-heading"
            className="font-handwriting text-2xl sm:text-3xl text-[#6D3339] dark:text-[#F4C4C9]"
          >
            বিশেষ দিন
          </h2>
          <p className="text-xs sm:text-sm text-[#8C686C] dark:text-[#C7A1A6] tabular-nums">
            জন্মদিন, প্রথম দেখা ও বার্ষিকীর কাউন্টডাউন
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="min-h-[44px] px-4 rounded-full rose-gold-gradient text-white text-xs sm:text-sm font-semibold shadow-sm shadow-[#C47D7E]/25 hover:opacity-95 active:scale-95 transition-all inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>দিন যোগ করুন</span>
        </button>
      </div>

      {editorOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-[#FFFCFA] dark:bg-[#27171B] border border-[#E6C1C6] dark:border-[#513138] p-4 sm:p-5 shadow-md space-y-4 animate-modal-in"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-handwriting text-xl text-[#8F4349] dark:text-[#F4C4C9]">
              {editingId ? 'বিশেষ দিন সম্পাদনা' : 'নতুন বিশেষ দিন'}
            </h3>
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              aria-label="বন্ধ করুন"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-[#FBECEF] dark:hover:bg-[#3A2127] text-[#785A5E] dark:text-[#CFA9AE] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="special-day-title"
                className="block text-xs font-medium text-[#523539] dark:text-[#EAD3D6] mb-1.5"
              >
                বিশেষ দিনের নাম
              </label>
              <input
                id="special-day-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError('');
                }}
                placeholder="যেমন: জন্মদিন, বার্ষিকী..."
                maxLength={70}
                className="w-full min-h-[46px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E1114] border border-[#E6C7CB] dark:border-[#54333A] text-sm text-[#3A2427] dark:text-[#F7E8EA] placeholder:text-[#A98A8E] dark:placeholder:text-[#8E6A6F] focus:outline-none focus:ring-2 focus:ring-[#C47D7E]/40"
              />
            </div>

            <div>
              <label
                htmlFor="special-day-date"
                className="block text-xs font-medium text-[#523539] dark:text-[#EAD3D6] mb-1.5"
              >
                তারিখ
              </label>
              <input
                id="special-day-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[46px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E1114] border border-[#E6C7CB] dark:border-[#54333A] text-sm text-[#3A2427] dark:text-[#F7E8EA] focus:outline-none focus:ring-2 focus:ring-[#C47D7E]/40"
              />
            </div>
          </div>

          <label className="flex items-center gap-3 min-h-[44px] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isYearly}
              onChange={(e) => setIsYearly(e.target.checked)}
              className="w-5 h-5 accent-[#B86E71] rounded cursor-pointer"
            />
            <span className="text-sm text-[#4B3135] dark:text-[#EAD8DA]">
              প্রতি বছর এই দিনে পুনরাবৃত্তি হবে (জন্মদিন বা বার্ষিকী)
            </span>
          </label>

          {error && (
            <p className="text-xs font-medium text-[#B93E4A] dark:text-[#F28B95]">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="min-h-[44px] px-4 rounded-xl border border-[#E6C7CB] dark:border-[#54333A] bg-white dark:bg-[#2F1B20] text-xs font-medium text-[#5C3D41] dark:text-[#EED9DC] cursor-pointer"
            >
              বাতিল
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-xl rose-gold-gradient text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>সংরক্ষণ করুন</span>
            </button>
          </div>
        </form>
      )}

      {sortedDays.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {sortedDays.map(({ item, daysRemaining, nextDateISO }) => {
            const isToday = daysRemaining === 0;
            const isPast = daysRemaining < 0;

            return (
              <div
                key={item.id}
                className={`rounded-2xl p-4 border transition-shadow ${
                  isToday
                    ? 'bg-gradient-to-br from-[#FFF5F7] to-[#FCE2E7] dark:from-[#3B1E26] dark:to-[#4A232D] border-[#D9949C] dark:border-[#8C4D57] shadow-md'
                    : 'bg-[#FFFCFA] dark:bg-[#27171B] border-[#EED6D9] dark:border-[#492B31] shadow-[0_6px_16px_-8px_rgba(92,48,54,0.12)]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <CalendarHeart className="w-4 h-4 text-[#B86E71] dark:text-[#E5A3A8] shrink-0" />
                      <h3 className="font-handwriting text-xl sm:text-2xl text-[#6D3339] dark:text-[#F4C4C9] truncate">
                        {item.title}
                      </h3>
                    </div>

                    <p className="text-xs text-[#8C686C] dark:text-[#C7A1A6] tabular-nums flex items-center gap-1.5 flex-wrap">
                      <span>{formatBanglaDate(item.isYearly ? nextDateISO : item.date)}</span>
                      {item.isYearly && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Repeat className="w-3 h-3" />
                            <span>প্রতি বছর</span>
                          </span>
                        </>
                      )}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    {isToday ? (
                      <span className="text-sm font-bold text-[#A63D49] dark:text-[#FFB7C0]">
                        আজকেই সেই দিন
                      </span>
                    ) : isPast ? (
                      <span className="text-xs font-medium text-[#8C686C] dark:text-[#B99499] tabular-nums">
                        {toBanglaDigits(Math.abs(daysRemaining))} দিন আগে
                      </span>
                    ) : (
                      <span className="text-sm font-semibold text-[#8F4349] dark:text-[#F5C0C6] tabular-nums">
                        আর {toBanglaDigits(daysRemaining)} দিন বাকি
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-[#F7E9EB] dark:border-[#3D2328] flex items-center justify-end gap-1.5">
                  {confirmDeleteId === item.id ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#8C454D] dark:text-[#F0A4AC]">মুছবেন?</span>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteSpecialDay(item.id);
                          setConfirmDeleteId(null);
                        }}
                        className="min-h-[36px] px-3 rounded-lg bg-[#C94B57] text-xs font-semibold text-white cursor-pointer"
                      >
                        হ্যাঁ, মুছুন
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[36px] px-3 rounded-lg bg-[#F6E6E8] dark:bg-[#3D2328] text-xs text-[#5C3D41] dark:text-[#EAD3D6] cursor-pointer"
                      >
                        বাতিল
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="min-h-[44px] px-3 rounded-xl text-xs font-medium text-[#7D4B50] dark:text-[#E5B8BD] hover:bg-[#FBECEF] dark:hover:bg-[#3A2127] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>সম্পাদনা</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="min-h-[44px] px-3 rounded-xl text-xs font-medium text-[#A44853] dark:text-[#F0929C] hover:bg-[#FDECEF] dark:hover:bg-[#3F1F25] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>মুছুন</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#DFB9BE] dark:border-[#55343B] bg-[#FFF9F6]/80 dark:bg-[#231418]/70 p-6 text-center">
          <p className="text-sm text-[#785A5E] dark:text-[#C7A1A6]">
            এখনো কোনো বিশেষ দিন যোগ করা হয়নি। জন্মদিন বা বার্ষিকী যোগ করে রাখুন।
          </p>
        </div>
      )}
    </section>
  );
}
