import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  TextInput,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useNutrition } from '../../context/NutritionContext';
import { getGoals, saveGoals } from '../../services/nutritionGoalsService';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';

const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

const MEAL_ICONS = {
  Breakfast: 'sunny-outline',
  Lunch: 'partly-sunny-outline',
  Dinner: 'moon-outline',
  Snack: 'cafe-outline',
};

function MacroPill({ label, value, color }) {
  return (
    <View style={[styles.macroPill, { backgroundColor: color + '22' }]}>
      <Text style={[styles.macroPillValue, { color }]}>{Math.round(value)}g</Text>
      <Text style={[styles.macroPillLabel, { color }]}>{label}</Text>
    </View>
  );
}

function MealSection({ mealType, entries, onDelete, onAdd }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleRow}>
          <Ionicons
            name={MEAL_ICONS[mealType]}
            size={16}
            color={Colors.textSecondary}
          />
          <Text style={styles.sectionTitle}>{mealType}</Text>
          {entries.length > 0 && (
            <Text style={styles.sectionCals}>
              {entries.reduce((s, e) => s + (e.calories || 0), 0)} kcal
            </Text>
          )}
        </View>
        <TouchableOpacity
          style={styles.sectionAddBtn}
          onPress={() => onAdd(mealType)}
        >
          <Ionicons name="add" size={16} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      {entries.length === 0 ? (
        <Text style={styles.sectionEmpty}>Nothing logged</Text>
      ) : (
        entries.map((entry) => (
          <View key={entry.id} style={styles.entryRow}>
            <View style={styles.entryInfo}>
              <Text style={styles.entryName}>{entry.name}</Text>
              <Text style={styles.entryMacros}>
                {entry.calories} kcal
                {entry.protein > 0 ? ` · P ${entry.protein}g` : ''}
                {entry.carbs > 0 ? ` · C ${entry.carbs}g` : ''}
                {entry.fat > 0 ? ` · F ${entry.fat}g` : ''}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() =>
                Alert.alert('Remove Entry', `Remove "${entry.name}"?`, [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Remove',
                    style: 'destructive',
                    onPress: () => onDelete(entry.id),
                  },
                ])
              }
            >
              <Ionicons name="close-circle-outline" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          </View>
        ))
      )}
    </View>
  );
}

const DEFAULT_GOALS = { calories: 2000, protein: 50, carbs: 250, fat: 65 };

export default function NutritionScreen() {
  const navigation = useNavigation();
  const { todayEntries, todayTotals, deleteEntry } = useNutrition();
  const [goals, setGoals] = useState(DEFAULT_GOALS);
  const [editingGoals, setEditingGoals] = useState(false);
  const [draftGoals, setDraftGoals] = useState(DEFAULT_GOALS);

  useEffect(() => {
    getGoals().then((g) => {
      setGoals(g);
      setDraftGoals(g);
    });
  }, []);

  function handleSaveGoals() {
    const parsed = {
      calories: Number(draftGoals.calories) || DEFAULT_GOALS.calories,
      protein: Number(draftGoals.protein) || DEFAULT_GOALS.protein,
      carbs: Number(draftGoals.carbs) || DEFAULT_GOALS.carbs,
      fat: Number(draftGoals.fat) || DEFAULT_GOALS.fat,
    };
    saveGoals(parsed);
    setGoals(parsed);
    setEditingGoals(false);
  }

  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  function handleAdd(defaultMealType) {
    navigation.navigate('AddFoodEntry', { defaultMealType });
  }

  function entriesForMeal(mealType) {
    return todayEntries.filter((e) => e.mealType === mealType);
  }

  const hasAnyEntry = todayEntries.length > 0;

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Nutrition</Text>
          <Text style={styles.dateText}>{today}</Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => handleAdd('Snack')}
        >
          <Ionicons name="add" size={22} color={Colors.surface} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {/* Daily summary card */}
        <View style={styles.summaryCard}>
          <BlurView intensity={60} tint="light" style={styles.blurOverlay}>
            <View style={styles.calRow}>
              <View>
                <Text style={styles.calLabel}>Calories today</Text>
                <Text style={styles.calValue}>
                  {Math.round(todayTotals.calories)}
                  <Text style={styles.calUnit}> / {goals.calories} kcal</Text>
                </Text>
              </View>
              <TouchableOpacity
                style={styles.editGoalsBtn}
                onPress={() => {
                  setDraftGoals(goals);
                  setEditingGoals((v) => !v);
                }}
              >
                <Ionicons
                  name={editingGoals ? 'close-outline' : 'pencil-outline'}
                  size={18}
                  color="#BF360C"
                />
              </TouchableOpacity>
            </View>

            {/* Calorie progress bar */}
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${Math.min(100, (todayTotals.calories / goals.calories) * 100)}%`,
                    backgroundColor: '#E65100',
                  },
                ]}
              />
            </View>

            {hasAnyEntry && (
              <View style={styles.macroRow}>
                <MacroPill label="Protein" value={todayTotals.protein} color="#EF6C00" />
                <MacroPill label="Carbs" value={todayTotals.carbs} color="#1976D2" />
                <MacroPill label="Fat" value={todayTotals.fat} color="#6A1B9A" />
              </View>
            )}
            {!hasAnyEntry && (
              <Text style={styles.summaryEmpty}>Log a meal to see your macros</Text>
            )}

            {/* Macro progress bars */}
            {[
              { key: 'protein', label: 'Protein', color: '#EF6C00' },
              { key: 'carbs', label: 'Carbs', color: '#1976D2' },
              { key: 'fat', label: 'Fat', color: '#6A1B9A' },
            ].map(({ key, label, color }) => (
              <View key={key} style={styles.macroProgressRow}>
                <Text style={styles.macroProgressLabel}>{label}</Text>
                <Text style={styles.macroProgressVal}>
                  {Math.round(todayTotals[key])}g / {goals[key]}g
                </Text>
                <View style={styles.progressBarBg}>
                  <View
                    style={[
                      styles.progressBarFill,
                      {
                        width: `${Math.min(100, (todayTotals[key] / goals[key]) * 100)}%`,
                        backgroundColor: color,
                      },
                    ]}
                  />
                </View>
              </View>
            ))}

            {/* Edit goals form */}
            {editingGoals && (
              <View style={styles.editGoalsForm}>
                <Text style={styles.editGoalsTitle}>Daily Goals</Text>
                {[
                  { key: 'calories', label: 'Calories (kcal)' },
                  { key: 'protein', label: 'Protein (g)' },
                  { key: 'carbs', label: 'Carbs (g)' },
                  { key: 'fat', label: 'Fat (g)' },
                ].map(({ key, label }) => (
                  <View key={key} style={styles.goalInputRow}>
                    <Text style={styles.goalInputLabel}>{label}</Text>
                    <TextInput
                      style={styles.goalInput}
                      keyboardType="numeric"
                      value={String(draftGoals[key])}
                      onChangeText={(v) =>
                        setDraftGoals((prev) => ({ ...prev, [key]: v }))
                      }
                    />
                  </View>
                ))}
                <TouchableOpacity style={styles.saveGoalsBtn} onPress={handleSaveGoals}>
                  <Text style={styles.saveGoalsBtnText}>Save Goals</Text>
                </TouchableOpacity>
              </View>
            )}
          </BlurView>
        </View>

        {/* Meal sections */}
        {MEAL_TYPES.map((mealType) => (
          <MealSection
            key={mealType}
            mealType={mealType}
            entries={entriesForMeal(mealType)}
            onDelete={deleteEntry}
            onAdd={handleAdd}
          />
        ))}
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
  dateText: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginTop: 2,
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

  // Summary card
  summaryCard: {
    backgroundColor: '#FFD54F',
    borderRadius: Radius.lg,
    marginBottom: Spacing.base,
    overflow: 'hidden',
    ...Shadows.card,
  },
  blurOverlay: {
    padding: Spacing.xl,
  },
  calLabel: {
    fontSize: Typography.sm,
    color: '#E65100',
    fontWeight: Typography.medium,
  },
  calValue: {
    fontSize: Typography.display,
    fontWeight: Typography.bold,
    color: '#E65100',
    marginVertical: Spacing.xs,
  },
  calUnit: {
    fontSize: Typography.base,
    fontWeight: Typography.regular,
    color: '#BF360C',
  },
  macroRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  macroPill: {
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    alignItems: 'center',
  },
  macroPillValue: {
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
  },
  macroPillLabel: {
    fontSize: Typography.xs,
    fontWeight: Typography.medium,
  },
  summaryEmpty: {
    fontSize: Typography.sm,
    color: '#BF360C',
    marginTop: Spacing.xs,
    opacity: 0.7,
  },

  // Meal sections
  section: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    flex: 1,
  },
  sectionTitle: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.textSecondary,
  },
  sectionCals: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
    marginLeft: Spacing.xs,
  },
  sectionAddBtn: {
    width: 28,
    height: 28,
    borderRadius: Radius.full,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionEmpty: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
    fontStyle: 'italic',
    paddingBottom: Spacing.xs,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  entryInfo: { flex: 1 },
  entryName: {
    fontSize: Typography.sm,
    fontWeight: Typography.medium,
    color: Colors.textPrimary,
  },
  entryMacros: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
    marginTop: 2,
  },
  deleteBtn: { padding: Spacing.xs },

  // Goal edit
  calRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  editGoalsBtn: {
    padding: Spacing.xs,
  },
  progressBarBg: {
    height: 6,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(0,0,0,0.10)',
    overflow: 'hidden',
    marginBottom: Spacing.xs,
    marginTop: 2,
  },
  progressBarFill: {
    height: 6,
    borderRadius: Radius.full,
  },
  macroProgressRow: {
    marginTop: Spacing.xs,
  },
  macroProgressLabel: {
    fontSize: Typography.xs,
    fontWeight: Typography.medium,
    color: '#BF360C',
    marginBottom: 2,
  },
  macroProgressVal: {
    fontSize: Typography.xs,
    color: '#BF360C',
    opacity: 0.8,
    marginBottom: 2,
  },
  editGoalsForm: {
    marginTop: Spacing.md,
    backgroundColor: 'rgba(255,255,255,0.5)',
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  editGoalsTitle: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: '#BF360C',
    marginBottom: Spacing.sm,
  },
  goalInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  goalInputLabel: {
    fontSize: Typography.xs,
    color: '#BF360C',
    flex: 1,
  },
  goalInput: {
    width: 80,
    height: 32,
    borderRadius: Radius.sm,
    backgroundColor: 'rgba(255,255,255,0.8)',
    paddingHorizontal: Spacing.sm,
    fontSize: Typography.sm,
    color: Colors.textPrimary,
    textAlign: 'right',
  },
  saveGoalsBtn: {
    marginTop: Spacing.sm,
    backgroundColor: '#E65100',
    borderRadius: Radius.sm,
    paddingVertical: Spacing.xs,
    alignItems: 'center',
  },
  saveGoalsBtnText: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.textOnDark,
  },
});
