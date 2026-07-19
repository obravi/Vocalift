export type ExerciseCategory =
  | 'barbell'
  | 'dumbbell'
  | 'machine'
  | 'bodyweight'
  | 'kushti'
  | 'cardio'
  | 'mobility';

export type ExerciseUnit = 'reps' | 'duration' | 'distance';

export interface ExerciseDef {
  id: string;
  name: string;
  category: ExerciseCategory;
  unit: ExerciseUnit;
  aliases?: string[];
  muscles?: string[];
}

export interface SetEntry {
  id: string;
  reps?: number;
  weightKg?: number;
  durationSec?: number;
  distanceM?: number;
  toFailure?: boolean;
  rpe?: number;
  completed: boolean;
}

export interface WorkoutExercise {
  id: string;
  exerciseId?: string; // link into library when matched
  name: string;
  sets: SetEntry[];
  restSec?: number;
  notes?: string;
}

export interface Workout {
  id: string;
  name: string;
  startedAt: number; // epoch ms
  finishedAt?: number;
  exercises: WorkoutExercise[];
  notes?: string;
  fromVoice?: boolean;
}

export interface WorkoutTemplate {
  id: string;
  name: string;
  description?: string;
  exercises: WorkoutExercise[];
  builtin?: boolean;
}

export interface Measurement {
  id: string;
  date: number;
  weightKg?: number;
  bodyFatPct?: number;
  note?: string;
}

export interface PersonalRecord {
  exerciseName: string;
  weightKg?: number;
  reps?: number;
  volume?: number;
  date: number;
}
