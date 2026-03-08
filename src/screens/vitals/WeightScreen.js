import React, { useState } from 'react';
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

const VITAL_TYPE = 'weight';
const UNIT = 'kg';
const CHART_COLOR = '#1B5E20';
const DOT_COLOR = '#1B5E20';

function formatDateTime(iso) {
  const d = new Date(iso);
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()} ${String(
    d.getHours()
  ).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function WeightScreen() {
  const navigation = useNavigation();
  const { weight, addEntry, deleteEntry } = useVitals();
  const [modalVisible, setModalVisible] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [inputNotes, setInputNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSave() {
    const num = parseFloat(inputValue);
    if (isNaN(num) || num < 10 || num > 500) {
      setError('Please enter a valid weight (10–500 kg).');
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
      'Delete this weight reading?',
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
        <Text style={styles.title}>Body Weight</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
          <Ionicons name="add" size={22} color={Colors.surface} />
        </TouchableOpacity>
      </View>

      {/* Chart */}
      <VitalChart
        data={weight}
        unit={UNIT}
        color={CHART_COLOR}
        label={`Body Weight (${UNIT})`}
      />

      {/* Entry list */}
      <FlatList
        data={weight}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="barbell-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyText}>No readings yet</Text>
            <Text style={styles.emptySubtext}>Tap + to log your weight</Text>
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
            <Text style={styles.modalTitle}>Log Body Weight</Text>
            {error ? <Text style={styles.modalError}>{error}</Text> : null}

            <Text style={styles.modalLabel}>Weight ({UNIT})</Text>
            <TextInput
              style={styles.modalInput}
              value={inputValue}
              onChangeText={setInputValue}
              placeholder="e.g. 75"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numeric"
              autoFocus
            />

            <Text style={styles.modalLabel}>Notes (optional)</Text>
            <TextInput
              style={styles.modalInput}
              value={inputNotes}
              onChangeText={setInputNotes}
              placeholder="e.g. Morning, before breakfast"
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
