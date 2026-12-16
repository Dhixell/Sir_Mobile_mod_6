import React from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import * as Notifications from 'expo-notifications';

export default function HomeScreen() {
  // Pemicu cepat untuk menguji Codelab 3 (Dispatcher Taktis) dengan payload screen yang valid vs kosong
  const triggerTacticalDispatch = async (targetScreen?: string) => {
    if (Platform.OS === 'web') {
      Alert.alert(
        'Tidak Didukung di Web',
        'expo-notifications hanya berjalan di Android/iOS. Silakan uji lewat Expo Go di HP atau Android Emulator.'
      );
      return;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: targetScreen
          ? `Perintah Misi -> ${targetScreen} 🎯`
          : 'Perintah Misi (Tanpa Tujuan) 🏠',
        body: targetScreen
          ? `Ketuk notifikasi ini untuk diarahkan ke layar ${targetScreen}.`
          : 'Payload tidak memiliki screen. Ketuk untuk fallback ke Home (/).',
        sound: true,
        data: targetScreen
          ? { screen: targetScreen, missionId: 'MSN-006' }
          : { missionId: 'MSN-FALLBACK' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 3,
        repeats: false,
      },
    });
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <Text style={styles.badge}>PEMROGRAMAN MOBILE — MODUL 6</Text>
      <Text style={styles.title}>Push Notification Lab</Text>
      <Text style={styles.subtitle}>
        Lingkungan uji coba lengkap untuk Notifikasi Lokal, Push Jarak Jauh
        (Expo), serta Codelab 1, 2, dan 3.
      </Text>

      <TouchableOpacity
        style={styles.menuCard}
        onPress={() => router.push('/local')}
      >
        <Text style={styles.menuTitle}>1. Local & Scheduled Notifications</Text>
        <Text style={styles.menuDesc}>
          Notifikasi instan, tertunda, Codelab 1 (Daily Lunch Alarm), dan
          Codelab 2 (Cancel Specific Study Mission).
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.menuCard}
        onPress={() => router.push('/push')}
      >
        <Text style={styles.menuTitle}>2. Remote Push & Expo Token</Text>
        <Text style={styles.menuDesc}>
          Validasi perangkat fisik, saluran Android 8.0+, permintaan izin, dan
          salin ExponentPushToken.
        </Text>
      </TouchableOpacity>

      <View style={styles.codelabCard}>
        <Text style={styles.menuTitle}>
          3. Uji Codelab 3: Dispatcher Taktis
        </Text>
        <Text style={styles.menuDesc}>
          Pengujian `routeToMissionScreen` di `src/app/_layout.tsx` (aktif untuk
          Foreground, Background, dan Cold-Start):
        </Text>

        <TouchableOpacity
          style={styles.buttonPrimary}
          onPress={() => triggerTacticalDispatch('/push')}
        >
          <Text style={styles.buttonText}>
            Kirim Misi (3 dtk) -&gt; Arahkan ke /push
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.buttonSecondary}
          onPress={() => triggerTacticalDispatch('/local')}
        >
          <Text style={styles.buttonText}>
            Kirim Misi (3 dtk) -&gt; Arahkan ke /local
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.buttonNeutral}
          onPress={() => triggerTacticalDispatch(undefined)}
        >
          <Text style={styles.buttonText}>
            Kirim Misi Tanpa Screen (3 dtk) -&gt; Fallback ke Home (/)
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6FA',
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
    gap: 14,
  },
  badge: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2563EB',
    letterSpacing: 0.8,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: -6,
  },
  subtitle: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 20,
    marginBottom: 6,
  },
  menuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
  },
  codelabCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    gap: 10,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
  },
  menuDesc: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 19,
  },
  buttonPrimary: {
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonSecondary: {
    backgroundColor: '#0D9488',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonNeutral: {
    backgroundColor: '#475569',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
    textAlign: 'center',
  },
});
