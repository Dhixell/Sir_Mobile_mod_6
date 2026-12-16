import { Alert, Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';

/**
 * Step 1 & 2 (Modul 6 - Bagian 3.2):
 * Memvalidasi perangkat fisik dan mengonfigurasi Notification Channel untuk Android 8.0+ (API 26+).
 */
export async function setupDeviceAndChannel(): Promise<boolean> {
  // STEP 1: PHYSICAL HARDWARE CHECK
  if (!Device.isDevice) {
    Alert.alert(
      'Physical Device Required',
      "Must use a physical device for Remote Push Notifications! Emulators won't generate valid tokens."
    );
    return false;
  }

  // STEP 2: ANDROID NOTIFICATION CHANNEL CONFIGURATION (Android 8.0+)
  if (Platform.OS === 'android') {
    try {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'General Tactical Notifications',
        importance: Notifications.AndroidImportance.MAX, // Pops banner with sound & vibration
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    } catch (channelError) {
      // Fallback: sebagian versi Expo Go Android melempar NPE pada opsi channel tambahan
      try {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
        });
      } catch (fallbackError) {
        console.warn(
          'Android notification channel setup skipped in Expo Go:',
          channelError,
          fallbackError
        );
      }
    }
  }

  return true;
}

let lastPushTokenError: string | null = null;

export function getLastPushTokenError(): string | null {
  return lastPushTokenError;
}

/**
 * Mengecek apakah aplikasi sedang berjalan di Expo Go pada Android
 * (sejak Expo SDK 53, remote push token dihapus dari Expo Go Android).
 */
export function isAndroidExpoGo(): boolean {
  return (
    Platform.OS === 'android' &&
    Constants.executionEnvironment === 'storeClient'
  );
}

/**
 * Step 3 & 4 (Modul 6 - Bagian 3.3):
 * Meminta izin notifikasi dari sistem OS dan mengambil ExponentPushToken unik perangkat.
 */
export async function fetchDevicePushToken(): Promise<string | null> {
  lastPushTokenError = null;
  // STEP 3: REQUEST USER PERMISSIONS
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  // Prompt native permission dialog if not yet granted
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  // Abort if the user rejected permissions
  if (finalStatus !== 'granted') {
    Alert.alert(
      'Permission Denied',
      "You won't receive live tactical dispatches from HQ!"
    );
    return null;
  }

  // Cegah red-box Console Error di Expo Go Android (SDK 53+)
  if (isAndroidExpoGo()) {
    console.warn(
      'Remote push token tidak tersedia di Expo Go Android (SDK 53+). Gunakan Development Build (npx expo start --dev-client).'
    );
    return null;
  }

  // STEP 4: FETCH EXPONENT PUSH TOKEN
  try {
    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ??
      Constants?.easConfig?.projectId;

    const pushTokenData = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : undefined
    );

    const token = pushTokenData.data;
    console.log('Your Device Push Token:', token);
    return token;
  } catch (error) {
    lastPushTokenError = error instanceof Error ? error.message : String(error);
    console.warn('Failed to obtain push token:', error);
    return null;
  }
}

/**
 * Helper terpadu (Modul 6 - Bagian 3.4):
 * Menjalankan seluruh alur registrasi push notification (validasi hardware, channel Android, izin, dan token).
 */
export async function registerForPushNotificationsAsync(): Promise<string | null> {
  const isReady = await setupDeviceAndChannel();
  if (!isReady) {
    return null;
  }

  return await fetchDevicePushToken();
}
