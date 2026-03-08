import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import {
  scheduleDailyReminder,
  cancelAllReminders,
} from '../../services/notificationsService';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';

const DATA_PREFIXES = [
  '@schedule:',
  '@meds:',
  '@vitals:',
  '@nutrition:',
  '@mood:',
  '@medical:',
  '@dose_log:',
];

const VERSION = '1.0.0';

function SectionHeader({ label }) {
  return <Text style={styles.sectionHeader}>{label}</Text>;
}

function SettingsRow({ icon, iconBg, label, value, onPress, children, isLast }) {
  return (
    <TouchableOpacity
      style={[styles.row, isLast && styles.rowLast]}
      onPress={onPress}
      disabled={!onPress && !children}
      activeOpacity={onPress ? 0.6 : 1}
    >
      <View style={[styles.rowIcon, { backgroundColor: iconBg ?? Colors.primaryLight }]}>
        <Ionicons name={icon} size={18} color={iconBg ? Colors.textOnDark : Colors.primary} />
      </View>
      <Text style={styles.rowLabel}>{label}</Text>
      {children ?? (
        value !== undefined ? (
          <Text style={styles.rowValue}>{value}</Text>
        ) : (
          onPress && <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
        )
      )}
    </TouchableOpacity>
  );
}

export default function SettingsScreen() {
  const navigation = useNavigation();
  const { user, logout } = useAuth();
  const [notifsEnabled, setNotifsEnabled] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('@notifs_enabled').then((val) => {
      setNotifsEnabled(val === 'true');
    });
  }, []);

  async function handleNotifToggle(value) {
    setNotifsEnabled(value);
    await AsyncStorage.setItem('@notifs_enabled', value ? 'true' : 'false');
    if (value) {
      await scheduleDailyReminder(
        'daily-med-reminder',
        'Time to log medications',
        "Don't forget your medications today.",
        9,
        0
      );
    } else {
      await cancelAllReminders();
    }
  }

  function handleClearData() {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all your health records. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            const allKeys = await AsyncStorage.getAllKeys();
            const keysToRemove = allKeys.filter((k) =>
              DATA_PREFIXES.some((p) => k.startsWith(p))
            );
            if (keysToRemove.length > 0) {
              await AsyncStorage.multiRemove(keysToRemove);
            }
            Alert.alert('Done', 'All health data has been cleared.');
          },
        },
      ]
    );
  }

  function handleSignOut() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);
  }

  const initials = user?.name
    ? user.name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Settings</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Profile */}
        <SectionHeader label="Profile" />
        <View style={styles.card}>
          <View style={styles.profileRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.name ?? '—'}</Text>
              <Text style={styles.profileEmail}>{user?.email ?? '—'}</Text>
            </View>
          </View>
        </View>

        {/* Health */}
        <SectionHeader label="Health" />
        <View style={styles.card}>
          <SettingsRow
            icon="document-text-outline"
            iconBg="#1976D2"
            label="Medical Records"
            onPress={() => navigation.navigate('MedicalMain')}
            isLast
          />
        </View>

        {/* Notifications */}
        <SectionHeader label="Notifications" />
        <View style={styles.card}>
          <SettingsRow
            icon="notifications-outline"
            label="Daily Medication Reminder"
            isLast
          >
            <Switch
              value={notifsEnabled}
              onValueChange={handleNotifToggle}
              trackColor={{ false: Colors.border, true: Colors.primary + '66' }}
              thumbColor={notifsEnabled ? Colors.primary : Colors.textMuted}
            />
          </SettingsRow>
        </View>

        {/* Data */}
        <SectionHeader label="Data" />
        <View style={styles.card}>
          <SettingsRow
            icon="trash-outline"
            iconBg="#E53935"
            label="Clear All Data"
            onPress={handleClearData}
            isLast
          />
        </View>

        {/* About */}
        <SectionHeader label="About" />
        <View style={styles.card}>
          <SettingsRow
            icon="information-circle-outline"
            label="Version"
            value={VERSION}
          />
          <SettingsRow
            icon="shield-checkmark-outline"
            label="Privacy Policy"
            onPress={() => {}}
            isLast
          />
        </View>

        {/* Sign Out */}
        <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut}>
          <Ionicons name="log-out-outline" size={20} color={Colors.outOfRange} />
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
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
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  content: { padding: Spacing.base, paddingBottom: Spacing.xxl },

  sectionHeader: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: Spacing.base,
    marginBottom: Spacing.xs,
    marginLeft: Spacing.xs,
  },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    ...Shadows.card,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    gap: Spacing.md,
  },
  rowLast: { borderBottomWidth: 0 },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: {
    flex: 1,
    fontSize: Typography.base,
    color: Colors.textPrimary,
  },
  rowValue: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
  },

  // Profile
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    gap: Spacing.md,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: Typography.md,
    fontWeight: Typography.bold,
    color: Colors.textOnDark,
  },
  profileInfo: { flex: 1 },
  profileName: {
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
  profileEmail: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },

  // Sign Out
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.xl,
    padding: Spacing.md,
    borderRadius: Radius.md,
    backgroundColor: Colors.surface,
    ...Shadows.sm,
  },
  signOutText: {
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    color: Colors.outOfRange,
  },
});
