export const colors = {
  bg: '#0D1117',
  surface: '#161B22',
  surfaceHigh: '#1F2630',
  border: '#2D333B',
  text: '#E6EDF3',
  textDim: '#8B949E',
  accent: '#3FB68B',
  accentDark: '#2A8A67',
  record: '#E5484D',
  warning: '#E5A54D',
  chartBar: '#3FB68B',
  chip: '#22303C',
};

export const spacing = {
  xs: 4,
  s: 8,
  m: 12,
  l: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  s: 8,
  m: 12,
  l: 20,
  round: 999,
};

export const type = {
  h1: { fontSize: 26, fontWeight: '700' as const, color: colors.text },
  h2: { fontSize: 20, fontWeight: '700' as const, color: colors.text },
  h3: { fontSize: 16, fontWeight: '600' as const, color: colors.text },
  body: { fontSize: 15, color: colors.text },
  dim: { fontSize: 13, color: colors.textDim },
  stat: { fontSize: 22, fontWeight: '700' as const, color: colors.accent },
};
