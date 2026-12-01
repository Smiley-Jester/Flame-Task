import { createDefaultWeek } from '../data/defaultWeek';
import type { Block, Category, Day, DayId, Week } from '../types';

export const STORAGE_KEY = 'weekly-schedule:v1';

export const DAY_IDS: DayId[] = ['sat', 'sun', 'mon', 'tue', 'wed', 'thu', 'fri'];

export const CATEGORY_IDS: Category[] = [
  'sleep',
  'study',
  'hack',
  'read',
  'family',
  'game',
  'media',
  'class',
  'sport',
  'free',
  'chore',
  'other',
];

export type ValidationResult = { ok: true; week: Week } | { ok: false; reason: string };

const fail = (reason: string): ValidationResult => ({ ok: false, reason });

const isMinute = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < 1440;

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/**
 * Validates untrusted data (imported file or storage) and returns a clean,
 * canonical Week (days in fixed order). Nothing is replaced unless this passes.
 * Failure reasons are Persian because they are shown to the user.
 */
export function validateWeek(data: unknown): ValidationResult {
  if (!isRecord(data)) return fail('ساختار فایل درست نیست.');
  if (data.version !== 1) return fail('نسخهٔ فایل پشتیبانی نمی‌شود.');
  if (!Array.isArray(data.days) || data.days.length !== 7) {
    return fail('فایل باید دقیقاً اطلاعات هفت روز را داشته باشد.');
  }

  const byId = new Map<DayId, Day>();
  const seenBlockIds = new Set<string>();

  for (const rawDay of data.days) {
    if (!isRecord(rawDay)) return fail('اطلاعات یکی از روزها درست نیست.');
    const id = rawDay.id as DayId;
    if (!DAY_IDS.includes(id) || byId.has(id)) return fail('شناسهٔ روزها درست نیست.');
    if (!Array.isArray(rawDay.blocks)) return fail('فهرست فعالیت‌های یک روز درست نیست.');
    if (rawDay.note !== undefined && typeof rawDay.note !== 'string') {
      return fail('یادداشت یکی از روزها درست نیست.');
    }

    const blocks: Block[] = [];
    for (const rb of rawDay.blocks) {
      if (!isRecord(rb)) return fail('اطلاعات یکی از فعالیت‌ها درست نیست.');
      if (typeof rb.id !== 'string' || !rb.id || seenBlockIds.has(rb.id)) {
        return fail('شناسهٔ فعالیت‌ها درست یا یکتا نیست.');
      }
      if (typeof rb.title !== 'string') return fail('عنوان یکی از فعالیت‌ها درست نیست.');
      if (!isMinute(rb.start) || !isMinute(rb.end)) {
        return fail('زمان یکی از فعالیت‌ها درست نیست.');
      }
      if (!CATEGORY_IDS.includes(rb.category as Category)) {
        return fail('دستهٔ یکی از فعالیت‌ها درست نیست.');
      }
      if (rb.note !== undefined && typeof rb.note !== 'string') {
        return fail('یادداشت یکی از فعالیت‌ها درست نیست.');
      }
      if (rb.flexible !== undefined && typeof rb.flexible !== 'boolean') {
        return fail('ویژگی انعطاف یکی از فعالیت‌ها درست نیست.');
      }
      seenBlockIds.add(rb.id);
      const block: Block = {
        id: rb.id,
        title: rb.title,
        start: rb.start,
        end: rb.end,
        category: rb.category as Category,
      };
      if (rb.note !== undefined) block.note = rb.note;
      if (rb.flexible !== undefined) block.flexible = rb.flexible;
      blocks.push(block);
    }

    const day: Day = { id, blocks };
    if (rawDay.note !== undefined) day.note = rawDay.note;
    byId.set(id, day);
  }

  const days = DAY_IDS.map((id) => byId.get(id)).filter((d): d is Day => d !== undefined);
  if (days.length !== 7) return fail('فایل باید اطلاعات هر هفت روز را داشته باشد.');
  return { ok: true, week: { version: 1, days } };
}

export function serializeWeek(week: Week): string {
  return JSON.stringify(week, null, 2);
}

export function parseWeek(text: string): ValidationResult {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return fail('این فایل خوانده نشد؛ فایل JSON معتبر نیست.');
  }
  return validateWeek(data);
}

function getStorage(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

/** Reads the week from localStorage; seeds and stores the default on first launch. */
export function loadWeek(): Week {
  const storage = getStorage();
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (raw) {
      const result = parseWeek(raw);
      if (result.ok) return result.week;
    }
  } catch {
    // fall through to the default schedule
  }
  const seed = createDefaultWeek();
  saveWeek(seed);
  return seed;
}

/** Writes the whole week immediately. */
export function saveWeek(week: Week): void {
  try {
    getStorage()?.setItem(STORAGE_KEY, serializeWeek(week));
  } catch {
    // storage full or unavailable: the app keeps working in memory
  }
}
