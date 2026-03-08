import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useVitals } from '../../context/VitalsContext';
import { useMedications } from '../../context/MedicationsContext';
import { useSchedule } from '../../context/ScheduleContext';
import { useMentalHealth } from '../../context/MentalHealthContext';
import * as nutritionService from '../../services/nutritionService';
import VitalChart from '../../components/VitalChart';
import SummaryCard from '../../components/SummaryCard';
import {
  aggregateCaloriesByDay,
  avgMoodThisWeek,
  avgSleepThisWeek,
  daysUntilNextAppointment,
  medicationAdherenceToday,
  moodEntriesToChartData,
} from '../../utils/analyticsHelpers';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';

export default function AnalyticsScreen() {
  const navigation = useNavigation();
  const { sleep } = useVitals();
  const { medications, todayLogs } = useMedications();
  const { upcoming } = useSchedule();
  const { moodEntries } = useMentalHealth();
  const [nutritionEntries, setNutritionEntries] = useState([]);

  useEffect(() => {
    nutritionService.getEntries().then(setNutritionEntries);
  }, []);

  const avgMood = avgMoodThisWeek(moodEntries);
  const avgSleep = avgSleepThisWeek(sleep);
  const nextAppt = daysUntilNextAppointment(upcoming);
  const adherence = medicationAdherenceToday(medications, todayLogs);

  const moodChartData = moodEntriesToChartData(moodEntries);
  const calorieChartData = aggregateCaloriesByDay(nutritionEntries);

  const STATS = [
    {
      label: 'Avg Mood',
      value: avgMood,
      unit: '/ 5 this week',
      icon: 'happy-outline',
      bg: Colors.cardPink,
      iconColor: '#880E4F',
    },
    {
      label: 'Avg Sleep',
      value: avgSleep,
      unit: 'hrs this week',
      icon: 'moon-outline',
      bg: Colors.cardBlue,
      iconColor: '#1565C0',
    },
    {
      label: 'Next Appt',
      value: nextAppt,
      unit: nextAppt === 1 ? 'day away' : 'days away',
      icon: 'calendar-outline',
      bg: Colors.cardOrange,
      iconColor: '#BF360C',
    },
    {
      label: 'Med Adherence',
      value: adherence,
      unit: '% today',
      icon: 'medical-outline',
      bg: Colors.cardPurple,
      iconColor: '#4A148C',
    },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.title}>Insights</Text>
          <Text style={styles.subtitle}>Your health at a glance</Text>
        </View>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>

        {/* Quick Stats Grid */}
        <Text style={styles.sectionTitle}>This Week</Text>
        <View style={styles.grid}>
          {STATS.map((stat) => (
            <View key={stat.label} style={styles.statCard}>
              <SummaryCard {...stat} />
            </View>
          ))}
        </View>

        {/* Mood Trend */}
        <Text style={styles.sectionTitle}>Mood Trend</Text>
        {moodChartData.length < 2 ? (
          <View style={styles.emptyChart}>
            <Text style={styles.emptyText}>Log mood entries to see trends</Text>
          </View>
        ) : (
          <VitalChart
            data={moodChartData}
            unit="/5"
            color={Colors.outOfRange}
            label="Mood score (1–5)"
          />
        )}

        {/* Sleep Trend */}
        <Text style={styles.sectionTitle}>Sleep Trend</Text>
        {sleep.length < 2 ? (
          <View style={styles.emptyChart}>
            <Text style={styles.emptyText}>Log sleep entries to see trends</Text>
          </View>
        ) : (
          <VitalChart
            data={sleep}
            unit="hrs"
            color="#1565C0"
            label="Sleep duration (hours)"
          />
        )}

        {/* Calorie Trend */}
        <Text style={styles.sectionTitle}>Calorie Trend (7 days)</Text>
        {calorieChartData.every((d) => d.value === 0) ? (
          <View style={styles.emptyChart}>
            <Text style={styles.emptyText}>Log meals to see calorie trends</Text>
          </View>
        ) : (
          <VitalChart
            data={calorieChartData}
            unit="kcal"
            color="#E65100"
            label="Daily calories"
          />
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.base,
    gap: Spacing.sm,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.sm,
  },
  headerText: { flex: 1 },
  title: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  scroll: { flex: 1 },
  content: { paddingBottom: Spacing.xxl },
  sectionTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.sm,
    marginTop: Spacing.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.sm,
  },
  statCard: {
    width: '48%',
  },
  emptyChart: {
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.base,
    ...Shadows.sm,
  },
  emptyText: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
  },
});
