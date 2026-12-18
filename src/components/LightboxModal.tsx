import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Heart,
  ImageOff,
  Trash2,
  X,
} from 'lucide-react';
import { useAndroidBackHandler } from '../hooks/useAndroidBackHandler';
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

const MIN_SCALE = 1;
const MAX_SCALE = 4;
const DOUBLE_TAP_SCALE = 2.4;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function getTouchDistance(t1: React.Touch, t2: React.Touch): number {
  return Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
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
  const [controlsVisible, setControlsVisible] = useState(true);
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [swipeOffsetX, setSwipeOffsetX] = useState(0);
  const [isInteracting, setIsInteracting] = useState(false);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const singleTapTimerRef = useRef<number | null>(null);
  const lastTapTimeRef = useRef(0);
  const lastTouchEndTimeRef = useRef(0);

  const gestureRef = useRef<{
    type: 'none' | 'pinch' | 'pan' | 'swipe';
    startX: number;
    startY: number;
    startPanX: number;
    startPanY: number;
    startTime: number;
    hasMoved: boolean;
    pinchStartDist: number;
    pinchStartScale: number;
    lastDx: number;
    lastDy: number;
  }>({
    type: 'none',
    startX: 0,
    startY: 0,
    startPanX: 0,
    startPanY: 0,
    startTime: 0,
    hasMoved: false,
    pinchStartDist: 0,
    pinchStartScale: 1,
    lastDx: 0,
    lastDy: 0,
  });

  const mouseDragRef = useRef<{
    dragging: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    startPanX: number;
    startPanY: number;
  }>({
    dragging: false,
    moved: false,
    startX: 0,
    startY: 0,
    startPanX: 0,
    startPanY: 0,
  });

  const clampPan = (x: number, y: number, targetScale: number) => {
    const rect = viewportRef.current?.getBoundingClientRect();
    if (!rect || targetScale <= 1.02) {
      return { x: 0, y: 0 };
    }
    const maxX = ((targetScale - 1) * rect.width) / 2;
    const maxY = ((targetScale - 1) * rect.height) / 2;
    return {
      x: clamp(x, -maxX, maxX),
      y: clamp(y, -maxY, maxY),
    };
  };

  const resetZoom = () => {
    setScale(1);
    setPan({ x: 0, y: 0 });
    setSwipeOffsetX(0);
  };

  useEffect(() => {
    setConfirmDelete(false);
    setImgError(false);
    setControlsVisible(true);
    resetZoom();
    if (singleTapTimerRef.current) {
      window.clearTimeout(singleTapTimerRef.current);
      singleTapTimerRef.current = null;
    }
  }, [photo?.id]);

  useEffect(() => {
    return () => {
      if (singleTapTimerRef.current) {
        window.clearTimeout(singleTapTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!photo) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (confirmDelete) {
          setConfirmDelete(false);
        } else {
          onClose();
        }
      }
      if (e.key === 'ArrowLeft' && hasPrev && scale <= 1.02) onPrev();
      if (e.key === 'ArrowRight' && hasNext && scale <= 1.02) onNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [photo, confirmDelete, hasPrev, hasNext, scale, onClose, onPrev, onNext]);

  useAndroidBackHandler(Boolean(photo), () => {
    if (confirmDelete) {
      setConfirmDelete(false);
    } else {
      onClose();
    }
  });

  if (!photo) return null;

  const isFav = Boolean(photo.isFavorite);
  const isZoomed = scale > 1.02;

  const toggleDoubleTapZoomAt = (clientX: number, clientY: number) => {
    if (scale > 1.05) {
      resetZoom();
      return;
    }
    const rect = viewportRef.current?.getBoundingClientRect();
    const targetScale = DOUBLE_TAP_SCALE;
    if (rect) {
      const offsetX = clientX - (rect.left + rect.width / 2);
      const offsetY = clientY - (rect.top + rect.height / 2);
      const nextPan = clampPan(
        -offsetX * (targetScale - 1) * 0.65,
        -offsetY * (targetScale - 1) * 0.65,
        targetScale,
      );
      setPan(nextPan);
    }
    setScale(targetScale);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (confirmDelete) return;
    setIsInteracting(true);

    if (e.touches.length === 2) {
      if (singleTapTimerRef.current) {
        window.clearTimeout(singleTapTimerRef.current);
        singleTapTimerRef.current = null;
      }
      gestureRef.current = {
        ...gestureRef.current,
        type: 'pinch',
        hasMoved: true,
        pinchStartDist: getTouchDistance(e.touches[0], e.touches[1]) || 1,
        pinchStartScale: scale,
      };
      setSwipeOffsetX(0);
      return;
    }

    if (e.touches.length === 1) {
      const t = e.touches[0];
      gestureRef.current = {
        type: scale > 1.02 ? 'pan' : 'swipe',
        startX: t.clientX,
        startY: t.clientY,
        startPanX: pan.x,
        startPanY: pan.y,
        startTime: Date.now(),
        hasMoved: false,
        pinchStartDist: 0,
        pinchStartScale: scale,
        lastDx: 0,
        lastDy: 0,
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (confirmDelete) return;

    if (e.touches.length === 2 && gestureRef.current.type === 'pinch') {
      const dist = getTouchDistance(e.touches[0], e.touches[1]);
      const ratio = dist / (gestureRef.current.pinchStartDist || 1);
      const nextScale = clamp(
        gestureRef.current.pinchStartScale * ratio,
        MIN_SCALE,
        MAX_SCALE,
      );
      setScale(nextScale);
      setPan((prev) => clampPan(prev.x, prev.y, nextScale));
      return;
    }

    if (e.touches.length === 1) {
      const t = e.touches[0];
      const dx = t.clientX - gestureRef.current.startX;
      const dy = t.clientY - gestureRef.current.startY;
      gestureRef.current.lastDx = dx;
      gestureRef.current.lastDy = dy;

      if (Math.hypot(dx, dy) > 8) {
        gestureRef.current.hasMoved = true;
      }

      if (gestureRef.current.type === 'pan' || scale > 1.02) {
        setPan(
          clampPan(
            gestureRef.current.startPanX + dx,
            gestureRef.current.startPanY + dy,
            scale,
          ),
        );
      } else if (
        gestureRef.current.type === 'swipe' &&
        Math.abs(dx) > Math.abs(dy)
      ) {
        setSwipeOffsetX(dx * 0.35);
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    lastTouchEndTimeRef.current = Date.now();

    if (e.touches.length === 1 && gestureRef.current.type === 'pinch') {
      const t = e.touches[0];
      gestureRef.current = {
        ...gestureRef.current,
        type: scale > 1.02 ? 'pan' : 'none',
        startX: t.clientX,
        startY: t.clientY,
        startPanX: pan.x,
        startPanY: pan.y,
        hasMoved: true,
      };
      return;
    }

    if (e.touches.length > 0) return;

    setIsInteracting(false);
    const { type, hasMoved, startTime, lastDx, lastDy, startX, startY } =
      gestureRef.current;

    if (type === 'pinch') {
      if (scale < 1.08) {
        resetZoom();
      }
      gestureRef.current.type = 'none';
      return;
    }

    if (type === 'swipe' && scale <= 1.02) {
      if (Math.abs(lastDx) > 52 && Math.abs(lastDx) > Math.abs(lastDy) * 1.15) {
        setSwipeOffsetX(0);
        gestureRef.current.type = 'none';
        if (lastDx < 0 && hasNext) {
          onNext();
          return;
        }
        if (lastDx > 0 && hasPrev) {
          onPrev();
          return;
        }
      }
      setSwipeOffsetX(0);
    }

    // Handle single tap / double tap when finger didn't drag
    if (!hasMoved && Date.now() - startTime < 280) {
      const now = Date.now();
      if (now - lastTapTimeRef.current < 260) {
        if (singleTapTimerRef.current) {
          window.clearTimeout(singleTapTimerRef.current);
          singleTapTimerRef.current = null;
        }
        lastTapTimeRef.current = 0;
        toggleDoubleTapZoomAt(startX, startY);
      } else {
        lastTapTimeRef.current = now;
        singleTapTimerRef.current = window.setTimeout(() => {
          setControlsVisible((v) => !v);
          singleTapTimerRef.current = null;
        }, 250);
      }
    }

    gestureRef.current.type = 'none';
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (Date.now() - lastTouchEndTimeRef.current < 500) return;
    if (scale <= 1.02) {
      mouseDragRef.current.moved = false;
      return;
    }
    mouseDragRef.current = {
      dragging: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      startPanX: pan.x,
      startPanY: pan.y,
    };
    setIsInteracting(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!mouseDragRef.current.dragging) return;
    const dx = e.clientX - mouseDragRef.current.startX;
    const dy = e.clientY - mouseDragRef.current.startY;
    if (Math.hypot(dx, dy) > 5) {
      mouseDragRef.current.moved = true;
    }
    setPan(
      clampPan(
        mouseDragRef.current.startPanX + dx,
        mouseDragRef.current.startPanY + dy,
        scale,
      ),
    );
  };

  const handleMouseUp = () => {
    if (mouseDragRef.current.dragging) {
      mouseDragRef.current.dragging = false;
      setIsInteracting(false);
    }
  };

  const handleViewportClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (Date.now() - lastTouchEndTimeRef.current < 500) return;
    if (mouseDragRef.current.moved) {
      mouseDragRef.current.moved = false;
      return;
    }

    const now = Date.now();
    if (e.detail >= 2) {
      if (singleTapTimerRef.current) {
        window.clearTimeout(singleTapTimerRef.current);
        singleTapTimerRef.current = null;
      }
      toggleDoubleTapZoomAt(e.clientX, e.clientY);
      return;
    }

    if (now - lastTapTimeRef.current < 240) {
      if (singleTapTimerRef.current) {
        window.clearTimeout(singleTapTimerRef.current);
        singleTapTimerRef.current = null;
      }
      lastTapTimeRef.current = 0;
      toggleDoubleTapZoomAt(e.clientX, e.clientY);
    } else {
      lastTapTimeRef.current = now;
      singleTapTimerRef.current = window.setTimeout(() => {
        setControlsVisible((v) => !v);
        singleTapTimerRef.current = null;
      }, 220);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="পূর্ণ পর্দায় ছবি"
      className="fixed inset-0 z-50 bg-[#140A0C] text-[#FFF8F5] overflow-hidden select-none animate-modal-in"
    >
      {/* Full-screen Photo Canvas */}
      <div
        ref={viewportRef}
        className={`relative w-full h-full flex items-center justify-center touch-none overflow-hidden ${
          isZoomed ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
        }`}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClick={handleViewportClick}
      >
        {!imgError && photo.src ? (
          <img
            src={photo.src}
            alt={photo.caption || 'প্রিয় মুহূর্ত'}
            referrerPolicy="no-referrer"
            draggable={false}
            onError={() => setImgError(true)}
            style={{
              transform: `translate3d(${pan.x + swipeOffsetX}px, ${pan.y}px, 0) scale(${scale})`,
            }}
            className={`w-full h-full max-w-full max-h-full object-contain will-change-transform ${
              isInteracting ? '' : 'transition-transform duration-200 ease-out'
            }`}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-[#DFB6BC] px-6 text-center">
            <ImageOff className="w-10 h-10" />
            <span className="text-sm">ছবি লোড করা যায়নি</span>
          </div>
        )}
      </div>

      {/* Top Action Bar with status-bar safe padding */}
      <div
        className={`absolute top-0 inset-x-0 z-20 flex items-center justify-between gap-2 px-4 sm:px-6 pt-[max(1rem,calc(env(safe-area-inset-top,0px)+0.75rem))] pb-6 bg-gradient-to-b from-[#140A0C]/90 via-[#140A0C]/55 to-transparent transition-opacity duration-200 ${
          controlsVisible
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <span className="text-xs sm:text-sm font-medium text-[#F5D6DC] tabular-nums truncate pr-2">
          {formatBanglaDate(photo.date)}
          {photo.place?.trim() ? ` · ${photo.place.trim()}` : ''}
        </span>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onToggleFavorite(photo.id)}
            aria-label={isFav ? 'প্রিয় থেকে সরান' : 'প্রিয় করুন'}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-black/45 hover:bg-black/65 border border-white/15 text-white backdrop-blur-xs transition-colors cursor-pointer"
          >
            <Heart
              className={`w-5 h-5 ${
                isFav ? 'fill-[#FF6B85] text-[#FF6B85]' : 'text-[#FFE6EA]'
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            aria-label="ছবিটি মুছে ফেলুন"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-black/45 hover:bg-[#C94B57]/85 border border-white/15 text-[#FFE6EA] backdrop-blur-xs transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-black/45 hover:bg-black/65 border border-white/15 text-white backdrop-blur-xs transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Left / Right Navigation Arrows fully inside viewport */}
      {hasPrev && !isZoomed && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPrev();
          }}
          aria-label="আগের ছবি"
          className={`absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-black/50 hover:bg-black/75 text-white border border-white/20 backdrop-blur-xs transition-all cursor-pointer ${
            controlsVisible
              ? 'opacity-100 pointer-events-auto'
              : 'opacity-0 pointer-events-none'
          }`}
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}

      {hasNext && !isZoomed && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onNext();
          }}
          aria-label="পরের ছবি"
          className={`absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-black/50 hover:bg-black/75 text-white border border-white/20 backdrop-blur-xs transition-all cursor-pointer ${
            controlsVisible
              ? 'opacity-100 pointer-events-auto'
              : 'opacity-0 pointer-events-none'
          }`}
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}

      {/* Bottom Caption Bar */}
      <div
        className={`absolute bottom-0 inset-x-0 z-20 px-5 sm:px-8 pt-10 pb-[max(1rem,calc(env(safe-area-inset-bottom,0px)+0.75rem))] bg-gradient-to-t from-[#140A0C]/92 via-[#140A0C]/65 to-transparent text-center transition-opacity duration-200 ${
          controlsVisible
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <p className="font-handwriting text-2xl sm:text-[1.75rem] text-[#FFF8F5] leading-relaxed max-w-2xl mx-auto">
          {photo.caption || 'আমাদের একটি প্রিয় মুহূর্ত'}
        </p>
      </div>

      {/* Delete Confirmation Modal in Bangla */}
      {confirmDelete && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="lightbox-delete-title"
          className="absolute inset-0 z-30 flex items-center justify-center bg-black/70 backdrop-blur-xs p-5 animate-modal-in"
          onClick={() => setConfirmDelete(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-[#FFFDFB] dark:bg-[#27171B] border border-[#EED3D6] dark:border-[#533239] p-5 text-[#3A2427] dark:text-[#F7E8EA] shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 text-[#8F4349] dark:text-[#F4C4C9]">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h3
                id="lightbox-delete-title"
                className="font-handwriting text-2xl leading-snug"
              >
                ছবিটি মুছে ফেলবেন?
              </h3>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed text-[#5C3D41] dark:text-[#DFC9CC]">
              এই প্রিয় মুহূর্তটি আপনার ডায়েরি থেকে স্থায়ীভাবে মুছে ফেলা হবে।
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="flex-1 min-h-[44px] px-3 rounded-xl border border-[#E6C7CB] dark:border-[#54333A] bg-white dark:bg-[#2F1B20] text-xs sm:text-sm font-medium text-[#5C3D41] dark:text-[#EED9DC] cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={() => onDelete(photo.id)}
                className="flex-1 min-h-[44px] px-3 rounded-xl bg-[#C94B57] hover:bg-[#B23A46] text-xs sm:text-sm font-semibold text-white cursor-pointer"
              >
                হ্যাঁ, মুছুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
