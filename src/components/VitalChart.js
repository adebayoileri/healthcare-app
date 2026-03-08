import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { Colors, Typography, Spacing, Radius } from '../constants/theme';

const SCREEN_WIDTH = Dimensions.get('window').width;

const RANGES = [
  { label: 'D', days: 1 },
  { label: 'W', days: 7 },
  { label: 'M', days: 30 },
  { label: '6M', days: 180 },
  { label: 'Y', days: 365 },
];

function filterByDays(data, days) {
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  return data.filter((e) => new Date(e.timestamp).getTime() >= cutoff);
}

function buildChartPoints(entries, days) {
  const filtered = filterByDays(entries, days);
  if (filtered.length === 0) return [];
  // Cap at 7 evenly-sampled points so labels don't overlap
  const step = Math.ceil(filtered.length / 7);
  const sampled = filtered.filter((_, i) => i % step === 0).slice(0, 7);
  // Reverse so the oldest point is on the left
  return [...sampled].reverse();
}

function formatLabel(isoString, days) {
  const d = new Date(isoString);
  if (days <= 1) {
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }
  if (days <= 7) {
    return ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][d.getDay()];
  }
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

/**
 * Reusable line-chart component with D/W/M/6M/Y time-range toggle.
 *
 * Props:
 *  data    {id, value, timestamp}[]  — entries array (newest-first)
 *  unit    string                    — unit label shown below chart
 *  color   string                    — line and dot colour
 *  label   string                    — optional subtitle below chart
 */
export default function VitalChart({
  data = [],
  unit = '',
  color = Colors.primary,
  label = '',
}) {
  const [rangeIdx, setRangeIdx] = useState(1); // default: W
  const days = RANGES[rangeIdx].days;

  const chartPoints = useMemo(
    () => buildChartPoints(data, days),
    [data, days]
  );

  const isEmpty = chartPoints.length === 0;

  const chartConfig = {
    backgroundGradientFrom: Colors.surface,
    backgroundGradientTo: Colors.surface,
    decimalPlaces: 1,
    color: () => color,
    labelColor: () => Colors.textMuted,
    propsForDots: { r: '4', strokeWidth: '2', stroke: color },
    strokeWidth: 2,
  };

  const chartData = {
    labels: chartPoints.map((e) => formatLabel(e.timestamp, days)),
    datasets: [{ data: chartPoints.map((e) => e.value) }],
  };

  return (
    <View style={styles.container}>
      {/* Time-range selector */}
      <View style={styles.rangeRow} testID="range-row">
        {RANGES.map((r, i) => (
          <TouchableOpacity
            key={r.label}
            testID={`range-${r.label}`}
            style={[styles.rangeBtn, i === rangeIdx && styles.rangeBtnActive]}
            onPress={() => setRangeIdx(i)}
          >
            <Text
              style={[
                styles.rangeBtnText,
                i === rangeIdx && styles.rangeBtnTextActive,
              ]}
            >
              {r.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Chart or empty state */}
      {isEmpty ? (
        <View style={styles.empty} testID="chart-empty">
          <Text style={styles.emptyText}>No data in this period</Text>
        </View>
      ) : (
        <LineChart
          data={chartData}
          width={SCREEN_WIDTH - Spacing.base * 2}
          height={180}
          chartConfig={chartConfig}
          bezier
          style={styles.chart}
          withInnerLines={false}
          withOuterLines={false}
        />
      )}

      {label ? <Text style={styles.unitLabel}>{label}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.base,
    marginHorizontal: Spacing.base,
  },
  rangeRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  rangeBtn: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.sm,
  },
  rangeBtnActive: {
    backgroundColor: Colors.primaryLight,
  },
  rangeBtnText: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    fontWeight: Typography.medium,
  },
  rangeBtnTextActive: {
    color: Colors.primary,
    fontWeight: Typography.semibold,
  },
  chart: {
    marginVertical: Spacing.xs,
    borderRadius: Radius.md,
  },
  empty: {
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
  },
  unitLabel: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
    textAlign: 'right',
    marginTop: Spacing.xs,
  },
});
