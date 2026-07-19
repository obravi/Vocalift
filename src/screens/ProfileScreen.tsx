import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Body, Button, Card, Dim, H1, H3, StatBox } from '../components/ui';
import { formatDate, totalSets, workoutVolumeKg } from '../logic/stats';
import { uid, useStore } from '../state/store';
import { colors, radius, spacing } from '../theme/theme';

export function ProfileScreen() {
  const workouts = useStore((s) => s.workouts);
  const measurements = useStore((s) => s.measurements);
  const addMeasurement = useStore((s) => s.addMeasurement);
  const deleteMeasurement = useStore((s) => s.deleteMeasurement);
  const deleteWorkout = useStore((s) => s.deleteWorkout);
  const insets = useSafeAreaInsets();

  const [weight, setWeight] = useState('');
  const [bodyFat, setBodyFat] = useState('');
  const [showHistory, setShowHistory] = useState(false);

  const latest = measurements[0];

  const saveMeasurement = () => {
    const w = parseFloat(weight);
    const bf = parseFloat(bodyFat);
    if (!w && !bf) return;
    addMeasurement({
      id: uid(),
      date: Date.now(),
      weightKg: w || undefined,
      bodyFatPct: bf || undefined,
    });
    setWeight('');
    setBodyFat('');
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{
        padding: spacing.l,
        paddingTop: insets.top + spacing.l,
        paddingBottom: 80,
      }}
    >
      <H1 style={{ marginBottom: spacing.l }}>Profile</H1>

      <Card style={{ flexDirection: 'row' }}>
        <StatBox label="workouts" value={String(workouts.length)} />
        <StatBox
          label="bodyweight"
          value={latest?.weightKg ? `${latest.weightKg} kg` : '—'}
        />
        <StatBox
          label="body fat"
          value={latest?.bodyFatPct ? `${latest.bodyFatPct}%` : '—'}
        />
      </Card>

      <H3 style={{ marginBottom: spacing.s }}>Log measurement</H3>
      <Card>
        <View style={{ flexDirection: 'row', gap: spacing.s }}>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            placeholder="Weight (kg)"
            placeholderTextColor={colors.textDim}
            value={weight}
            onChangeText={setWeight}
          />
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            placeholder="Body fat %"
            placeholderTextColor={colors.textDim}
            value={bodyFat}
            onChangeText={setBodyFat}
          />
        </View>
        <View style={{ height: spacing.s }} />
        <Button title="Save" onPress={saveMeasurement} />
      </Card>

      {measurements.length > 0 && (
        <>
          <H3 style={{ marginVertical: spacing.s }}>Measurement history</H3>
          {measurements.slice(0, 8).map((m) => (
            <Card key={m.id} style={{ paddingVertical: spacing.m }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <View>
                  <Body>
                    {m.weightKg ? `${m.weightKg} kg` : ''}
                    {m.weightKg && m.bodyFatPct ? ' · ' : ''}
                    {m.bodyFatPct ? `${m.bodyFatPct}% bf` : ''}
                  </Body>
                  <Dim>{formatDate(m.date)}</Dim>
                </View>
                <TouchableOpacity onPress={() => deleteMeasurement(m.id)}>
                  <Body style={{ color: colors.record }}>✕</Body>
                </TouchableOpacity>
              </View>
            </Card>
          ))}
        </>
      )}

      <H3 style={{ marginVertical: spacing.s }}>Workout history</H3>
      <Button
        title={showHistory ? 'Hide full history' : `Show all ${workouts.length} workouts`}
        variant="ghost"
        onPress={() => setShowHistory((v) => !v)}
      />
      {showHistory &&
        workouts.map((w) => (
          <Card key={w.id} style={{ marginTop: spacing.s }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <H3 style={{ flex: 1 }}>{w.name}</H3>
              <TouchableOpacity
                onPress={() =>
                  Alert.alert('Delete workout?', w.name, [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Delete', style: 'destructive', onPress: () => deleteWorkout(w.id) },
                  ])
                }
              >
                <Body style={{ color: colors.record }}>✕</Body>
              </TouchableOpacity>
            </View>
            <Dim>
              {formatDate(w.startedAt)} · {totalSets(w)} sets · {workoutVolumeKg(w)} kg
            </Dim>
            <Dim numberOfLines={2}>{w.exercises.map((e) => e.name).join(' · ')}</Dim>
          </Card>
        ))}

      <View style={{ height: spacing.l }} />
      <Card>
        <H3>About VocalLift</H3>
        <Dim style={{ marginTop: 4 }}>
          Voice-first workout tracking for the gym and the akhada. All data is stored on
          this device. Version 1.0.0.
        </Dim>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  input: {
    flex: 1,
    backgroundColor: colors.surfaceHigh,
    borderRadius: radius.s,
    color: colors.text,
    paddingHorizontal: spacing.m,
    paddingVertical: 10,
  },
});
