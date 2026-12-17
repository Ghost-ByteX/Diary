import { useState } from 'react';
import { Heart, ImageOff } from 'lucide-react';
import { DiaryPhoto } from '../types/diary';
import { formatBanglaDate } from '../utils/banglaDate';

interface PolaroidCardProps {
  photo: DiaryPhoto;
  index: number;
  onSelect: (photo: DiaryPhoto) => void;
  onToggleFavorite: (id: string) => void;
}

const TILT_CLASSES = [
  '-rotate-2',
  'rotate-2',
  '-rotate-1',
  'rotate-1',
];

const TAPE_TILT_CLASSES = [
  '-rotate-3',
  'rotate-2',
  'rotate-3',
  '-rotate-2',
];

export function PolaroidCard({
  photo,
  index,
  onSelect,
  onToggleFavorite,
}: PolaroidCardProps) {
  const [imgError, setImgError] = useState(false);
  const tiltClass = TILT_CLASSES[index % TILT_CLASSES.length];
  const tapeTiltClass = TAPE_TILT_CLASSES[index % TAPE_TILT_CLASSES.length];
  const isFav = Boolean(photo.isFavorite);

  return (
    <div
      className={`group relative w-full bg-[#FFFCFA] dark:bg-[#2B181D] p-3 pb-5 rounded-sm border border-[#EED9DB] dark:border-[#4F3037] shadow-[0_8px_22px_-6px_rgba(92,48,54,0.16)] dark:shadow-[0_10px_24px_-6px_rgba(0,0,0,0.45)] hover:shadow-[0_14px_28px_-6px_rgba(92,48,54,0.22)] transition-all duration-200 ease-out ${tiltClass} hover:rotate-0 hover:-translate-y-1`}
    >
      {/* Translucent Washi Tape on top */}
      <span
        aria-hidden="true"
        className={`washi-tape pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 w-20 h-5 rounded-[2px] border border-white/40 dark:border-white/15 z-10 ${tapeTiltClass}`}
      />

      {/* Favorite Heart Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite(photo.id);
        }}
        aria-label={isFav ? 'প্রিয় থেকে সরান' : 'প্রিয় ছবি হিসেবে চিহ্নিত করুন'}
        aria-pressed={isFav}
        className="absolute top-4 right-4 z-20 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-white/85 dark:bg-[#221216]/80 backdrop-blur-sm border border-[#EED6D9]/80 dark:border-[#5D3840] shadow-sm hover:scale-105 active:scale-95 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C47D7E]"
      >
        <Heart
          className={`w-5 h-5 transition-colors ${
            isFav
              ? 'fill-[#D9536A] text-[#D9536A]'
              : 'text-[#8C686C] dark:text-[#D5B2B7]'
          }`}
        />
      </button>

      <button
        type="button"
        onClick={() => onSelect(photo)}
        className="w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C47D7E] rounded-sm cursor-pointer active:scale-[0.99] transition-transform"
        aria-label={`ছবি দেখুন: ${photo.caption || 'প্রিয় মুহূর্ত'}`}
      >
        {/* Square Photo Frame */}
        <div className="relative aspect-square w-full overflow-hidden bg-[#F7E8EB] dark:bg-[#3A2228] border border-[#F0DCDE] dark:border-[#4D2E35]">
          {!imgError && photo.src ? (
            <img
              src={photo.src}
              alt={photo.caption || 'প্রিয় মুহূর্তের ছবি'}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#FBE8EC] to-[#F3D5DC] dark:from-[#3A2127] dark:to-[#4A2B32] text-[#8E5B61] dark:text-[#DFB6BC] p-4 text-center">
              <ImageOff className="w-7 h-7 opacity-70" />
              <span className="text-xs font-medium">{photo.caption || 'ছবি পাওয়া যায়নি'}</span>
            </div>
          )}
        </div>

        {/* Handwritten Caption, Date & Place */}
        <div className="pt-3.5 px-1 space-y-1">
          <p className="font-handwriting text-lg leading-snug text-[#3A2427] dark:text-[#F7E8EA] line-clamp-2">
            {photo.caption || 'আমাদের একটি প্রিয় মুহূর্ত'}
          </p>
          <p className="text-xs text-[#8C686C] dark:text-[#C7A1A6] tabular-nums">
            {formatBanglaDate(photo.date)}
            {photo.place?.trim() ? ` · ${photo.place.trim()}` : ''}
          </p>
        </div>
      </button>
    </div>
  );
}
