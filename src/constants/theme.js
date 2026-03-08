export const Colors = {
  // Backgrounds
  background: '#F8F9FA',
  surface: '#FFFFFF',

  // Brand / accent
  primary: '#2196F3',
  primaryLight: '#E3F2FD',

  // Pastel card backgrounds (Apple Health-style summary cards)
  cardGreen: '#E8F5E9',   // Vitals / Steps
  cardBlue: '#E3F2FD',    // Sleep
  cardYellow: '#FFF9C4',  // Nutrition / Calories
  cardPink: '#FCE4EC',    // Mental Health / Mood
  cardPurple: '#F3E5F5',  // Medications
  cardOrange: '#FFF3E0',  // Schedule

  // Gradient card colors (score / bio metric cards)
  gradientScoreStart: '#B71C1C',
  gradientScoreEnd: '#E65100',
  gradientBioStart: '#1B5E20',
  gradientBioEnd: '#2E7D32',

  // Status indicators
  optimal: '#4CAF50',
  inRange: '#FFC107',
  outOfRange: '#E91E63',

  // Text
  textPrimary: '#1A1A2E',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  textOnDark: '#FFFFFF',

  // UI
  border: '#E5E7EB',
  divider: '#F3F4F6',
  shadow: 'rgba(0,0,0,0.08)',
  tabBarActive: '#2196F3',
  tabBarInactive: '#9CA3AF',
};

export const Typography = {
  xs: 11,
  sm: 13,
  base: 15,
  md: 17,
  lg: 20,
  xl: 24,
  xxl: 32,
  display: 48,

  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
};

export const Shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
};
