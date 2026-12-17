import { ChangeEvent, useRef } from 'react';
import { Download, RotateCcw, ShieldCheck } from 'lucide-react';
import { toBanglaDigits } from '../utils/banglaDate';

interface BackupSectionProps {
  photoCount: number;
  noteCount: number;
  specialDayCount: number;
  letterCount: number;
  reasonCount: number;
  isExporting: boolean;
  errorMessage: string | null;
  onClearError: () => void;
  onReportError: (msg: string) => void;
  onExportBackup: () => Promise<void>;
  onSelectBackupFile: (file: File) => Promise<void>;
}

export function BackupSection({
  photoCount,
  noteCount,
  specialDayCount,
  letterCount,
  reasonCount,
  isExporting,
  errorMessage,
  onClearError,
  onReportError,
  onExportBackup,
  onSelectBackupFile,
}: BackupSectionProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleOpenPicker = () => {
    onClearError();
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.json') && file.type && !file.type.includes('json')) {
      onReportError('এটা সঠিক ব্যাকআপ ফাইল না');
      return;
    }

    onClearError();
    await onSelectBackupFile(file);
  };

  return (
    <section
      aria-labelledby="backup-section-heading"
      className="mt-8 pt-6 border-t border-[#EED6D9] dark:border-[#462930]"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleFileChange}
        className="hidden"
        aria-hidden="true"
      />

      <div className="rounded-3xl bg-gradient-to-br from-[#FFFDFB] via-[#FDF4F5] to-[#FBE8EC] dark:from-[#2A181C] dark:via-[#261519] dark:to-[#321B21] border border-[#E8C5CA] dark:border-[#523138] p-5 sm:p-6 shadow-[0_8px_24px_-10px_rgba(166,93,96,0.16)] dark:shadow-[0_10px_28px_-10px_rgba(0,0,0,0.45)] space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#A65D60] dark:text-[#E5A3A8]" />
              <h3
                id="backup-section-heading"
                className="font-handwriting text-2xl sm:text-[1.75rem] text-[#6D3339] dark:text-[#F4C4C9]"
              >
                ব্যাকআপ
              </h3>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-[#785A5E] dark:text-[#C7A1A6] leading-relaxed">
              আপনার সব প্রিয় মুহূর্ত, ডায়েরির পাতা, বিশেষ দিন, গোপন চিঠি ও সেটিংস নিরাপদ একটি ফাইলে সংরক্ষণ করে রাখুন অথবা আগের ব্যাকআপ ফিরিয়ে আনুন।
            </p>
          </div>
        </div>

        {/* Summary before export */}
        <p className="text-xs sm:text-sm font-medium text-[#6D3339] dark:text-[#EAD0D3] tabular-nums">
          বর্তমান ব্যাকআপে সংরক্ষিত হবে: {toBanglaDigits(photoCount)}টি ছবি ·{' '}
          {toBanglaDigits(noteCount)}টি নোট · {toBanglaDigits(specialDayCount)}টি বিশেষ দিন ·{' '}
          {toBanglaDigits(letterCount)}টি চিঠি · {toBanglaDigits(reasonCount)}টি কারণ
        </p>

        {errorMessage && (
          <p
            role="alert"
            className="text-xs sm:text-sm font-medium text-[#B93E4A] dark:text-[#F599A3] bg-[#FDECEF] dark:bg-[#431F26] border border-[#F2C7CE] dark:border-[#6E343F] rounded-xl px-3.5 py-2.5"
          >
            {errorMessage}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            disabled={isExporting}
            onClick={() => {
              onClearError();
              void onExportBackup();
            }}
            className="min-h-[48px] px-4 rounded-xl rose-gold-gradient text-white text-sm font-semibold shadow-md shadow-[#C47D7E]/25 hover:opacity-95 active:scale-[0.98] disabled:opacity-60 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>
              {isExporting ? 'ব্যাকআপ তৈরি হচ্ছে...' : 'ব্যাকআপ ডাউনলোড করুন'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleOpenPicker}
            className="min-h-[48px] px-4 rounded-xl border border-[#DFB9BE] dark:border-[#56353D] bg-white dark:bg-[#1E1114] hover:bg-[#FAF0E8] dark:hover:bg-[#331C22] active:scale-[0.98] text-sm font-semibold text-[#6D3339] dark:text-[#F2D2D6] transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span>ব্যাকআপ ফিরিয়ে আনুন</span>
          </button>
        </div>
      </div>
    </section>
  );
}
