import type { Block } from '../types';

export const DAY_MINUTES = 1440;
export const STEP = 5;

const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

/** Latin (or any) digits -> Persian digits. */
export function toFa(value: number | string): string {
  return String(value).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

/** Persian / Arabic-Indic digits -> Latin digits. */
export function toEn(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

const pad = (n: number) => (n < 10 ? '0' + n : String(n));

/** 930 -> "۱۵:۳۰" */
export function fmtTime(minutes: number): string {
  const m = ((Math.round(minutes) % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
  return toFa(pad(Math.floor(m / 60)) + ':' + pad(m % 60));
}

/** Accepts "15:30", "1530", "۱۵:۳۰", "930", "9" ... Returns minutes or null. */
export function parseTime(input: string): number | null {
  const s = toEn(input).replace(/[\s٫٬/.:]+/g, ':').replace(/^:+|:+$/g, '');
  if (!s) return null;
  let h: number;
  let m: number;
  if (s.includes(':')) {
    const [hs, ms = '0'] = s.split(':');
    if (!/^\d{1,2}$/.test(hs) || !/^\d{1,2}$/.test(ms)) return null;
    h = Number(hs);
    m = ms.length === 1 ? Number(ms) * 10 : Number(ms);
  } else {
    if (!/^\d{1,4}$/.test(s)) return null;
    if (s.length <= 2) {
      h = Number(s);
      m = 0;
    } else {
      h = Number(s.slice(0, s.length - 2));
      m = Number(s.slice(-2));
    }
  }
  if (h > 23 || m > 59) return null;
  return h * 60 + m;
}

/** Round to the nearest five-minute step, wrapping inside one day. */
export function snap(minutes: number): number {
  const r = Math.round(minutes / STEP) * STEP;
  return ((r % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
}

/** Duration in minutes; end <= start means the block crosses midnight. */
export function duration(start: number, end: number): number {
  return end > start ? end - start : end + DAY_MINUTES - start;
}

export function crossesMidnight(start: number, end: number): boolean {
  return end <= start;
}

/** 450 -> "۷ ساعت و نیم" */
export function fmtDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return toFa(m) + ' دقیقه';
  if (m === 0) return toFa(h) + ' ساعت';
  if (m === 30) return toFa(h) + ' ساعت و نیم';
  return toFa(h) + ' ساعت و ' + toFa(m) + ' دقیقه';
}

/** Interval on a doubled day timeline: [start, start + duration). */
function interval(b: Block): [number, number] {
  return [b.start, b.start + duration(b.start, b.end)];
}

/** True if the two blocks share time. Handles blocks that wrap past midnight. */
export function overlaps(a: Block, b: Block): boolean {
  const [aS, aE] = interval(a);
  const [bS, bE] = interval(b);
  for (const shift of [-DAY_MINUTES, 0, DAY_MINUTES]) {
    if (aS < bE + shift && bS + shift < aE) return true;
  }
  return false;
}

/** Titles of the other blocks that overlap with `block`. */
export function overlapTitles(block: Block, all: Block[]): string[] {
  return all.filter((o) => o.id !== block.id && overlaps(block, o)).map((o) => o.title);
}

export function sortBlocks(blocks: Block[]): Block[] {
  return [...blocks].sort((a, b) => a.start - b.start);
}
