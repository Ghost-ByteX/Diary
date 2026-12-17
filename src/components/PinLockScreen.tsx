import { useEffect, useState } from 'react';
import { Delete, Heart, Lock } from 'lucide-react';
import { toBanglaDigits } from '../utils/banglaDate';

interface PinLockScreenProps {
  expectedPin: string;
  onUnlock: () => void;
}

const KEYPAD_DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export function PinLockScreen({ expectedPin, onUnlock }: PinLockScreenProps) {
  const [entered, setEntered] = useState('');
  const [error, setError] = useState('');

  const handleDigit = (digit: string) => {
    if (entered.length >= 4) return;
    const next = entered + digit;
    setError('');
    setEntered(next);

    if (next.length === 4) {
      if (next === expectedPin) {
        onUnlock();
      } else {
        setError('ভুল পিন দিয়েছেন, আবার চেষ্টা করুন');
        window.setTimeout(() => {
          setEntered('');
        }, 380);
      }
    }
  };

  const handleBackspace = () => {
    setError('');
    setEntered((prev) => prev.slice(0, -1));
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div className="min-h-screen diary-canvas flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-xs bg-[#FFFDFB]/95 dark:bg-[#27171B]/95 border border-[#EED3D6] dark:border-[#4D2E35] rounded-3xl p-6 shadow-xl text-center space-y-6 animate-modal-in">
        <div className="space-y-2">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#FBE8EC] dark:bg-[#3F2229] flex items-center justify-center text-[#A65D60] dark:text-[#F0B2B7]">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-brand-title font-bold text-4xl text-[#8F4349] dark:text-[#F4C4C9]">
            Dear You
          </h1>
          <p className="text-xs text-[#785A5E] dark:text-[#C7A1A6]">
            খুলতে আপনার ৪ সংখ্যার পিন দিন
          </p>
        </div>

        {/* 4 PIN Dot Indicators */}
        <div className="flex items-center justify-center gap-4" aria-label="পিনের ঘর">
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < entered.length;
            return (
              <span
                key={idx}
                className={`w-4 h-4 rounded-full border transition-all duration-150 ${
                  filled
                    ? 'bg-[#B86E71] border-[#B86E71] scale-110'
                    : 'bg-transparent border-[#D5AEB4] dark:border-[#6A434B]'
                }`}
              />
            );
          })}
        </div>

        <div className="min-h-[20px]">
          {error && (
            <p
              role="alert"
              className="text-xs font-medium text-[#B93E4A] dark:text-[#F28B95]"
            >
              {error}
            </p>
          )}
        </div>

        {/* Bangla Numeric Keypad */}
        <div className="grid grid-cols-3 gap-3">
          {KEYPAD_DIGITS.map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleDigit(digit)}
              className="min-h-[54px] rounded-2xl bg-[#FFF6F8] dark:bg-[#341E24] hover:bg-[#FBE4E9] dark:hover:bg-[#44262E] active:scale-95 border border-[#EED3D6] dark:border-[#513138] text-xl font-semibold text-[#4B3135] dark:text-[#F7E8EA] transition-all cursor-pointer tabular-nums"
            >
              {toBanglaDigits(digit)}
            </button>
          ))}

          <div className="min-h-[54px] flex items-center justify-center text-[#C47D7E]">
            <Heart className="w-5 h-5 fill-current opacity-60" />
          </div>

          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="min-h-[54px] rounded-2xl bg-[#FFF6F8] dark:bg-[#341E24] hover:bg-[#FBE4E9] dark:hover:bg-[#44262E] active:scale-95 border border-[#EED3D6] dark:border-[#513138] text-xl font-semibold text-[#4B3135] dark:text-[#F7E8EA] transition-all cursor-pointer tabular-nums"
          >
            {toBanglaDigits('0')}
          </button>

          <button
            type="button"
            onClick={handleBackspace}
            aria-label="মুছুন"
            className="min-h-[54px] rounded-2xl bg-[#FAF0E8] dark:bg-[#2F1B20] hover:bg-[#F3DFD6] dark:hover:bg-[#3E242B] active:scale-95 border border-[#EED3D6] dark:border-[#513138] flex items-center justify-center text-[#785A5E] dark:text-[#CFA9AE] transition-all cursor-pointer"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>

        <p className="text-[11px] text-[#8C686C] dark:text-[#B58F94]">
          আপনার কোনো ছবি বা নোট কখনো মুছে যাবে না
        </p>
      </div>
    </div>
  );
}
