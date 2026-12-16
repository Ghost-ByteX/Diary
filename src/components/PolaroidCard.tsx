import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { DiaryPhoto } from '../types/diary';
import { formatBanglaDate } from '../utils/banglaDate';

interface PolaroidCardProps {
  photo: DiaryPhoto;
  index: number;
  onSelect: (photo: DiaryPhoto) => void;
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

export function PolaroidCard({ photo, index, onSelect }: PolaroidCardProps) {
  const [imgError, setImgError] = useState(false);
  const tiltClass = TILT_CLASSES[index % TILT_CLASSES.length];
  const tapeTiltClass = TAPE_TILT_CLASSES[index % TAPE_TILT_CLASSES.length];

  return (
    <button
      type="button"
      onClick={() => onSelect(photo)}
      className={`group relative w-full text-left bg-[#FFFCFA] p-3 pb-5 rounded-sm border border-[#EED9DB] shadow-[0_8px_22px_-6px_rgba(92,48,54,0.16)] hover:shadow-[0_14px_28px_-6px_rgba(92,48,54,0.22)] transition-all duration-200 ease-out ${tiltClass} hover:rotate-0 hover:-translate-y-1 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C47D7E] cursor-pointer`}
      aria-label={`ছবি দেখুন: ${photo.caption || 'প্রিয় মুহূর্ত'}`}
    >
      {/* Translucent Washi Tape on top */}
      <span
        aria-hidden="true"
        className={`washi-tape pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 w-20 h-5 rounded-[2px] border border-white/40 z-10 ${tapeTiltClass}`}
      />

      {/* Square Photo Frame */}
      <div className="relative aspect-square w-full overflow-hidden bg-[#F7E8EB] border border-[#F0DCDE]">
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
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#FBE8EC] to-[#F3D5DC] text-[#8E5B61] p-4 text-center">
            <ImageOff className="w-7 h-7 opacity-70" />
            <span className="text-xs font-medium">{photo.caption || 'ছবি পাওয়া যায়নি'}</span>
          </div>
        )}
      </div>

      {/* Handwritten Caption & Date */}
      <div className="pt-3.5 px-1 space-y-1">
        <p className="font-handwriting text-lg leading-snug text-[#3A2427] line-clamp-2">
          {photo.caption || 'আমাদের একটি প্রিয় মুহূর্ত'}
        </p>
        <p className="text-xs text-[#8C686C] tabular-nums">
          {formatBanglaDate(photo.date)}
        </p>
      </div>
    </button>
  );
}
