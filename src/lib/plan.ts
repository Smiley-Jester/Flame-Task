export type Category =
  | "sleep"
  | "study"
  | "hack"
  | "read"
  | "family"
  | "game"
  | "media"
  | "class"
  | "sport"
  | "free"
  | "chore"
  | "other";

export type DayId = "sat" | "sun" | "mon" | "tue" | "wed" | "thu" | "fri";

export interface Task {
  id: string;
  title: string;
  start: number;
  end: number;
  category: Category;
  flexible?: boolean;
  note?: string;
}

export interface DayPlan {
  id: DayId;
  tasks: Task[];
  note: string;
}

export interface PlanState {
  days: DayPlan[];
  done: Record<string, boolean>;
}

export const DAYS: { id: DayId; name: string; short: string }[] = [
  { id: "sat", name: "شنبه", short: "ش" },
  { id: "sun", name: "یکشنبه", short: "ی" },
  { id: "mon", name: "دوشنبه", short: "د" },
  { id: "tue", name: "سه‌شنبه", short: "س" },
  { id: "wed", name: "چهارشنبه", short: "چ" },
  { id: "thu", name: "پنجشنبه", short: "پ" },
  { id: "fri", name: "جمعه", short: "ج" },
];

export const CATEGORIES: Record<Category, string> = {
  sleep: "خواب",
  study: "درس",
  hack: "هک",
  read: "کتاب",
  family: "خانواده",
  game: "بازی",
  media: "فیلم",
  class: "کلاس",
  sport: "ورزش",
  free: "آزاد",
  chore: "خانه",
  other: "سایر",
};

export const CATEGORY_ORDER: Category[] = [
  "hack",
  "study",
  "class",
  "read",
  "sleep",
  "family",
  "game",
  "media",
  "sport",
  "free",
  "chore",
  "other",
];

const FA = "۰۱۲۳۴۵۶۷۸۹";

export function toFa(value: number | string): string {
  return String(value).replace(/[0-9]/g, (d) => FA[Number(d)] ?? d);
}

export function toEn(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String(FA.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

function pad(n: number) {
  return n < 10 ? `0${n}` : String(n);
}

export function fmtTime(minutes: number): string {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return toFa(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
}

export function parseTime(input: string): number | null {
  const s = toEn(input).replace(/[\s٫٬/.:]+/g, ":").replace(/^:+|:+$/g, "");
  if (!s) return null;
  let h: number;
  let m: number;
  if (s.includes(":")) {
    const [hs, ms = "0"] = s.split(":");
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

export function duration(start: number, end: number): number {
  return end > start ? end - start : end + 1440 - start;
}

export function fmtDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${toFa(m)} دقیقه`;
  if (m === 0) return `${toFa(h)} ساعت`;
  if (m === 30) return `${toFa(h)} ساعت و نیم`;
  return `${toFa(h)} ساعت و ${toFa(m)} دقیقه`;
}

export function todayIndex(): number {
  return (new Date().getDay() + 1) % 7;
}

export function nowMinutes(): number {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
}

function t(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

type Row = [string, string, string, Category, boolean?];

function day(id: DayId, rows: Row[]): DayPlan {
  return {
    id,
    note: "",
    tasks: rows.map(([start, end, title, category, flexible], i) => {
      const task: Task = {
        id: `${id}-${i + 1}`,
        title,
        start: t(start),
        end: t(end),
        category,
      };
      if (flexible) task.flexible = true;
      return task;
    }),
  };
}

const SLEEP: Row = ["23:00", "06:30", "خواب", "sleep"];

function schoolDay(id: DayId): DayPlan {
  return day(id, [
    ["06:30", "07:00", "بیدار شدن و آماده شدن", "other"],
    ["07:00", "14:00", "مدرسه", "other"],
    ["14:00", "14:30", "مسیر برگشت به خانه", "other"],
    ["14:30", "15:30", "ناهار و استراحت", "other"],
    ["15:30", "17:30", "یادگیری هک", "hack"],
    ["17:30", "18:00", "درس روزانه", "study"],
    ["18:00", "19:00", "بازی", "game"],
    ["19:00", "20:30", "وقت خانواده و شام", "family", true],
    ["20:30", "22:00", "فیلم و سریال", "media"],
    ["22:00", "23:00", "کتابخوانی", "read"],
    SLEEP,
  ]);
}

export function createDefaultPlan(): PlanState {
  return {
    done: {},
    days: [
      schoolDay("sat"),
      day("sun", [
        ["06:30", "07:00", "بیدار شدن و آماده شدن", "other"],
        ["07:00", "16:00", "مدرسه", "other"],
        ["16:00", "16:30", "مسیر برگشت به خانه", "other"],
        ["16:30", "17:00", "استراحت و میان‌وعده", "free"],
        ["17:00", "17:30", "بازی و استراحت", "game"],
        ["17:30", "18:00", "آماده شدن برای کلاس", "other"],
        ["18:00", "19:30", "کلاس اسپانیایی", "class"],
        ["19:30", "20:00", "شام و وقت خانواده", "family", true],
        ["20:00", "22:00", "یادگیری هک", "hack"],
        ["22:00", "23:00", "کتابخوانی", "read"],
        SLEEP,
      ]),
      schoolDay("mon"),
      day("tue", [
        ["06:30", "07:00", "بیدار شدن و آماده شدن", "other"],
        ["07:00", "14:00", "مدرسه", "other"],
        ["14:00", "14:30", "مسیر برگشت به خانه", "other"],
        ["14:30", "15:30", "ناهار و استراحت", "other"],
        ["15:30", "17:30", "یادگیری هک", "hack"],
        ["17:30", "18:00", "درس روزانه", "study"],
        ["18:00", "19:30", "کلاس اسپانیایی", "class"],
        ["19:30", "20:00", "استراحت و شام", "family", true],
        ["20:00", "22:00", "فیلم و سریال یا وقت آزاد", "media"],
        ["22:00", "23:00", "کتابخوانی", "read"],
        SLEEP,
      ]),
      schoolDay("wed"),
      day("thu", [
        ["07:00", "08:00", "بیدار شدن و صبحانه", "other"],
        ["08:00", "08:30", "درس روزانه", "study"],
        ["08:30", "11:00", "یادگیری هک", "hack"],
        ["11:00", "12:00", "ناهار", "other"],
        ["12:00", "17:00", "بازی", "game"],
        ["17:00", "18:00", "استراحت و بیرون رفتن", "free"],
        ["18:00", "20:00", "فیلم و سریال", "media"],
        ["20:00", "21:00", "وقت خانواده و شام", "family", true],
        ["21:00", "22:00", "بازی", "game"],
        ["22:00", "23:00", "کتابخوانی", "read"],
        SLEEP,
      ]),
      day("fri", [
        ["07:00", "08:30", "بیدار شدن و صبحانه", "other"],
        ["08:30", "10:00", "کارهای خانه", "chore"],
        ["10:00", "12:00", "یادگیری هک", "hack"],
        ["12:00", "13:00", "ناهار", "other"],
        ["13:00", "17:00", "بازی و بیرون رفتن", "game"],
        ["17:00", "18:00", "وقت آزاد", "free"],
        ["18:00", "20:00", "فیلم و سریال", "media"],
        ["20:00", "21:00", "وقت خانواده و شام", "family", true],
        ["21:00", "22:00", "مرور هفته و برنامه‌ریزی هفته بعد", "other"],
        ["22:00", "23:00", "کتابخوانی", "read"],
        SLEEP,
      ]),
    ],
  };
}

const KEY = "ember-plan-v1";

export function loadPlan(): PlanState {
  if (typeof localStorage === "undefined") return createDefaultPlan();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return createDefaultPlan();
    const parsed = JSON.parse(raw) as PlanState;
    if (!parsed?.days || parsed.days.length !== 7) return createDefaultPlan();
    return parsed;
  } catch {
    return createDefaultPlan();
  }
}

export function savePlan(state: PlanState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignore quota */
  }
}

export function newId() {
  return `t-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function sortTasks(tasks: Task[]) {
  return [...tasks].sort((a, b) => a.start - b.start);
}

/** Active if now is inside the block, including overnight sleep. */
export function isNow(task: Task, now: number): boolean {
  if (task.end > task.start) return now >= task.start && now < task.end;
  return now >= task.start || now < task.end;
}
