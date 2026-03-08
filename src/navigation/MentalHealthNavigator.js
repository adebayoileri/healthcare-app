import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import MentalHealthScreen from '../screens/mental/MentalHealthScreen';
import AddMoodEntryScreen from '../screens/mental/AddMoodEntryScreen';

const Stack = createStackNavigator();

export default function MentalHealthNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MentalHealthMain" component={MentalHealthScreen} />
      <Stack.Screen name="AddMoodEntry" component={AddMoodEntryScreen} />
    </Stack.Navigator>
  );
}
