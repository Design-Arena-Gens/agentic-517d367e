"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  Flame,
  HeartPulse,
  ListChecks,
  Plus,
  RefreshCcw,
  Sparkles,
  Trash2,
} from "lucide-react";

type DayKey =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

type WorkoutCategory = "Strength" | "Cardio" | "Mobility" | "Recovery";

type Workout = {
  id: string;
  title: string;
  category: WorkoutCategory;
  duration?: number;
  sets?: number;
  reps?: number;
  notes?: string;
  completed: boolean;
};

type PlannerState = Record<DayKey, Workout[]>;

const STORAGE_KEY = "mobile-workout-planner-v1";

const categories: WorkoutCategory[] = [
  "Strength",
  "Cardio",
  "Mobility",
  "Recovery",
];

const weekDays: {
  key: DayKey;
  label: string;
  focus: string;
  accent: string;
}[] = [
  {
    key: "monday",
    label: "Monday",
    focus: "Lower Body Strength",
    accent: "from-emerald-500/20 via-emerald-500/10 to-transparent",
  },
  {
    key: "tuesday",
    label: "Tuesday",
    focus: "Cardio Conditioning",
    accent: "from-sky-500/20 via-sky-500/10 to-transparent",
  },
  {
    key: "wednesday",
    label: "Wednesday",
    focus: "Upper Body Power",
    accent: "from-purple-500/20 via-purple-500/10 to-transparent",
  },
  {
    key: "thursday",
    label: "Thursday",
    focus: "Mobility + Core",
    accent: "from-orange-500/20 via-orange-500/10 to-transparent",
  },
  {
    key: "friday",
    label: "Friday",
    focus: "Total Body Strength",
    accent: "from-rose-500/20 via-rose-500/10 to-transparent",
  },
  {
    key: "saturday",
    label: "Saturday",
    focus: "Endurance / Outdoor",
    accent: "from-amber-500/20 via-amber-500/10 to-transparent",
  },
  {
    key: "sunday",
    label: "Sunday",
    focus: "Recovery Reset",
    accent: "from-teal-500/20 via-teal-500/10 to-transparent",
  },
];

type FormState = {
  title: string;
  category: WorkoutCategory;
  duration: string;
  sets: string;
  reps: string;
  notes: string;
};

const createDefaultPlan = (): PlannerState => ({
  monday: [
    {
      id: "monday-1",
      title: "Heavy Lower Body",
      category: "Strength",
      duration: 55,
      sets: 4,
      reps: 6,
      notes: "Back squats, RDLs, walking lunges",
      completed: false,
    },
    {
      id: "monday-2",
      title: "Core Finisher",
      category: "Mobility",
      duration: 12,
      sets: 3,
      reps: 10,
      notes: "Hanging leg raises, Pallof press",
      completed: false,
    },
  ],
  tuesday: [
    {
      id: "tuesday-1",
      title: "Intervals Ride",
      category: "Cardio",
      duration: 40,
      notes: "6 x 3' hard / 90\" easy on bike",
      completed: false,
    },
    {
      id: "tuesday-2",
      title: "Mobility Reset",
      category: "Mobility",
      duration: 15,
      notes: "Hip openers, thoracic rotations",
      completed: false,
    },
  ],
  wednesday: [
    {
      id: "wednesday-1",
      title: "Upper Push/Pull",
      category: "Strength",
      duration: 50,
      sets: 4,
      reps: 8,
      notes: "Bench press, row, shoulder complex",
      completed: false,
    },
    {
      id: "wednesday-2",
      title: "Conditioning Circuit",
      category: "Cardio",
      duration: 18,
      notes: "Ski erg, kettlebell swings, burpees",
      completed: false,
    },
  ],
  thursday: [
    {
      id: "thursday-1",
      title: "Flow & Stability",
      category: "Mobility",
      duration: 35,
      notes: "Yoga flow, single-leg balance drills",
      completed: false,
    },
    {
      id: "thursday-2",
      title: "Zone 2 Jog",
      category: "Cardio",
      duration: 30,
      notes: "Easy conversational pace",
      completed: false,
    },
  ],
  friday: [
    {
      id: "friday-1",
      title: "Total Body Complex",
      category: "Strength",
      duration: 45,
      sets: 5,
      reps: 5,
      notes: "Barbell complexes, sled pushes",
      completed: false,
    },
    {
      id: "friday-2",
      title: "Sprint Ladder",
      category: "Cardio",
      duration: 20,
      notes: "10 x 60m sprints, walk back recovery",
      completed: false,
    },
  ],
  saturday: [
    {
      id: "saturday-1",
      title: "Trail Run",
      category: "Cardio",
      duration: 60,
      notes: "Stay Zone 3 max, focus on cadence",
      completed: false,
    },
    {
      id: "saturday-2",
      title: "Power Yoga",
      category: "Mobility",
      duration: 30,
      notes: "Vinyasa emphasis on hip stability",
      completed: false,
    },
  ],
  sunday: [
    {
      id: "sunday-1",
      title: "Active Recovery",
      category: "Recovery",
      duration: 25,
      notes: "Contrast shower, foam rolling, breathwork",
      completed: false,
    },
  ],
});

const blankForm = (): FormState => ({
  title: "",
  category: "Strength",
  duration: "",
  sets: "",
  reps: "",
  notes: "",
});

const categoryBadgeStyles: Record<WorkoutCategory, string> = {
  Strength: "bg-emerald-500/15 text-emerald-300 border border-emerald-400/30",
  Cardio: "bg-sky-500/15 text-sky-200 border border-sky-400/40",
  Mobility: "bg-amber-500/15 text-amber-200 border border-amber-400/30",
  Recovery: "bg-rose-500/15 text-rose-200 border border-rose-400/30",
};

const getWeekInfo = () => {
  const today = new Date();
  const currentDay = today.getDay();
  const diffToMonday = currentDay === 0 ? -6 : 1 - currentDay;
  const start = new Date(today);
  start.setDate(today.getDate() + diffToMonday);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);

  const rangeFormatter = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  });

  const weekRange = `${rangeFormatter.format(start)} – ${rangeFormatter.format(
    end,
  )}`;

  const startOfYear = new Date(start.getFullYear(), 0, 1);
  const pastDays = Math.floor(
    (start.getTime() - startOfYear.getTime()) / 86400000,
  );
  const weekNumber = Math.ceil((pastDays + startOfYear.getDay() + 1) / 7);

  return { weekRange, weekNumber };
};

export function WeeklyPlanner() {
  const [plan, setPlan] = useState<PlannerState>(createDefaultPlan);
  const [hydrated, setHydrated] = useState(false);
  const [activeDay, setActiveDay] = useState<DayKey>("monday");
  const [formState, setFormState] = useState<FormState>(blankForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [weekInfo] = useState(() => getWeekInfo());

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: PlannerState = JSON.parse(stored);
        setPlan(parsed);
      }
    } catch {
      setPlan(createDefaultPlan());
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated || typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
  }, [plan, hydrated]);

  const stats = useMemo(() => {
    const totals = {
      workouts: 0,
      completed: 0,
      minutes: 0,
      categoryLoad: {} as Record<WorkoutCategory, number>,
    };

    (Object.keys(plan) as DayKey[]).forEach((day) => {
      plan[day].forEach((workout) => {
        totals.workouts += 1;
        if (workout.completed) totals.completed += 1;
        if (workout.duration) totals.minutes += workout.duration;
        totals.categoryLoad[workout.category] =
          (totals.categoryLoad[workout.category] ?? 0) + (workout.duration ?? 30);
      });
    });

    const focusCategory = Object.entries(totals.categoryLoad).sort(
      (a, b) => b[1] - a[1],
    )[0]?.[0];

    return {
      ...totals,
      focusCategory,
      completionRate:
        totals.workouts === 0
          ? 0
          : Math.round((totals.completed / totals.workouts) * 100),
    };
  }, [plan]);

  const activeDayWorkouts = plan[activeDay] ?? [];

  const handleFormChange = (
    key: keyof FormState,
    value: string | WorkoutCategory,
  ) => {
    setFormState((prev) => ({
      ...prev,
      [key]: value,
    }));
    if (formError) setFormError(null);
  };

  const handleSubmit = () => {
    const trimmedTitle = formState.title.trim();
    if (!trimmedTitle) {
      setFormError("Give this session a name so it’s easy to spot later.");
      return;
    }

    const newWorkout: Workout = {
      id: `${activeDay}-${Date.now()}`,
      title: trimmedTitle,
      category: formState.category,
      duration: formState.duration ? Number(formState.duration) : undefined,
      sets: formState.sets ? Number(formState.sets) : undefined,
      reps: formState.reps ? Number(formState.reps) : undefined,
      notes: formState.notes.trim() ? formState.notes.trim() : undefined,
      completed: false,
    };

    setPlan((prev) => ({
      ...prev,
      [activeDay]: [...prev[activeDay], newWorkout],
    }));
    setFormState(blankForm());
  };

  const toggleCompleted = (day: DayKey, id: string) => {
    setPlan((prev) => ({
      ...prev,
      [day]: prev[day].map((workout) =>
        workout.id === id
          ? { ...workout, completed: !workout.completed }
          : workout,
      ),
    }));
  };

  const deleteWorkout = (day: DayKey, id: string) => {
    setPlan((prev) => ({
      ...prev,
      [day]: prev[day].filter((workout) => workout.id !== id),
    }));
  };

  const resetWeek = () => {
    const nextPlan = createDefaultPlan();
    setPlan(nextPlan);
    setActiveDay("monday");
    setFormState(blankForm());
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextPlan));
    }
  };

  return (
    <div className="relative isolate flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-48 bg-gradient-to-b from-emerald-500/25 via-emerald-500/10 to-transparent blur-3xl" />
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 pb-20 pt-10 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-6 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <p className="inline-flex items-center gap-2 text-sm text-emerald-200">
              <CalendarCheck className="h-4 w-4" />
              Week {weekInfo.weekNumber}
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Mobile Training Planner
            </h1>
            <p className="text-sm text-slate-300 sm:text-base">
              Map out focused workouts for every day of the week, track
              completion, and keep your recovery balanced while you train.
            </p>
          </div>
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-4 text-emerald-100 sm:items-end">
            <span className="text-xs uppercase tracking-wide text-emerald-200/80">
              This Week
            </span>
            <span className="text-lg font-semibold">{weekInfo.weekRange}</span>
            <button
              onClick={resetWeek}
              className="inline-flex items-center gap-2 rounded-full border border-emerald-300/30 bg-white/5 px-3 py-1.5 text-xs font-medium text-emerald-100 transition hover:border-emerald-300/60 hover:bg-white/10"
            >
              <RefreshCcw className="h-3.5 w-3.5" />
              Reset to Baseline Week
            </button>
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <article className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur">
            <div className="flex items-center justify-between text-xs uppercase tracking-wide text-slate-300/80">
              Volume Target
              <Clock className="h-4 w-4 text-emerald-300" />
            </div>
            <p className="mt-3 text-3xl font-semibold">
              {stats.minutes}{" "}
              <span className="text-base font-normal text-slate-300">min</span>
            </p>
            <p className="mt-2 text-sm text-slate-400">
              Aim for 150+ minutes to balance strength and cardio work.
            </p>
          </article>
          <article className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur">
            <div className="flex items-center justify-between text-xs uppercase tracking-wide text-slate-300/80">
              Completion Rate
              <ListChecks className="h-4 w-4 text-sky-300" />
            </div>
            <p className="mt-3 text-3xl font-semibold">
              {stats.completionRate}
              <span className="text-base font-normal text-slate-300">%</span>
            </p>
            <p className="mt-2 text-sm text-slate-400">
              {stats.completed} of {stats.workouts} sessions locked in.
            </p>
          </article>
          <article className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur">
            <div className="flex items-center justify-between text-xs uppercase tracking-wide text-slate-300/80">
              Dominant Focus
              <Flame className="h-4 w-4 text-amber-300" />
            </div>
            <p className="mt-3 text-2xl font-semibold">
              {stats.focusCategory ?? "Mixed"}
            </p>
            <p className="mt-2 text-sm text-slate-400">
              Blend strength, cardio, and mobility for sustainable gains.
            </p>
          </article>
          <article className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur">
            <div className="flex items-center justify-between text-xs uppercase tracking-wide text-slate-300/80">
              Recovery Pulse
              <HeartPulse className="h-4 w-4 text-rose-300" />
            </div>
            <p className="mt-3 text-2xl font-semibold">
              {plan.sunday.filter((w) => w.category === "Recovery").length > 0
                ? "On Track"
                : "Needs Attention"}
            </p>
            <p className="mt-2 text-sm text-slate-400">
              Keep at least one recovery ritual every week.
            </p>
          </article>
        </section>

        <section className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-4">
            {weekDays.map((day) => {
              const dayWorkouts = plan[day.key];
              const totalMinutes = dayWorkouts.reduce(
                (acc, workout) => acc + (workout.duration ?? 0),
                0,
              );
              return (
                <article
                  key={day.key}
                  className={`relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-5 transition-shadow hover:shadow-lg hover:shadow-emerald-500/10`}
                >
                  <div
                    className={`pointer-events-none absolute inset-x-4 top-0 h-20 rounded-full bg-gradient-to-b ${day.accent}`}
                  />
                  <div className="relative flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setActiveDay(day.key)}
                          className={`text-sm font-medium uppercase tracking-wide transition ${
                            activeDay === day.key
                              ? "text-emerald-300"
                              : "text-slate-300 hover:text-emerald-200"
                          }`}
                        >
                          {day.label}
                        </button>
                        <span className="rounded-full border border-white/10 bg-white/10 px-2 py-0.5 text-xs text-slate-200">
                          {totalMinutes} min
                        </span>
                      </div>
                      <p className="text-sm text-slate-300">{day.focus}</p>
                    </div>
                    <button
                      onClick={() => {
                        setActiveDay(day.key);
                        setFormState((prev) => ({
                          ...blankForm(),
                          category: prev.category,
                        }));
                        setFormError(null);
                      }}
                      className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-emerald-300/40 hover:bg-emerald-500/15 hover:text-emerald-100"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Session
                    </button>
                  </div>

                  <div className="relative mt-4 space-y-3">
                    {dayWorkouts.length === 0 && (
                      <div className="rounded-2xl border border-dashed border-white/10 bg-black/5 p-4 text-sm text-slate-400">
                        Nothing scheduled yet. Tap add to design this day.
                      </div>
                    )}
                    {dayWorkouts.map((workout) => (
                      <div
                        key={workout.id}
                        className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 transition hover:border-emerald-400/40 hover:bg-slate-900/80"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => toggleCompleted(day.key, workout.id)}
                                className={`flex h-6 w-6 items-center justify-center rounded-full border transition ${
                                  workout.completed
                                    ? "border-emerald-400/70 bg-emerald-500/20 text-emerald-200"
                                    : "border-white/15 text-slate-400 hover:border-emerald-400/50 hover:text-emerald-100"
                                }`}
                                aria-label={
                                  workout.completed
                                    ? "Mark workout incomplete"
                                    : "Mark workout complete"
                                }
                              >
                                <CheckCircle2 className="h-4 w-4" />
                              </button>
                              <h3 className="text-sm font-semibold text-white">
                                {workout.title}
                              </h3>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-1 ${categoryBadgeStyles[workout.category]}`}
                              >
                                <Sparkles className="h-3 w-3" />
                                {workout.category}
                              </span>
                              {workout.duration && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2 py-1 text-slate-200">
                                  <Clock className="h-3 w-3" />
                                  {workout.duration} min
                                </span>
                              )}
                              {workout.sets && workout.reps && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2 py-1 text-slate-200">
                                  {workout.sets} × {workout.reps}
                                </span>
                              )}
                            </div>
                            {workout.notes && (
                              <p className="text-sm text-slate-300">{workout.notes}</p>
                            )}
                          </div>
                          <button
                            onClick={() => deleteWorkout(day.key, workout.id)}
                            className="rounded-full border border-transparent p-2 text-slate-400 transition hover:border-rose-400/40 hover:bg-rose-500/10 hover:text-rose-200"
                            aria-label="Delete workout"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>

          <aside className="flex h-max flex-col gap-4 rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wide text-emerald-200/80">
                  Build Your Session
                </p>
                <h2 className="text-xl font-semibold text-white">{`${
                  weekDays.find((day) => day.key === activeDay)?.label ?? "Day"
                } Plan`}</h2>
              </div>
              <div className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs text-slate-200">
                {activeDayWorkouts.length} booked
              </div>
            </div>

            <div className="space-y-3">
              <label className="block space-y-1">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-300">
                  Session Title
                </span>
                <input
                  value={formState.title}
                  onChange={(event) => handleFormChange("title", event.target.value)}
                  placeholder="e.g. EMOM strength circuit"
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400/60 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-300">
                  Category
                </span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {categories.map((category) => (
                    <button
                      key={category}
                      onClick={() => handleFormChange("category", category)}
                      className={`rounded-xl border px-3 py-2 text-sm transition ${
                        formState.category === category
                          ? "border-emerald-400/70 bg-emerald-500/15 text-emerald-100"
                          : "border-white/10 bg-black/30 text-slate-300 hover:border-emerald-400/40 hover:text-emerald-100"
                      }`}
                      type="button"
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="block space-y-1">
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-300">
                    Duration (min)
                  </span>
                  <input
                    value={formState.duration}
                    onChange={(event) => handleFormChange("duration", event.target.value)}
                    type="number"
                    min={0}
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400/60 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                    placeholder="45"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-300">
                    Sets
                  </span>
                  <input
                    value={formState.sets}
                    onChange={(event) => handleFormChange("sets", event.target.value)}
                    type="number"
                    min={0}
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400/60 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                    placeholder="4"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-300">
                    Reps / Time
                  </span>
                  <input
                    value={formState.reps}
                    onChange={(event) => handleFormChange("reps", event.target.value)}
                    type="number"
                    min={0}
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400/60 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                    placeholder="8"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-300">
                  Notes & Intent
                </span>
                <textarea
                  value={formState.notes}
                  onChange={(event) => handleFormChange("notes", event.target.value)}
                  rows={3}
                  placeholder="Coaching cues, equipment, pace targets…"
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400/60 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                />
              </label>

              {formError && (
                <p className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
                  {formError}
                </p>
              )}
            </div>

            <button
              onClick={handleSubmit}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-400/60 bg-emerald-500/20 px-4 py-3 text-sm font-medium text-emerald-50 transition hover:border-emerald-300 hover:bg-emerald-500/30"
            >
              <Plus className="h-4 w-4" />
              Save Session to {weekDays.find((day) => day.key === activeDay)?.label}
            </button>
            <div className="rounded-2xl border border-white/10 bg-black/30 p-4 text-sm text-slate-300">
              <div className="flex items-center gap-2 text-emerald-200">
                <Sparkles className="h-4 w-4" />
                Weekly Highlights
              </div>
              <ul className="mt-2 space-y-1 text-xs leading-5 text-slate-300">
                <li>
                  • Stack cardio next to recovery days to avoid burnout.
                </li>
                <li>• Keep at least one mobility block after heavy lifts.</li>
                <li>
                  • Switch categories during deload weeks for nervous system reset.
                </li>
              </ul>
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}

