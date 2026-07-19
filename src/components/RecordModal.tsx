import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { parseVoiceInput, ParseResult } from '../logic/voiceParser';
import { isSpeechAvailable, SpeechSession, startListening } from '../logic/speech';
import { parsedToWorkoutExercises, useStore } from '../state/store';
import { colors, radius, spacing } from '../theme/theme';
import { Body, Button, Card, Dim, H2, H3 } from './ui';
import { formatDuration } from '../logic/stats';

type Mode = 'idle' | 'listening' | 'review';

export function RecordModal({
  visible,
  onClose,
  onStartedLive,
}: {
  visible: boolean;
  onClose: () => void;
  onStartedLive?: () => void;
}) {
  const [mode, setMode] = useState<Mode>('idle');
  const [transcript, setTranscript] = useState('');
  const [typed, setTyped] = useState('');
  const [result, setResult] = useState<ParseResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const session = useRef<SpeechSession | null>(null);

  const startWorkout = useStore((s) => s.startWorkout);
  const saveTemplate = useStore((s) => s.saveTemplate);
  const activeWorkout = useStore((s) => s.activeWorkout);
  const speechOk = isSpeechAvailable();

  useEffect(() => {
    if (!visible) {
      session.current?.stop();
      session.current = null;
      setMode('idle');
      setTranscript('');
      setTyped('');
      setResult(null);
      setError(null);
    }
  }, [visible]);

  const handleFinal = (text: string) => {
    setTranscript(text);
    setResult(parseVoiceInput(text));
    setMode('review');
  };

  const beginListening = async () => {
    setError(null);
    setMode('listening');
    setTranscript('');
    const s = await startListening({
      onPartial: (t) => setTranscript(t),
      onFinal: handleFinal,
      onError: (m) => {
        setError(m);
        setMode('idle');
      },
    });
    if (!s) {
      setMode('idle');
      if (speechOk) setError('Could not start speech recognition');
    } else {
      session.current = s;
    }
  };

  const stopListening = () => {
    session.current?.stop();
    session.current = null;
    // Web resolves onFinal via onend; native via isFinal. If nothing came
    // through but we have a partial transcript, parse that.
    setTimeout(() => {
      setMode((m) => {
        if (m === 'listening') {
          if (transcript.trim()) {
            handleFinal(transcript);
            return 'review';
          }
          return 'idle';
        }
        return m;
      });
    }, 400);
  };

  const submitTyped = () => {
    if (!typed.trim()) return;
    handleFinal(typed.trim());
  };

  const exercises = result ? parsedToWorkoutExercises(result.exercises) : [];

  const startLive = () => {
    if (!result) return;
    startWorkout(result.workoutName ?? 'Voice Workout', exercises, true);
    onClose();
    onStartedLive?.();
  };

  const saveAsTemplate = () => {
    if (!result) return;
    saveTemplate({
      id: `tpl-${Date.now()}`,
      name: result.workoutName ?? 'Voice Workout',
      description: 'Created by voice',
      exercises,
    });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <H2 style={{ marginBottom: spacing.m }}>Voice Log</H2>

          {mode !== 'review' && (
            <>
              <Dim style={{ marginBottom: spacing.l }}>
                Try: “Bench press 4 sets of 8 with 90 seconds rest” or “Today’s workout:
                squats 5x5, dands 3 sets of 25, then 10 minutes kushti conditioning”
              </Dim>

              {speechOk ? (
                <TouchableOpacity
                  style={[styles.micButton, mode === 'listening' && styles.micActive]}
                  onPress={mode === 'listening' ? stopListening : beginListening}
                >
                  <Text style={styles.micIcon}>{mode === 'listening' ? '■' : '🎤'}</Text>
                  <Text style={styles.micLabel}>
                    {mode === 'listening' ? 'Listening… tap to stop' : 'Tap to speak'}
                  </Text>
                </TouchableOpacity>
              ) : (
                <Dim style={{ marginBottom: spacing.m }}>
                  Speech recognition isn’t available in this build (Expo Go) — type your
                  command instead. It parses the same way.
                </Dim>
              )}

              {transcript !== '' && mode === 'listening' && (
                <Card>
                  <Body>{transcript}</Body>
                </Card>
              )}

              <View style={styles.typedRow}>
                <TextInput
                  style={styles.input}
                  placeholder="…or type your command"
                  placeholderTextColor={colors.textDim}
                  value={typed}
                  onChangeText={setTyped}
                  onSubmitEditing={submitTyped}
                  returnKeyType="go"
                />
                <Button title="Parse" small onPress={submitTyped} />
              </View>

              {error && <Text style={styles.error}>{error}</Text>}
            </>
          )}

          {mode === 'review' && result && (
            <ScrollView style={{ maxHeight: 420 }}>
              <Dim style={{ marginBottom: spacing.s }}>“{transcript}”</Dim>

              {result.command && result.command.kind !== 'start-workout' ? (
                <Card>
                  <Body>
                    Live command detected: <H3>{result.command.kind}</H3>
                  </Body>
                  <Dim>Open the Log tab during a workout to use live commands.</Dim>
                </Card>
              ) : (
                <>
                  <H3 style={{ marginBottom: spacing.s }}>
                    {result.workoutName ?? 'Parsed Workout'}
                  </H3>
                  {result.exercises.length === 0 && (
                    <Dim>No exercises recognized — try rephrasing.</Dim>
                  )}
                  {result.exercises.map((ex, i) => (
                    <Card key={i}>
                      <H3>{ex.name}</H3>
                      <Dim>
                        {ex.sets} {ex.sets === 1 ? 'set' : 'sets'}
                        {ex.reps ? ` × ${ex.reps} reps` : ''}
                        {ex.toFailure ? ' to failure' : ''}
                        {ex.weightKg ? ` @ ${ex.weightKg} kg` : ''}
                        {ex.durationSec ? ` · ${formatDuration(ex.durationSec)}` : ''}
                        {ex.distanceM ? ` · ${ex.distanceM} m` : ''}
                        {ex.restSec ? ` · rest ${formatDuration(ex.restSec)}` : ''}
                      </Dim>
                      {!ex.exerciseId && <Dim style={{ color: colors.warning }}>custom exercise</Dim>}
                    </Card>
                  ))}
                  {result.unmatchedSegments.length > 0 && (
                    <Dim style={{ marginBottom: spacing.s }}>
                      Ignored: {result.unmatchedSegments.join(' · ')}
                    </Dim>
                  )}

                  {result.exercises.length > 0 && (
                    <View style={{ gap: spacing.s }}>
                      {activeWorkout == null && <Button title="Start Live Workout" onPress={startLive} />}
                      <Button title="Save as Workout Template" variant="ghost" onPress={saveAsTemplate} />
                    </View>
                  )}
                </>
              )}
              <View style={{ height: spacing.s }} />
              <Button title="Re-record" variant="ghost" onPress={() => setMode('idle')} />
            </ScrollView>
          )}

          <View style={{ height: spacing.m }} />
          <Button title="Close" variant="ghost" onPress={onClose} />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.l,
    borderTopRightRadius: radius.l,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: spacing.m,
  },
  micButton: {
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: colors.record,
    marginBottom: spacing.l,
  },
  micActive: { backgroundColor: colors.accentDark },
  micIcon: { fontSize: 40 },
  micLabel: { color: colors.text, fontSize: 12, marginTop: 6, textAlign: 'center' },
  typedRow: { flexDirection: 'row', gap: spacing.s, alignItems: 'center' },
  input: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.s,
    color: colors.text,
    paddingHorizontal: spacing.m,
    paddingVertical: 10,
  },
  error: { color: colors.record, marginTop: spacing.s },
});
