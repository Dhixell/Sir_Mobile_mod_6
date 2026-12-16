// 1.1 IMPORT SECTION
import { Alert } from 'react-native';
import * as Notifications from 'expo-notifications';

// CODELAB 2: CANCEL SPECIFIC SCHEDULED NOTIFICATION
let activeReminderId: string | null = null;

export function getActiveReminderId(): string | null {
  return activeReminderId;
}

// 1.2 FUNCTION: START MISSION & SCHEDULE TIMER
export async function startMissionWithReminder(delaySeconds: number = 1800) {
  activeReminderId = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Tactical HQ Alert',
      body: 'Operative! Only 5 minutes remaining to secure your sector!',
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: delaySeconds, // Default: 1800 (30 Minutes)
      repeats: false,
    },
  });

  console.log('Reminder scheduled with ID:', activeReminderId);
  return activeReminderId;
}

// 1.3 FUNCTION: COMPLETE MISSION & CANCEL ALARM EARLY
export async function completeMissionAndCancelAlert() {
  if (!activeReminderId) {
    console.log('No active reminder to cancel.');
    Alert.alert('Notice', 'No active reminder to cancel.');
    return false;
  }

  await Notifications.cancelScheduledNotificationAsync(activeReminderId);

  activeReminderId = null;
  console.log('Mission accomplished! Scheduled alarm successfully canceled.');
  Alert.alert(
    'Mission Accomplished',
    'Scheduled alarm successfully canceled!'
  );
  return true;
}

// Helper Bagian 2.3 (Modul 6 hal. 10)
export async function cancelSpecificReminder(
  notificationId: string
): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
  Alert.alert('Mission Aborted', 'Scheduled reminder has been canceled!');
}

export async function clearAllReminders(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.dismissAllNotificationsAsync();
  activeReminderId = null;
  Alert.alert('Tray Cleared', 'All reminders have been wiped clean.');
}
