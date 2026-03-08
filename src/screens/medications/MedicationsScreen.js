import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useMedications } from '../../context/MedicationsContext';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';

export default function MedicationsScreen() {
  const navigation = useNavigation();
  const { medications, todayLogs, deleteMedication, logDose } = useMedications();

  function dosesTodayForMed(medicationId) {
    return todayLogs.filter((l) => l.medicationId === medicationId).length;
  }

  function handleDelete(medication) {
    Alert.alert(
      'Remove Medication',
      `Remove "${medication.name}" and all its history?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => deleteMedication(medication.id),
        },
      ]
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Medications</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('AddMedication')}
        >
          <Ionicons name="add" size={22} color={Colors.surface} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={medications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="medical-outline" size={56} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No medications yet</Text>
            <Text style={styles.emptySubtitle}>
              Tap + to add your first medication
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const dosesToday = dosesTodayForMed(item.id);
          return (
            <TouchableOpacity
              style={styles.card}
              onPress={() =>
                navigation.navigate('MedicationDetail', { medication: item })
              }
              activeOpacity={0.8}
            >
              <View style={styles.cardIconBox}>
                <Ionicons name="medical" size={20} color={Colors.primary} />
              </View>

              <View style={styles.cardInfo}>
                <Text style={styles.medName}>{item.name}</Text>
                <Text style={styles.medDosage}>
                  {item.dosage} · {item.frequency}
                </Text>
                {dosesToday > 0 && (
                  <View style={styles.takenBadge}>
                    <Ionicons
                      name="checkmark-circle"
                      size={12}
                      color={Colors.optimal}
                    />
                    <Text style={styles.takenText}>
                      {dosesToday} dose{dosesToday > 1 ? 's' : ''} today
                    </Text>
                  </View>
                )}
              </View>

              <View style={styles.cardActions}>
                <TouchableOpacity
                  style={styles.logBtn}
                  onPress={() => logDose(item.id, item.name)}
                >
                  <Text style={styles.logBtnText}>Log</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => handleDelete(item)}
                >
                  <Ionicons
                    name="trash-outline"
                    size={16}
                    color={Colors.outOfRange}
                  />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          );
        }}
      />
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
  listContent: { padding: Spacing.base, paddingBottom: Spacing.xxl },
  empty: {
    alignItems: 'center',
    paddingTop: Spacing.xxl * 2,
    gap: Spacing.sm,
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
  cardIconBox: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.cardPurple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInfo: { flex: 1 },
  medName: {
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
  medDosage: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  takenBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: Spacing.xs,
  },
  takenText: {
    fontSize: Typography.xs,
    color: Colors.optimal,
    fontWeight: Typography.medium,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  logBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
  },
  logBtnText: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.textOnDark,
  },
  deleteBtn: { padding: Spacing.xs },
});
