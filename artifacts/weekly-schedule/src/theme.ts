import type { Category, DayId } from './types';

export const colors = {
  ink: '#1E3A5F',
  blue: '#5B8DEF',
  bg: '#F4F6FB',
  surface: '#FFFFFF',
  text: '#1F2937',
  text2: '#6B7280',
  line: '#E5E7EB',
  lineStrong: '#D1D5DB',
  inkSoft: '#EEF2FF',
  onInkSoft: '#C7D2FE',
  danger: '#DC2626',
  success: '#059669',
  now: '#EF4444',
};

const stack = (name: string) => `${name}, Tahoma, "Segoe UI", sans-serif`;

/** One font file per weight: the weight comes from the file, never from fontWeight. */
export const fonts = {
  regular: stack('Vazirmatn_400Regular'),
  medium: stack('Vazirmatn_500Medium'),
  bold: stack('Vazirmatn_700Bold'),
  black: stack('Vazirmatn_800ExtraBold'),
};

/** iOS safe-area insets (CSS env()), valid on web only. */
export const safeTop = 'env(safe-area-inset-top)' as unknown as number;
export const safeBottom = 'env(safe-area-inset-bottom)' as unknown as number;

export const DESKTOP_MIN_WIDTH = 900;
export const MOBILE_MAX_WIDTH = 560;

export const CATEGORIES: Record<Category, { label: string; color: string }> = {
  sleep: { label: 'خواب', color: '#6366F1' },
  study: { label: 'درس', color: '#D97706' },
  hack: { label: 'هک', color: '#0D9488' },
  read: { label: 'کتابخوانی', color: '#8B5CF6' },
  family: { label: 'خانواده', color: '#F97316' },
  game: { label: 'بازی', color: '#22C55E' },
  media: { label: 'فیلم و سریال', color: '#EC4899' },
  class: { label: 'کلاس', color: '#EAB308' },
  sport: { label: 'ورزش', color: '#06B6D4' },
  free: { label: 'وقت آزاد', color: '#94A3B8' },
  chore: { label: 'کارهای خانه', color: '#A16207' },
  other: { label: 'سایر', color: '#94A3B8' },
};

export const CATEGORY_ORDER: Category[] = [
  'hack',
  'study',
  'class',
  'read',
  'sleep',
  'family',
  'game',
  'media',
  'sport',
  'free',
  'chore',
  'other',
];

export const DAYS: { id: DayId; name: string; short: string }[] = [
  { id: 'sat', name: 'شنبه', short: 'ش' },
  { id: 'sun', name: 'یکشنبه', short: 'ی' },
  { id: 'mon', name: 'دوشنبه', short: 'د' },
  { id: 'tue', name: 'سه‌شنبه', short: 'س' },
  { id: 'wed', name: 'چهارشنبه', short: 'چ' },
  { id: 'thu', name: 'پنجشنبه', short: 'پ' },
  { id: 'fri', name: 'جمعه', short: 'ج' },
];

/** Index of today in the Saturday-first week (JS: Sunday = 0 ... Saturday = 6). */
export function todayIndex(): number {
  return (new Date().getDay() + 1) % 7;
}
