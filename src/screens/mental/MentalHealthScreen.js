import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useMentalHealth } from '../../context/MentalHealthContext';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';

const MOOD_CONFIG = [
  { score: 1, emoji: '😔', label: 'Very Low',  color: '#E53935', bg: '#FFEBEE' },
  { score: 2, emoji: '😟', label: 'Low',        color: '#FB8C00', bg: '#FFF3E0' },
  { score: 3, emoji: '😐', label: 'Neutral',    color: '#FDD835', bg: '#FFFDE7' },
  { score: 4, emoji: '🙂', label: 'Good',       color: '#43A047', bg: '#E8F5E9' },
  { score: 5, emoji: '😄', label: 'Excellent',  color: '#1E88E5', bg: '#E3F2FD' },
];

export function getMoodConfig(score) {
  return MOOD_CONFIG.find((m) => m.score === score) ?? MOOD_CONFIG[2];
}

function formatDate(isoString) {
  const d = new Date(isoString);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, '0');
  const mins = String(d.getMinutes()).padStart(2, '0');
  return `${day}/${month}/${year}  ${hours}:${mins}`;
}

function MoodCard({ item, onDelete }) {
  const cfg = getMoodConfig(item.score);
  return (
    <View style={[styles.card, { backgroundColor: cfg.bg }]}>
      <View style={styles.cardLeft}>
        <Text style={styles.emoji}>{cfg.emoji}</Text>
        <View style={styles.cardInfo}>
          <Text style={[styles.moodLabel, { color: cfg.color }]}>{cfg.label}</Text>
          <Text style={styles.cardDate}>{formatDate(item.timestamp)}</Text>
          {item.notes ? (
            <Text style={styles.cardNotes} numberOfLines={2}>{item.notes}</Text>
          ) : null}
        </View>
      </View>
      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={() => onDelete(item)}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Ionicons name="trash-outline" size={18} color={Colors.textMuted} />
      </TouchableOpacity>
    </View>
  );
}

export default function MentalHealthScreen() {
  const navigation = useNavigation();
  const { moodEntries, deleteMoodEntry, loading } = useMentalHealth();

  function handleDelete(item) {
    const cfg = getMoodConfig(item.score);
    Alert.alert(
      'Delete Mood Entry',
      `Delete this ${cfg.label} entry?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteMoodEntry(item.id),
        },
      ]
    );
  }

  const avgScore = moodEntries.length > 0
    ? (moodEntries.reduce((sum, e) => sum + e.score, 0) / moodEntries.length).toFixed(1)
    : null;

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Mood</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('AddMoodEntry')}
        >
          <Ionicons name="add" size={22} color={Colors.textOnDark} />
        </TouchableOpacity>
      </View>

      {/* Average score banner */}
      {avgScore !== null && (
        <View style={styles.banner}>
          <View style={styles.bannerLeft}>
            <Text style={styles.bannerValue}>{avgScore}</Text>
            <Text style={styles.bannerUnit}> / 5  avg</Text>
          </View>
          <Text style={styles.bannerSub}>{moodEntries.length} entries logged</Text>
        </View>
      )}

      {moodEntries.length === 0 && !loading ? (
        <View style={styles.empty}>
          <Ionicons name="happy-outline" size={56} color={Colors.textMuted} />
          <Text style={styles.emptyTitle}>No mood entries yet</Text>
          <Text style={styles.emptySubtitle}>
            Tap + to log how you&apos;re feeling today
          </Text>
          <TouchableOpacity
            style={styles.emptyBtn}
            onPress={() => navigation.navigate('AddMoodEntry')}
          >
            <Text style={styles.emptyBtnText}>Log Mood</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={moodEntries}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <MoodCard item={item} onDelete={handleDelete} />
          )}
        />
      )}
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
  },
  title: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  addBtn: {
    width: 38,
    height: 38,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.sm,
  },

  // Banner
  banner: {
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.base,
    backgroundColor: Colors.cardPink,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Shadows.card,
  },
  bannerLeft: { flexDirection: 'row', alignItems: 'baseline' },
  bannerValue: {
    fontSize: Typography.xxl,
    fontWeight: Typography.bold,
    color: '#880E4F',
  },
  bannerUnit: {
    fontSize: Typography.sm,
    color: '#880E4F',
    fontWeight: Typography.medium,
  },
  bannerSub: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
  },

  // List
  list: { padding: Spacing.base, paddingTop: 0 },
  card: {
    borderRadius: Radius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    ...Shadows.card,
  },
  cardLeft: { flexDirection: 'row', alignItems: 'flex-start', flex: 1 },
  emoji: { fontSize: 32, marginRight: Spacing.md },
  cardInfo: { flex: 1 },
  moodLabel: {
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
  },
  cardDate: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
    marginTop: 2,
  },
  cardNotes: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  deleteBtn: {
    paddingLeft: Spacing.sm,
    paddingTop: 2,
  },

  // Empty state
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    padding: Spacing.xl,
  },
  emptyTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textSecondary,
  },
  emptySubtitle: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  emptyBtn: {
    marginTop: Spacing.md,
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm + 2,
  },
  emptyBtnText: {
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    color: Colors.textOnDark,
  },
});
