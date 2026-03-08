import * as Notifications from 'expo-notifications';

/**
 * Requests notification permissions from the OS.
 * Should be called once on app start.
 */
export async function requestPermissions() {
  return Notifications.requestPermissionsAsync();
}

/**
 * Schedules a repeating daily local notification.
 * @param {string} id       — stable identifier (used to cancel later)
 * @param {string} title
 * @param {string} body
 * @param {number} hour     — 0-23
 * @param {number} minute   — 0-59
 */
export async function scheduleDailyReminder(id, title, body, hour, minute) {
  await Notifications.scheduleNotificationAsync({
    identifier: id,
    content: { title, body, sound: true },
    trigger: { type: 'daily', hour, minute },
  });
}

/**
 * Cancels a scheduled notification by its identifier.
 */
export async function cancelReminder(id) {
  await Notifications.cancelScheduledNotificationAsync(id);
}

/**
 * Cancels all scheduled notifications.
 */
export async function cancelAllReminders() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
