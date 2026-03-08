import {
  requestPermissions,
  scheduleDailyReminder,
  cancelReminder,
  cancelAllReminders,
} from '../services/notificationsService';

jest.mock('expo-notifications', () => ({
  requestPermissionsAsync: jest.fn(() => Promise.resolve({ status: 'granted' })),
  scheduleNotificationAsync: jest.fn(() => Promise.resolve()),
  cancelScheduledNotificationAsync: jest.fn(() => Promise.resolve()),
  cancelAllScheduledNotificationsAsync: jest.fn(() => Promise.resolve()),
}));

import * as Notifications from 'expo-notifications';

beforeEach(() => {
  jest.clearAllMocks();
});

describe('requestPermissions', () => {
  it('calls requestPermissionsAsync and returns result', async () => {
    const result = await requestPermissions();
    expect(Notifications.requestPermissionsAsync).toHaveBeenCalledTimes(1);
    expect(result.status).toBe('granted');
  });
});

describe('scheduleDailyReminder', () => {
  it('calls scheduleNotificationAsync with correct identifier and daily trigger', async () => {
    await scheduleDailyReminder('test-id', 'Hello', 'Body text', 9, 0);
    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith({
      identifier: 'test-id',
      content: { title: 'Hello', body: 'Body text', sound: true },
      trigger: { type: 'daily', hour: 9, minute: 0 },
    });
  });
});

describe('cancelReminder', () => {
  it('calls cancelScheduledNotificationAsync with the given id', async () => {
    await cancelReminder('my-reminder');
    expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith('my-reminder');
  });
});

describe('cancelAllReminders', () => {
  it('calls cancelAllScheduledNotificationsAsync', async () => {
    await cancelAllReminders();
    expect(Notifications.cancelAllScheduledNotificationsAsync).toHaveBeenCalledTimes(1);
  });
});
