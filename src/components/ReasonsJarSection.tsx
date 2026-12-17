import { useState } from 'react';
import { Heart, Plus, Sparkles, Trash2 } from 'lucide-react';
import { LoveReason } from '../types/diary';
import { toBanglaDigits } from '../utils/banglaDate';

interface ReasonsJarSectionProps {
  reasons: LoveReason[];
  onAddReason: (text: string) => void;
  onDeleteReason: (id: string) => void;
}

export function ReasonsJarSection({
  reasons,
  onAddReason,
  onDeleteReason,
}: ReasonsJarSectionProps) {
  const [selectedReason, setSelectedReason] = useState<LoveReason | null>(
    () => reasons[0] ?? null,
  );
  const [newReason, setNewReason] = useState('');
  const [showList, setShowList] = useState(false);
  const [error, setError] = useState('');

  const pickRandomReason = () => {
    if (reasons.length === 0) {
      setSelectedReason(null);
      return;
    }
    if (reasons.length === 1) {
      setSelectedReason(reasons[0]);
      return;
    }
    const candidates = selectedReason
      ? reasons.filter((r) => r.id !== selectedReason.id)
      : reasons;
    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    setSelectedReason(picked);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newReason.trim();
    if (!trimmed) {
      setError('ভালোবাসার একটি ছোট্ট কারণ লিখুন');
      return;
    }
    onAddReason(trimmed);
    setNewReason('');
    setError('');
  };

  return (
    <section aria-labelledby="reasons-jar-heading" className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2
            id="reasons-jar-heading"
            className="font-handwriting text-2xl sm:text-3xl text-[#6D3339] dark:text-[#F4C4C9]"
          >
            ভালোবাসার কারণ
          </h2>
          <p className="text-xs sm:text-sm text-[#8C686C] dark:text-[#C7A1A6] tabular-nums">
            মোট {toBanglaDigits(reasons.length)}টি কারণ জমা আছে
          </p>
        </div>

        <button
          type="button"
          onClick={pickRandomReason}
          className="min-h-[44px] px-4 rounded-full rose-gold-gradient text-white text-xs sm:text-sm font-semibold shadow-sm shadow-[#C47D7E]/25 hover:opacity-95 active:scale-95 transition-all inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Sparkles className="w-4 h-4" />
          <span>আজকের কারণ</span>
        </button>
      </div>

      {/* Random Reason Display Card */}
      <div className="rounded-3xl bg-gradient-to-br from-[#FFF8FA] via-[#FDF0F3] to-[#F9DFE5] dark:from-[#2C181D] dark:via-[#261419] dark:to-[#351B22] border border-[#E7BFC5] dark:border-[#553139] p-5 sm:p-6 text-center space-y-3 shadow-[0_10px_26px_-10px_rgba(166,93,96,0.2)]">
        <div className="w-10 h-10 mx-auto rounded-full bg-[#FCE3E8] dark:bg-[#49252E] flex items-center justify-center text-[#B86E71] dark:text-[#F0B2B7]">
          <Heart className="w-5 h-5 fill-current" />
        </div>

        {reasons.length > 0 && selectedReason ? (
          <p
            key={selectedReason.id}
            className="font-handwriting text-xl sm:text-2xl leading-relaxed text-[#5C292F] dark:text-[#F7E0E3] max-w-xl mx-auto animate-modal-in"
          >
            “{selectedReason.text}”
          </p>
        ) : reasons.length > 0 ? (
          <p className="text-sm text-[#785A5E] dark:text-[#C7A1A6]">
            উপরে “আজকের কারণ” বাটনে ট্যাপ করে একটি কারণ দেখুন
          </p>
        ) : (
          <p className="text-sm text-[#785A5E] dark:text-[#C7A1A6]">
            এখনো কোনো কারণ যোগ করা হয়নি। নিচে প্রথম কারণটি লিখে ফেলুন!
          </p>
        )}
      </div>

      {/* Add Reason Form */}
      <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-2.5">
        <div className="flex-1">
          <input
            type="text"
            value={newReason}
            onChange={(e) => {
              setNewReason(e.target.value);
              if (error) setError('');
            }}
            placeholder="তোমাকে ভালোবাসার একটি কারণ লিখুন..."
            maxLength={140}
            aria-label="নতুন ভালোবাসার কারণ"
            className="w-full min-h-[46px] px-4 py-2 rounded-xl bg-white dark:bg-[#1E1114] border border-[#E6C7CB] dark:border-[#54333A] text-sm text-[#3A2427] dark:text-[#F7E8EA] placeholder:text-[#A98A8E] dark:placeholder:text-[#8E6A6F] focus:outline-none focus:ring-2 focus:ring-[#C47D7E]/40"
          />
          {error && (
            <p className="mt-1 text-xs font-medium text-[#B93E4A] dark:text-[#F28B95]">
              {error}
            </p>
          )}
        </div>
        <button
          type="submit"
          className="min-h-[46px] px-5 rounded-xl bg-[#FFFDFB] dark:bg-[#2B181D] border border-[#DFB9BE] dark:border-[#56353D] hover:bg-[#FBECEF] dark:hover:bg-[#3A2127] text-sm font-semibold text-[#6D3339] dark:text-[#F2D2D6] inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>যোগ করুন</span>
        </button>
      </form>

      {/* Toggle full reasons list */}
      {reasons.length > 0 && (
        <div>
          <button
            type="button"
            onClick={() => setShowList((prev) => !prev)}
            className="min-h-[44px] px-2 text-xs font-semibold text-[#8F4349] dark:text-[#EAAAB0] hover:underline cursor-pointer"
          >
            {showList
              ? 'কারণের তালিকা লুকান'
              : `সবগুলো কারণ দেখুন (${toBanglaDigits(reasons.length)})`}
          </button>

          {showList && (
            <ul className="mt-2 space-y-2">
              {reasons.map((reason) => (
                <li
                  key={reason.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[#FFFCFA] dark:bg-[#27171B] border border-[#EED6D9] dark:border-[#492B31] px-4 py-2.5"
                >
                  <span className="text-sm text-[#4B3135] dark:text-[#EAD8DA] leading-snug">
                    {reason.text}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteReason(reason.id);
                      if (selectedReason?.id === reason.id) {
                        setSelectedReason(null);
                      }
                    }}
                    aria-label="কারণ মুছে ফেলুন"
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#A44853] dark:text-[#F0929C] hover:bg-[#FDECEF] dark:hover:bg-[#3F1F25] shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
