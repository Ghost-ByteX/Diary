import { useState } from 'react';
import { Check, Lock, LockOpen, MailOpen, Plus, Trash2, X } from 'lucide-react';
import { useAndroidBackHandler } from '../hooks/useAndroidBackHandler';
import { SecretLetter } from '../types/diary';
import {
  formatBanglaDate,
  getDaysBetweenISO,
  getTodayISO,
  toBanglaDigits,
} from '../utils/banglaDate';

interface SecretLettersSectionProps {
  letters: SecretLetter[];
  onAddLetter: (payload: {
    title: string;
    text: string;
    unlockDate: string;
  }) => void;
  onDeleteLetter: (id: string) => void;
  onShowToast: (msg: string) => void;
}

export function SecretLettersSection({
  letters,
  onAddLetter,
  onDeleteLetter,
  onShowToast,
}: SecretLettersSectionProps) {
  const [composerOpen, setComposerOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [unlockDate, setUnlockDate] = useState(getTodayISO());
  const [error, setError] = useState('');
  const [readingLetter, setReadingLetter] = useState<SecretLetter | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useAndroidBackHandler(composerOpen, () => setComposerOpen(false));
  useAndroidBackHandler(readingLetter !== null, () => setReadingLetter(null));
  useAndroidBackHandler(confirmDeleteId !== null, () =>
    setConfirmDeleteId(null),
  );

  const todayISO = getTodayISO();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanText = text.trim();
    if (!cleanTitle) {
      setError('চিঠির একটি শিরোনাম লিখুন');
      return;
    }
    if (!cleanText) {
      setError('গোপন চিঠির কথাগুলো লিখুন');
      return;
    }
    if (!unlockDate) {
      setError('খোলার তারিখ নির্বাচন করুন');
      return;
    }

    onAddLetter({
      title: cleanTitle,
      text: cleanText,
      unlockDate,
    });
    setTitle('');
    setText('');
    setUnlockDate(getTodayISO());
    setError('');
    setComposerOpen(false);
  };

  return (
    <section aria-labelledby="secret-letters-heading" className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2
            id="secret-letters-heading"
            className="font-handwriting text-2xl sm:text-3xl text-[#6D3339] dark:text-[#F4C4C9]"
          >
            গোপন চিঠি
          </h2>
          <p className="text-xs sm:text-sm text-[#8C686C] dark:text-[#C7A1A6]">
            ভবিষ্যতের কোনো বিশেষ তারিখে খোলার জন্য চিঠি লিখে লক করে রাখুন
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setError('');
            setComposerOpen((prev) => !prev);
          }}
          className="min-h-[44px] px-4 rounded-full rose-gold-gradient text-white text-xs sm:text-sm font-semibold shadow-sm shadow-[#C47D7E]/25 hover:opacity-95 active:scale-95 transition-all inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>চিঠি লিখুন</span>
        </button>
      </div>

      {composerOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-[#FFFCFA] dark:bg-[#27171B] border border-[#E6C1C6] dark:border-[#513138] p-4 sm:p-5 shadow-md space-y-4 animate-modal-in"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-handwriting text-xl text-[#8F4349] dark:text-[#F4C4C9]">
              নতুন গোপন চিঠি
            </h3>
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              aria-label="বন্ধ করুন"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-[#FBECEF] dark:hover:bg-[#3A2127] text-[#785A5E] dark:text-[#CFA9AE] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div>
            <label
              htmlFor="secret-letter-title"
              className="block text-xs font-medium text-[#523539] dark:text-[#EAD3D6] mb-1.5"
            >
              চিঠির শিরোনাম
            </label>
            <input
              id="secret-letter-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="যেমন: এক বছর পরের আমাদের জন্য..."
              maxLength={80}
              className="w-full min-h-[46px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E1114] border border-[#E6C7CB] dark:border-[#54333A] text-sm text-[#3A2427] dark:text-[#F7E8EA] placeholder:text-[#A98A8E] dark:placeholder:text-[#8E6A6F] focus:outline-none focus:ring-2 focus:ring-[#C47D7E]/40"
            />
          </div>

          <div>
            <label
              htmlFor="secret-letter-text"
              className="block text-xs font-medium text-[#523539] dark:text-[#EAD3D6] mb-1.5"
            >
              চিঠির কথা
            </label>
            <textarea
              id="secret-letter-text"
              rows={4}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (error) setError('');
              }}
              placeholder="গোপন চিঠির কথাগুলো এখানে লিখুন..."
              className="w-full px-3.5 py-3 rounded-xl bg-white dark:bg-[#1E1114] border border-[#E6C7CB] dark:border-[#54333A] text-sm leading-relaxed text-[#3A2427] dark:text-[#F7E8EA] placeholder:text-[#A98A8E] dark:placeholder:text-[#8E6A6F] focus:outline-none focus:ring-2 focus:ring-[#C47D7E]/40 resize-none"
            />
          </div>

          <div>
            <label
              htmlFor="secret-letter-unlock"
              className="block text-xs font-medium text-[#523539] dark:text-[#EAD3D6] mb-1.5"
            >
              কবে খোলা যাবে? (খোলার তারিখ)
            </label>
            <input
              id="secret-letter-unlock"
              type="date"
              value={unlockDate}
              onChange={(e) => setUnlockDate(e.target.value)}
              className="w-full min-h-[46px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E1114] border border-[#E6C7CB] dark:border-[#54333A] text-sm text-[#3A2427] dark:text-[#F7E8EA] focus:outline-none focus:ring-2 focus:ring-[#C47D7E]/40"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-[#B93E4A] dark:text-[#F28B95]">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              className="min-h-[44px] px-4 rounded-xl border border-[#E6C7CB] dark:border-[#54333A] bg-white dark:bg-[#2F1B20] text-xs font-medium text-[#5C3D41] dark:text-[#EED9DC] cursor-pointer"
            >
              বাতিল
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-xl rose-gold-gradient text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>লক করে সংরক্ষণ করুন</span>
            </button>
          </div>
        </form>
      )}

      {letters.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {letters.map((letter) => {
            const daysRemaining = getDaysBetweenISO(todayISO, letter.unlockDate);
            const isLocked = daysRemaining > 0;

            return (
              <div
                key={letter.id}
                className={`rounded-2xl p-5 border flex flex-col justify-between gap-4 ${
                  isLocked
                    ? 'bg-[#FDF4F6] dark:bg-[#241418] border-[#E7C6CB] dark:border-[#4A2B32]'
                    : 'bg-[#FFFCFA] dark:bg-[#2A181D] border-[#DFB3B9] dark:border-[#5B353E] shadow-sm'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                          isLocked
                            ? 'bg-[#F6DCE1] dark:bg-[#3F2229] text-[#9F5256] dark:text-[#E5A3A8]'
                            : 'bg-[#FCE8EC] dark:bg-[#4F2932] text-[#A65D60] dark:text-[#F4C4C9]'
                        }`}
                      >
                        {isLocked ? (
                          <Lock className="w-4 h-4" />
                        ) : (
                          <LockOpen className="w-4 h-4" />
                        )}
                      </span>
                      <h3 className="font-handwriting text-xl sm:text-2xl text-[#6D3339] dark:text-[#F4C4C9] truncate">
                        {letter.title}
                      </h3>
                    </div>
                  </div>

                  <p className="text-xs text-[#8C686C] dark:text-[#C7A1A6] tabular-nums">
                    খোলার তারিখ: {formatBanglaDate(letter.unlockDate)}
                  </p>

                  {isLocked ? (
                    <button
                      type="button"
                      onClick={() =>
                        onShowToast(
                          `আর ${toBanglaDigits(daysRemaining)} দিন পর চিঠিটি খোলা যাবে`,
                        )
                      }
                      className="w-full text-left rounded-xl bg-white/80 dark:bg-[#1D1013] border border-dashed border-[#DFB8BE] dark:border-[#513138] p-4 space-y-1 cursor-pointer"
                    >
                      <p className="text-sm font-medium text-[#7C4B50] dark:text-[#E5B8BD]">
                        চিঠিটি এখনো লক করা আছে
                      </p>
                      <p className="text-xs text-[#8C686C] dark:text-[#C7A1A6] tabular-nums">
                        আর {toBanglaDigits(daysRemaining)} দিন বাকি · সময় হলে পড়তে পারবেন
                      </p>
                    </button>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-sm text-[#4B3135] dark:text-[#EAD8DA] line-clamp-2 leading-relaxed">
                        {letter.text}
                      </p>
                      <button
                        type="button"
                        onClick={() => setReadingLetter(letter)}
                        className="min-h-[44px] px-4 rounded-xl rose-gold-gradient text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <MailOpen className="w-4 h-4" />
                        <span>চিঠি খুলুন ও পড়ুন</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-[#F5E4E7] dark:border-[#3D2328] flex justify-end">
                  {confirmDeleteId === letter.id ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#8C454D] dark:text-[#F0A4AC]">
                        চিঠি মুছবেন?
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteLetter(letter.id);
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
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(letter.id)}
                      className="min-h-[44px] px-3 rounded-xl text-xs font-medium text-[#A44853] dark:text-[#F0929C] hover:bg-[#FDECEF] dark:hover:bg-[#3F1F25] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>মুছে ফেলুন</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#DFB9BE] dark:border-[#55343B] bg-[#FFF9F6]/80 dark:bg-[#231418]/70 p-6 text-center">
          <p className="text-sm text-[#785A5E] dark:text-[#C7A1A6]">
            এখনো কোনো গোপন চিঠি লেখা হয়নি। ভবিষ্যতের জন্য একটি ভালোবাসার চিঠি লক করে রাখুন।
          </p>
        </div>
      )}

      {/* Letter Reading Modal */}
      {readingLetter && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={readingLetter.title}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2A1518]/60 backdrop-blur-sm sm:p-4"
          onClick={() => setReadingLetter(null)}
        >
          <div
            className="w-full sm:max-w-lg bg-[#FFF9F6] dark:bg-[#27171B] border-t sm:border border-[#EED3D6] dark:border-[#4D2E35] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden animate-sheet-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sm:hidden pt-3 pb-1 flex justify-center">
              <span className="w-10 h-1.5 rounded-full bg-[#DFBFC3] dark:bg-[#643C44]" />
            </div>

            <div className="flex items-center justify-between px-5 py-3 border-b border-[#F2DFE1] dark:border-[#43272D]">
              <div>
                <h3 className="font-handwriting text-2xl text-[#8F4349] dark:text-[#F4C4C9]">
                  {readingLetter.title}
                </h3>
                <p className="text-xs text-[#8C686C] dark:text-[#C7A1A6] tabular-nums">
                  খোলার দিন: {formatBanglaDate(readingLetter.unlockDate)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReadingLetter(null)}
                aria-label="বন্ধ করুন"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-[#FBECEF] dark:hover:bg-[#3B2127] text-[#785A5E] dark:text-[#CFA9AE] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 max-h-[70vh] overflow-y-auto">
              <p className="text-[15px] sm:text-base leading-[1.9] text-[#3A2427] dark:text-[#F7E8EA] whitespace-pre-line">
                {readingLetter.text}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
