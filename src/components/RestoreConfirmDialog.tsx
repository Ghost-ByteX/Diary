import { AlertTriangle, Check, X } from 'lucide-react';
import { useAndroidBackHandler } from '../hooks/useAndroidBackHandler';
import { DiaryBackupPayload } from '../utils/backup';
import { formatBanglaDate, toBanglaDigits } from '../utils/banglaDate';

interface RestoreConfirmDialogProps {
  pendingBackup: DiaryBackupPayload | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function RestoreConfirmDialog({
  pendingBackup,
  onCancel,
  onConfirm,
}: RestoreConfirmDialogProps) {
  useAndroidBackHandler(Boolean(pendingBackup), onCancel);

  if (!pendingBackup) return null;

  const photoCount = pendingBackup.data.photos.length;
  const existingNoteDates = new Set(pendingBackup.data.notes.map((n) => n.date));
  const extraDailyNotesCount = pendingBackup.data.dailyNotes
    ? Object.values(pendingBackup.data.dailyNotes).filter(
        (d) => !existingNoteDates.has(d.date),
      ).length
    : 0;
  const noteCount = pendingBackup.data.notes.length + extraDailyNotesCount;
  const specialCount = pendingBackup.data.specialDays?.length ?? 0;
  const letterCount = pendingBackup.data.secretLetters?.length ?? 0;
  const reasonCount = pendingBackup.data.reasons?.length ?? 0;
  const exportIsoDate = pendingBackup.exportDate.slice(0, 10);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="restore-confirm-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2A1518]/55 backdrop-blur-sm sm:p-4"
      onClick={onCancel}
    >
      <div
        className="w-full sm:max-w-md bg-[#FFF9F6] dark:bg-[#27171B] border-t sm:border border-[#EED3D6] dark:border-[#4D2E35] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Android bottom sheet drag handle */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <span className="w-10 h-1.5 rounded-full bg-[#DFBFC3] dark:bg-[#643C44]" />
        </div>

        <div className="flex items-center justify-between px-5 py-3 border-b border-[#F2DFE1] dark:border-[#43272D]">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-[#B85C65] dark:text-[#EE949C]" />
            <h2
              id="restore-confirm-title"
              className="font-handwriting text-2xl text-[#8F4349] dark:text-[#F4C4C9]"
            >
              ব্যাকআপ ফিরিয়ে আনবেন?
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="বন্ধ করুন"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-[#FBECEF] dark:hover:bg-[#3B2127] text-[#785A5E] dark:text-[#CFA9AE] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="rounded-2xl bg-[#FDF0F2] dark:bg-[#361D23] border border-[#EBC7CC] dark:border-[#56333B] p-4 space-y-1.5">
            <p className="text-sm font-semibold text-[#6D3339] dark:text-[#F4D0D4] tabular-nums">
              ব্যাকআপে রয়েছে: {toBanglaDigits(photoCount)}টি ছবি ও{' '}
              {toBanglaDigits(noteCount)}টি নোট
            </p>
            {(specialCount > 0 || letterCount > 0 || reasonCount > 0) && (
              <p className="text-xs text-[#7C4B50] dark:text-[#D9B3B8] tabular-nums">
                এছাড়াও {toBanglaDigits(specialCount)}টি বিশেষ দিন ·{' '}
                {toBanglaDigits(letterCount)}টি গোপন চিঠি ·{' '}
                {toBanglaDigits(reasonCount)}টি কারণ
              </p>
            )}
            {exportIsoDate && (
              <p className="text-xs text-[#8C686C] dark:text-[#C49EA3] tabular-nums">
                তৈরির তারিখ: {formatBanglaDate(exportIsoDate)}
              </p>
            )}
          </div>

          <p className="text-sm leading-relaxed text-[#4B3135] dark:text-[#EAD8DA]">
            ব্যাকআপ ফিরিয়ে আনলে আপনার বর্তমান সব ছবি ও নোট মুছে গিয়ে এই
            ব্যাকআপের তথ্যগুলো প্রতিস্থাপিত হবে।
          </p>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 min-h-[48px] px-4 rounded-xl border border-[#E6C7CB] dark:border-[#54333A] bg-white dark:bg-[#2F1B20] hover:bg-[#FAF0E8] dark:hover:bg-[#3A2228] text-sm font-medium text-[#5C3D41] dark:text-[#EED9DC] transition-colors cursor-pointer"
            >
              বাতিল
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="flex-1 min-h-[48px] px-4 rounded-xl rose-gold-gradient text-white text-sm font-semibold shadow-md shadow-[#C47D7E]/25 hover:opacity-95 active:scale-[0.98] transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>হ্যাঁ, ফিরিয়ে আনুন</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
