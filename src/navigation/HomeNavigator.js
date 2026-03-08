import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import DashboardScreen from '../screens/dashboard/DashboardScreen';
import SettingsScreen from '../screens/settings/SettingsScreen';
import MedicalScreen from '../screens/medical/MedicalScreen';
import AddMedicalNoteScreen from '../screens/medical/AddMedicalNoteScreen';
import MedicationsScreen from '../screens/medications/MedicationsScreen';
import AddMedicationScreen from '../screens/medications/AddMedicationScreen';
import MedicationDetailScreen from '../screens/medications/MedicationDetailScreen';
import NutritionScreen from '../screens/nutrition/NutritionScreen';
import AddFoodEntryScreen from '../screens/nutrition/AddFoodEntryScreen';
import MentalHealthScreen from '../screens/mental/MentalHealthScreen';
import AddMoodEntryScreen from '../screens/mental/AddMoodEntryScreen';
import AnalyticsScreen from '../screens/analytics/AnalyticsScreen';

const Stack = createStackNavigator();

export default function HomeNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeDash" component={DashboardScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="MedicalMain" component={MedicalScreen} />
      <Stack.Screen name="AddMedicalNote" component={AddMedicalNoteScreen} />
      <Stack.Screen name="MedicationsMain" component={MedicationsScreen} />
      <Stack.Screen name="AddMedication" component={AddMedicationScreen} />
      <Stack.Screen name="MedicationDetail" component={MedicationDetailScreen} />
      <Stack.Screen name="NutritionMain" component={NutritionScreen} />
      <Stack.Screen name="AddFoodEntry" component={AddFoodEntryScreen} />
      <Stack.Screen name="MentalHealthMain" component={MentalHealthScreen} />
      <Stack.Screen name="AddMoodEntry" component={AddMoodEntryScreen} />
      <Stack.Screen name="AnalyticsMain" component={AnalyticsScreen} />
    </Stack.Navigator>
  );
}
