import { useEffect, useState } from 'react';
import { Camera, Check, X } from 'lucide-react';
import { getTodayISO } from '../utils/banglaDate';

interface AddPhotoSheetProps {
  isOpen: boolean;
  initialImageDataUrl: string | null;
  onPickAnother: () => void;
  onClose: () => void;
  onSave: (caption: string, date: string, imageDataUrl: string) => void;
}

export function AddPhotoSheet({
  isOpen,
  initialImageDataUrl,
  onPickAnother,
  onClose,
  onSave,
}: AddPhotoSheetProps) {
  const [caption, setCaption] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setCaption('');
      setDate(getTodayISO());
      setError('');
    }
  }, [isOpen, initialImageDataUrl]);

  if (!isOpen || !initialImageDataUrl) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = caption.trim();
    if (!trimmed) {
      setError('ছবির জন্য ছোট্ট একটি ক্যাপশন লিখুন');
      return;
    }
    onSave(trimmed, date || getTodayISO(), initialImageDataUrl);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="নতুন ছবি যোগ করুন"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2A1518]/55 backdrop-blur-sm sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-[#FFF9F6] border-t sm:border border-[#EED3D6] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Android bottom sheet drag handle */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <span className="w-10 h-1.5 rounded-full bg-[#DFBFC3]" />
        </div>

        <div className="flex items-center justify-between px-5 py-3 border-b border-[#F2DFE1]">
          <h2 className="font-handwriting text-2xl text-[#8F4349]">
            নতুন প্রিয় মুহূর্ত
          </h2>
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
          {/* Polaroid Preview */}
          <div className="mx-auto max-w-[230px] bg-[#FFFCFA] p-2.5 pb-4 rounded-sm border border-[#EED9DB] shadow-md">
            <div className="aspect-square w-full overflow-hidden bg-[#F7E8EB]">
              <img
                src={initialImageDataUrl}
                alt="নির্বাচিত ছবির প্রিভিউ"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="pt-2.5 text-center">
              <button
                type="button"
                onClick={onPickAnother}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9F5256] hover:text-[#7F393D] py-1 px-2 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>অন্য ছবি বাছাই করুন</span>
              </button>
            </div>
          </div>

          {/* Caption Input */}
          <div>
            <label
              htmlFor="photo-caption"
              className="block text-sm font-medium text-[#523539] mb-1.5"
            >
              ছবির ক্যাপশন
            </label>
            <input
              id="photo-caption"
              type="text"
              value={caption}
              onChange={(e) => {
                setCaption(e.target.value);
                if (error) setError('');
              }}
              placeholder="যেমন: পড়ন্ত বিকেলে তোমার হাসি..."
              maxLength={120}
              className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-white border border-[#E6C7CB] text-sm text-[#3A2427] placeholder:text-[#A98A8E] focus:outline-none focus:ring-2 focus:ring-[#C47D7E]/40 focus:border-[#C47D7E]"
              autoFocus
            />
            {error && (
              <p className="mt-1.5 text-xs font-medium text-[#B93E4A]">{error}</p>
            )}
          </div>

          {/* Date Picker */}
          <div>
            <label
              htmlFor="photo-date"
              className="block text-sm font-medium text-[#523539] mb-1.5"
            >
              স্মৃতির তারিখ
            </label>
            <input
              id="photo-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-[46px] px-3.5 py-2 rounded-xl bg-white border border-[#E6C7CB] text-sm text-[#3A2427] focus:outline-none focus:ring-2 focus:ring-[#C47D7E]/40 focus:border-[#C47D7E]"
            />
          </div>

          {/* Actions */}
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
