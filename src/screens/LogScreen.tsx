import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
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
import { isSpeechAvailable, SpeechSession, startListening } from '../logic/speech';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RecordModal } from '../components/RecordModal';
import { Body, Button, Card, Dim, H1, H3 } from '../components/ui';
import { formatDuration } from '../logic/stats';
import { parseVoiceInput } from '../logic/voiceParser';
import { parsedToWorkoutExercises, useStore } from '../state/store';
import { colors, radius, spacing } from '../theme/theme';
import { SetEntry } from '../types';

function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

export function LogScreen({ navigation }: any) {
  const active = useStore((s) => s.activeWorkout);
  const startWorkout = useStore((s) => s.startWorkout);
  const finish = useStore((s) => s.finishActiveWorkout);
  const discard = useStore((s) => s.discardActiveWorkout);
  const toggleSet = useStore((s) => s.toggleSetCompleted);
  const addSet = useStore((s) => s.addSetToExercise);
  const removeExercise = useStore((s) => s.removeExerciseFromActive);
  const updateSet = useStore((s) => s.updateSet);
  const addExercise = useStore((s) => s.addExerciseToActive);
  const restEndsAt = useStore((s) => s.restTimerEndsAt);
  const startRest = useStore((s) => s.startRestTimer);
  const clearRest = useStore((s) => s.clearRestTimer);

  const [recording, setRecording] = useState(false);
  const insets = useSafeAreaInsets();
  const now = useNow();

  const restLeft = restEndsAt ? Math.max(0, Math.ceil((restEndsAt - now) / 1000)) : null;
  useEffect(() => {
    if (restEndsAt && restEndsAt <= now) clearRest();
  }, [restEndsAt, now, clearRest]);

  if (!active) {
    return (
      <View style={[styles.container, { paddingTop: insets.top + spacing.l }]}>
        <H1 style={{ marginBottom: spacing.l }}>Log</H1>
        <Card>
          <Body>No active workout.</Body>
          <Dim style={{ marginVertical: spacing.s }}>
            Start one with your voice, from a template, or empty.
          </Dim>
          <Button title="🎤 Start by Voice" onPress={() => setRecording(true)} />
          <View style={{ height: spacing.s }} />
          <Button title="Start Empty Workout" variant="ghost" onPress={() => startWorkout('Workout')} />
        </Card>
        <RecordModal visible={recording} onClose={() => setRecording(false)} />
      </View>
    );
  }

  const elapsedMin = Math.floor((now - active.startedAt) / 60000);
  const done = active.exercises.reduce(
    (n, ex) => n + ex.sets.filter((s) => s.completed).length,
    0
  );
  const total = active.exercises.reduce((n, ex) => n + ex.sets.length, 0);

  const completeSet = (exId: string, st: SetEntry, restSec?: number) => {
    toggleSet(exId, st.id);
    // auto-start rest timer when marking a set done
    if (!st.completed && restSec) startRest(restSec);
  };

  const onVoiceDuringSession = (text: string) => {
    const r = parseVoiceInput(text);
    if (r.command?.kind === 'finish-workout') return confirmFinish();
    if (r.command?.kind === 'rest') return startRest(r.command.seconds);
    if (r.exercises.length > 0) {
      parsedToWorkoutExercises(r.exercises).forEach(addExercise);
    }
  };

  const confirmFinish = () => {
    Alert.alert('Finish workout?', `${done}/${total} sets completed.`, [
      { text: 'Keep going', style: 'cancel' },
      { text: 'Finish', onPress: () => { finish(); navigation.navigate('Home'); } },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        contentContainerStyle={{
          padding: spacing.l,
          paddingTop: insets.top + spacing.l,
          paddingBottom: 140,
        }}
      >
        <H1>{active.name}</H1>
        <Dim style={{ marginBottom: spacing.l }}>
          {elapsedMin} min · {done}/{total} sets done
        </Dim>

        {active.exercises.length === 0 && (
          <Card>
            <Dim>
              No exercises yet — tap the mic and say e.g. “bench press 4 sets of 8”, or add
              from the Workouts tab.
            </Dim>
          </Card>
        )}

        {active.exercises.map((ex) => (
          <Card key={ex.id}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <H3 style={{ flex: 1 }}>{ex.name}</H3>
              <TouchableOpacity onPress={() => removeExercise(ex.id)}>
                <Body style={{ color: colors.record }}>✕</Body>
              </TouchableOpacity>
            </View>
            {ex.restSec ? <Dim>rest {formatDuration(ex.restSec)}</Dim> : null}

            {ex.sets.map((st, i) => (
              <View key={st.id} style={styles.setRow}>
                <Dim style={{ width: 24 }}>{i + 1}</Dim>
                <TextInput
                  style={styles.setInput}
                  keyboardType="numeric"
                  placeholder="kg"
                  placeholderTextColor={colors.textDim}
                  value={st.weightKg != null ? String(st.weightKg) : ''}
                  onChangeText={(t) =>
                    updateSet(ex.id, st.id, { weightKg: t ? parseFloat(t) || 0 : undefined })
                  }
                />
                <TextInput
                  style={styles.setInput}
                  keyboardType="numeric"
                  placeholder={st.durationSec ? 'sec' : 'reps'}
                  placeholderTextColor={colors.textDim}
                  value={
                    st.durationSec != null
                      ? String(st.durationSec)
                      : st.reps != null
                        ? String(st.reps)
                        : ''
                  }
                  onChangeText={(t) => {
                    const v = t ? parseInt(t, 10) || 0 : undefined;
                    updateSet(
                      ex.id,
                      st.id,
                      st.durationSec != null ? { durationSec: v } : { reps: v }
                    );
                  }}
                />
                {st.toFailure && <Dim>AMRAP</Dim>}
                <TouchableOpacity
                  style={[styles.check, st.completed && styles.checkDone]}
                  onPress={() => completeSet(ex.id, st, ex.restSec)}
                >
                  <Text style={{ color: st.completed ? '#08110D' : colors.textDim }}>✓</Text>
                </TouchableOpacity>
              </View>
            ))}

            <TouchableOpacity onPress={() => addSet(ex.id)}>
              <Body style={{ color: colors.accent, marginTop: spacing.s }}>＋ Add set</Body>
            </TouchableOpacity>
          </Card>
        ))}

        <View style={{ flexDirection: 'row', gap: spacing.s, marginTop: spacing.s }}>
          <View style={{ flex: 1 }}>
            <Button title="Finish Workout" onPress={confirmFinish} />
          </View>
          <View style={{ flex: 1 }}>
            <Button
              title="Discard"
              variant="danger"
              onPress={() =>
                Alert.alert('Discard workout?', 'This session will not be saved.', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Discard', style: 'destructive', onPress: discard },
                ])
              }
            />
          </View>
        </View>
      </ScrollView>

      {restLeft !== null && restLeft > 0 && (
        <TouchableOpacity style={styles.restBar} onPress={clearRest}>
          <Text style={{ color: colors.text, fontWeight: '700' }}>
            Rest: {formatDuration(restLeft)} — tap to skip
          </Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity style={styles.fab} onPress={() => setRecording(true)}>
        <Text style={{ fontSize: 26 }}>🎤</Text>
      </TouchableOpacity>

      <RecordModalLive
        visible={recording}
        onClose={() => setRecording(false)}
        onText={onVoiceDuringSession}
      />
    </View>
  );
}

/** Lightweight in-session voice input: any parsed exercises are appended live. */
function RecordModalLive({
  visible,
  onClose,
  onText,
}: {
  visible: boolean;
  onClose: () => void;
  onText: (text: string) => void;
}) {
  return (
    <RecordModalInline visible={visible} onClose={onClose} onSubmitText={onText} />
  );
}

function RecordModalInline({
  visible,
  onClose,
  onSubmitText,
}: {
  visible: boolean;
  onClose: () => void;
  onSubmitText: (t: string) => void;
}) {
  const [typed, setTyped] = useState('');
  const [listening, setListening] = useState(false);
  const [partial, setPartial] = useState('');
  const session = useRef<SpeechSession | null>(null);
  const speechOk = isSpeechAvailable();

  useEffect(() => {
    if (!visible) {
      session.current?.stop();
      session.current = null;
      setListening(false);
      setPartial('');
      setTyped('');
    }
  }, [visible]);

  const submit = (text: string) => {
    if (!text.trim()) return;
    onSubmitText(text.trim());
    onClose();
  };

  const begin = async () => {
    setListening(true);
    const s = await startListening({
      onPartial: setPartial,
      onFinal: (t) => submit(t),
      onError: () => setListening(false),
    });
    if (!s) setListening(false);
    else session.current = s;
  };

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.inlineBackdrop}
      >
        <View style={styles.inlineSheet}>
          <H3 style={{ marginBottom: spacing.s }}>Voice command</H3>
          <Dim style={{ marginBottom: spacing.m }}>
            “Add bench press 3 sets of 10” · “rest 90 seconds” · “finish workout”
          </Dim>
          {speechOk && (
            <Button
              title={listening ? `Listening… ${partial}` : '🎤 Speak'}
              onPress={listening ? () => session.current?.stop() : begin}
            />
          )}
          <View style={{ height: spacing.s }} />
          <TextInput
            style={styles.inlineInput}
            placeholder="…or type the command"
            placeholderTextColor={colors.textDim}
            value={typed}
            onChangeText={setTyped}
            onSubmitEditing={() => submit(typed)}
            returnKeyType="go"
          />
          <View style={{ height: spacing.s }} />
          <Button title="Apply" onPress={() => submit(typed)} />
          <View style={{ height: spacing.s }} />
          <Button title="Cancel" variant="ghost" onPress={onClose} />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: spacing.l },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    marginTop: spacing.s,
  },
  setInput: {
    flex: 1,
    backgroundColor: colors.surfaceHigh,
    borderRadius: radius.s,
    color: colors.text,
    paddingHorizontal: spacing.m,
    paddingVertical: 6,
    textAlign: 'center',
  },
  check: {
    width: 34,
    height: 34,
    borderRadius: radius.s,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDone: { backgroundColor: colors.accent, borderColor: colors.accent },
  restBar: {
    position: 'absolute',
    bottom: 100,
    left: spacing.l,
    right: spacing.l,
    backgroundColor: colors.accentDark,
    borderRadius: radius.m,
    padding: spacing.m,
    alignItems: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.record,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
  },
  inlineBackdrop: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: spacing.xl,
  },
  inlineSheet: {
    backgroundColor: colors.bg,
    borderRadius: radius.l,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
  },
  inlineInput: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.s,
    color: colors.text,
    paddingHorizontal: spacing.m,
    paddingVertical: 10,
  },
});
