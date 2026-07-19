import { PersonalRecord, Workout } from '../types';

export function workoutVolumeKg(w: Workout): number {
  let vol = 0;
  for (const ex of w.exercises) {
    for (const st of ex.sets) {
      if (st.weightKg && st.reps) vol += st.weightKg * st.reps;
    }
  }
  return Math.round(vol);
}

export function totalSets(w: Workout): number {
  return w.exercises.reduce((n, ex) => n + ex.sets.length, 0);
}

export function durationMin(w: Workout): number | undefined {
  if (!w.finishedAt) return undefined;
  return Math.max(1, Math.round((w.finishedAt - w.startedAt) / 60000));
}

function startOfDay(t: number): number {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function workoutsThisWeek(workouts: Workout[]): number {
  const now = new Date();
  const day = (now.getDay() + 6) % 7; // Monday = 0
  const monday = startOfDay(now.getTime()) - day * 86400000;
  return workouts.filter((w) => w.startedAt >= monday).length;
}

/** Consecutive days (ending today or yesterday) with at least one workout. */
export function currentStreak(workouts: Workout[]): number {
  if (workouts.length === 0) return 0;
  const days = new Set(workouts.map((w) => startOfDay(w.startedAt)));
  const today = startOfDay(Date.now());
  let cursor = days.has(today) ? today : today - 86400000;
  if (!days.has(cursor)) return 0;
  let streak = 0;
  while (days.has(cursor)) {
    streak++;
    cursor -= 86400000;
  }
  return streak;
}

export function computePRs(workouts: Workout[]): PersonalRecord[] {
  const best = new Map<string, PersonalRecord>();
  for (const w of workouts) {
    for (const ex of w.exercises) {
      for (const st of ex.sets) {
        if (!st.weightKg) continue;
        const prev = best.get(ex.name);
        if (!prev || st.weightKg > (prev.weightKg ?? 0)) {
          best.set(ex.name, {
            exerciseName: ex.name,
            weightKg: st.weightKg,
            reps: st.reps,
            date: w.startedAt,
          });
        }
      }
    }
  }
  return [...best.values()].sort((a, b) => (b.weightKg ?? 0) - (a.weightKg ?? 0));
}

/** Weekly volume for the last `weeks` weeks, oldest first. */
export function weeklyVolume(workouts: Workout[], weeks = 8): { label: string; volume: number }[] {
  const now = new Date();
  const day = (now.getDay() + 6) % 7;
  const thisMonday = startOfDay(now.getTime()) - day * 86400000;
  const out: { label: string; volume: number }[] = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const start = thisMonday - i * 7 * 86400000;
    const end = start + 7 * 86400000;
    const vol = workouts
      .filter((w) => w.startedAt >= start && w.startedAt < end)
      .reduce((n, w) => n + workoutVolumeKg(w), 0);
    const d = new Date(start);
    out.push({ label: `${d.getDate()}/${d.getMonth() + 1}`, volume: vol });
  }
  return out;
}

/** Map of yyyy-mm-dd -> workout count, for the calendar heatmap. */
export function workoutDayMap(workouts: Workout[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const w of workouts) {
    const d = new Date(w.startedAt);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return map;
}

export function formatDuration(sec?: number): string {
  if (!sec) return '';
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s ? `${m}m ${s}s` : `${m} min`;
}

export function formatDate(t: number): string {
  return new Date(t).toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}
