import React, { useMemo, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RecordModal } from '../components/RecordModal';
import { Body, Button, Card, Chip, Dim, H1, H3 } from '../components/ui';
import { CATEGORY_LABELS, EXERCISES } from '../data/exercises';
import { parsedToWorkoutExercises, uid, useStore } from '../state/store';
import { colors, radius, spacing } from '../theme/theme';
import { WorkoutExercise } from '../types';

export function WorkoutsScreen({ navigation }: any) {
  const templates = useStore((s) => s.templates);
  const saveTemplate = useStore((s) => s.saveTemplate);
  const deleteTemplate = useStore((s) => s.deleteTemplate);
  const startWorkout = useStore((s) => s.startWorkout);
  const activeWorkout = useStore((s) => s.activeWorkout);
  const insets = useSafeAreaInsets();

  const [recording, setRecording] = useState(false);
  const [building, setBuilding] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftExercises, setDraftExercises] = useState<WorkoutExercise[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return EXERCISES.filter((e) => {
      if (category && e.category !== category) return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        (e.aliases ?? []).some((a) => a.includes(q))
      );
    }).slice(0, 30);
  }, [search, category]);

  const addToDraft = (name: string, exerciseId?: string) => {
    setDraftExercises((d) => [
      ...d,
      ...parsedToWorkoutExercises([{ name, exerciseId, sets: 3, reps: 10, restSec: 90 }]),
    ]);
  };

  const moveDraft = (index: number, dir: -1 | 1) => {
    setDraftExercises((d) => {
      const j = index + dir;
      if (j < 0 || j >= d.length) return d;
      const copy = [...d];
      [copy[index], copy[j]] = [copy[j], copy[index]];
      return copy;
    });
  };

  const saveDraft = () => {
    if (draftExercises.length === 0) return;
    saveTemplate({
      id: `tpl-${uid()}`,
      name: draftName.trim() || 'Custom Workout',
      exercises: draftExercises,
    });
    setBuilding(false);
    setDraftName('');
    setDraftExercises([]);
  };

  const startFromTemplate = (tplId: string) => {
    const tpl = templates.find((t) => t.id === tplId);
    if (!tpl) return;
    if (activeWorkout) {
      Alert.alert('Workout in progress', 'Finish or discard the current workout first.');
      navigation.navigate('Log');
      return;
    }
    // fresh copies so template sets stay pristine
    startWorkout(
      tpl.name,
      tpl.exercises.map((ex) => ({
        ...ex,
        id: uid(),
        sets: ex.sets.map((st) => ({ ...st, id: uid(), completed: false })),
      }))
    );
    navigation.navigate('Log');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        contentContainerStyle={{
          padding: spacing.l,
          paddingTop: insets.top + spacing.l,
          paddingBottom: 80,
        }}
      >
        <H1 style={{ marginBottom: spacing.l }}>Workouts</H1>

        {!building && (
          <>
            <View style={{ flexDirection: 'row', gap: spacing.s, marginBottom: spacing.l }}>
              <View style={{ flex: 1 }}>
                <Button title="🎤 Create by Voice" onPress={() => setRecording(true)} />
              </View>
              <View style={{ flex: 1 }}>
                <Button title="Build Manually" variant="ghost" onPress={() => setBuilding(true)} />
              </View>
            </View>

            <H3 style={{ marginBottom: spacing.s }}>Templates & programs</H3>
            {templates.map((tpl) => (
              <Card key={tpl.id}>
                <H3>{tpl.name}</H3>
                {tpl.description && <Dim>{tpl.description}</Dim>}
                <Dim numberOfLines={2} style={{ marginVertical: 4 }}>
                  {tpl.exercises
                    .map((e) => `${e.name} ${e.sets.length}×${e.sets[0]?.reps ?? '—'}`)
                    .join(' · ')}
                </Dim>
                <View style={{ flexDirection: 'row', gap: spacing.s, marginTop: spacing.s }}>
                  <Button title="Start" small onPress={() => startFromTemplate(tpl.id)} />
                  {!tpl.builtin && (
                    <Button
                      title="Delete"
                      small
                      variant="danger"
                      onPress={() => deleteTemplate(tpl.id)}
                    />
                  )}
                </View>
              </Card>
            ))}
          </>
        )}

        {building && (
          <>
            <H3 style={{ marginBottom: spacing.s }}>New workout</H3>
            <TextInput
              style={styles.input}
              placeholder="Workout name (e.g. Chest & Triceps)"
              placeholderTextColor={colors.textDim}
              value={draftName}
              onChangeText={setDraftName}
            />

            {draftExercises.map((ex, i) => (
              <Card key={ex.id}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <H3 style={{ flex: 1 }}>{ex.name}</H3>
                  <View style={{ flexDirection: 'row', gap: spacing.s }}>
                    <TouchableOpacity onPress={() => moveDraft(i, -1)}>
                      <Body style={{ color: colors.accent }}>↑</Body>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => moveDraft(i, 1)}>
                      <Body style={{ color: colors.accent }}>↓</Body>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => setDraftExercises((d) => d.filter((x) => x.id !== ex.id))}
                    >
                      <Body style={{ color: colors.record }}>✕</Body>
                    </TouchableOpacity>
                  </View>
                </View>
                <Dim>
                  {ex.sets.length} sets × {ex.sets[0]?.reps ?? '—'} reps · rest{' '}
                  {ex.restSec ?? 90}s
                </Dim>
              </Card>
            ))}

            <H3 style={{ marginTop: spacing.m, marginBottom: spacing.s }}>Add exercises</H3>
            <TextInput
              style={styles.input}
              placeholder="Search (try “gada” or “bench”)"
              placeholderTextColor={colors.textDim}
              value={search}
              onChangeText={setSearch}
            />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.s }}>
              {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                <Chip
                  key={key}
                  label={label}
                  active={category === key}
                  onPress={() => setCategory(category === key ? null : key)}
                />
              ))}
            </View>
            {filtered.map((e) => (
              <TouchableOpacity key={e.id} onPress={() => addToDraft(e.name, e.id)}>
                <View style={styles.libRow}>
                  <View style={{ flex: 1 }}>
                    <Body>{e.name}</Body>
                    <Dim>
                      {CATEGORY_LABELS[e.category]}
                      {e.muscles ? ` · ${e.muscles.join(', ')}` : ''}
                    </Dim>
                  </View>
                  <Body style={{ color: colors.accent }}>＋</Body>
                </View>
              </TouchableOpacity>
            ))}

            <View style={{ height: spacing.m }} />
            <Button title="Save Workout" onPress={saveDraft} />
            <View style={{ height: spacing.s }} />
            <Button
              title="Cancel"
              variant="ghost"
              onPress={() => {
                setBuilding(false);
                setDraftExercises([]);
              }}
            />
          </>
        )}
      </ScrollView>

      <RecordModal
        visible={recording}
        onClose={() => setRecording(false)}
        onStartedLive={() => navigation.navigate('Log')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.s,
    color: colors.text,
    paddingHorizontal: spacing.m,
    paddingVertical: 10,
    marginBottom: spacing.m,
  },
  libRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.s,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
});
