import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, Dim, H1, H3, StatBox } from '../components/ui';
import {
  computePRs,
  currentStreak,
  formatDate,
  weeklyVolume,
  workoutDayMap,
  workoutVolumeKg,
} from '../logic/stats';
import { useStore } from '../state/store';
import { colors, radius, spacing } from '../theme/theme';

export function ProgressScreen() {
  const workouts = useStore((s) => s.workouts);
  const insets = useSafeAreaInsets();

  const prs = useMemo(() => computePRs(workouts).slice(0, 10), [workouts]);
  const weekly = useMemo(() => weeklyVolume(workouts), [workouts]);
  const totalVolume = workouts.reduce((n, w) => n + workoutVolumeKg(w), 0);
  const maxWeekly = Math.max(1, ...weekly.map((w) => w.volume));

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{
        padding: spacing.l,
        paddingTop: insets.top + spacing.l,
        paddingBottom: 80,
      }}
    >
      <H1 style={{ marginBottom: spacing.l }}>Progress</H1>

      <Card style={{ flexDirection: 'row' }}>
        <StatBox label="workouts" value={String(workouts.length)} />
        <StatBox label="volume (kg)" value={totalVolume >= 10000 ? `${Math.round(totalVolume / 1000)}k` : String(totalVolume)} />
        <StatBox label="streak" value={String(currentStreak(workouts))} />
        <StatBox label="PRs" value={String(prs.length)} />
      </Card>

      <H3 style={{ marginVertical: spacing.s }}>Weekly volume (kg)</H3>
      <Card>
        <View style={styles.chartRow}>
          {weekly.map((w, i) => (
            <View key={i} style={styles.chartCol}>
              <View
                style={[
                  styles.bar,
                  { height: Math.max(3, (w.volume / maxWeekly) * 100) },
                ]}
              />
              <Text style={styles.barLabel}>{w.label}</Text>
            </View>
          ))}
        </View>
      </Card>

      <H3 style={{ marginVertical: spacing.s }}>Personal records</H3>
      {prs.length === 0 && (
        <Card>
          <Dim>Log weighted sets to start tracking PRs.</Dim>
        </Card>
      )}
      {prs.map((pr) => (
        <Card key={pr.exerciseName}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <H3 style={{ flex: 1 }}>{pr.exerciseName}</H3>
            <H3 style={{ color: colors.accent }}>
              {pr.weightKg} kg{pr.reps ? ` × ${pr.reps}` : ''}
            </H3>
          </View>
          <Dim>{formatDate(pr.date)}</Dim>
        </Card>
      ))}

      <H3 style={{ marginVertical: spacing.s }}>Last 12 weeks</H3>
      <Card>
        <Heatmap workouts={workouts} />
      </Card>
    </ScrollView>
  );
}

function Heatmap({ workouts }: { workouts: ReturnType<typeof useStore.getState>['workouts'] }) {
  const dayMap = useMemo(() => workoutDayMap(workouts), [workouts]);
  const weeks = 12;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dow = (today.getDay() + 6) % 7; // Monday = 0
  const gridStart = today.getTime() - (dow + (weeks - 1) * 7) * 86400000;

  const cols: number[][] = [];
  for (let wk = 0; wk < weeks; wk++) {
    const col: number[] = [];
    for (let d = 0; d < 7; d++) {
      const t = gridStart + (wk * 7 + d) * 86400000;
      if (t > today.getTime()) {
        col.push(-1);
        continue;
      }
      const dt = new Date(t);
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
      col.push(dayMap.get(key) ?? 0);
    }
    cols.push(col);
  }

  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      {cols.map((col, i) => (
        <View key={i} style={{ gap: 3 }}>
          {col.map((count, j) => (
            <View
              key={j}
              style={[
                styles.cell,
                count < 0 && { backgroundColor: 'transparent' },
                count === 1 && { backgroundColor: colors.accentDark },
                count >= 2 && { backgroundColor: colors.accent },
              ]}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  chartRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 130,
  },
  chartCol: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  bar: {
    width: 18,
    borderRadius: 4,
    backgroundColor: colors.chartBar,
  },
  barLabel: { color: colors.textDim, fontSize: 9, marginTop: 4 },
  cell: {
    width: 16,
    height: 16,
    borderRadius: radius.s / 2,
    backgroundColor: colors.surfaceHigh,
  },
});
