import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RecordModal } from '../components/RecordModal';
import { Body, Card, Dim, H1, H3, StatBox } from '../components/ui';
import {
  currentStreak,
  durationMin,
  formatDate,
  totalSets,
  workoutVolumeKg,
  workoutsThisWeek,
} from '../logic/stats';
import { useStore } from '../state/store';
import { colors, radius, spacing } from '../theme/theme';

export function HomeScreen({ navigation }: any) {
  const workouts = useStore((s) => s.workouts);
  const activeWorkout = useStore((s) => s.activeWorkout);
  const startWorkout = useStore((s) => s.startWorkout);
  const [recording, setRecording] = useState(false);
  const insets = useSafeAreaInsets();

  const last = workouts[0];
  const recent = workouts.slice(0, 10);
  const totalVolume = workouts.reduce((n, w) => n + workoutVolumeKg(w), 0);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        contentContainerStyle={{
          padding: spacing.l,
          paddingTop: insets.top + spacing.l,
          paddingBottom: 120,
        }}
      >
        <H1 style={{ marginBottom: spacing.l }}>VocalLift</H1>

        <Card style={{ flexDirection: 'row' }}>
          <StatBox label="this week" value={String(workoutsThisWeek(workouts))} />
          <StatBox label="total volume" value={`${Math.round(totalVolume / 1000)}k kg`} />
          <StatBox label="day streak" value={String(currentStreak(workouts))} />
        </Card>

        {activeWorkout && (
          <TouchableOpacity onPress={() => navigation.navigate('Log')}>
            <Card style={{ borderColor: colors.accent }}>
              <H3 style={{ color: colors.accent }}>Workout in progress</H3>
              <Body>{activeWorkout.name}</Body>
              <Dim>Tap to continue logging</Dim>
            </Card>
          </TouchableOpacity>
        )}

        {last && !activeWorkout && (
          <Card style={{ borderColor: colors.accentDark }}>
            <Dim>Last workout</Dim>
            <H3 style={{ marginVertical: 4 }}>{last.name}</H3>
            <Dim>
              {formatDate(last.startedAt)}
              {durationMin(last) ? ` · ${durationMin(last)} min` : ''} · {totalSets(last)} sets ·{' '}
              {workoutVolumeKg(last)} kg volume
            </Dim>
            <Dim numberOfLines={1} style={{ marginTop: 4 }}>
              {last.exercises.map((e) => e.name).join(' · ')}
            </Dim>
          </Card>
        )}

        <View style={styles.quickRow}>
          <QuickAction
            label="Start Empty Workout"
            onPress={() => {
              if (!activeWorkout) startWorkout('Workout');
              navigation.navigate('Log');
            }}
          />
          <QuickAction label="Browse Templates" onPress={() => navigation.navigate('Workouts')} />
        </View>

        <H3 style={{ marginTop: spacing.l, marginBottom: spacing.s }}>Recent activity</H3>
        {recent.length === 0 && (
          <Card>
            <Body>No workouts yet.</Body>
            <Dim style={{ marginTop: 4 }}>
              Tap the mic below and say something like “Squats 5x5, bench press 4 sets of 8,
              then 10 minutes kushti conditioning”.
            </Dim>
          </Card>
        )}
        {recent.map((w) => (
          <Card key={w.id}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <H3>{w.name}</H3>
              {w.fromVoice && <Text style={{ fontSize: 12 }}>🎤</Text>}
            </View>
            <Dim>
              {formatDate(w.startedAt)}
              {durationMin(w) ? ` · ${durationMin(w)} min` : ''} · {totalSets(w)} sets
              {workoutVolumeKg(w) ? ` · ${workoutVolumeKg(w)} kg` : ''}
            </Dim>
            <Dim numberOfLines={1} style={{ marginTop: 2 }}>
              {w.exercises.map((e) => e.name).join(' · ')}
            </Dim>
          </Card>
        ))}
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => setRecording(true)}>
        <Text style={{ fontSize: 30 }}>🎤</Text>
      </TouchableOpacity>

      <RecordModal
        visible={recording}
        onClose={() => setRecording(false)}
        onStartedLive={() => navigation.navigate('Log')}
      />
    </View>
  );
}

function QuickAction({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.quick} onPress={onPress}>
      <Text style={{ color: colors.accent, fontWeight: '600', textAlign: 'center' }}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  quickRow: { flexDirection: 'row', gap: spacing.s },
  quick: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.accentDark,
    borderRadius: radius.m,
    paddingVertical: spacing.m,
    paddingHorizontal: spacing.s,
    backgroundColor: colors.surface,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    alignSelf: 'center',
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.record,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
});
