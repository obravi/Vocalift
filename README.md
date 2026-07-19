# VocalLift 🎤🏋️

A voice-first workout tracker (Hevy-style) for strength athletes and traditional
Indian **Kushti / Pehlwani** practitioners. Speak your workout — VocalLift parses
it into structured Workouts → Exercises → Sets → Reps → Rest.

```
"Today's workout: squats 5x5, bench press 4 sets of 8 with 90 seconds rest,
 pull-ups 3 sets to failure, then 10 minutes kushti conditioning"
```

…becomes a fully structured, editable session you can log live.

## Features (MVP)

- **Voice command system** — on-device parser (no cloud round-trip needed) that
  understands sets/reps (`5x5`, `4 sets of 8 reps`), weights (`at 80 kg`,
  `225 pounds` → auto-converted), rest (`with 90 seconds rest`), durations,
  distances, `to failure`, number words (`three sets of twenty`), and live
  commands (`next set`, `add set`, `rest 90 seconds`, `finish workout`).
- **Home dashboard** — weekly stats, streak, total volume, last-workout
  highlight, last 10 sessions, and a prominent Record FAB.
- **Workouts** — voice or manual creation, searchable exercise library
  (barbell / dumbbell / machine / bodyweight / **Kushti** / cardio / mobility),
  reorderable draft builder, built-in templates including an
  **Akhada Morning Session** (dands, baithaks, gada swings, wrestler bridge,
  rope mallakhamb).
- **Live logging** — check off sets, edit weight/reps inline, auto rest timer
  after each completed set, voice commands mid-session.
- **Progress** — weekly volume chart, PR list, 12-week calendar heatmap.
- **Profile** — body measurements, workout history, on-device storage.
- **Dark mode** by default; fully offline.

## Run it

```bash
npm install
npm start          # Expo dev server → scan QR with Expo Go
npm run web        # or run in the browser (Web Speech API works here)
```

## Tests

The voice parser is pure TypeScript with a smoke-test suite:

```bash
npm test
```

## Speech-to-text

| Environment        | STT source                                     |
| ------------------ | ---------------------------------------------- |
| Web / PWA          | Browser `SpeechRecognition` (works in Chrome)  |
| Dev/prod builds    | `expo-speech-recognition` (native, add via `npx expo install expo-speech-recognition`) |
| Expo Go / no mic   | Typed input — same parser, same review flow    |

The parser runs entirely on-device, so voice logging works offline once the
transcript exists.

## Architecture

```
App.tsx                    – bottom-tab navigation (Home/Workouts/Log/Progress/Profile)
src/logic/voiceParser.ts   – speech → structured workout (pure TS, tested)
src/logic/speech.ts        – STT abstraction (native / web / fallback)
src/logic/stats.ts         – volume, streaks, PRs, heatmap data
src/state/store.ts         – zustand + AsyncStorage persistence, templates
src/data/exercises.ts      – exercise library incl. 20+ Kushti movements
src/screens/…              – the five tabs
src/components/…           – RecordModal (mic → parse → review → save), UI kit
```
