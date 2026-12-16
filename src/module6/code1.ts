// 1.1 IMPORT SECTION
import * as Notifications from 'expo-notifications';

// CODELAB 1: REPEATING DAILY ALARM TRIGGER
export async function scheduleFiveSecondNotification() {
  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Lunchtime Operative! 🍲',
      body: 'Your favorite Level 5 Seblak spot is open. Order now before it sells out!',
      sound: true,
      data: { promoCode: 'EATGOOD99' },
    },
    trigger: {
      // 💡 Hint: Use DAILY trigger type from SchedulableTriggerInputTypes
      // Catatan SDK 58: DailyTriggerInput otomatis berulang setiap hari (properti `repeats`
      // sudah dihapus dari tipe DailyTriggerInput di expo-notifications terbaru).
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 12,
      minute: 0,
    },
  });

  return id;
}
