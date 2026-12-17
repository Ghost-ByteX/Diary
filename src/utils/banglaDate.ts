const BANGLA_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

const BANGLA_MONTHS = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
];

const BANGLA_WEEKDAYS = [
  'রবিবার',
  'সোমবার',
  'মঙ্গলবার',
  'বুধবার',
  'বৃহস্পতিবার',
  'শুক্রবার',
  'শনিবার',
];

export function toBanglaDigits(input: string | number): string {
  return String(input).replace(/\d/g, (digit) => BANGLA_DIGITS[Number(digit)] ?? digit);
}

export function getTodayISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseISODateLocal(dateStr: string): Date | null {
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!isoMatch) return null;
  const year = Number(isoMatch[1]);
  const monthIdx = Number(isoMatch[2]) - 1;
  const day = Number(isoMatch[3]);
  return new Date(year, monthIdx, day);
}

export function getDaysBetweenISO(startISO: string, endISO: string): number {
  const start = parseISODateLocal(startISO);
  const end = parseISODateLocal(endISO);
  if (!start || !end) return 0;
  const msPerDay = 86_400_000;
  return Math.round((end.getTime() - start.getTime()) / msPerDay);
}

export function getSpecialDayRemaining(
  dateStr: string,
  isYearly: boolean,
): { daysRemaining: number; nextDateISO: string } {
  const target = parseISODateLocal(dateStr);
  const todayStr = getTodayISO();
  const today = parseISODateLocal(todayStr) ?? new Date();

  if (!target) {
    return { daysRemaining: 0, nextDateISO: todayStr };
  }

  if (!isYearly) {
    const msPerDay = 86_400_000;
    const days = Math.round((target.getTime() - today.getTime()) / msPerDay);
    return { daysRemaining: days, nextDateISO: dateStr };
  }

  const month = target.getMonth();
  const day = target.getDate();

  const buildSafeYearDate = (year: number): Date => {
    const candidate = new Date(year, month, day);
    // Handle Feb 29 on non-leap years -> Feb 28
    if (month === 1 && day === 29 && candidate.getMonth() !== 1) {
      return new Date(year, 1, 28);
    }
    return candidate;
  };

  let next = buildSafeYearDate(today.getFullYear());
  if (next.getTime() < today.getTime()) {
    next = buildSafeYearDate(today.getFullYear() + 1);
  }

  const msPerDay = 86_400_000;
  const days = Math.round((next.getTime() - today.getTime()) / msPerDay);
  const nextISO = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`;
  return { daysRemaining: days, nextDateISO: nextISO };
}

export function formatBanglaDate(dateStr: string, includeWeekday = false): string {
  if (!dateStr) return '';

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const monthIdx = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    const monthName = BANGLA_MONTHS[monthIdx] ?? '';
    const base = `${toBanglaDigits(day)} ${monthName} ${toBanglaDigits(year)}`;

    if (includeWeekday) {
      const d = new Date(year, monthIdx, day);
      const weekday = BANGLA_WEEKDAYS[d.getDay()] ?? '';
      return weekday ? `${weekday}, ${base}` : base;
    }
    return base;
  }

  return toBanglaDigits(dateStr);
}

export function formatBanglaTime(timestamp: number): string {
  if (!Number.isFinite(timestamp) || timestamp <= 0) return '';
  const d = new Date(timestamp);
  const h24 = d.getHours();
  const min = String(d.getMinutes()).padStart(2, '0');
  let period = 'রাত';
  if (h24 >= 4 && h24 < 6) period = 'ভোর';
  else if (h24 >= 6 && h24 < 12) period = 'সকাল';
  else if (h24 >= 12 && h24 < 15) period = 'দুপুর';
  else if (h24 >= 15 && h24 < 18) period = 'বিকাল';
  else if (h24 >= 18 && h24 < 20) period = 'সন্ধ্যা';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${period} ${toBanglaDigits(h12)}:${toBanglaDigits(min)}`;
}
