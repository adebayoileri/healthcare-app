import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { getLogsForMedication } from '../../services/medicationsService';
import { useMedications } from '../../context/MedicationsContext';
import { buildSevenDayAdherence } from '../../utils/analyticsHelpers';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';

function formatDateTime(iso) {
  const d = new Date(iso);
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()} ${String(
    d.getHours()
  ).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function MedicationDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { medication } = route.params;
  const { logDose } = useMedications();

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [logging, setLogging] = useState(false);

  useEffect(() => {
    loadLogs();
  }, []);

  async function loadLogs() {
    setLoading(true);
    const data = await getLogsForMedication(medication.id);
    setLogs(data);
    setLoading(false);
  }

  async function handleLogDose() {
    setLogging(true);
    const log = await logDose(medication.id, medication.name);
    setLogs((prev) => [log, ...prev]);
    setLogging(false);
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>
          {medication.name}
        </Text>
        <View style={{ width: 36 }} />
      </View>

      {/* Medication info card */}
      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <Ionicons name="medical" size={16} color={Colors.primary} />
          <Text style={styles.infoLabel}>Dosage</Text>
          <Text style={styles.infoValue}>{medication.dosage}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.infoRow}>
          <Ionicons name="time-outline" size={16} color={Colors.primary} />
          <Text style={styles.infoLabel}>Frequency</Text>
          <Text style={styles.infoValue}>{medication.frequency}</Text>
        </View>
        {medication.instructions ? (
          <>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Ionicons
                name="information-circle-outline"
                size={16}
                color={Colors.primary}
              />
              <Text style={styles.infoLabel}>Instructions</Text>
              <Text style={[styles.infoValue, styles.infoValueWrap]}>
                {medication.instructions}
              </Text>
            </View>
          </>
        ) : null}
      </View>

      {/* Log Dose button */}
      <TouchableOpacity
        style={[styles.logBtn, logging && styles.logBtnDisabled]}
        onPress={handleLogDose}
        disabled={logging}
      >
        {logging ? (
          <ActivityIndicator color={Colors.textOnDark} size="small" />
        ) : (
          <>
            <Ionicons name="checkmark-circle-outline" size={20} color={Colors.textOnDark} />
            <Text style={styles.logBtnText}>Log Dose Taken</Text>
          </>
        )}
      </TouchableOpacity>

      {/* 7-Day Adherence */}
      <View style={styles.adherenceCard}>
        <Text style={styles.adherenceLabel}>7-Day Adherence</Text>
        <View style={styles.adherenceRow}>
          {buildSevenDayAdherence(logs).map((logged, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                { backgroundColor: logged ? Colors.optimal : Colors.border },
              ]}
            />
          ))}
        </View>
      </View>

      {/* History */}
      <Text style={styles.historyTitle}>History</Text>

      {loading ? (
        <ActivityIndicator
          style={{ marginTop: Spacing.xl }}
          color={Colors.primary}
        />
      ) : (
        <FlatList
          data={logs}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No doses logged yet</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.logRow}>
              <Ionicons
                name="checkmark-circle"
                size={18}
                color={Colors.optimal}
              />
              <View style={styles.logInfo}>
                <Text style={styles.logTime}>{formatDateTime(item.timestamp)}</Text>
                {item.notes ? (
                  <Text style={styles.logNotes}>{item.notes}</Text>
                ) : null}
              </View>
            </View>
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
  title: {
    flex: 1,
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  infoCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.base,
    padding: Spacing.md,
    ...Shadows.card,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  infoLabel: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    width: 90,
  },
  infoValue: {
    flex: 1,
    fontSize: Typography.sm,
    fontWeight: Typography.medium,
    color: Colors.textPrimary,
  },
  infoValueWrap: { flexWrap: 'wrap' },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: Spacing.xs,
  },
  logBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    marginHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.base,
    minHeight: 46,
  },
  logBtnDisabled: { opacity: 0.6 },
  logBtnText: {
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    color: Colors.textOnDark,
  },
  adherenceCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.base,
    padding: Spacing.md,
    ...Shadows.sm,
  },
  adherenceLabel: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  adherenceRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  dot: {
    flex: 1,
    height: 10,
    borderRadius: Radius.full,
  },
  historyTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.sm,
  },
  listContent: {
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.xxl,
  },
  empty: { paddingTop: Spacing.xl, alignItems: 'center' },
  emptyText: { fontSize: Typography.sm, color: Colors.textMuted },
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  logInfo: { flex: 1 },
  logTime: {
    fontSize: Typography.sm,
    fontWeight: Typography.medium,
    color: Colors.textPrimary,
  },
  logNotes: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    fontStyle: 'italic',
    marginTop: 2,
  },
});
