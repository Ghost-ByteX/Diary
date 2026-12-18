import { useState } from 'react';
import { Check, KeyRound, Lock, Moon, Sun, Unlock, X } from 'lucide-react';
import { useAndroidBackHandler } from '../hooks/useAndroidBackHandler';
import { AppSettings } from '../types/diary';

interface SecuritySettingsSectionProps {
  settings: AppSettings;
  onToggleDarkMode: () => void;
  onSavePin: (newPin: string) => void;
  onDisablePin: () => void;
}

type PinFlowMode = 'idle' | 'set' | 'change' | 'disable';

export function SecuritySettingsSection({
  settings,
  onToggleDarkMode,
  onSavePin,
  onDisablePin,
}: SecuritySettingsSectionProps) {
  const [flowMode, setFlowMode] = useState<PinFlowMode>('idle');
  const [currentPinInput, setCurrentPinInput] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [error, setError] = useState('');

  const resetForm = () => {
    setFlowMode('idle');
    setCurrentPinInput('');
    setNewPinInput('');
    setConfirmPinInput('');
    setError('');
  };

  useAndroidBackHandler(flowMode !== 'idle', resetForm);

  const onlyFourDigits = (value: string) => value.replace(/\D/g, '').slice(0, 4);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (flowMode === 'disable') {
      if (currentPinInput !== settings.pinCode) {
        setError('বর্তমান পিনটি সঠিক নয়');
        return;
      }
      onDisablePin();
      resetForm();
      return;
    }

    if (flowMode === 'change' && currentPinInput !== settings.pinCode) {
      setError('বর্তমান পিনটি সঠিক নয়');
      return;
    }

    if (!/^\d{4}$/.test(newPinInput)) {
      setError('অবশ্যই ৪ সংখ্যার পিন দিন');
      return;
    }

    if (newPinInput !== confirmPinInput) {
      setError('নতুন পিন দুটি মিলছে না');
      return;
    }

    onSavePin(newPinInput);
    resetForm();
  };

  return (
    <section aria-labelledby="settings-security-heading" className="space-y-4">
      <div>
        <h2
          id="settings-security-heading"
          className="font-handwriting text-2xl sm:text-3xl text-[#6D3339] dark:text-[#F4C4C9]"
        >
          থিম ও নিরাপত্তা
        </h2>
        <p className="text-xs sm:text-sm text-[#8C686C] dark:text-[#C7A1A6]">
          রাতের জন্য ডার্ক থিম ও ঐচ্ছিক ৪ সংখ্যার পিন লক
        </p>
      </div>

      <div className="rounded-3xl bg-[#FFFCFA] dark:bg-[#27171B] border border-[#EED6D9] dark:border-[#492B31] p-5 space-y-5 shadow-[0_6px_18px_-8px_rgba(92,48,54,0.12)]">
        {/* Dark Mode Row */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-[#FBE8EC] dark:bg-[#3F2229] flex items-center justify-center text-[#A65D60] dark:text-[#F0B2B7]">
              {settings.darkMode ? (
                <Moon className="w-5 h-5" />
              ) : (
                <Sun className="w-5 h-5" />
              )}
            </span>
            <div>
              <p className="text-sm font-semibold text-[#3A2427] dark:text-[#F7E8EA]">
                রাতের মোড (ডার্ক থিম)
              </p>
              <p className="text-xs text-[#8C686C] dark:text-[#C7A1A6]">
                {settings.darkMode ? 'চালু আছে' : 'বন্ধ আছে'}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.darkMode}
            onClick={onToggleDarkMode}
            className={`min-h-[44px] px-4 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              settings.darkMode
                ? 'rose-gold-gradient text-white'
                : 'bg-[#F6E6E8] text-[#6D3339] hover:bg-[#EED7DB]'
            }`}
          >
            {settings.darkMode ? 'হালকা থিম' : 'ডার্ক থিম'}
          </button>
        </div>

        <div className="h-px bg-[#F2DFE1] dark:bg-[#43272D]" />

        {/* PIN Lock Row */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-[#FBE8EC] dark:bg-[#3F2229] flex items-center justify-center text-[#A65D60] dark:text-[#F0B2B7]">
                {settings.pinEnabled ? (
                  <Lock className="w-5 h-5" />
                ) : (
                  <Unlock className="w-5 h-5" />
                )}
              </span>
              <div>
                <p className="text-sm font-semibold text-[#3A2427] dark:text-[#F7E8EA]">
                  ৪ সংখ্যার পিন লক
                </p>
                <p className="text-xs text-[#8C686C] dark:text-[#C7A1A6]">
                  {settings.pinEnabled
                    ? 'চালু আছে — অ্যাপ খুললে পিন চাইবে'
                    : 'বন্ধ আছে — চাইলে চালু করতে পারেন'}
                </p>
              </div>
            </div>

            {flowMode === 'idle' && (
              <div className="flex items-center gap-2 flex-wrap">
                {!settings.pinEnabled ? (
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setFlowMode('set');
                    }}
                    className="min-h-[44px] px-4 rounded-xl rose-gold-gradient text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>পিন চালু করুন</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setFlowMode('change');
                      }}
                      className="min-h-[44px] px-3.5 rounded-xl border border-[#DFB9BE] dark:border-[#56353D] bg-white dark:bg-[#1E1114] text-xs font-semibold text-[#6D3339] dark:text-[#F2D2D6] cursor-pointer"
                    >
                      পিন বদলান
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setFlowMode('disable');
                      }}
                      className="min-h-[44px] px-3.5 rounded-xl bg-[#FDECEF] dark:bg-[#3F1F25] text-xs font-semibold text-[#A44853] dark:text-[#F0929C] cursor-pointer"
                    >
                      লক বন্ধ করুন
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {flowMode !== 'idle' && (
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl bg-[#FDF4F6] dark:bg-[#1E1114] border border-[#EBC7CC] dark:border-[#4D2E35] p-4 space-y-3 animate-modal-in"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#6D3339] dark:text-[#F4C4C9]">
                  {flowMode === 'set'
                    ? 'নতুন ৪ সংখ্যার পিন সেট করুন'
                    : flowMode === 'change'
                      ? 'পিন পরিবর্তন করুন'
                      : 'পিন লক বন্ধ করতে বর্তমান পিন দিন'}
                </span>
                <button
                  type="button"
                  onClick={resetForm}
                  aria-label="বন্ধ করুন"
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full text-[#785A5E] dark:text-[#CFA9AE] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {(flowMode === 'change' || flowMode === 'disable') && (
                <div>
                  <label
                    htmlFor="current-pin-input"
                    className="block text-xs text-[#523539] dark:text-[#EAD3D6] mb-1"
                  >
                    বর্তমান পিন
                  </label>
                  <input
                    id="current-pin-input"
                    type="password"
                    inputMode="numeric"
                    pattern="\d{4}"
                    maxLength={4}
                    value={currentPinInput}
                    onChange={(e) => {
                      setCurrentPinInput(onlyFourDigits(e.target.value));
                      if (error) setError('');
                    }}
                    placeholder="••••"
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-white dark:bg-[#27171B] border border-[#E6C7CB] dark:border-[#54333A] text-base tracking-[0.4em] text-[#3A2427] dark:text-[#F7E8EA] focus:outline-none focus:ring-2 focus:ring-[#C47D7E]/40"
                  />
                </div>
              )}

              {(flowMode === 'set' || flowMode === 'change') && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="new-pin-input"
                      className="block text-xs text-[#523539] dark:text-[#EAD3D6] mb-1"
                    >
                      নতুন ৪ সংখ্যার পিন
                    </label>
                    <input
                      id="new-pin-input"
                      type="password"
                      inputMode="numeric"
                      pattern="\d{4}"
                      maxLength={4}
                      value={newPinInput}
                      onChange={(e) => {
                        setNewPinInput(onlyFourDigits(e.target.value));
                        if (error) setError('');
                      }}
                      placeholder="••••"
                      className="w-full min-h-[46px] px-3.5 rounded-xl bg-white dark:bg-[#27171B] border border-[#E6C7CB] dark:border-[#54333A] text-base tracking-[0.4em] text-[#3A2427] dark:text-[#F7E8EA] focus:outline-none focus:ring-2 focus:ring-[#C47D7E]/40"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="confirm-pin-input"
                      className="block text-xs text-[#523539] dark:text-[#EAD3D6] mb-1"
                    >
                      পিনটি আবার দিন
                    </label>
                    <input
                      id="confirm-pin-input"
                      type="password"
                      inputMode="numeric"
                      pattern="\d{4}"
                      maxLength={4}
                      value={confirmPinInput}
                      onChange={(e) => {
                        setConfirmPinInput(onlyFourDigits(e.target.value));
                        if (error) setError('');
                      }}
                      placeholder="••••"
                      className="w-full min-h-[46px] px-3.5 rounded-xl bg-white dark:bg-[#27171B] border border-[#E6C7CB] dark:border-[#54333A] text-base tracking-[0.4em] text-[#3A2427] dark:text-[#F7E8EA] focus:outline-none focus:ring-2 focus:ring-[#C47D7E]/40"
                    />
                  </div>
                </div>
              )}

              {error && (
                <p className="text-xs font-medium text-[#B93E4A] dark:text-[#F28B95]">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={resetForm}
                  className="min-h-[44px] px-4 rounded-xl border border-[#E6C7CB] dark:border-[#54333A] bg-white dark:bg-[#2F1B20] text-xs font-medium text-[#5C3D41] dark:text-[#EED9DC] cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-xl rose-gold-gradient text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {flowMode === 'disable' ? 'বন্ধ করুন' : 'সংরক্ষণ করুন'}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
