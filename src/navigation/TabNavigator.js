import { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import HomeNavigator from './HomeNavigator';
import VitalsNavigator from './VitalsNavigator';
import ScheduleNavigator from './ScheduleNavigator';
import { Colors, Typography } from '../constants/theme';

const Tab = createBottomTabNavigator();

const TAB_CONFIG = [
  { name: 'Home',     component: HomeNavigator,    icon: 'home',     label: 'Home'    },
  { name: 'Vitals',   component: VitalsNavigator,  icon: 'pulse',    label: 'Vitals'  },
  { name: 'Schedule', component: ScheduleNavigator, icon: 'calendar', label: 'Schedule'},
];

function TabIcon({ name, focused, size }) {
  const scale = useRef(new Animated.Value(focused ? 1.1 : 1)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: focused ? 1.1 : 1,
      damping: 12,
      stiffness: 180,
      useNativeDriver: true,
    }).start();
  }, [focused]);

  return (
    <Animated.View
      style={[
        styles.iconWrapper,
        focused && styles.iconWrapperActive,
        { transform: [{ scale }] },
      ]}
    >
      <Ionicons
        name={focused ? name : `${name}-outline`}
        size={size}
        color={focused ? Colors.primary : Colors.tabBarInactive}
      />
    </Animated.View>
  );
}

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.tabBarInactive,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      {TAB_CONFIG.map(({ name, component, icon, label }) => (
        <Tab.Screen
          key={name}
          name={name}
          component={component}
          options={{
            tabBarLabel: label,
            tabBarIcon: ({ focused, size }) => (
              <TabIcon name={icon} focused={focused} size={size} />
            ),
          }}
        />
      ))}
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.surface,
    borderTopColor: Colors.border,
    borderTopWidth: 1,
    paddingTop: 4,
    paddingBottom: 4,
  },
  tabLabel: {
    fontSize: Typography.xs,
    fontWeight: Typography.medium,
    marginBottom: 2,
  },
  iconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapperActive: {
    backgroundColor: Colors.primaryLight,
  },
});
