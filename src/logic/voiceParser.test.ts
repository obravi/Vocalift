// Smoke tests for the voice parser. Run with: npm test  (uses tsx, no device needed)
import { parseVoiceInput } from './voiceParser';

let failures = 0;

function check(label: string, cond: boolean, detail?: unknown) {
  if (cond) {
    console.log(`  ✓ ${label}`);
  } else {
    failures++;
    console.error(`  ✗ ${label}`, detail !== undefined ? JSON.stringify(detail, null, 2) : '');
  }
}

console.log('\n1. "Bench press 4 sets of 8 reps with 90 seconds rest"');
{
  const r = parseVoiceInput('Bench press 4 sets of 8 reps with 90 seconds rest');
  check('one exercise', r.exercises.length === 1, r);
  check('matched Bench Press', r.exercises[0]?.exerciseId === 'bench-press', r.exercises[0]);
  check('4 sets', r.exercises[0]?.sets === 4);
  check('8 reps', r.exercises[0]?.reps === 8);
  check('90s rest', r.exercises[0]?.restSec === 90);
}

console.log('\n2. Full session: squats 5x5, pull-ups to failure, kushti conditioning');
{
  const r = parseVoiceInput(
    "Today's workout: Squats 5x5, Pull-ups 3 sets to failure, then 10 minutes kushti conditioning"
  );
  check('three exercises', r.exercises.length === 3, r);
  check('squat 5x5', r.exercises[0]?.exerciseId === 'squat' && r.exercises[0]?.sets === 5 && r.exercises[0]?.reps === 5, r.exercises[0]);
  check('pull-up failure', r.exercises[1]?.exerciseId === 'pull-up' && r.exercises[1]?.toFailure === true && r.exercises[1]?.sets === 3, r.exercises[1]);
  check('kushti 10 min', r.exercises[2]?.exerciseId === 'kushti-conditioning' && r.exercises[2]?.durationSec === 600, r.exercises[2]);
}

console.log('\n3. Named workout creation');
{
  const r = parseVoiceInput(
    'Create a new workout called Chest and Triceps: incline bench press 3 sets of 10 at 60 kg, dips 3 sets to failure'
  );
  check('name parsed', r.workoutName === 'Chest And Triceps', r.workoutName);
  check('two exercises', r.exercises.length === 2, r);
  check('incline bench matched', r.exercises[0]?.exerciseId === 'incline-bench-press', r.exercises[0]);
  check('60 kg weight', r.exercises[0]?.weightKg === 60);
  check('dips to failure', r.exercises[1]?.exerciseId === 'dip' && r.exercises[1]?.toFailure === true, r.exercises[1]);
}

console.log('\n4. Kushti exercises and number words');
{
  const r = parseVoiceInput('gada swings three sets of twenty, dands fifty reps, baithaks 4 sets of 25');
  check('gada 3x20', r.exercises[0]?.exerciseId === 'gada-swing' && r.exercises[0]?.sets === 3 && r.exercises[0]?.reps === 20, r.exercises[0]);
  check('dands 50 reps 1 set', r.exercises[1]?.exerciseId === 'dand' && r.exercises[1]?.reps === 50 && r.exercises[1]?.sets === 1, r.exercises[1]);
  check('baithak 4x25', r.exercises[2]?.exerciseId === 'baithak' && r.exercises[2]?.sets === 4 && r.exercises[2]?.reps === 25, r.exercises[2]);
}

console.log('\n5. Pounds conversion');
{
  const r = parseVoiceInput('deadlift 3 sets of 5 at 225 pounds with 3 minutes rest');
  check('deadlift matched', r.exercises[0]?.exerciseId === 'deadlift', r.exercises[0]);
  check('lbs -> kg (~102.1)', Math.abs((r.exercises[0]?.weightKg ?? 0) - 102.1) < 0.2, r.exercises[0]?.weightKg);
  check('180s rest', r.exercises[0]?.restSec === 180);
}

console.log('\n6. Live commands');
{
  check('next set', parseVoiceInput('next set').command?.kind === 'next-set');
  check('add set', parseVoiceInput('add a set').command?.kind === 'add-set');
  check('finish workout', parseVoiceInput('finish workout').command?.kind === 'finish-workout');
  const rest = parseVoiceInput('rest 90 seconds').command;
  check('rest 90s', rest?.kind === 'rest' && rest.seconds === 90, rest);
  const start = parseVoiceInput('start workout called Push Day').command;
  check('start named workout', start?.kind === 'start-workout' && start.name === 'Push Day', start);
}

console.log('\n7. Unknown exercise falls back to raw name');
{
  const r = parseVoiceInput('zercher carries 3 sets of 10');
  check('kept as custom exercise', r.exercises.length === 1 && !r.exercises[0].exerciseId && r.exercises[0].sets === 3, r);
}

console.log('\n8. Distance');
{
  const r = parseVoiceInput('running 5 km then farmers walk 40 meters 3 sets');
  check('run 5000m', r.exercises[0]?.exerciseId === 'running' && r.exercises[0]?.distanceM === 5000, r.exercises[0]);
  check('farmer carry 40m x3', r.exercises[1]?.exerciseId === 'farmer-carry' && r.exercises[1]?.distanceM === 40 && r.exercises[1]?.sets === 3, r.exercises[1]);
}

if (failures > 0) {
  console.error(`\n${failures} check(s) FAILED`);
  process.exit(1);
}
console.log('\nAll parser checks passed.');
