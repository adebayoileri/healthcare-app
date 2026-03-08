import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Modal,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useVitals } from '../../context/VitalsContext';
import VitalChart from '../../components/VitalChart';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';

const VITAL_TYPE = 'water';
const UNIT = 'ml';
const CHART_COLOR = '#0D47A1';
const DOT_COLOR = '#0D47A1';
const DAILY_GOAL = 2000;

const QUICK_AMOUNTS = [
  { label: 'Glass', value: 250 },
  { label: 'Bottle', value: 500 },
  { label: 'Litre', value: 1000 },
];

function todayMidnight() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function formatDateTime(iso) {
  const d = new Date(iso);
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()} ${String(
    d.getHours()
  ).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function WaterIntakeScreen() {
  const navigation = useNavigation();
  const { water, addEntry, deleteEntry } = useVitals();
  const [modalVisible, setModalVisible] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [inputNotes, setInputNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const midnight = todayMidnight();
  const todayTotal = useMemo(
    () =>
      water
        .filter((e) => new Date(e.timestamp) >= midnight)
        .reduce((sum, e) => sum + e.value, 0),
    [water]
  );
  const progress = Math.min(1, todayTotal / DAILY_GOAL);

  async function logAmount(amount) {
    await addEntry(VITAL_TYPE, amount, '');
  }

  async function handleSave() {
    const num = parseFloat(inputValue);
    if (isNaN(num) || num <= 0) {
      setError('Please enter a valid amount.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await addEntry(VITAL_TYPE, num, inputNotes.trim());
      setModalVisible(false);
      setInputValue('');
      setInputNotes('');
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    setModalVisible(false);
    setInputValue('');
    setInputNotes('');
    setError('');
  }

  function handleDelete(item) {
    Alert.alert(
      'Delete Entry',
      'Delete this water intake entry?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteEntry(VITAL_TYPE, item.id),
        },
      ]
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Water Intake</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
          <Ionicons name="add" size={22} color={Colors.surface} />
        </TouchableOpacity>
      </View>

      {/* Today's total + progress */}
      <View style={styles.todayCard}>
        <View style={styles.todayRow}>
          <Text style={styles.todayLabel}>Today</Text>
          <Text style={styles.todayValue}>
            {todayTotal} <Text style={styles.todayUnit}>/ {DAILY_GOAL} ml</Text>
          </Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>
      </View>

      {/* Quick-log buttons */}
      <View style={styles.quickRow}>
        {QUICK_AMOUNTS.map((q) => (
          <TouchableOpacity
            key={q.label}
            style={styles.quickBtn}
            onPress={() => logAmount(q.value)}
            activeOpacity={0.75}
          >
            <Ionicons name="water-outline" size={16} color={DOT_COLOR} />
            <Text style={styles.quickBtnText}>
              {q.label} ({q.value} ml)
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Chart */}
      <VitalChart
        data={water}
        unit={UNIT}
        color={CHART_COLOR}
        label={`Water Intake (${UNIT})`}
      />

      {/* Entry list */}
      <FlatList
        data={water}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="water-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyText}>No entries yet</Text>
            <Text style={styles.emptySubtext}>Tap a quick button or + to log water</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.entryRow}>
            <View style={[styles.entryDot, { backgroundColor: DOT_COLOR }]} />
            <View style={styles.entryInfo}>
              <Text style={styles.entryValue}>
                {item.value}{' '}
                <Text style={styles.entryUnit}>{UNIT}</Text>
              </Text>
              <Text style={styles.entryTime}>{formatDateTime(item.timestamp)}</Text>
              {item.notes ? (
                <Text style={styles.entryNotes}>{item.notes}</Text>
              ) : null}
            </View>
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => handleDelete(item)}
            >
              <Ionicons name="trash-outline" size={16} color={Colors.outOfRange} />
            </TouchableOpacity>
          </View>
        )}
      />

      {/* Add-entry modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={handleCancel}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Log Water Intake</Text>
            {error ? <Text style={styles.modalError}>{error}</Text> : null}

            <Text style={styles.modalLabel}>Amount ({UNIT})</Text>
            <TextInput
              style={styles.modalInput}
              value={inputValue}
              onChangeText={setInputValue}
              placeholder="e.g. 350"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numeric"
              autoFocus
            />

            <Text style={styles.modalLabel}>Notes (optional)</Text>
            <TextInput
              style={styles.modalInput}
              value={inputNotes}
              onChangeText={setInputNotes}
              placeholder="e.g. Juice, coffee"
              placeholderTextColor={Colors.textMuted}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color={Colors.textOnDark} size="small" />
                ) : (
                  <Text style={styles.saveBtnText}>Save</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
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
  },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayCard: {
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    ...Shadows.sm,
  },
  todayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: Spacing.sm,
  },
  todayLabel: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    fontWeight: Typography.semibold,
  },
  todayValue: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  todayUnit: {
    fontSize: Typography.sm,
    fontWeight: Typography.regular,
    color: Colors.textMuted,
  },
  progressTrack: {
    height: 8,
    backgroundColor: Colors.border,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: DOT_COLOR,
    borderRadius: Radius.full,
  },
  quickRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.sm,
  },
  quickBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  quickBtnText: {
    fontSize: Typography.xs,
    color: Colors.textPrimary,
    fontWeight: Typography.medium,
  },
  listContent: { padding: Spacing.base, paddingBottom: Spacing.xxl },
  empty: {
    alignItems: 'center',
    paddingTop: Spacing.xxl,
    gap: Spacing.sm,
  },
  emptyText: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textSecondary,
  },
  emptySubtext: { fontSize: Typography.sm, color: Colors.textMuted },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  entryDot: {
    width: 10,
    height: 10,
    borderRadius: Radius.full,
  },
  entryInfo: { flex: 1 },
  entryValue: {
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
  entryUnit: {
    fontSize: Typography.xs,
    fontWeight: Typography.regular,
    color: Colors.textSecondary,
  },
  entryTime: { fontSize: Typography.xs, color: Colors.textMuted, marginTop: 2 },
  entryNotes: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    fontStyle: 'italic',
    marginTop: 2,
  },
  deleteBtn: { padding: Spacing.xs },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.xl,
    paddingBottom: Spacing.xxl,
  },
  modalTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.base,
  },
  modalError: {
    fontSize: Typography.sm,
    color: Colors.outOfRange,
    marginBottom: Spacing.sm,
  },
  modalLabel: {
    fontSize: Typography.sm,
    fontWeight: Typography.medium,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
    marginTop: Spacing.md,
  },
  modalInput: {
    backgroundColor: Colors.background,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    fontSize: Typography.base,
    color: Colors.textPrimary,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  cancelBtnText: { fontSize: Typography.base, color: Colors.textSecondary },
  saveBtn: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: {
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    color: Colors.textOnDark,
  },
});
