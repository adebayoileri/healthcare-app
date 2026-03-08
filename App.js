import { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/context/AuthContext';
import { VitalsProvider } from './src/context/VitalsContext';
import { MedicationsProvider } from './src/context/MedicationsContext';
import { NutritionProvider } from './src/context/NutritionContext';
import { ScheduleProvider } from './src/context/ScheduleContext';
import { MentalHealthProvider } from './src/context/MentalHealthContext';
import AppNavigator from './src/navigation/AppNavigator';
import { requestPermissions } from './src/services/notificationsService';

export default function App() {
  useEffect(() => {
    requestPermissions();
  }, []);

  return (
    <AuthProvider>
      <VitalsProvider>
        <MedicationsProvider>
          <NutritionProvider>
            <ScheduleProvider>
            <MentalHealthProvider>
            <NavigationContainer>
              <StatusBar style="auto" />
              <AppNavigator />
            </NavigationContainer>
            </MentalHealthProvider>
            </ScheduleProvider>
          </NutritionProvider>
        </MedicationsProvider>
      </VitalsProvider>
    </AuthProvider>
  );
}
