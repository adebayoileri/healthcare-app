import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import VitalsScreen from '../screens/vitals/VitalsScreen';
import HeartRateScreen from '../screens/vitals/HeartRateScreen';
import SleepScreen from '../screens/vitals/SleepScreen';
import VO2MaxScreen from '../screens/vitals/VO2MaxScreen';
import WeightScreen from '../screens/vitals/WeightScreen';
import WaterIntakeScreen from '../screens/vitals/WaterIntakeScreen';
import BloodPressureScreen from '../screens/vitals/BloodPressureScreen';

const Stack = createStackNavigator();

export default function VitalsNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="VitalsMain" component={VitalsScreen} />
      <Stack.Screen name="HeartRate" component={HeartRateScreen} />
      <Stack.Screen name="Sleep" component={SleepScreen} />
      <Stack.Screen name="VO2Max" component={VO2MaxScreen} />
      <Stack.Screen name="Weight" component={WeightScreen} />
      <Stack.Screen name="WaterIntake" component={WaterIntakeScreen} />
      <Stack.Screen name="BloodPressure" component={BloodPressureScreen} />
    </Stack.Navigator>
  );
}
