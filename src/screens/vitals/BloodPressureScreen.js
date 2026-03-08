import React, { useState, useEffect } from 'react';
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
import {
  addReading,
  getReadings,
  deleteReading,
} from '../../services/bloodPressureService';
import VitalChart from '../../components/VitalChart';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';

const CHART_COLOR = '#B71C1C';
const DOT_COLOR = '#B71C1C';

function formatDateTime(iso) {
  const d = new Date(iso);
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()} ${String(
    d.getHours()
  ).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function BloodPressureScreen() {
  const navigation = useNavigation();
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [systolicInput, setSystolicInput] = useState('');
  const [diastolicInput, setDiastolicInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getReadings().then((data) => {
      setReadings(data);
      setLoading(false);
    });
  }, []);

  async function handleSave() {
    const sys = parseInt(systolicInput, 10);
    const dia = parseInt(diastolicInput, 10);
    if (isNaN(sys) || sys < 60 || sys > 250) {
      setError('Systolic must be between 60 and 250.');
      return;
    }
    if (isNaN(dia) || dia < 40 || dia > 150) {
      setError('Diastolic must be between 40 and 150.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const entry = await addReading(sys, dia, notesInput.trim());
      setReadings((prev) => [entry, ...prev]);
      setModalVisible(false);
      setSystolicInput('');
      setDiastolicInput('');
      setNotesInput('');
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    setModalVisible(false);
    setSystolicInput('');
    setDiastolicInput('');
    setNotesInput('');
    setError('');
  }

  function handleDelete(item) {
    Alert.alert(
      'Delete Entry',
      'Delete this blood pressure reading?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteReading(item.id);
            setReadings((prev) => prev.filter((r) => r.id !== item.id));
          },
        },
      ]
    );
  }

  // Feed VitalChart with systolic values
  const chartData = readings.map((r) => ({
    id: r.id,
    value: r.systolic,
    timestamp: r.timestamp,
  }));

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <ActivityIndicator style={{ flex: 1 }} color={Colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Blood Pressure</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
          <Ionicons name="add" size={22} color={Colors.surface} />
        </TouchableOpacity>
      </View>

      {/* Chart (systolic trend) */}
      <VitalChart
        data={chartData}
        unit="mmHg"
        color={CHART_COLOR}
        label="Systolic (mmHg)"
      />

      {/* Entry list */}
      <FlatList
        data={readings}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="heart-circle-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyText}>No readings yet</Text>
            <Text style={styles.emptySubtext}>Tap + to log a reading</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.entryRow}>
            <View style={[styles.entryDot, { backgroundColor: DOT_COLOR }]} />
            <View style={styles.entryInfo}>
              <Text style={styles.entryValue}>
                {item.systolic}/{item.diastolic}{' '}
                <Text style={styles.entryUnit}>mmHg</Text>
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
            <Text style={styles.modalTitle}>Log Blood Pressure</Text>
            {error ? <Text style={styles.modalError}>{error}</Text> : null}

            <Text style={styles.modalLabel}>Systolic (mmHg)</Text>
            <TextInput
              style={styles.modalInput}
              value={systolicInput}
              onChangeText={setSystolicInput}
              placeholder="e.g. 120"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numeric"
              autoFocus
            />

            <Text style={styles.modalLabel}>Diastolic (mmHg)</Text>
            <TextInput
              style={styles.modalInput}
              value={diastolicInput}
              onChangeText={setDiastolicInput}
              placeholder="e.g. 80"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numeric"
            />

            <Text style={styles.modalLabel}>Notes (optional)</Text>
            <TextInput
              style={styles.modalInput}
              value={notesInput}
              onChangeText={setNotesInput}
              placeholder="e.g. After rest"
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
