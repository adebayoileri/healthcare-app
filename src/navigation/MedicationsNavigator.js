import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import MedicationsScreen from '../screens/medications/MedicationsScreen';
import AddMedicationScreen from '../screens/medications/AddMedicationScreen';
import MedicationDetailScreen from '../screens/medications/MedicationDetailScreen';

const Stack = createStackNavigator();

export default function MedicationsNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MedicationsMain" component={MedicationsScreen} />
      <Stack.Screen name="AddMedication" component={AddMedicationScreen} />
      <Stack.Screen name="MedicationDetail" component={MedicationDetailScreen} />
    </Stack.Navigator>
  );
}
