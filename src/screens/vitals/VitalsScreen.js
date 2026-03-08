import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useVitals } from '../../context/VitalsContext';
import { getLatestReading } from '../../services/bloodPressureService';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';

const VITAL_CATEGORIES = [
  {
    key: 'heartRate',
    screen: 'HeartRate',
    label: 'Heart Rate',
    unit: 'bpm',
    icon: 'pulse',
    color: '#2E7D32',
    bg: Colors.cardGreen,
    normalRange: '60–100',
  },
  {
    key: 'sleep',
    screen: 'Sleep',
    label: 'Sleep',
    unit: 'hrs',
    icon: 'moon',
    color: '#1565C0',
    bg: Colors.cardBlue,
    normalRange: '7–9',
  },
  {
    key: 'vo2max',
    screen: 'VO2Max',
    label: 'VO₂ Max',
    unit: 'mL/kg/min',
    icon: 'fitness',
    color: '#BF360C',
    bg: Colors.cardOrange,
    normalRange: '35–55',
  },
  {
    key: 'weight',
    screen: 'Weight',
    label: 'Body Weight',
    unit: 'kg',
    icon: 'barbell-outline',
    color: '#1B5E20',
    bg: Colors.cardGreen,
    normalRange: 'BMI 18.5–25',
  },
  {
    key: 'water',
    screen: 'WaterIntake',
    label: 'Water Intake',
    unit: 'ml',
    icon: 'water-outline',
    color: '#0D47A1',
    bg: Colors.cardBlue,
    normalRange: '2000+ ml/day',
  },
  {
    key: 'bloodPressure',
    screen: 'BloodPressure',
    label: 'Blood Pressure',
    unit: 'mmHg',
    icon: 'heart-circle-outline',
    color: '#B71C1C',
    bg: Colors.cardPink,
    normalRange: '<120/80',
  },
];

function getDisplayValue(key, entry) {
  if (!entry) return null;
  if (key === 'bloodPressure') return `${entry.systolic}/${entry.diastolic}`;
  return String(entry.value);
}

export default function VitalsScreen() {
  const navigation = useNavigation();
  const { heartRate, sleep, vo2max, weight, water } = useVitals();
  const [latestBP, setLatestBP] = useState(null);

  useEffect(() => {
    getLatestReading().then(setLatestBP);
  }, []);

  const latestMap = {
    heartRate: heartRate[0] ?? null,
    sleep: sleep[0] ?? null,
    vo2max: vo2max[0] ?? null,
    weight: weight[0] ?? null,
    water: water[0] ?? null,
    bloodPressure: latestBP,
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Vitals</Text>

        {VITAL_CATEGORIES.map((cat) => {
          const latest = latestMap[cat.key];
          return (
            <TouchableOpacity
              key={cat.key}
              style={styles.card}
              onPress={() => navigation.navigate(cat.screen)}
              activeOpacity={0.75}
            >
              <View style={[styles.iconContainer, { backgroundColor: cat.bg }]}>
                <Ionicons name={cat.icon} size={22} color={cat.color} />
              </View>

              <View style={styles.info}>
                <Text style={styles.cardLabel}>{cat.label}</Text>
                <Text style={styles.normalRange}>
                  Normal: {cat.normalRange} {cat.unit}
                </Text>
              </View>

              <View style={styles.valueContainer}>
                {latest ? (
                  <>
                    <Text style={styles.value}>{getDisplayValue(cat.key, latest)}</Text>
                    <Text style={styles.unit}>{cat.unit}</Text>
                  </>
                ) : (
                  <Text style={styles.noData}>--</Text>
                )}
              </View>

              <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  content: { padding: Spacing.base, paddingBottom: Spacing.xxl },
  title: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    gap: Spacing.md,
    ...Shadows.card,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1 },
  cardLabel: {
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
  normalRange: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
    marginTop: 2,
  },
  valueContainer: { alignItems: 'flex-end' },
  value: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  unit: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
  },
  noData: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.textMuted,
  },
});
