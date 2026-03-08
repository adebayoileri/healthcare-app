import { useEffect, useRef } from 'react';
import {
  Animated,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { useVitals } from '../../context/VitalsContext';
import { useMedications } from '../../context/MedicationsContext';
import { useNutrition } from '../../context/NutritionContext';
import { useSchedule } from '../../context/ScheduleContext';
import { useMentalHealth } from '../../context/MentalHealthContext';
import SummaryCard from '../../components/SummaryCard';
import HealthScoreRing from '../../components/HealthScoreRing';
import { computeHealthScore } from '../../utils/healthScore';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';

// Static card config
const SUMMARY_CARDS = [
  { id: 'vitals',      label: 'Heart Rate',  unit: 'bpm',   icon: 'pulse',    bg: Colors.cardGreen,  iconColor: '#2E7D32', navigateTo: 'Vitals'          },
  { id: 'sleep',       label: 'Sleep',       unit: 'hrs',   icon: 'moon',     bg: Colors.cardBlue,   iconColor: '#1565C0', navigateTo: 'Vitals'          },
  { id: 'nutrition',   label: 'Calories',    unit: 'kcal',  icon: 'flame',    bg: Colors.cardYellow, iconColor: '#E65100', navigateTo: 'NutritionMain'   },
  { id: 'mood',        label: 'Mood',        unit: '/5',    icon: 'happy',    bg: Colors.cardPink,   iconColor: '#880E4F', navigateTo: 'MentalHealthMain'},
  { id: 'medications', label: 'Medications', unit: 'today', icon: 'medical',  bg: Colors.cardPurple, iconColor: '#4A148C', navigateTo: 'MedicationsMain' },
  { id: 'schedule',    label: 'Upcoming',    unit: 'appt',  icon: 'calendar', bg: Colors.cardOrange, iconColor: '#BF360C', navigateTo: 'Schedule'        },
];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getInitials(name) {
  return name.split(' ').map((p) => p[0]).join('').toUpperCase().slice(0, 2);
}

function formatTime(isoString) {
  const d = new Date(isoString);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** Staggered entrance animation wrapper for each summary card */
function AnimatedCard({ index, children }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    const delay = index * 80;
    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.spring(translateY, { toValue: 0, damping: 18, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  return (
    <Animated.View style={[styles.animatedCard, { opacity, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
}

export default function DashboardScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { heartRate, sleep, vo2max } = useVitals();
  const { medications, todayLogs } = useMedications();
  const { todayTotals } = useNutrition();
  const { upcoming } = useSchedule();
  const { latestMood } = useMentalHealth();
  const name = user?.name ?? 'there';

  const score = computeHealthScore({ heartRate, sleep, vo2max, medications, todayLogs, todayTotals, latestMood });

  const latestHR = heartRate[0] ?? null;
  const latestSleep = sleep[0] ?? null;

  const cardValues = {
    vitals:      latestHR     ? { value: latestHR.value,                    lastUpdated: formatTime(latestHR.timestamp)    } : { value: null },
    sleep:       latestSleep  ? { value: latestSleep.value,                 lastUpdated: formatTime(latestSleep.timestamp) } : { value: null },
    medications: medications.length > 0 ? { value: todayLogs.length, unit: 'doses today' }                                 : { value: null },
    nutrition:   todayTotals.calories > 0 ? { value: Math.round(todayTotals.calories) }                                    : { value: null },
    schedule:    upcoming.length > 0    ? { value: upcoming.length }                                                        : { value: null },
    mood:        latestMood   ? { value: latestMood.score }                                                                 : { value: null },
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>

        {/* ── Header ── */}
        <View style={styles.headerContainer}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{getInitials(name)}</Text>
              </View>
              <View>
                <Text style={styles.greeting}>{getGreeting()},</Text>
                <Text style={styles.name}>{name}!</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => navigation.navigate('Settings')}
            >
              <Ionicons name="notifications-outline" size={22} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Health Score Ring ── */}
        <HealthScoreRing score={score} />

        {/* ── Insights link ── */}
        <TouchableOpacity
          style={styles.insightsRow}
          onPress={() => navigation.navigate('AnalyticsMain')}
        >
          <Ionicons name="stats-chart-outline" size={16} color={Colors.primary} />
          <Text style={styles.insightsText}>View Insights</Text>
          <Ionicons name="chevron-forward" size={14} color={Colors.textMuted} />
        </TouchableOpacity>

        {/* ── Summary Grid ── */}
        <Text style={styles.sectionTitle}>Summary</Text>
        <View style={styles.grid}>
          {SUMMARY_CARDS.map(({ id, navigateTo, ...cardProps }, index) => (
            <AnimatedCard key={id} index={index}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => navigation.navigate(navigateTo)}
              >
                <SummaryCard {...cardProps} {...(cardValues[id] ?? { value: null })} />
              </TouchableOpacity>
            </AnimatedCard>
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  content: { paddingHorizontal: Spacing.base, paddingBottom: Spacing.xxl },

  // Header
  headerContainer: {
    marginHorizontal: -Spacing.base,
    marginBottom: Spacing.lg,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.base,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: Colors.textOnDark,
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
  },
  greeting: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
  },
  name: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.sm,
  },

  // Insights link
  insightsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.md,
    ...Shadows.sm,
  },
  insightsText: {
    flex: 1,
    fontSize: Typography.sm,
    fontWeight: Typography.medium,
    color: Colors.primary,
  },

  // Grid
  sectionTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  animatedCard: {
    width: '48%',
  },
});
