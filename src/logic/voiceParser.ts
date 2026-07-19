import { EXERCISES } from '../data/exercises';
import { ExerciseDef } from '../types';

// ---------------------------------------------------------------------------
// VocalLift voice parser.
// Turns free-form speech like
//   "Today's workout: squats 5x5, bench press 4 sets of 8 reps with 90 seconds
//    rest at 80 kg, pull-ups 3 sets to failure, then 10 minutes kushti
//    conditioning"
// into structured { name, exercises: [{ sets, reps, weightKg, restSec, ... }] }.
// Pure TS with no RN imports so it runs identically on-device and in tests.
// ---------------------------------------------------------------------------

export interface ParsedExercise {
  name: string;
  exerciseId?: string;
  sets: number;
  reps?: number;
  toFailure?: boolean;
  weightKg?: number;
  durationSec?: number;
  distanceM?: number;
  restSec?: number;
  notes?: string;
}

export type LiveCommand =
  | { kind: 'start-workout'; name?: string }
  | { kind: 'finish-workout' }
  | { kind: 'next-set' }
  | { kind: 'add-set' }
  | { kind: 'rest'; seconds: number };

export interface ParseResult {
  workoutName?: string;
  exercises: ParsedExercise[];
  command?: LiveCommand;
  unmatchedSegments: string[];
}

const NUMBER_WORDS: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7,
  eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13,
  fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18,
  nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60,
  seventy: 70, eighty: 80, ninety: 90, hundred: 100,
};

function wordsToDigits(text: string): string {
  // "twenty five" -> "25", standalone words -> digits
  let out = text.replace(
    /\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)[\s-](one|two|three|four|five|six|seven|eight|nine)\b/g,
    (_, tens: string, ones: string) => String(NUMBER_WORDS[tens] + NUMBER_WORDS[ones])
  );
  out = out.replace(
    /\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)\b/g,
    (w: string) => String(NUMBER_WORDS[w.toLowerCase()])
  );
  return out;
}

function normalize(raw: string): string {
  return wordsToDigits(
    raw
      .toLowerCase()
      .replace(/[’']/g, '')
      .replace(/\s+/g, ' ')
      .trim()
  )
    // common STT mishearings of "sets" / "x"
    .replace(/\bsex\b/g, 'sets')
    .replace(/\b(\d+)\s*(?:by|times)\s*(\d+)\b/g, '$1x$2');
}

// --- exercise fuzzy matching -----------------------------------------------

function squash(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, '');
}

interface Match {
  def: ExerciseDef;
  matchedText: string;
  index: number;
}

/** Find the best library exercise mentioned inside a text segment. */
export function matchExercise(segment: string): Match | undefined {
  const squashedSeg = squash(segment);
  let best: Match | undefined;
  for (const def of EXERCISES) {
    const candidates = [def.name, ...(def.aliases ?? [])];
    for (const cand of candidates) {
      const sq = squash(cand);
      if (sq.length < 3) continue;
      const idx = squashedSeg.indexOf(sq);
      if (idx >= 0) {
        // prefer the longest matched alias (e.g. "incline bench press" over "bench")
        if (!best || sq.length > squash(best.matchedText).length) {
          best = { def, matchedText: cand, index: idx };
        }
      }
    }
  }
  return best;
}

// --- quantity extraction ----------------------------------------------------

function toSeconds(n: number, unit: string): number {
  if (/min/.test(unit)) return Math.round(n * 60);
  if (/hour|hr/.test(unit)) return Math.round(n * 3600);
  return Math.round(n);
}

function toKg(n: number, unit: string): number {
  if (/lb|pound/.test(unit)) return Math.round(n * 0.453592 * 10) / 10;
  return n;
}

interface Quantities {
  sets?: number;
  reps?: number;
  toFailure?: boolean;
  weightKg?: number;
  durationSec?: number;
  distanceM?: number;
  restSec?: number;
  cleaned: string;
}

/** Extract sets/reps/weight/rest/duration from a segment; return leftover text. */
function extractQuantities(segment: string): Quantities {
  let s = ` ${segment} `;
  const q: Quantities = { cleaned: '' };

  // rest: "with 90 seconds rest", "rest 2 minutes", "90 sec rest"
  s = s.replace(
    /(?:with\s+)?(\d+(?:\.\d+)?)\s*(seconds?|secs?|minutes?|mins?)\s*(?:of\s+)?rest\b/,
    (_, n: string, unit: string) => {
      q.restSec = toSeconds(parseFloat(n), unit);
      return ' ';
    }
  );
  s = s.replace(
    /\brest(?:ing)?\s+(?:for\s+)?(\d+(?:\.\d+)?)\s*(seconds?|secs?|minutes?|mins?)\b/,
    (_, n: string, unit: string) => {
      q.restSec = toSeconds(parseFloat(n), unit);
      return ' ';
    }
  );

  // weight: "at 80 kg", "with 225 lbs", "80 kilos"
  s = s.replace(
    /(?:at|with|using)?\s*(\d+(?:\.\d+)?)\s*(kgs?|kilos?|kilograms?|lbs?|pounds?)\b/,
    (_, n: string, unit: string) => {
      q.weightKg = toKg(parseFloat(n), unit);
      return ' ';
    }
  );

  // NxM: "5x5", "3 x 10"
  s = s.replace(/\b(\d+)\s*x\s*(\d+)\b/, (_, a: string, b: string) => {
    q.sets = parseInt(a, 10);
    q.reps = parseInt(b, 10);
    return ' ';
  });

  // "4 sets of 8 reps", "4 sets of 8", "3 sets of 12 repetitions"
  s = s.replace(
    /\b(\d+)\s*sets?\s*(?:of|x)?\s*(\d+)\s*(?:reps?|repetitions?)?\b/,
    (_, a: string, b: string) => {
      q.sets = parseInt(a, 10);
      q.reps = parseInt(b, 10);
      return ' ';
    }
  );

  // "3 sets to failure", "2 sets till failure"
  s = s.replace(/\b(\d+)\s*sets?\s*(?:to|till|until)\s*failure\b/, (_, a: string) => {
    q.sets = parseInt(a, 10);
    q.toFailure = true;
    return ' ';
  });

  // bare "3 sets"
  s = s.replace(/\b(\d+)\s*sets?\b/, (_, a: string) => {
    q.sets = parseInt(a, 10);
    return ' ';
  });

  // "to failure" anywhere
  s = s.replace(/\b(?:to|till|until)\s+failure\b/, () => {
    q.toFailure = true;
    return ' ';
  });

  // duration: "10 minutes", "for 30 seconds", "1 hour"
  s = s.replace(
    /\b(?:for\s+)?(\d+(?:\.\d+)?)\s*(seconds?|secs?|minutes?|mins?|hours?|hrs?)\b/,
    (_, n: string, unit: string) => {
      q.durationSec = toSeconds(parseFloat(n), unit);
      return ' ';
    }
  );

  // distance: "5 km", "400 meters", "2 miles"
  s = s.replace(
    /\b(\d+(?:\.\d+)?)\s*(kilometers?|kms?|km|meters?|metres?|m|miles?|mi)\b/,
    (_, n: string, unit: string) => {
      const v = parseFloat(n);
      if (/mi/.test(unit) && !/min/.test(unit)) q.distanceM = Math.round(v * 1609.34);
      else if (/k/.test(unit)) q.distanceM = Math.round(v * 1000);
      else q.distanceM = Math.round(v);
      return ' ';
    }
  );

  // "N reps" with no sets mentioned -> 1 set of N
  s = s.replace(/\b(\d+)\s*(?:reps?|repetitions?)\b/, (_, a: string) => {
    q.reps = parseInt(a, 10);
    return ' ';
  });

  q.cleaned = s.replace(/\s+/g, ' ').trim();
  return q;
}

// --- live commands ----------------------------------------------------------

function parseLiveCommand(text: string): LiveCommand | undefined {
  if (/\bfinish(?:ed)?\s+(?:the\s+)?workout\b/.test(text) || /^done$/.test(text.trim())) {
    return { kind: 'finish-workout' };
  }
  if (/\bnext\s+set\b/.test(text)) return { kind: 'next-set' };
  if (/\badd\s+(?:a\s+)?set\b/.test(text)) return { kind: 'add-set' };
  const rest = text.match(/^\s*rest\s+(?:for\s+)?(\d+(?:\.\d+)?)\s*(seconds?|secs?|minutes?|mins?)\s*$/);
  if (rest) return { kind: 'rest', seconds: toSeconds(parseFloat(rest[1]), rest[2]) };
  const start = text.match(/^\s*start\s+(?:a\s+|an\s+|my\s+)?(?:new\s+)?(?:empty\s+)?workout\s*(?:called|named)?\s*(.*)$/);
  if (start) return { kind: 'start-workout', name: start[1] ? titleCase(start[1]) : undefined };
  return undefined;
}

// --- workout name -----------------------------------------------------------

function titleCase(s: string): string {
  return s
    .trim()
    .split(/\s+/)
    .map((w) => (w.length > 2 ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ');
}

function extractWorkoutName(text: string): { name?: string; rest: string } {
  // "create a new workout called chest and triceps: ..." / "today's workout: ..."
  const called = text.match(
    /^(?:create|make|new|start)?\s*(?:a\s+)?(?:new\s+)?(?:workout|program|routine|session)\s*(?:called|named)\s+([^:.,]+)[:.,]?\s*(.*)$/
  );
  if (called) return { name: titleCase(called[1]), rest: called[2] };

  const todays = text.match(/^todays?\s+workout\s*[:,-]?\s*(.*)$/);
  if (todays) return { name: undefined, rest: todays[1] };

  return { rest: text };
}

// --- main entry -------------------------------------------------------------

export function parseVoiceInput(raw: string): ParseResult {
  const text = normalize(raw);
  const result: ParseResult = { exercises: [], unmatchedSegments: [] };

  const command = parseLiveCommand(text);
  if (command && command.kind !== 'start-workout') {
    result.command = command;
    return result;
  }
  if (command?.kind === 'start-workout') {
    result.command = command;
    if (command.name) result.workoutName = command.name;
    return result;
  }

  const { name, rest } = extractWorkoutName(text);
  if (name) result.workoutName = name;

  // Split into per-exercise segments on commas, "then", "and then",
  // "next exercise", periods and semicolons.
  const segments = rest
    .split(/\s*(?:,|;|\.|\bthen\b|\band then\b|\bnext exercise\b|\bfollowed by\b)\s*/)
    .map((s) => s.trim())
    .filter(Boolean);

  for (const seg of segments) {
    const q = extractQuantities(seg);
    const match = matchExercise(seg);

    const hasAnyQuantity =
      q.sets !== undefined ||
      q.reps !== undefined ||
      q.durationSec !== undefined ||
      q.distanceM !== undefined ||
      q.toFailure;

    if (!match && !hasAnyQuantity) {
      result.unmatchedSegments.push(seg);
      continue;
    }

    const fallbackName = titleCase(
      q.cleaned.replace(/\b(of|with|and|the|do|doing)\b/g, ' ').replace(/\s+/g, ' ').trim()
    );
    const exName = match ? match.def.name : fallbackName;
    if (!exName) {
      result.unmatchedSegments.push(seg);
      continue;
    }

    result.exercises.push({
      name: exName,
      exerciseId: match?.def.id,
      sets: q.sets ?? 1,
      reps: q.reps,
      toFailure: q.toFailure,
      weightKg: q.weightKg,
      durationSec: q.durationSec,
      distanceM: q.distanceM,
      restSec: q.restSec,
    });
  }

  return result;
}
