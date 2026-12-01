import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Check,
  ChevronLeft,
  Download,
  Flame,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  CATEGORIES,
  CATEGORY_ORDER,
  DAYS,
  type Category,
  type PlanState,
  type Task,
  createDefaultPlan,
  duration,
  fmtDuration,
  fmtTime,
  isNow,
  loadPlan,
  newId,
  nowMinutes,
  parseTime,
  savePlan,
  sortTasks,
  toFa,
  todayIndex,
} from "@/lib/plan";

type Filter = "all" | "open" | "done";

export function Ember() {
  const [ready, setReady] = useState(false);
  const [plan, setPlan] = useState<PlanState>(() => createDefaultPlan());
  const [selected, setSelected] = useState(0);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [now, setNow] = useState(0);
  const [editor, setEditor] = useState<{ day: number; task: Task; isNew: boolean } | null>(null);
  const [settings, setSettings] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    const loaded = loadPlan();
    setPlan(loaded);
    setSelected(todayIndex());
    setNow(nowMinutes());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    savePlan(plan);
  }, [plan, ready]);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (!fine) return;
    document.documentElement.classList.add("ember-cursor");
    return () => document.documentElement.classList.remove("ember-cursor");
  }, [ready]);

  const today = todayIndex();
  const day = plan.days[selected];
  const tasks = useMemo(() => {
    const q = query.trim();
    return sortTasks(day.tasks).filter((task) => {
      const done = !!plan.done[task.id];
      if (filter === "open" && done) return false;
      if (filter === "done" && !done) return false;
      if (q && !task.title.includes(q) && !(task.note ?? "").includes(q)) return false;
      return true;
    });
  }, [day, filter, query, plan.done]);

  const stats = useMemo(() => {
    const actionable = day.tasks.filter((t) => t.category !== "sleep");
    const done = actionable.filter((t) => plan.done[t.id]).length;
    return { total: actionable.length, done, pct: actionable.length ? Math.round((done / actionable.length) * 100) : 0 };
  }, [day, plan.done]);

  const weekPct = useMemo(() => {
    return plan.days.map((d) => {
      const actionable = d.tasks.filter((t) => t.category !== "sleep");
      const done = actionable.filter((t) => plan.done[t.id]).length;
      return actionable.length ? done / actionable.length : 0;
    });
  }, [plan]);

  const update = (next: PlanState) => setPlan(next);

  const toggle = (id: string) => {
    update({ ...plan, done: { ...plan.done, [id]: !plan.done[id] } });
  };

  const setNote = (text: string) => {
    update({
      ...plan,
      days: plan.days.map((d, i) => (i === selected ? { ...d, note: text } : d)),
    });
  };

  const saveTask = (task: Task) => {
    if (!editor) return;
    update({
      ...plan,
      days: plan.days.map((d, i) => {
        if (i !== editor.day) return d;
        const exists = d.tasks.some((t) => t.id === task.id);
        return {
          ...d,
          tasks: exists ? d.tasks.map((t) => (t.id === task.id ? task : t)) : [...d.tasks, task],
        };
      }),
    });
    setEditor(null);
  };

  const deleteTask = (id: string) => {
    const nextDone = { ...plan.done };
    delete nextDone[id];
    update({
      ...plan,
      done: nextDone,
      days: plan.days.map((d, i) =>
        i === (editor?.day ?? selected) ? { ...d, tasks: d.tasks.filter((t) => t.id !== id) } : d,
      ),
    });
    setEditor(null);
  };

  const clearChecks = (scope: "day" | "week") => {
    if (scope === "week") {
      update({ ...plan, done: {} });
      return;
    }
    const next = { ...plan.done };
    for (const t of day.tasks) delete next[t.id];
    update({ ...plan, done: next });
  };

  const exportFile = () => {
    const blob = new Blob([JSON.stringify(plan, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ember-week.json";
    a.click();
    URL.revokeObjectURL(url);
    setMsg("فایل پشتیبان ذخیره شد.");
  };

  const importFile = async (file: File) => {
    try {
      const text = await file.text();
      const data = JSON.parse(text) as PlanState;
      if (!data.days || data.days.length !== 7) throw new Error("bad");
      update({ days: data.days, done: data.done ?? {} });
      setMsg("برنامه بازیابی شد.");
    } catch {
      setMsg("این فایل خوانده نشد.");
    }
  };

  if (!ready) {
    return (
      <div className="grid min-h-full place-items-center bg-bg text-fg">
        <div className="flex items-center gap-3 text-accent">
          <Flame className="size-6" />
          <span className="text-lg font-extrabold">شعله</span>
        </div>
      </div>
    );
  }

  const current = day.tasks.find((t) => isNow(t, now));

  return (
    <div className="min-h-full bg-bg text-fg pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <Cursor />
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flame-mark grid size-10 place-items-center rounded-2xl bg-accent text-white">
              <Flame className="size-5" />
            </span>
            <div>
              <p className="text-xs tracking-widest text-muted">برنامهٔ هفتگی</p>
              <h1 className="text-xl font-extrabold leading-tight">شعله</h1>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSettings(true)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm text-muted hover:border-accent hover:text-fg"
          >
            <Settings className="size-4" />
            تنظیمات
          </button>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[280px_1fr]">
        <aside className="space-y-4">
          <section className="rounded-card border border-line bg-surface p-4">
            <p className="text-xs text-muted">الان</p>
            <p className="mt-1 text-3xl font-extrabold tabular-nums">{fmtTime(now)}</p>
            <p className="mt-2 text-sm text-muted">
              {current ? current.title : "بیرون از بلوک‌های ثبت‌شده"}
            </p>
          </section>

          <section className="rounded-card border border-line bg-surface p-2">
            {DAYS.map((d, i) => {
              const on = i === selected;
              const pct = Math.round(weekPct[i] * 100);
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setSelected(i)}
                  className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-right ${
                    on ? "bg-accent text-white" : "hover:bg-raised"
                  }`}
                >
                  <span className={`grid size-9 place-items-center rounded-xl text-sm font-bold ${on ? "bg-white/15" : "bg-raised"}`}>
                    {d.short}
                  </span>
                  <span className="flex-1">
                    <span className="block font-bold">{d.name}</span>
                    <span className={`block text-xs ${on ? "text-white/80" : "text-muted"}`}>
                      {i === today ? "امروز · " : ""}
                      {toFa(pct)}٪ انجام‌شده
                    </span>
                  </span>
                  <span className={`h-1.5 w-10 overflow-hidden rounded-full ${on ? "bg-white/25" : "bg-raised"}`}>
                    <span className={`week-fill block h-full ${on ? "bg-white" : "bg-accent"}`} style={{ width: `${pct}%` }} />
                  </span>
                </button>
              );
            })}
          </section>
        </aside>

        <section key={selected} className="day-swap space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs text-accent">{selected === today ? "امروز" : "روز انتخاب‌شده"}</p>
              <h2 className="text-4xl font-extrabold leading-tight">{DAYS[selected].name}</h2>
              <p className="mt-1 text-sm text-muted">
                {toFa(stats.done)} از {toFa(stats.total)} کار · {toFa(stats.pct)}٪
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setEditor({
                  day: selected,
                  isNew: true,
                  task: {
                    id: newId(),
                    title: "",
                    start: 8 * 60,
                    end: 9 * 60,
                    category: "other",
                  },
                })
              }
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-4 text-sm font-bold text-white"
            >
              <Plus className="size-4" />
              کار جدید
            </button>
          </div>

          <div className="h-1.5 overflow-hidden rounded-full bg-raised">
            <div className="progress-fill h-full bg-accent" style={{ width: `${stats.pct}%` }} />
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                ["all", "همه"],
                ["open", "باقی‌مانده"],
                ["done", "انجام‌شده"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilter(id)}
                className={`min-h-10 rounded-full px-4 text-sm ${
                  filter === id ? "bg-fg text-bg" : "border border-line text-muted"
                }`}
              >
                {label}
              </button>
            ))}
            <label className="flex min-h-10 min-w-40 flex-1 items-center gap-2 rounded-full border border-line bg-surface px-3 text-sm text-muted">
              <Search className="size-4 shrink-0" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="جستجو در کارها"
                className="w-full bg-transparent text-fg outline-none placeholder:text-faint"
              />
            </label>
          </div>

          <ul className="space-y-2">
            {tasks.length === 0 ? (
              <li className="rounded-card border border-dashed border-line-strong px-4 py-10 text-center text-muted">
                کاری با این فیلتر پیدا نشد.
              </li>
            ) : (
              tasks.map((task, i) => {
                const done = !!plan.done[task.id];
                const live = isNow(task, now);
                const checkable = task.category !== "sleep";
                return (
                  <li
                    key={task.id}
                    className={`task-row flex items-stretch gap-3 rounded-card border bg-surface p-3 ${
                      live ? "is-live border-accent" : "border-line"
                    } ${done ? "opacity-60" : ""}`}
                    style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
                  >
                    <button
                      type="button"
                      disabled={!checkable}
                      onClick={() => checkable && toggle(task.id)}
                      aria-label={done ? "برداشتن تیک" : "انجام شد"}
                      className={`check-box grid size-11 shrink-0 place-items-center rounded-2xl border ${
                        done
                          ? "is-on border-accent bg-accent text-white"
                          : "border-line-strong bg-raised text-transparent"
                      } disabled:opacity-40`}
                    >
                      <Check className="size-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditor({ day: selected, task, isNew: false })}
                      className="min-w-0 flex-1 text-right"
                    >
                      <span className={`block font-bold ${done ? "line-through" : ""}`}>{task.title}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                        <span className="tabular-nums">
                          {fmtTime(task.start)} – {fmtTime(task.end)}
                        </span>
                        <span>{fmtDuration(duration(task.start, task.end))}</span>
                        <span className="rounded-full bg-accent-dim px-2 py-0.5 text-ok">
                          {CATEGORIES[task.category]}
                        </span>
                        {task.flexible ? <span>منعطف</span> : null}
                        {live ? <span className="text-accent-2">الان</span> : null}
                      </span>
                      {task.note ? <span className="mt-1 block text-sm text-muted">{task.note}</span> : null}
                    </button>
                    <ChevronLeft className="my-auto size-4 text-faint" />
                  </li>
                );
              })
            )}
          </ul>

          <label className="block rounded-card border border-line bg-surface p-4">
            <span className="text-xs text-muted">یادداشت این روز</span>
            <textarea
              value={day.note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder="چیزی که فقط مال امروز است…"
              className="mt-2 w-full resize-none bg-transparent text-sm leading-relaxed outline-none placeholder:text-faint"
            />
          </label>
        </section>
      </main>

      {editor ? (
        <Editor
          dayName={DAYS[editor.day].name}
          initial={editor.task}
          isNew={editor.isNew}
          onClose={() => setEditor(null)}
          onSave={saveTask}
          onDelete={() => deleteTask(editor.task.id)}
        />
      ) : null}

      {settings ? (
        <Sheet title="تنظیمات" onClose={() => setSettings(false)}>
          <p className="mb-4 text-sm leading-relaxed text-muted">
            روی آیفون، در سافاری دکمهٔ اشتراک را بزن و «Add to Home Screen» را انتخاب کن. آیکون شعله روی صفحهٔ اصلی می‌نشیند و برنامه تمام‌صفحه باز می‌شود.
          </p>
          <div className="space-y-2">
            <RowBtn icon={<RotateCcw className="size-4" />} label="پاک کردن تیک‌های امروز" onClick={() => clearChecks("day")} />
            <RowBtn icon={<RotateCcw className="size-4" />} label="پاک کردن تیک‌های هفته" onClick={() => clearChecks("week")} />
            <RowBtn icon={<Download className="size-4" />} label="خروجی گرفتن" onClick={exportFile} />
            <label className="flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-2xl border border-line px-4 text-sm hover:bg-raised">
              <Upload className="size-4" />
              بازیابی از فایل
              <input
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void importFile(f);
                  e.target.value = "";
                }}
              />
            </label>
            <RowBtn
              icon={<Trash2 className="size-4" />}
              label="بازگشت به برنامهٔ اصلی"
              danger
              onClick={() => {
                update(createDefaultPlan());
                setMsg("برنامه به حالت اصلی برگشت.");
              }}
            />
          </div>
          {msg ? <p className="mt-4 text-center text-sm text-ok">{msg}</p> : null}
        </Sheet>
      ) : null}
    </div>
  );
}

function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const hot = useRef(false);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const pos = { x: -40, y: -40 };
    const lag = { x: -40, y: -40 };
    let frame = 0;

    const place = (el: HTMLDivElement | null, x: number, y: number) => {
      if (el) el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const loop = () => {
      lag.x += (pos.x - lag.x) * 0.18;
      lag.y += (pos.y - lag.y) * 0.18;
      place(ring.current, lag.x, lag.y);
      frame = requestAnimationFrame(loop);
    };

    const move = (e: PointerEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      place(dot.current, pos.x, pos.y);
      const next = Boolean((e.target as Element | null)?.closest("button, a, input, textarea, label"));
      if (next !== hot.current) {
        hot.current = next;
        ring.current?.classList.toggle("is-hot", next);
      }
    };

    frame = requestAnimationFrame(loop);
    window.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <>
      <div ref={ring} className="ember-cursor-ring" style={{ transform: "translate3d(-40px,-40px,0)" }} />
      <div ref={dot} className="ember-cursor-dot" style={{ transform: "translate3d(-40px,-40px,0)" }} />
    </>
  );
}

function RowBtn({
  icon,
  label,
  onClick,
  danger,
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-12 w-full items-center gap-3 rounded-2xl border border-line px-4 text-sm hover:bg-raised ${
        danger ? "text-accent-2" : ""
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function Sheet({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div className="ember-backdrop fixed inset-0 z-40 grid items-end justify-center bg-black/70 p-0 sm:items-center sm:p-6">
      <button type="button" aria-label="بستن" className="absolute inset-0" onClick={onClose} />
      <div className="ember-sheet relative z-10 w-full max-w-md rounded-t-3xl border border-line bg-surface p-5 sm:rounded-3xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-xl font-extrabold">{title}</h3>
          <button type="button" onClick={onClose} className="grid size-10 place-items-center rounded-full border border-line">
            <X className="size-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Editor({
  dayName,
  initial,
  isNew,
  onSave,
  onDelete,
  onClose,
}: {
  dayName: string;
  initial: Task;
  isNew: boolean;
  onSave: (task: Task) => void;
  onDelete: () => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(initial.title);
  const [start, setStart] = useState(fmtTime(initial.start));
  const [end, setEnd] = useState(fmtTime(initial.end));
  const [note, setNote] = useState(initial.note ?? "");
  const [category, setCategory] = useState<Category>(initial.category);
  const [flexible, setFlexible] = useState(!!initial.flexible);
  const [error, setError] = useState("");

  const commit = () => {
    const s = parseTime(start);
    const e = parseTime(end);
    if (!title.trim()) {
      setError("عنوان را بنویس.");
      return;
    }
    if (s === null || e === null) {
      setError("ساعت را درست وارد کن. مثل ۱۸:۳۰");
      return;
    }
    const task: Task = {
      id: initial.id,
      title: title.trim(),
      start: s,
      end: e,
      category,
    };
    if (note.trim()) task.note = note.trim();
    if (flexible) task.flexible = true;
    onSave(task);
  };

  return (
    <Sheet title={isNew ? "کار جدید" : "ویرایش کار"} onClose={onClose}>
      <p className="mb-3 text-sm text-muted">{dayName}</p>
      <label className="block text-xs text-muted">
        عنوان
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-1 mb-3 w-full rounded-2xl border border-line bg-bg px-3 py-3 text-sm text-fg outline-none focus:border-accent"
        />
      </label>
      <div className="mb-3 grid grid-cols-2 gap-3">
        <label className="text-xs text-muted">
          شروع
          <input
            value={start}
            onChange={(e) => setStart(e.target.value)}
            inputMode="numeric"
            className="mt-1 w-full rounded-2xl border border-line bg-bg px-3 py-3 text-center text-sm text-fg outline-none focus:border-accent"
          />
        </label>
        <label className="text-xs text-muted">
          پایان
          <input
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            inputMode="numeric"
            className="mt-1 w-full rounded-2xl border border-line bg-bg px-3 py-3 text-center text-sm text-fg outline-none focus:border-accent"
          />
        </label>
      </div>
      <label className="block text-xs text-muted">
        یادداشت
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          className="mt-1 mb-3 w-full resize-none rounded-2xl border border-line bg-bg px-3 py-3 text-sm text-fg outline-none focus:border-accent"
        />
      </label>
      <div className="mb-3 flex flex-wrap gap-2">
        {CATEGORY_ORDER.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setCategory(id)}
            className={`rounded-full px-3 py-1.5 text-xs ${
              category === id ? "bg-accent text-white" : "border border-line text-muted"
            }`}
          >
            {CATEGORIES[id]}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setFlexible((v) => !v)}
        className="mb-4 flex items-center gap-2 text-sm"
      >
        <span className={`grid size-5 place-items-center rounded-md border ${flexible ? "border-accent bg-accent" : "border-line"}`}>
          {flexible ? <Check className="size-3 text-white" /> : null}
        </span>
        زمان منعطف
      </button>
      {error ? <p className="mb-3 text-sm text-accent-2">{error}</p> : null}
      <div className="flex gap-2">
        <button type="button" onClick={commit} className="min-h-11 flex-1 rounded-full bg-accent font-bold text-white">
          ذخیره
        </button>
        {!isNew ? (
          <button type="button" onClick={onDelete} className="min-h-11 rounded-full border border-accent px-4 text-accent-2">
            حذف
          </button>
        ) : null}
      </div>
    </Sheet>
  );
}
