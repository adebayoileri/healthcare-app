import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import NutritionScreen from '../screens/nutrition/NutritionScreen';
import AddFoodEntryScreen from '../screens/nutrition/AddFoodEntryScreen';

const Stack = createStackNavigator();

export default function NutritionNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="NutritionMain" component={NutritionScreen} />
      <Stack.Screen name="AddFoodEntry" component={AddFoodEntryScreen} />
    </Stack.Navigator>
  );
}
