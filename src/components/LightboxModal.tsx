import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, ImageOff, Trash2, X } from 'lucide-react';
import { DiaryPhoto } from '../types/diary';
import { formatBanglaDate } from '../utils/banglaDate';

interface LightboxModalProps {
  photo: DiaryPhoto | null;
  hasPrev: boolean;
  hasNext: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}

export function LightboxModal({
  photo,
  hasPrev,
  hasNext,
  onClose,
  onPrev,
  onNext,
  onDelete,
  onToggleFavorite,
}: LightboxModalProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setConfirmDelete(false);
    setImgError(false);
  }, [photo?.id]);

  useEffect(() => {
    if (!photo) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && hasPrev) onPrev();
      if (e.key === 'ArrowRight' && hasNext) onNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [photo, hasPrev, hasNext, onClose, onPrev, onNext]);

  if (!photo) return null;

  const isFav = Boolean(photo.isFavorite);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="পূর্ণ পর্দায় ছবি"
      className="fixed inset-0 z-50 flex flex-col bg-[#1F1214]/92 backdrop-blur-md text-[#FFF8F5] animate-modal-in"
    >
      {/* Top Action Bar */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-white/10">
        <span className="text-xs sm:text-sm text-[#F5D6DC] tabular-nums truncate">
          {formatBanglaDate(photo.date)}
          {photo.place?.trim() ? ` · ${photo.place.trim()}` : ''}
        </span>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onToggleFavorite(photo.id)}
            aria-label={isFav ? 'প্রিয় থেকে সরান' : 'প্রিয় করুন'}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <Heart
              className={`w-5 h-5 ${
                isFav ? 'fill-[#FF6B85] text-[#FF6B85]' : 'text-[#FFE6EA]'
              }`}
            />
          </button>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full bg-white/10 hover:bg-[#C94B57]/80 text-xs font-medium text-[#FFE6EA] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-4 h-4" />
              <span>মুছে ফেলুন</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 bg-[#3A1B20] border border-[#E28A93]/40 rounded-full p-1">
              <span className="text-xs text-[#FFD6DC] px-2 whitespace-nowrap">
                নিশ্চিত?
              </span>
              <button
                type="button"
                onClick={() => onDelete(photo.id)}
                className="min-h-[36px] px-3 rounded-full bg-[#C94B57] hover:bg-[#B23A46] text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                হ্যাঁ, মুছুন
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="min-h-[36px] px-3 rounded-full bg-white/10 hover:bg-white/20 text-xs text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                বাতিল
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Photo Viewport */}
      <div
        className="relative flex-1 flex items-center justify-center p-4 sm:p-8 overflow-hidden"
        onClick={onClose}
      >
        {hasPrev && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPrev();
            }}
            aria-label="আগের ছবি"
            className="absolute left-3 sm:left-6 z-10 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-black/45 hover:bg-black/70 text-white border border-white/15 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        <div
          className="relative max-w-2xl w-full flex flex-col items-center"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="w-full max-h-[72vh] bg-[#FFFCFA] dark:bg-[#2B181D] p-3 pb-4 rounded-sm shadow-2xl border border-[#F0DCDE] dark:border-[#4F3037]">
            {!imgError && photo.src ? (
              <img
                src={photo.src}
                alt={photo.caption || 'প্রিয় মুহূর্ত'}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full max-h-[56vh] object-contain mx-auto bg-[#F9ECEE] dark:bg-[#3A2228]"
              />
            ) : (
              <div className="w-full h-64 flex flex-col items-center justify-center gap-2 bg-[#FBE8EC] dark:bg-[#3A2228] text-[#785A5E] dark:text-[#DFB6BC]">
                <ImageOff className="w-8 h-8" />
                <span className="text-sm">ছবি লোড করা যায়নি</span>
              </div>
            )}

            <div className="pt-3 px-1 text-center space-y-1">
              <p className="font-handwriting text-xl sm:text-2xl text-[#3A2427] dark:text-[#F7E8EA] leading-relaxed">
                {photo.caption || 'আমাদের একটি প্রিয় মুহূর্ত'}
              </p>
              {photo.place?.trim() && (
                <p className="text-xs text-[#785A5E] dark:text-[#C7A1A6]">
                  স্থান: {photo.place.trim()}
                </p>
              )}
            </div>
          </div>
        </div>

        {hasNext && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNext();
            }}
            aria-label="পরের ছবি"
            className="absolute right-3 sm:right-6 z-10 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-black/45 hover:bg-black/70 text-white border border-white/15 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>
    </div>
  );
}
