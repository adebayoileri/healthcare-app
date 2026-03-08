import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSchedule } from '../../context/ScheduleContext';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';

const TYPE_CONFIG = {
  General: { bg: Colors.cardGreen, color: '#2E7D32' },
  Dental: { bg: Colors.cardBlue, color: '#1565C0' },
  Eye: { bg: Colors.cardPurple, color: '#4A148C' },
  Specialist: { bg: Colors.cardOrange, color: '#BF360C' },
  Other: { bg: Colors.cardPink, color: '#880E4F' },
};

function formatApptDate(isoString) {
  const d = new Date(isoString);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  const time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()} · ${time}`;
}

function daysUntil(isoString) {
  const diff = new Date(isoString) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function ApptCard({ appt, onDelete, isPast }) {
  const typeConf = TYPE_CONFIG[appt.type] ?? TYPE_CONFIG.Other;
  const days = daysUntil(appt.dateTime);

  return (
    <View style={[styles.card, isPast && styles.cardPast]}>
      {/* Type badge + countdown */}
      <View style={styles.cardTop}>
        <View style={[styles.typeBadge, { backgroundColor: typeConf.bg }]}>
          <Text style={[styles.typeBadgeText, { color: typeConf.color }]}>
            {appt.type}
          </Text>
        </View>
        {!isPast && days >= 0 && (
          <Text style={styles.countdown}>
            {days === 0 ? 'Today' : `In ${days} day${days > 1 ? 's' : ''}`}
          </Text>
        )}
        {isPast && <Text style={styles.pastLabel}>Past</Text>}
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() =>
            Alert.alert('Remove Appointment', `Remove "${appt.title}"?`, [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Remove',
                style: 'destructive',
                onPress: () => onDelete(appt.id),
              },
            ])
          }
        >
          <Ionicons name="trash-outline" size={15} color={Colors.textMuted} />
        </TouchableOpacity>
      </View>

      {/* Title */}
      <Text style={[styles.apptTitle, isPast && styles.apptTitlePast]}>
        {appt.title}
      </Text>

      {/* Date */}
      <View style={styles.infoRow}>
        <Ionicons name="calendar-outline" size={13} color={Colors.textSecondary} />
        <Text style={styles.infoText}>{formatApptDate(appt.dateTime)}</Text>
      </View>

      {/* Doctor */}
      {appt.doctor ? (
        <View style={styles.infoRow}>
          <Ionicons name="person-outline" size={13} color={Colors.textSecondary} />
          <Text style={styles.infoText}>{appt.doctor}</Text>
        </View>
      ) : null}

      {/* Location */}
      {appt.location ? (
        <View style={styles.infoRow}>
          <Ionicons name="location-outline" size={13} color={Colors.textSecondary} />
          <Text style={styles.infoText}>{appt.location}</Text>
        </View>
      ) : null}

      {/* Notes */}
      {appt.notes ? (
        <Text style={styles.notes}>{appt.notes}</Text>
      ) : null}
    </View>
  );
}

export default function ScheduleScreen() {
  const navigation = useNavigation();
  const { appointments, deleteAppointment } = useSchedule();

  const now = new Date();
  const upcoming = appointments.filter((a) => new Date(a.dateTime) > now);
  const past = appointments.filter((a) => new Date(a.dateTime) <= now);

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Schedule</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('AddAppointment')}
        >
          <Ionicons name="add" size={22} color={Colors.surface} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {/* Upcoming */}
        <Text style={styles.sectionLabel}>Upcoming</Text>
        {upcoming.length === 0 ? (
          <View style={styles.emptySection}>
            <Ionicons name="calendar-outline" size={40} color={Colors.textMuted} />
            <Text style={styles.emptyText}>No upcoming appointments</Text>
            <Text style={styles.emptySubtext}>Tap + to schedule one</Text>
          </View>
        ) : (
          upcoming.map((appt) => (
            <ApptCard
              key={appt.id}
              appt={appt}
              onDelete={deleteAppointment}
              isPast={false}
            />
          ))
        )}

        {/* Past */}
        {past.length > 0 && (
          <>
            <Text style={[styles.sectionLabel, { marginTop: Spacing.lg }]}>
              Past
            </Text>
            {past.map((appt) => (
              <ApptCard
                key={appt.id}
                appt={appt}
                onDelete={deleteAppointment}
                isPast
              />
            ))}
          </>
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
  },
  title: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: { flex: 1 },
  content: { padding: Spacing.base, paddingBottom: Spacing.xxl },
  sectionLabel: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  emptySection: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    gap: Spacing.sm,
  },
  emptyText: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textSecondary,
  },
  emptySubtext: { fontSize: Typography.sm, color: Colors.textMuted },

  // Appointment card
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.card,
  },
  cardPast: { opacity: 0.65 },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  typeBadge: {
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  typeBadgeText: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
  },
  countdown: {
    flex: 1,
    fontSize: Typography.xs,
    color: Colors.primary,
    fontWeight: Typography.semibold,
  },
  pastLabel: {
    flex: 1,
    fontSize: Typography.xs,
    color: Colors.textMuted,
  },
  deleteBtn: { padding: Spacing.xs },
  apptTitle: {
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  apptTitlePast: { color: Colors.textSecondary },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: 4,
  },
  infoText: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
  },
  notes: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
    fontStyle: 'italic',
    marginTop: Spacing.xs,
  },
});
