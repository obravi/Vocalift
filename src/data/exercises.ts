import { ExerciseDef } from '../types';

// Seed library: gym + bodyweight + Kushti/Pehlwani traditional exercises.
// Aliases feed the voice parser's fuzzy matcher, so include common spoken forms.
export const EXERCISES: ExerciseDef[] = [
  // ---- Barbell ----
  { id: 'bench-press', name: 'Bench Press', category: 'barbell', unit: 'reps', aliases: ['flat bench', 'barbell bench press', 'bench'], muscles: ['chest', 'triceps'] },
  { id: 'incline-bench-press', name: 'Incline Bench Press', category: 'barbell', unit: 'reps', aliases: ['incline bench', 'incline press'], muscles: ['chest'] },
  { id: 'squat', name: 'Back Squat', category: 'barbell', unit: 'reps', aliases: ['squat', 'squats', 'barbell squat'], muscles: ['quads', 'glutes'] },
  { id: 'front-squat', name: 'Front Squat', category: 'barbell', unit: 'reps', aliases: ['front squats'], muscles: ['quads'] },
  { id: 'deadlift', name: 'Deadlift', category: 'barbell', unit: 'reps', aliases: ['deadlifts', 'conventional deadlift'], muscles: ['back', 'hamstrings'] },
  { id: 'romanian-deadlift', name: 'Romanian Deadlift', category: 'barbell', unit: 'reps', aliases: ['rdl', 'romanian deadlifts', 'stiff leg deadlift'], muscles: ['hamstrings'] },
  { id: 'overhead-press', name: 'Overhead Press', category: 'barbell', unit: 'reps', aliases: ['ohp', 'military press', 'shoulder press', 'standing press'], muscles: ['shoulders'] },
  { id: 'barbell-row', name: 'Barbell Row', category: 'barbell', unit: 'reps', aliases: ['bent over row', 'bent-over row', 'barbell rows', 'pendlay row'], muscles: ['back'] },
  { id: 'barbell-curl', name: 'Barbell Curl', category: 'barbell', unit: 'reps', aliases: ['barbell curls', 'bicep curl barbell'], muscles: ['biceps'] },
  { id: 'hip-thrust', name: 'Hip Thrust', category: 'barbell', unit: 'reps', aliases: ['hip thrusts', 'barbell hip thrust'], muscles: ['glutes'] },
  { id: 'power-clean', name: 'Power Clean', category: 'barbell', unit: 'reps', aliases: ['power cleans', 'cleans'], muscles: ['full body'] },
  { id: 'push-press', name: 'Push Press', category: 'barbell', unit: 'reps', aliases: ['push presses'], muscles: ['shoulders'] },
  { id: 'good-morning', name: 'Good Morning', category: 'barbell', unit: 'reps', aliases: ['good mornings'], muscles: ['hamstrings', 'back'] },
  { id: 'barbell-lunge', name: 'Barbell Lunge', category: 'barbell', unit: 'reps', aliases: ['barbell lunges'], muscles: ['quads', 'glutes'] },
  { id: 'close-grip-bench', name: 'Close Grip Bench Press', category: 'barbell', unit: 'reps', aliases: ['close grip bench', 'cgbp'], muscles: ['triceps'] },

  // ---- Dumbbell ----
  { id: 'db-bench-press', name: 'Dumbbell Bench Press', category: 'dumbbell', unit: 'reps', aliases: ['dumbbell bench', 'db bench'], muscles: ['chest'] },
  { id: 'db-shoulder-press', name: 'Dumbbell Shoulder Press', category: 'dumbbell', unit: 'reps', aliases: ['db shoulder press', 'seated dumbbell press', 'dumbbell press'], muscles: ['shoulders'] },
  { id: 'db-row', name: 'Dumbbell Row', category: 'dumbbell', unit: 'reps', aliases: ['one arm row', 'single arm row', 'dumbbell rows'], muscles: ['back'] },
  { id: 'db-curl', name: 'Dumbbell Curl', category: 'dumbbell', unit: 'reps', aliases: ['dumbbell curls', 'bicep curls', 'biceps curl', 'curls'], muscles: ['biceps'] },
  { id: 'hammer-curl', name: 'Hammer Curl', category: 'dumbbell', unit: 'reps', aliases: ['hammer curls'], muscles: ['biceps', 'forearms'] },
  { id: 'lateral-raise', name: 'Lateral Raise', category: 'dumbbell', unit: 'reps', aliases: ['lateral raises', 'side raises', 'side laterals'], muscles: ['shoulders'] },
  { id: 'db-fly', name: 'Dumbbell Fly', category: 'dumbbell', unit: 'reps', aliases: ['dumbbell flyes', 'chest fly', 'flyes', 'flies'], muscles: ['chest'] },
  { id: 'goblet-squat', name: 'Goblet Squat', category: 'dumbbell', unit: 'reps', aliases: ['goblet squats'], muscles: ['quads'] },
  { id: 'db-lunge', name: 'Dumbbell Lunge', category: 'dumbbell', unit: 'reps', aliases: ['lunges', 'walking lunges', 'dumbbell lunges'], muscles: ['quads', 'glutes'] },
  { id: 'db-romanian-deadlift', name: 'Dumbbell Romanian Deadlift', category: 'dumbbell', unit: 'reps', aliases: ['dumbbell rdl', 'db rdl'], muscles: ['hamstrings'] },
  { id: 'overhead-triceps-extension', name: 'Overhead Triceps Extension', category: 'dumbbell', unit: 'reps', aliases: ['triceps extension', 'tricep extensions', 'overhead extension', 'skull crushers'], muscles: ['triceps'] },
  { id: 'db-shrug', name: 'Dumbbell Shrug', category: 'dumbbell', unit: 'reps', aliases: ['shrugs'], muscles: ['traps'] },
  { id: 'farmer-carry', name: "Farmer's Carry", category: 'dumbbell', unit: 'distance', aliases: ['farmers walk', 'farmer walk', 'farmers carry'], muscles: ['grip', 'full body'] },

  // ---- Machine / Cable ----
  { id: 'lat-pulldown', name: 'Lat Pulldown', category: 'machine', unit: 'reps', aliases: ['pulldown', 'lat pulldowns', 'pull downs'], muscles: ['back'] },
  { id: 'seated-cable-row', name: 'Seated Cable Row', category: 'machine', unit: 'reps', aliases: ['cable row', 'cable rows', 'seated row'], muscles: ['back'] },
  { id: 'leg-press', name: 'Leg Press', category: 'machine', unit: 'reps', aliases: ['leg presses'], muscles: ['quads'] },
  { id: 'leg-extension', name: 'Leg Extension', category: 'machine', unit: 'reps', aliases: ['leg extensions'], muscles: ['quads'] },
  { id: 'leg-curl', name: 'Leg Curl', category: 'machine', unit: 'reps', aliases: ['leg curls', 'hamstring curl', 'hamstring curls'], muscles: ['hamstrings'] },
  { id: 'cable-fly', name: 'Cable Fly', category: 'machine', unit: 'reps', aliases: ['cable crossover', 'cable flyes'], muscles: ['chest'] },
  { id: 'triceps-pushdown', name: 'Triceps Pushdown', category: 'machine', unit: 'reps', aliases: ['pushdown', 'rope pushdown', 'tricep pushdowns'], muscles: ['triceps'] },
  { id: 'cable-curl', name: 'Cable Curl', category: 'machine', unit: 'reps', aliases: ['cable curls'], muscles: ['biceps'] },
  { id: 'pec-deck', name: 'Pec Deck', category: 'machine', unit: 'reps', aliases: ['machine fly', 'pec dec'], muscles: ['chest'] },
  { id: 'smith-machine-squat', name: 'Smith Machine Squat', category: 'machine', unit: 'reps', aliases: ['smith squat'], muscles: ['quads'] },
  { id: 'calf-raise-machine', name: 'Calf Raise (Machine)', category: 'machine', unit: 'reps', aliases: ['calf raises', 'calf raise', 'standing calf raise'], muscles: ['calves'] },
  { id: 'face-pull', name: 'Face Pull', category: 'machine', unit: 'reps', aliases: ['face pulls'], muscles: ['rear delts'] },

  // ---- Bodyweight ----
  { id: 'push-up', name: 'Push-Up', category: 'bodyweight', unit: 'reps', aliases: ['pushups', 'push ups', 'push up', 'press ups'], muscles: ['chest', 'triceps'] },
  { id: 'pull-up', name: 'Pull-Up', category: 'bodyweight', unit: 'reps', aliases: ['pullups', 'pull ups', 'pull up'], muscles: ['back', 'biceps'] },
  { id: 'chin-up', name: 'Chin-Up', category: 'bodyweight', unit: 'reps', aliases: ['chinups', 'chin ups'], muscles: ['back', 'biceps'] },
  { id: 'dip', name: 'Dips', category: 'bodyweight', unit: 'reps', aliases: ['dips', 'parallel bar dips', 'chest dips'], muscles: ['chest', 'triceps'] },
  { id: 'bodyweight-squat', name: 'Bodyweight Squat', category: 'bodyweight', unit: 'reps', aliases: ['air squats', 'air squat', 'bodyweight squats'], muscles: ['quads'] },
  { id: 'plank', name: 'Plank', category: 'bodyweight', unit: 'duration', aliases: ['planks', 'plank hold'], muscles: ['core'] },
  { id: 'side-plank', name: 'Side Plank', category: 'bodyweight', unit: 'duration', aliases: ['side planks'], muscles: ['core'] },
  { id: 'sit-up', name: 'Sit-Up', category: 'bodyweight', unit: 'reps', aliases: ['situps', 'sit ups'], muscles: ['core'] },
  { id: 'crunch', name: 'Crunch', category: 'bodyweight', unit: 'reps', aliases: ['crunches'], muscles: ['core'] },
  { id: 'leg-raise', name: 'Hanging Leg Raise', category: 'bodyweight', unit: 'reps', aliases: ['leg raises', 'hanging leg raises'], muscles: ['core'] },
  { id: 'burpee', name: 'Burpee', category: 'bodyweight', unit: 'reps', aliases: ['burpees'], muscles: ['full body'] },
  { id: 'mountain-climber', name: 'Mountain Climbers', category: 'bodyweight', unit: 'reps', aliases: ['mountain climbers'], muscles: ['core'] },
  { id: 'lunge-bw', name: 'Bodyweight Lunge', category: 'bodyweight', unit: 'reps', aliases: ['bodyweight lunges'], muscles: ['quads'] },
  { id: 'pistol-squat', name: 'Pistol Squat', category: 'bodyweight', unit: 'reps', aliases: ['pistol squats', 'single leg squat'], muscles: ['quads'] },
  { id: 'handstand-push-up', name: 'Handstand Push-Up', category: 'bodyweight', unit: 'reps', aliases: ['handstand pushups', 'hspu'], muscles: ['shoulders'] },
  { id: 'muscle-up', name: 'Muscle-Up', category: 'bodyweight', unit: 'reps', aliases: ['muscle ups'], muscles: ['back', 'chest'] },
  { id: 'glute-bridge', name: 'Glute Bridge', category: 'bodyweight', unit: 'reps', aliases: ['glute bridges'], muscles: ['glutes'] },
  { id: 'jump-squat', name: 'Jump Squat', category: 'bodyweight', unit: 'reps', aliases: ['jump squats'], muscles: ['quads'] },
  { id: 'box-jump', name: 'Box Jump', category: 'bodyweight', unit: 'reps', aliases: ['box jumps'], muscles: ['legs'] },
  { id: 'inverted-row', name: 'Inverted Row', category: 'bodyweight', unit: 'reps', aliases: ['inverted rows', 'australian pull ups'], muscles: ['back'] },
  { id: 'wall-sit', name: 'Wall Sit', category: 'bodyweight', unit: 'duration', aliases: ['wall sits'], muscles: ['quads'] },
  { id: 'dead-hang', name: 'Dead Hang', category: 'bodyweight', unit: 'duration', aliases: ['bar hang', 'dead hangs'], muscles: ['grip'] },

  // ---- Kushti / Traditional Indian ----
  { id: 'dand', name: 'Dand (Hindu Push-Up)', category: 'kushti', unit: 'reps', aliases: ['dands', 'hindu pushup', 'hindu pushups', 'hindu push ups', 'hindu push up', 'dand baithak'], muscles: ['chest', 'shoulders', 'core'] },
  { id: 'baithak', name: 'Baithak (Hindu Squat)', category: 'kushti', unit: 'reps', aliases: ['baithaks', 'bethak', 'bethaks', 'hindu squat', 'hindu squats', 'uthak baithak'], muscles: ['quads', 'calves'] },
  { id: 'gada-swing', name: 'Gada Swing', category: 'kushti', unit: 'reps', aliases: ['gada swings', 'gada', 'mace swing', 'mace swings', 'macebell swing', 'gada 360'], muscles: ['shoulders', 'core', 'grip'] },
  { id: 'jori-swing', name: 'Jori Swinging', category: 'kushti', unit: 'reps', aliases: ['jori', 'joris', 'jodi swings', 'indian club pair'], muscles: ['shoulders', 'grip'] },
  { id: 'indian-club-swing', name: 'Indian Club Swings', category: 'kushti', unit: 'reps', aliases: ['indian clubs', 'club swings', 'mugdar', 'mugdar swings', 'karlakattai'], muscles: ['shoulders', 'forearms'] },
  { id: 'mallakhamb-climb', name: 'Mallakhamb Climb', category: 'kushti', unit: 'reps', aliases: ['mallakhamb', 'malkhamb', 'pole climb', 'mallakhamb climbs'], muscles: ['full body', 'grip'] },
  { id: 'rope-mallakhamb', name: 'Rope Mallakhamb', category: 'kushti', unit: 'duration', aliases: ['rope climb', 'rope climbing', 'rope climbs'], muscles: ['grip', 'back'] },
  { id: 'sapate', name: 'Sapate (Wrestler Sprawl)', category: 'kushti', unit: 'reps', aliases: ['sapates', 'sprawls', 'wrestler sprawl'], muscles: ['full body'] },
  { id: 'bridge-kushti', name: 'Wrestler Bridge', category: 'kushti', unit: 'duration', aliases: ['neck bridge', 'wrestlers bridge', 'back bridge', 'bridge hold'], muscles: ['neck', 'back'] },
  { id: 'akhada-digging', name: 'Akhada Digging (Khudai)', category: 'kushti', unit: 'duration', aliases: ['khudai', 'pit digging', 'akhada khudai'], muscles: ['full body'] },
  { id: 'nal-lift', name: 'Nal Lifting', category: 'kushti', unit: 'reps', aliases: ['nal', 'stone wheel lift', 'nal lifts'], muscles: ['full body', 'grip'] },
  { id: 'gar-nal', name: 'Gar Nal (Neck Stone)', category: 'kushti', unit: 'reps', aliases: ['gar nal squats', 'neck stone squat'], muscles: ['neck', 'legs'] },
  { id: 'santola', name: 'Santola Press', category: 'kushti', unit: 'reps', aliases: ['santola', 'stone log press'], muscles: ['chest', 'shoulders'] },
  { id: 'kushti-conditioning', name: 'Kushti Conditioning', category: 'kushti', unit: 'duration', aliases: ['kushti conditioning', 'kusti conditioning', 'akhada conditioning', 'wrestling conditioning'], muscles: ['full body'] },
  { id: 'wrestling-drill', name: 'Wrestling Drills', category: 'kushti', unit: 'duration', aliases: ['wrestling drill', 'kushti drills', 'pehlwani drills', 'grappling drills'], muscles: ['full body'] },
  { id: 'dhobi-pachad-drill', name: 'Dhobi Pachad Drill', category: 'kushti', unit: 'reps', aliases: ['dhobi pachad', 'shoulder throw drill'], muscles: ['full body'] },
  { id: 'dhak-drill', name: 'Dhak (Leg Trip) Drill', category: 'kushti', unit: 'reps', aliases: ['dhak drill', 'leg trip drill'], muscles: ['legs'] },
  { id: 'partner-carry', name: 'Partner Carry', category: 'kushti', unit: 'distance', aliases: ['partner carries', 'wrestler carry'], muscles: ['full body'] },
  { id: 'neck-rotation', name: 'Neck Strengthening', category: 'kushti', unit: 'reps', aliases: ['neck rotations', 'neck exercise', 'neck work'], muscles: ['neck'] },
  { id: 'shirshasana', name: 'Shirshasana (Headstand)', category: 'kushti', unit: 'duration', aliases: ['headstand', 'sirsasana'], muscles: ['core', 'balance'] },
  { id: 'surya-namaskar', name: 'Surya Namaskar', category: 'kushti', unit: 'reps', aliases: ['sun salutation', 'sun salutations', 'surya namaskars'], muscles: ['full body'] },

  // ---- Cardio / Conditioning ----
  { id: 'running', name: 'Running', category: 'cardio', unit: 'distance', aliases: ['run', 'jog', 'jogging'], muscles: ['legs'] },
  { id: 'sprint', name: 'Sprints', category: 'cardio', unit: 'distance', aliases: ['sprints', 'sprinting'], muscles: ['legs'] },
  { id: 'rowing', name: 'Rowing Machine', category: 'cardio', unit: 'distance', aliases: ['rower', 'erg', 'row machine'], muscles: ['full body'] },
  { id: 'cycling', name: 'Cycling', category: 'cardio', unit: 'duration', aliases: ['bike', 'stationary bike', 'spin'], muscles: ['legs'] },
  { id: 'jump-rope', name: 'Jump Rope', category: 'cardio', unit: 'duration', aliases: ['skipping', 'skipping rope', 'rope skipping'], muscles: ['calves'] },
  { id: 'stair-climber', name: 'Stair Climber', category: 'cardio', unit: 'duration', aliases: ['stairmaster', 'stairs'], muscles: ['legs'] },
  { id: 'swimming', name: 'Swimming', category: 'cardio', unit: 'distance', aliases: ['swim', 'laps'], muscles: ['full body'] },

  // ---- Mobility ----
  { id: 'stretching', name: 'Stretching', category: 'mobility', unit: 'duration', aliases: ['stretch', 'static stretching'], muscles: ['full body'] },
  { id: 'foam-rolling', name: 'Foam Rolling', category: 'mobility', unit: 'duration', aliases: ['foam roll'], muscles: ['full body'] },
  { id: 'yoga', name: 'Yoga', category: 'mobility', unit: 'duration', aliases: ['yoga flow', 'yoga session'], muscles: ['full body'] },
];

export const CATEGORY_LABELS: Record<string, string> = {
  barbell: 'Barbell',
  dumbbell: 'Dumbbell',
  machine: 'Machine & Cable',
  bodyweight: 'Bodyweight',
  kushti: 'Kushti / Traditional',
  cardio: 'Cardio',
  mobility: 'Mobility',
};

export function findExercise(id: string): ExerciseDef | undefined {
  return EXERCISES.find((e) => e.id === id);
}
