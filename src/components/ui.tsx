import React from 'react';
import {
  StyleSheet,
  Text,
  TextProps,
  TouchableOpacity,
  View,
  ViewProps,
} from 'react-native';
import { colors, radius, spacing, type } from '../theme/theme';

export function Card({ style, ...rest }: ViewProps) {
  return <View style={[styles.card, style]} {...rest} />;
}

export function H1(props: TextProps) {
  return <Text {...props} style={[type.h1, props.style]} />;
}
export function H2(props: TextProps) {
  return <Text {...props} style={[type.h2, props.style]} />;
}
export function H3(props: TextProps) {
  return <Text {...props} style={[type.h3, props.style]} />;
}
export function Body(props: TextProps) {
  return <Text {...props} style={[type.body, props.style]} />;
}
export function Dim(props: TextProps) {
  return <Text {...props} style={[type.dim, props.style]} />;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  small,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'ghost' | 'danger';
  small?: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.btn,
        small && styles.btnSmall,
        variant === 'ghost' && styles.btnGhost,
        variant === 'danger' && styles.btnDanger,
      ]}
    >
      <Text
        style={[
          styles.btnText,
          small && { fontSize: 13 },
          variant === 'ghost' && { color: colors.accent },
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.chip, active && { backgroundColor: colors.accentDark }]}
    >
      <Text style={{ color: active ? colors.text : colors.textDim, fontSize: 13 }}>{label}</Text>
    </TouchableOpacity>
  );
}

export function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statBox}>
      <Text style={type.stat}>{value}</Text>
      <Dim>{label}</Dim>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.m,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.l,
    marginBottom: spacing.m,
  },
  btn: {
    backgroundColor: colors.accent,
    borderRadius: radius.s,
    paddingVertical: 12,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  btnSmall: { paddingVertical: 7, paddingHorizontal: 12 },
  btnGhost: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.accent,
  },
  btnDanger: { backgroundColor: colors.record },
  btnText: { color: '#08110D', fontWeight: '700', fontSize: 15 },
  chip: {
    backgroundColor: colors.chip,
    borderRadius: radius.round,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: spacing.s,
    marginBottom: spacing.s,
  },
  statBox: { flex: 1, alignItems: 'center' },
});
