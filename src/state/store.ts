import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Measurement,
  SetEntry,
  Workout,
  WorkoutExercise,
  WorkoutTemplate,
} from '../types';
import { ParsedExercise } from '../logic/voiceParser';

let idCounter = 0;
export function uid(): string {
  idCounter += 1;
  return `${Date.now().toString(36)}-${idCounter.toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function parsedToWorkoutExercises(parsed: ParsedExercise[]): WorkoutExercise[] {
  return parsed.map((p) => ({
    id: uid(),
    exerciseId: p.exerciseId,
    name: p.name,
    restSec: p.restSec,
    notes: p.notes,
    sets: Array.from({ length: Math.max(1, p.sets) }, (): SetEntry => ({
      id: uid(),
      reps: p.reps,
      weightKg: p.weightKg,
      durationSec: p.durationSec,
      distanceM: p.distanceM,
      toFailure: p.toFailure,
      completed: false,
    })),
  }));
}

export const BUILTIN_TEMPLATES: WorkoutTemplate[] = [
  {
    id: 'tpl-ppl-push',
    name: 'Push Day',
    description: 'Chest, shoulders, triceps',
    builtin: true,
    exercises: parsedToWorkoutExercises([
      { name: 'Bench Press', exerciseId: 'bench-press', sets: 4, reps: 8, restSec: 120 },
      { name: 'Overhead Press', exerciseId: 'overhead-press', sets: 3, reps: 10, restSec: 90 },
      { name: 'Dumbbell Fly', exerciseId: 'db-fly', sets: 3, reps: 12, restSec: 60 },
      { name: 'Triceps Pushdown', exerciseId: 'triceps-pushdown', sets: 3, reps: 12, restSec: 60 },
    ]),
  },
  {
    id: 'tpl-ppl-pull',
    name: 'Pull Day',
    description: 'Back and biceps',
    builtin: true,
    exercises: parsedToWorkoutExercises([
      { name: 'Deadlift', exerciseId: 'deadlift', sets: 3, reps: 5, restSec: 180 },
      { name: 'Pull-Up', exerciseId: 'pull-up', sets: 4, reps: 8, restSec: 120 },
      { name: 'Barbell Row', exerciseId: 'barbell-row', sets: 3, reps: 10, restSec: 90 },
      { name: 'Dumbbell Curl', exerciseId: 'db-curl', sets: 3, reps: 12, restSec: 60 },
    ]),
  },
  {
    id: 'tpl-ppl-legs',
    name: 'Leg Day',
    description: 'Quads, hamstrings, calves',
    builtin: true,
    exercises: parsedToWorkoutExercises([
      { name: 'Back Squat', exerciseId: 'squat', sets: 5, reps: 5, restSec: 180 },
      { name: 'Romanian Deadlift', exerciseId: 'romanian-deadlift', sets: 3, reps: 10, restSec: 120 },
      { name: 'Leg Press', exerciseId: 'leg-press', sets: 3, reps: 12, restSec: 90 },
      { name: 'Calf Raise (Machine)', exerciseId: 'calf-raise-machine', sets: 4, reps: 15, restSec: 60 },
    ]),
  },
  {
    id: 'tpl-kushti-akhada',
    name: 'Akhada Morning Session',
    description: 'Traditional Kushti conditioning',
    builtin: true,
    exercises: parsedToWorkoutExercises([
      { name: 'Surya Namaskar', exerciseId: 'surya-namaskar', sets: 1, reps: 12 },
      { name: 'Dand (Hindu Push-Up)', exerciseId: 'dand', sets: 4, reps: 25, restSec: 60 },
      { name: 'Baithak (Hindu Squat)', exerciseId: 'baithak', sets: 4, reps: 50, restSec: 60 },
      { name: 'Gada Swing', exerciseId: 'gada-swing', sets: 3, reps: 20, restSec: 90 },
      { name: 'Wrestler Bridge', exerciseId: 'bridge-kushti', sets: 3, durationSec: 60, restSec: 60 },
      { name: 'Rope Mallakhamb', exerciseId: 'rope-mallakhamb', sets: 3, durationSec: 120, restSec: 120 },
    ]),
  },
  {
    id: 'tpl-fullbody-bw',
    name: 'Full Body Bodyweight',
    description: 'No equipment needed',
    builtin: true,
    exercises: parsedToWorkoutExercises([
      { name: 'Push-Up', exerciseId: 'push-up', sets: 4, reps: 15, restSec: 60 },
      { name: 'Pull-Up', exerciseId: 'pull-up', sets: 4, reps: 8, restSec: 90 },
      { name: 'Bodyweight Squat', exerciseId: 'bodyweight-squat', sets: 4, reps: 20, restSec: 60 },
      { name: 'Plank', exerciseId: 'plank', sets: 3, durationSec: 60, restSec: 45 },
      { name: 'Burpee', exerciseId: 'burpee', sets: 3, reps: 12, restSec: 60 },
    ]),
  },
];

interface AppState {
  workouts: Workout[]; // finished history, newest first
  templates: WorkoutTemplate[];
  activeWorkout: Workout | null;
  measurements: Measurement[];
  restTimerEndsAt: number | null;

  startWorkout: (name: string, exercises?: WorkoutExercise[], fromVoice?: boolean) => void;
  discardActiveWorkout: () => void;
  finishActiveWorkout: () => void;
  updateActiveWorkout: (mutate: (w: Workout) => Workout) => void;
  toggleSetCompleted: (exerciseId: string, setId: string) => void;
  addSetToExercise: (exerciseId: string) => void;
  addExerciseToActive: (ex: WorkoutExercise) => void;
  removeExerciseFromActive: (exerciseId: string) => void;
  updateSet: (exerciseId: string, setId: string, patch: Partial<SetEntry>) => void;

  saveTemplate: (tpl: WorkoutTemplate) => void;
  deleteTemplate: (id: string) => void;
  deleteWorkout: (id: string) => void;

  addMeasurement: (m: Measurement) => void;
  deleteMeasurement: (id: string) => void;

  startRestTimer: (seconds: number) => void;
  clearRestTimer: () => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      workouts: [],
      templates: BUILTIN_TEMPLATES,
      activeWorkout: null,
      measurements: [],
      restTimerEndsAt: null,

      startWorkout: (name, exercises = [], fromVoice = false) =>
        set({
          activeWorkout: {
            id: uid(),
            name: name || 'Workout',
            startedAt: Date.now(),
            exercises,
            fromVoice,
          },
        }),

      discardActiveWorkout: () => set({ activeWorkout: null, restTimerEndsAt: null }),

      finishActiveWorkout: () => {
        const w = get().activeWorkout;
        if (!w) return;
        const finished: Workout = { ...w, finishedAt: Date.now() };
        set((s) => ({
          activeWorkout: null,
          restTimerEndsAt: null,
          workouts: [finished, ...s.workouts],
        }));
      },

      updateActiveWorkout: (mutate) =>
        set((s) => (s.activeWorkout ? { activeWorkout: mutate(s.activeWorkout) } : s)),

      toggleSetCompleted: (exerciseId, setId) =>
        get().updateActiveWorkout((w) => ({
          ...w,
          exercises: w.exercises.map((ex) =>
            ex.id !== exerciseId
              ? ex
              : {
                  ...ex,
                  sets: ex.sets.map((st) =>
                    st.id === setId ? { ...st, completed: !st.completed } : st
                  ),
                }
          ),
        })),

      addSetToExercise: (exerciseId) =>
        get().updateActiveWorkout((w) => ({
          ...w,
          exercises: w.exercises.map((ex) => {
            if (ex.id !== exerciseId) return ex;
            const last = ex.sets[ex.sets.length - 1];
            return {
              ...ex,
              sets: [
                ...ex.sets,
                { ...(last ?? {}), id: uid(), completed: false } as SetEntry,
              ],
            };
          }),
        })),

      addExerciseToActive: (ex) =>
        get().updateActiveWorkout((w) => ({ ...w, exercises: [...w.exercises, ex] })),

      removeExerciseFromActive: (exerciseId) =>
        get().updateActiveWorkout((w) => ({
          ...w,
          exercises: w.exercises.filter((ex) => ex.id !== exerciseId),
        })),

      updateSet: (exerciseId, setId, patch) =>
        get().updateActiveWorkout((w) => ({
          ...w,
          exercises: w.exercises.map((ex) =>
            ex.id !== exerciseId
              ? ex
              : {
                  ...ex,
                  sets: ex.sets.map((st) => (st.id === setId ? { ...st, ...patch } : st)),
                }
          ),
        })),

      saveTemplate: (tpl) =>
        set((s) => ({
          templates: [tpl, ...s.templates.filter((t) => t.id !== tpl.id)],
        })),

      deleteTemplate: (id) =>
        set((s) => ({ templates: s.templates.filter((t) => t.id !== id) })),

      deleteWorkout: (id) =>
        set((s) => ({ workouts: s.workouts.filter((w) => w.id !== id) })),

      addMeasurement: (m) =>
        set((s) => ({
          measurements: [m, ...s.measurements].sort((a, b) => b.date - a.date),
        })),

      deleteMeasurement: (id) =>
        set((s) => ({ measurements: s.measurements.filter((m) => m.id !== id) })),

      startRestTimer: (seconds) => set({ restTimerEndsAt: Date.now() + seconds * 1000 }),
      clearRestTimer: () => set({ restTimerEndsAt: null }),
    }),
    {
      name: 'vocalift-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        workouts: s.workouts,
        templates: s.templates,
        activeWorkout: s.activeWorkout,
        measurements: s.measurements,
      }),
    }
  )
);
