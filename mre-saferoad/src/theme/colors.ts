export const palette = {
  background: '#0D1117',
  surface: '#111827',
  card: '#161E2B',
  primary: '#F5B82E',
  secondary: '#1DBF73',
  danger: '#EF4444',
  text: '#E5E7EB',
  muted: '#9CA3AF',
  border: '#1F2937',
};

export const theme = {
  colors: palette,
  spacing: (factor: number) => factor * 8,
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
  },
};
