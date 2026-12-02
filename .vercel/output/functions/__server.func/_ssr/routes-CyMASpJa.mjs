import { i as __toESM } from "../_runtime.mjs";
import { It as require_react, b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as Settings, c as Plus, d as ChevronLeft, f as Check, i as Trash2, l as Flame, n as Upload, o as Search, s as RotateCcw, t as X, u as Download } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-CyMASpJa.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var DAYS = [
	{
		id: "sat",
		name: "شنبه",
		short: "ش"
	},
	{
		id: "sun",
		name: "یکشنبه",
		short: "ی"
	},
	{
		id: "mon",
		name: "دوشنبه",
		short: "د"
	},
	{
		id: "tue",
		name: "سه‌شنبه",
		short: "س"
	},
	{
		id: "wed",
		name: "چهارشنبه",
		short: "چ"
	},
	{
		id: "thu",
		name: "پنجشنبه",
		short: "پ"
	},
	{
		id: "fri",
		name: "جمعه",
		short: "ج"
	}
];
var CATEGORIES = {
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
	other: "سایر"
};
var CATEGORY_ORDER = [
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
	"other"
];
var FA = "۰۱۲۳۴۵۶۷۸۹";
function toFa(value) {
	return String(value).replace(/[0-9]/g, (d) => FA[Number(d)] ?? d);
}
function toEn(value) {
	return value.replace(/[۰-۹]/g, (d) => String(FA.indexOf(d))).replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632));
}
function pad(n) {
	return n < 10 ? `0${n}` : String(n);
}
function fmtTime(minutes) {
	const m = (Math.round(minutes) % 1440 + 1440) % 1440;
	return toFa(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
}
function parseTime(input) {
	const s = toEn(input).replace(/[\s٫٬/.:]+/g, ":").replace(/^:+|:+$/g, "");
	if (!s) return null;
	let h;
	let m;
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
function duration(start, end) {
	return end > start ? end - start : end + 1440 - start;
}
function fmtDuration(minutes) {
	const h = Math.floor(minutes / 60);
	const m = minutes % 60;
	if (h === 0) return `${toFa(m)} دقیقه`;
	if (m === 0) return `${toFa(h)} ساعت`;
	if (m === 30) return `${toFa(h)} ساعت و نیم`;
	return `${toFa(h)} ساعت و ${toFa(m)} دقیقه`;
}
function todayIndex() {
	return ((/* @__PURE__ */ new Date()).getDay() + 1) % 7;
}
function nowMinutes() {
	const d = /* @__PURE__ */ new Date();
	return d.getHours() * 60 + d.getMinutes();
}
function t(hhmm) {
	const [h, m] = hhmm.split(":").map(Number);
	return h * 60 + m;
}
function day(id, rows) {
	return {
		id,
		note: "",
		tasks: rows.map(([start, end, title, category, flexible], i) => {
			const task = {
				id: `${id}-${i + 1}`,
				title,
				start: t(start),
				end: t(end),
				category
			};
			if (flexible) task.flexible = true;
			return task;
		})
	};
}
var SLEEP = [
	"23:00",
	"06:30",
	"خواب",
	"sleep"
];
function schoolDay(id) {
	return day(id, [
		[
			"06:30",
			"07:00",
			"بیدار شدن و آماده شدن",
			"other"
		],
		[
			"07:00",
			"14:00",
			"مدرسه",
			"other"
		],
		[
			"14:00",
			"14:30",
			"مسیر برگشت به خانه",
			"other"
		],
		[
			"14:30",
			"15:30",
			"ناهار و استراحت",
			"other"
		],
		[
			"15:30",
			"17:30",
			"یادگیری هک",
			"hack"
		],
		[
			"17:30",
			"18:00",
			"درس روزانه",
			"study"
		],
		[
			"18:00",
			"19:00",
			"بازی",
			"game"
		],
		[
			"19:00",
			"20:30",
			"وقت خانواده و شام",
			"family",
			true
		],
		[
			"20:30",
			"22:00",
			"فیلم و سریال",
			"media"
		],
		[
			"22:00",
			"23:00",
			"کتابخوانی",
			"read"
		],
		SLEEP
	]);
}
function createDefaultPlan() {
	return {
		done: {},
		days: [
			schoolDay("sat"),
			day("sun", [
				[
					"06:30",
					"07:00",
					"بیدار شدن و آماده شدن",
					"other"
				],
				[
					"07:00",
					"16:00",
					"مدرسه",
					"other"
				],
				[
					"16:00",
					"16:30",
					"مسیر برگشت به خانه",
					"other"
				],
				[
					"16:30",
					"17:00",
					"استراحت و میان‌وعده",
					"free"
				],
				[
					"17:00",
					"17:30",
					"بازی و استراحت",
					"game"
				],
				[
					"17:30",
					"18:00",
					"آماده شدن برای کلاس",
					"other"
				],
				[
					"18:00",
					"19:30",
					"کلاس اسپانیایی",
					"class"
				],
				[
					"19:30",
					"20:00",
					"شام و وقت خانواده",
					"family",
					true
				],
				[
					"20:00",
					"22:00",
					"یادگیری هک",
					"hack"
				],
				[
					"22:00",
					"23:00",
					"کتابخوانی",
					"read"
				],
				SLEEP
			]),
			schoolDay("mon"),
			day("tue", [
				[
					"06:30",
					"07:00",
					"بیدار شدن و آماده شدن",
					"other"
				],
				[
					"07:00",
					"14:00",
					"مدرسه",
					"other"
				],
				[
					"14:00",
					"14:30",
					"مسیر برگشت به خانه",
					"other"
				],
				[
					"14:30",
					"15:30",
					"ناهار و استراحت",
					"other"
				],
				[
					"15:30",
					"17:30",
					"یادگیری هک",
					"hack"
				],
				[
					"17:30",
					"18:00",
					"درس روزانه",
					"study"
				],
				[
					"18:00",
					"19:30",
					"کلاس اسپانیایی",
					"class"
				],
				[
					"19:30",
					"20:00",
					"استراحت و شام",
					"family",
					true
				],
				[
					"20:00",
					"22:00",
					"فیلم و سریال یا وقت آزاد",
					"media"
				],
				[
					"22:00",
					"23:00",
					"کتابخوانی",
					"read"
				],
				SLEEP
			]),
			schoolDay("wed"),
			day("thu", [
				[
					"07:00",
					"08:00",
					"بیدار شدن و صبحانه",
					"other"
				],
				[
					"08:00",
					"08:30",
					"درس روزانه",
					"study"
				],
				[
					"08:30",
					"11:00",
					"یادگیری هک",
					"hack"
				],
				[
					"11:00",
					"12:00",
					"ناهار",
					"other"
				],
				[
					"12:00",
					"17:00",
					"بازی",
					"game"
				],
				[
					"17:00",
					"18:00",
					"استراحت و بیرون رفتن",
					"free"
				],
				[
					"18:00",
					"20:00",
					"فیلم و سریال",
					"media"
				],
				[
					"20:00",
					"21:00",
					"وقت خانواده و شام",
					"family",
					true
				],
				[
					"21:00",
					"22:00",
					"بازی",
					"game"
				],
				[
					"22:00",
					"23:00",
					"کتابخوانی",
					"read"
				],
				SLEEP
			]),
			day("fri", [
				[
					"07:00",
					"08:30",
					"بیدار شدن و صبحانه",
					"other"
				],
				[
					"08:30",
					"10:00",
					"کارهای خانه",
					"chore"
				],
				[
					"10:00",
					"12:00",
					"یادگیری هک",
					"hack"
				],
				[
					"12:00",
					"13:00",
					"ناهار",
					"other"
				],
				[
					"13:00",
					"17:00",
					"بازی و بیرون رفتن",
					"game"
				],
				[
					"17:00",
					"18:00",
					"وقت آزاد",
					"free"
				],
				[
					"18:00",
					"20:00",
					"فیلم و سریال",
					"media"
				],
				[
					"20:00",
					"21:00",
					"وقت خانواده و شام",
					"family",
					true
				],
				[
					"21:00",
					"22:00",
					"مرور هفته و برنامه‌ریزی هفته بعد",
					"other"
				],
				[
					"22:00",
					"23:00",
					"کتابخوانی",
					"read"
				],
				SLEEP
			])
		]
	};
}
var KEY = "ember-plan-v1";
function loadPlan() {
	if (typeof localStorage === "undefined") return createDefaultPlan();
	try {
		const raw = localStorage.getItem(KEY);
		if (!raw) return createDefaultPlan();
		const parsed = JSON.parse(raw);
		if (!parsed?.days || parsed.days.length !== 7) return createDefaultPlan();
		return parsed;
	} catch {
		return createDefaultPlan();
	}
}
function savePlan(state) {
	try {
		localStorage.setItem(KEY, JSON.stringify(state));
	} catch {}
}
function newId() {
	return `t-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
function sortTasks(tasks) {
	return [...tasks].sort((a, b) => a.start - b.start);
}
/** Active if now is inside the block, including overnight sleep. */
function isNow(task, now) {
	if (task.end > task.start) return now >= task.start && now < task.end;
	return now >= task.start || now < task.end;
}
function Ember() {
	const [ready, setReady] = (0, import_react.useState)(false);
	const [plan, setPlan] = (0, import_react.useState)(() => createDefaultPlan());
	const [selected, setSelected] = (0, import_react.useState)(0);
	const [filter, setFilter] = (0, import_react.useState)("all");
	const [query, setQuery] = (0, import_react.useState)("");
	const [now, setNow] = (0, import_react.useState)(0);
	const [editor, setEditor] = (0, import_react.useState)(null);
	const [settings, setSettings] = (0, import_react.useState)(false);
	const [msg, setMsg] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const loaded = loadPlan();
		setPlan(loaded);
		setSelected(todayIndex());
		setNow(nowMinutes());
		setReady(true);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!ready) return;
		savePlan(plan);
	}, [plan, ready]);
	(0, import_react.useEffect)(() => {
		if (!window.matchMedia("(pointer: fine)").matches) return;
		document.documentElement.classList.add("ember-cursor");
		return () => document.documentElement.classList.remove("ember-cursor");
	}, [ready]);
	const today = todayIndex();
	const day = plan.days[selected];
	const tasks = (0, import_react.useMemo)(() => {
		const q = query.trim();
		return sortTasks(day.tasks).filter((task) => {
			const done = !!plan.done[task.id];
			if (filter === "open" && done) return false;
			if (filter === "done" && !done) return false;
			if (q && !task.title.includes(q) && !(task.note ?? "").includes(q)) return false;
			return true;
		});
	}, [
		day,
		filter,
		query,
		plan.done
	]);
	const stats = (0, import_react.useMemo)(() => {
		const actionable = day.tasks.filter((t) => t.category !== "sleep");
		const done = actionable.filter((t) => plan.done[t.id]).length;
		return {
			total: actionable.length,
			done,
			pct: actionable.length ? Math.round(done / actionable.length * 100) : 0
		};
	}, [day, plan.done]);
	const weekPct = (0, import_react.useMemo)(() => {
		return plan.days.map((d) => {
			const actionable = d.tasks.filter((t) => t.category !== "sleep");
			const done = actionable.filter((t) => plan.done[t.id]).length;
			return actionable.length ? done / actionable.length : 0;
		});
	}, [plan]);
	const update = (next) => setPlan(next);
	const toggle = (id) => {
		update({
			...plan,
			done: {
				...plan.done,
				[id]: !plan.done[id]
			}
		});
	};
	const setNote = (text) => {
		update({
			...plan,
			days: plan.days.map((d, i) => i === selected ? {
				...d,
				note: text
			} : d)
		});
	};
	const saveTask = (task) => {
		if (!editor) return;
		update({
			...plan,
			days: plan.days.map((d, i) => {
				if (i !== editor.day) return d;
				const exists = d.tasks.some((t) => t.id === task.id);
				return {
					...d,
					tasks: exists ? d.tasks.map((t) => t.id === task.id ? task : t) : [...d.tasks, task]
				};
			})
		});
		setEditor(null);
	};
	const deleteTask = (id) => {
		const nextDone = { ...plan.done };
		delete nextDone[id];
		update({
			...plan,
			done: nextDone,
			days: plan.days.map((d, i) => i === (editor?.day ?? selected) ? {
				...d,
				tasks: d.tasks.filter((t) => t.id !== id)
			} : d)
		});
		setEditor(null);
	};
	const clearChecks = (scope) => {
		if (scope === "week") {
			update({
				...plan,
				done: {}
			});
			return;
		}
		const next = { ...plan.done };
		for (const t of day.tasks) delete next[t.id];
		update({
			...plan,
			done: next
		});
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
	const importFile = async (file) => {
		try {
			const text = await file.text();
			const data = JSON.parse(text);
			if (!data.days || data.days.length !== 7) throw new Error("bad");
			update({
				days: data.days,
				done: data.done ?? {}
			});
			setMsg("برنامه بازیابی شد.");
		} catch {
			setMsg("این فایل خوانده نشد.");
		}
	};
	if (!ready) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid min-h-full place-items-center bg-bg text-fg",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3 text-accent",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "size-6" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-lg font-extrabold",
				children: "شعله"
			})]
		})
	});
	const current = day.tasks.find((t) => isNow(t, now));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-full bg-bg text-fg pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cursor, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "border-b border-line bg-surface",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flame-mark grid size-10 place-items-center rounded-2xl bg-accent text-white",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "size-5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs tracking-widest text-muted",
							children: "برنامهٔ هفتگی"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-xl font-extrabold leading-tight",
							children: "شعله"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setSettings(true),
						className: "inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm text-muted hover:border-accent hover:text-fg",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "size-4" }), "تنظیمات"]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[280px_1fr]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-card border border-line bg-surface p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted",
								children: "الان"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-3xl font-extrabold tabular-nums",
								children: fmtTime(now)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-muted",
								children: current ? current.title : "بیرون از بلوک‌های ثبت‌شده"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						className: "rounded-card border border-line bg-surface p-2",
						children: DAYS.map((d, i) => {
							const on = i === selected;
							const pct = Math.round(weekPct[i] * 100);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setSelected(i),
								className: `flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-right ${on ? "bg-accent text-white" : "hover:bg-raised"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `grid size-9 place-items-center rounded-xl text-sm font-bold ${on ? "bg-white/15" : "bg-raised"}`,
										children: d.short
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block font-bold",
											children: d.name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: `block text-xs ${on ? "text-white/80" : "text-muted"}`,
											children: [
												i === today ? "امروز · " : "",
												toFa(pct),
												"٪ انجام‌شده"
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `h-1.5 w-10 overflow-hidden rounded-full ${on ? "bg-white/25" : "bg-raised"}`,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `week-fill block h-full ${on ? "bg-white" : "bg-accent"}`,
											style: { width: `${pct}%` }
										})
									})
								]
							}, d.id);
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "day-swap space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-end justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-accent",
									children: selected === today ? "امروز" : "روز انتخاب‌شده"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-4xl font-extrabold leading-tight",
									children: DAYS[selected].name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-sm text-muted",
									children: [
										toFa(stats.done),
										" از ",
										toFa(stats.total),
										" کار · ",
										toFa(stats.pct),
										"٪"
									]
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setEditor({
									day: selected,
									isNew: true,
									task: {
										id: newId(),
										title: "",
										start: 480,
										end: 540,
										category: "other"
									}
								}),
								className: "inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-4 text-sm font-bold text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), "کار جدید"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-1.5 overflow-hidden rounded-full bg-raised",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "progress-fill h-full bg-accent",
								style: { width: `${stats.pct}%` }
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [[
								["all", "همه"],
								["open", "باقی‌مانده"],
								["done", "انجام‌شده"]
							].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setFilter(id),
								className: `min-h-10 rounded-full px-4 text-sm ${filter === id ? "bg-fg text-bg" : "border border-line text-muted"}`,
								children: label
							}, id)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex min-h-10 min-w-40 flex-1 items-center gap-2 rounded-full border border-line bg-surface px-3 text-sm text-muted",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "size-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: query,
									onChange: (e) => setQuery(e.target.value),
									placeholder: "جستجو در کارها",
									className: "w-full bg-transparent text-fg outline-none placeholder:text-faint"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "space-y-2",
							children: tasks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "rounded-card border border-dashed border-line-strong px-4 py-10 text-center text-muted",
								children: "کاری با این فیلتر پیدا نشد."
							}) : tasks.map((task, i) => {
								const done = !!plan.done[task.id];
								const live = isNow(task, now);
								const checkable = task.category !== "sleep";
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: `task-row flex items-stretch gap-3 rounded-card border bg-surface p-3 ${live ? "is-live border-accent" : "border-line"} ${done ? "opacity-60" : ""}`,
									style: { animationDelay: `${Math.min(i, 8) * 40}ms` },
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: !checkable,
											onClick: () => checkable && toggle(task.id),
											"aria-label": done ? "برداشتن تیک" : "انجام شد",
											className: `check-box grid size-11 shrink-0 place-items-center rounded-2xl border ${done ? "is-on border-accent bg-accent text-white" : "border-line-strong bg-raised text-transparent"} disabled:opacity-40`,
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-5" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setEditor({
												day: selected,
												task,
												isNew: false
											}),
											className: "min-w-0 flex-1 text-right",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `block font-bold ${done ? "line-through" : ""}`,
													children: task.title
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "tabular-nums",
															children: [
																fmtTime(task.start),
																" – ",
																fmtTime(task.end)
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: fmtDuration(duration(task.start, task.end)) }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "rounded-full bg-accent-dim px-2 py-0.5 text-ok",
															children: CATEGORIES[task.category]
														}),
														task.flexible ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "منعطف" }) : null,
														live ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-accent-2",
															children: "الان"
														}) : null
													]
												}),
												task.note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "mt-1 block text-sm text-muted",
													children: task.note
												}) : null
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "my-auto size-4 text-faint" })
									]
								}, task.id);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block rounded-card border border-line bg-surface p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted",
								children: "یادداشت این روز"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								value: day.note,
								onChange: (e) => setNote(e.target.value),
								rows: 3,
								placeholder: "چیزی که فقط مال امروز است…",
								className: "mt-2 w-full resize-none bg-transparent text-sm leading-relaxed outline-none placeholder:text-faint"
							})]
						})
					]
				}, selected)]
			}),
			editor ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Editor, {
				dayName: DAYS[editor.day].name,
				initial: editor.task,
				isNew: editor.isNew,
				onClose: () => setEditor(null),
				onSave: saveTask,
				onDelete: () => deleteTask(editor.task.id)
			}) : null,
			settings ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
				title: "تنظیمات",
				onClose: () => setSettings(false),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-4 text-sm leading-relaxed text-muted",
						children: "روی آیفون، در سافاری دکمهٔ اشتراک را بزن و «Add to Home Screen» را انتخاب کن. آیکون شعله روی صفحهٔ اصلی می‌نشیند و برنامه تمام‌صفحه باز می‌شود."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RowBtn, {
								icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "size-4" }),
								label: "پاک کردن تیک‌های امروز",
								onClick: () => clearChecks("day")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RowBtn, {
								icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "size-4" }),
								label: "پاک کردن تیک‌های هفته",
								onClick: () => clearChecks("week")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RowBtn, {
								icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-4" }),
								label: "خروجی گرفتن",
								onClick: exportFile
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-2xl border border-line px-4 text-sm hover:bg-raised",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "size-4" }),
									"بازیابی از فایل",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "file",
										accept: "application/json",
										className: "hidden",
										onChange: (e) => {
											const f = e.target.files?.[0];
											if (f) importFile(f);
											e.target.value = "";
										}
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RowBtn, {
								icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-4" }),
								label: "بازگشت به برنامهٔ اصلی",
								danger: true,
								onClick: () => {
									update(createDefaultPlan());
									setMsg("برنامه به حالت اصلی برگشت.");
								}
							})
						]
					}),
					msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 text-center text-sm text-ok",
						children: msg
					}) : null
				]
			}) : null
		]
	});
}
function Cursor() {
	const dot = (0, import_react.useRef)(null);
	const ring = (0, import_react.useRef)(null);
	const hot = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (!window.matchMedia("(pointer: fine)").matches) return;
		const pos = {
			x: -40,
			y: -40
		};
		const lag = {
			x: -40,
			y: -40
		};
		let frame = 0;
		const place = (el, x, y) => {
			if (el) el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
		};
		const loop = () => {
			lag.x += (pos.x - lag.x) * .18;
			lag.y += (pos.y - lag.y) * .18;
			place(ring.current, lag.x, lag.y);
			frame = requestAnimationFrame(loop);
		};
		const move = (e) => {
			pos.x = e.clientX;
			pos.y = e.clientY;
			place(dot.current, pos.x, pos.y);
			const next = Boolean(e.target?.closest("button, a, input, textarea, label"));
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref: ring,
		className: "ember-cursor-ring",
		style: { transform: "translate3d(-40px,-40px,0)" }
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref: dot,
		className: "ember-cursor-dot",
		style: { transform: "translate3d(-40px,-40px,0)" }
	})] });
}
function RowBtn({ icon, label, onClick, danger }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick,
		className: `flex min-h-12 w-full items-center gap-3 rounded-2xl border border-line px-4 text-sm hover:bg-raised ${danger ? "text-accent-2" : ""}`,
		children: [icon, label]
	});
}
function Sheet({ title, onClose, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "ember-backdrop fixed inset-0 z-40 grid items-end justify-center bg-black/70 p-0 sm:items-center sm:p-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			"aria-label": "بستن",
			className: "absolute inset-0",
			onClick: onClose
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ember-sheet relative z-10 w-full max-w-md rounded-t-3xl border border-line bg-surface p-5 sm:rounded-3xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-xl font-extrabold",
					children: title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					className: "grid size-10 place-items-center rounded-full border border-line",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
				})]
			}), children]
		})]
	});
}
function Editor({ dayName, initial, isNew, onSave, onDelete, onClose }) {
	const [title, setTitle] = (0, import_react.useState)(initial.title);
	const [start, setStart] = (0, import_react.useState)(fmtTime(initial.start));
	const [end, setEnd] = (0, import_react.useState)(fmtTime(initial.end));
	const [note, setNote] = (0, import_react.useState)(initial.note ?? "");
	const [category, setCategory] = (0, import_react.useState)(initial.category);
	const [flexible, setFlexible] = (0, import_react.useState)(!!initial.flexible);
	const [error, setError] = (0, import_react.useState)("");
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
		const task = {
			id: initial.id,
			title: title.trim(),
			start: s,
			end: e,
			category
		};
		if (note.trim()) task.note = note.trim();
		if (flexible) task.flexible = true;
		onSave(task);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
		title: isNew ? "کار جدید" : "ویرایش کار",
		onClose,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-3 text-sm text-muted",
				children: dayName
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block text-xs text-muted",
				children: ["عنوان", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: title,
					onChange: (e) => setTitle(e.target.value),
					className: "mt-1 mb-3 w-full rounded-2xl border border-line bg-bg px-3 py-3 text-sm text-fg outline-none focus:border-accent"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-3 grid grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "text-xs text-muted",
					children: ["شروع", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: start,
						onChange: (e) => setStart(e.target.value),
						inputMode: "numeric",
						className: "mt-1 w-full rounded-2xl border border-line bg-bg px-3 py-3 text-center text-sm text-fg outline-none focus:border-accent"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "text-xs text-muted",
					children: ["پایان", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: end,
						onChange: (e) => setEnd(e.target.value),
						inputMode: "numeric",
						className: "mt-1 w-full rounded-2xl border border-line bg-bg px-3 py-3 text-center text-sm text-fg outline-none focus:border-accent"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block text-xs text-muted",
				children: ["یادداشت", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: note,
					onChange: (e) => setNote(e.target.value),
					rows: 2,
					className: "mt-1 mb-3 w-full resize-none rounded-2xl border border-line bg-bg px-3 py-3 text-sm text-fg outline-none focus:border-accent"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-3 flex flex-wrap gap-2",
				children: CATEGORY_ORDER.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setCategory(id),
					className: `rounded-full px-3 py-1.5 text-xs ${category === id ? "bg-accent text-white" : "border border-line text-muted"}`,
					children: CATEGORIES[id]
				}, id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => setFlexible((v) => !v),
				className: "mb-4 flex items-center gap-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `grid size-5 place-items-center rounded-md border ${flexible ? "border-accent bg-accent" : "border-line"}`,
					children: flexible ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3 text-white" }) : null
				}), "زمان منعطف"]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-3 text-sm text-accent-2",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: commit,
					className: "min-h-11 flex-1 rounded-full bg-accent font-bold text-white",
					children: "ذخیره"
				}), !isNew ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onDelete,
					className: "min-h-11 rounded-full border border-accent px-4 text-accent-2",
					children: "حذف"
				}) : null]
			})
		]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ember, {});
}
//#endregion
export { Home as component };
