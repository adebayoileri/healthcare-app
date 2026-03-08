import React, { useEffect, useRef, useState } from 'react';
import { Animated, View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Colors, Typography, Spacing, Radius } from '../constants/theme';

const SIZE = 120;
const STROKE = 10;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function getScoreLabel(score) {
  if (score === null || score === undefined) return null;
  if (score >= 80) return 'Excellent';
  if (score >= 60) return 'Very healthy';
  if (score >= 40) return 'On track';
  if (score >= 20) return 'Needs work';
  return 'Getting started';
}

function getScoreColor(score) {
  if (score === null || score === undefined) return Colors.border;
  if (score >= 80) return Colors.optimal;
  if (score >= 60) return Colors.primary;
  if (score >= 40) return Colors.inRange;
  return Colors.outOfRange;
}

/**
 * Circular ring indicator for the overall health score.
 *
 * Props:
 *  score  number|null  — 0-100; null renders "--" with an empty ring
 */
export default function HealthScoreRing({ score = null }) {
  const progress = score !== null ? Math.min(Math.max(score, 0), 100) / 100 : 0;
  const dashOffset = CIRCUMFERENCE * (1 - progress);
  const ringColor = getScoreColor(score);
  const label = getScoreLabel(score);
  const cx = SIZE / 2;
  const cy = SIZE / 2;

  // Animated score counter
  const animScore = useRef(new Animated.Value(0)).current;
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    const id = animScore.addListener(({ value }) => setDisplayScore(Math.round(value)));
    Animated.timing(animScore, {
      toValue: score ?? 0,
      duration: 1200,
      useNativeDriver: false,
    }).start();
    return () => animScore.removeListener(id);
  }, [score]);

  return (
    <View style={styles.card}>
      <View style={styles.inner}>
        {/* Ring */}
        <View style={styles.ringWrapper}>
          <Svg width={SIZE} height={SIZE}>
            {/* Track */}
            <Circle
              cx={cx}
              cy={cy}
              r={RADIUS}
              stroke={Colors.divider}
              strokeWidth={STROKE}
              fill="none"
            />
            {/* Progress arc — starts at the top (rotate -90°) */}
            <Circle
              cx={cx}
              cy={cy}
              r={RADIUS}
              stroke={ringColor}
              strokeWidth={STROKE}
              fill="none"
              strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              rotation="-90"
              origin={`${cx}, ${cy}`}
            />
          </Svg>

          {/* Centre text — animated counter */}
          <View style={styles.centreText}>
            <Text style={[styles.scoreNumber, { color: ringColor }]}>
              {score !== null ? displayScore : '--'}
            </Text>
            <Text style={styles.scoreMax}>/100</Text>
          </View>
        </View>

        {/* Label area */}
        <View style={styles.labelArea}>
          <Text style={styles.title}>Health Score</Text>
          <Text style={styles.subtitle}>
            {label ?? 'Start logging to see your score'}
          </Text>
          {score !== null && (
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, { backgroundColor: ringColor }]} />
              <Text style={[styles.statusText, { color: ringColor }]}>
                {label}
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  ringWrapper: {
    position: 'relative',
    width: SIZE,
    height: SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centreText: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreNumber: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    lineHeight: 28,
  },
  scoreMax: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
  },
  labelArea: {
    flex: 1,
  },
  title: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.sm,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: Typography.sm,
    fontWeight: Typography.medium,
  },
});
