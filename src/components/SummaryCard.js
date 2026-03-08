import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Radius, Shadows } from '../constants/theme';

/**
 * Reusable summary card used in the Dashboard grid.
 *
 * Props:
 *  label       string  — metric name ("Heart Rate")
 *  value       number|string|null — current value; null renders "--"
 *  unit        string  — unit label ("bpm")
 *  icon        string  — Ionicons name ("pulse")
 *  bg          string  — card background colour
 *  iconColor   string  — icon and label tint colour
 *  trend       'up'|'down'|null — optional trend indicator
 *  lastUpdated string|null — e.g. "13:54" shown top-right
 */
export default function SummaryCard({
  label,
  value,
  unit,
  icon,
  bg,
  iconColor,
  trend = null,
  lastUpdated = null,
}) {
  const hasValue = value !== null && value !== undefined;

  return (
    <View style={[styles.card, { backgroundColor: bg }]}>
      {/* Top row: icon + label + optional timestamp */}
      <View style={styles.topRow}>
        <View style={styles.labelRow}>
          <Ionicons name={icon} size={14} color={iconColor} />
          <Text style={[styles.label, { color: iconColor }]}>{label}</Text>
        </View>
        {lastUpdated ? (
          <Text style={styles.timestamp}>{lastUpdated}</Text>
        ) : null}
      </View>

      {/* Value */}
      <Text style={styles.value} testID="summary-card-value">
        {hasValue ? String(value) : '--'}
      </Text>

      {/* Bottom row: unit + trend */}
      <View style={styles.bottomRow}>
        <Text style={styles.unit}>
          {hasValue ? unit : 'No data yet'}
        </Text>
        {trend === 'up' && (
          <Ionicons
            testID="trend-up"
            name="arrow-up"
            size={12}
            color={Colors.optimal}
          />
        )}
        {trend === 'down' && (
          <Ionicons
            testID="trend-down"
            name="arrow-down"
            size={12}
            color={Colors.outOfRange}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    ...Shadows.sm,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  label: {
    fontSize: Typography.xs,
    fontWeight: Typography.medium,
  },
  timestamp: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
  },
  value: {
    fontSize: Typography.xxl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  unit: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
  },
});
