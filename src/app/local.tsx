// 1.1 IMPORT SECTION
import React, { useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Notifications from 'expo-notifications';
import { scheduleFiveSecondNotification } from '@/module6/code1';
import {
  cancelSpecificReminder,
  clearAllReminders,
  completeMissionAndCancelAlert,
  startMissionWithReminder,
} from '@/module6/code2';

// 1.0 NOTIFICATION HANDLER CONFIG (Modul 6 - Bagian 2.1)
// Menginstruksikan OS untuk tetap menampilkan banner dan memutar suara saat aplikasi di foreground.
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export default function LocalNotificationScreen() {
  const [lastNotificationId, setLastNotificationId] = useState<string | null>(
    null
  );
  const [studyMissionId, setStudyMissionId] = useState<string | null>(null);
  const [statusLog, setStatusLog] = useState<string>(
    Platform.OS === 'web'
      ? 'Mode Web terdeteksi: expo-notifications hanya berjalan di Android/iOS (Expo Go / Emulator).'
      : 'Siap menjadwalkan notifikasi lokal.'
  );

  const ensureNativePlatform = (): boolean => {
    if (Platform.OS === 'web') {
      const msg =
        'expo-notifications tidak tersedia di Web. Jalankan aplikasi di HP (Expo Go) atau Android Emulator.';
      setStatusLog(msg);
      Alert.alert('Tidak Didukung di Web', msg);
      return false;
    }
    return true;
  };

  // Bagian 2.2: Pemicu Pemberitahuan Instan (trigger: null)
  const triggerInstantNotification = async () => {
    if (!ensureNativePlatform()) return;
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Peringatan Instan ⚡',
        body: 'Notifikasi lokal ini langsung muncul di latar depan!',
        sound: true,
        data: { screen: '/local', source: 'instant' },
      },
      trigger: null,
    });
    setLastNotificationId(id);
    setStatusLog(`Notifikasi instan dikirim (ID: ${id})`);
  };

  // Bagian 2.2: Pemicu Pemberitahuan Tertunda (5 detik)
  const triggerDelayedNotification = async () => {
    if (!ensureNativePlatform()) return;
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Timer 5 Detik Selesai ⏱️',
        body: 'Ketuk notifikasi ini untuk diarahkan ke layar Push Token!',
        sound: true,
        data: { screen: '/push', orderId: 'ORD-771' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 5,
        repeats: false,
      },
    });
    setLastNotificationId(id);
    setStatusLog(
      `Notifikasi 5 detik dijadwalkan (ID: ${id}). Ketuk untuk uji Codelab 3 -> /push.`
    );
  };

  // Codelab 1: Alarm Harian Berulang (12:00 WIB)
  const handleDailyLunchAlarm = async () => {
    if (!ensureNativePlatform()) return;
    const id = await scheduleFiveSecondNotification();
    setLastNotificationId(id);
    setStatusLog(`Alarm harian 12:00 dijadwalkan (ID: ${id})`);
    Alert.alert(
      'Codelab 1 Terjadwal',
      `Alarm harian "Lunchtime Operative!" dijadwalkan setiap pukul 12:00.\nID: ${id}`
    );
  };

  // Codelab 2 (Langkah 1): Jadwalkan Misi (default 30 menit = 1800 dtk, atau 15 dtk untuk demo cepat)
  const handleScheduleStudyMission = async (seconds: number, label: string) => {
    if (!ensureNativePlatform()) return;
    const id = await startMissionWithReminder(seconds);
    setStudyMissionId(id);
    setLastNotificationId(id);
    setStatusLog(
      `Misi (${label}) dijadwalkan. activeReminderId tersimpan: ${id}`
    );
    Alert.alert(
      'Misi Dijadwalkan',
      `Pengingat "Tactical HQ Alert" akan berbunyi dalam ${label}.\nactiveReminderId: ${id}`
    );
  };

  // Codelab 2 (Langkah 2): Selesaikan Misi & Batalkan Peringatan Spesifik
  const handleCompleteStudyMission = async () => {
    if (!ensureNativePlatform()) return;
    const canceled = await completeMissionAndCancelAlert();
    if (canceled) {
      setStatusLog(
        `Misi selesai lebih awal! activeReminderId (${studyMissionId}) berhasil dibatalkan.`
      );
      setStudyMissionId(null);
    }
  };

  // Bagian 2.3: Batalkan Notifikasi Terakhir berdasarkan ID
  const handleCancelLast = async () => {
    if (!ensureNativePlatform()) return;
    if (!lastNotificationId) {
      Alert.alert('Info', 'Belum ada ID notifikasi terakhir yang tersimpan.');
      return;
    }
    await cancelSpecificReminder(lastNotificationId);
    if (lastNotificationId === studyMissionId) {
      setStudyMissionId(null);
    }
    setStatusLog(`Notifikasi ID ${lastNotificationId} dibatalkan.`);
    setLastNotificationId(null);
  };

  // Bagian 2.3: Bersihkan Semua Notifikasi Terjadwal & Baki
  const handleClearAll = async () => {
    if (!ensureNativePlatform()) return;
    await clearAllReminders();
    setLastNotificationId(null);
    setStudyMissionId(null);
    setStatusLog('Semua notifikasi terjadwal dan baki notifikasi dibersihkan.');
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <Text style={styles.heading}>Local & Scheduled Notifications</Text>
      <Text style={styles.subtitle}>
        Modul 6 — Bagian 2, Codelab 1 (Daily Alarm), & Codelab 2 (Cancel
        Specific Alert)
      </Text>

      <View style={styles.statusBox}>
        <Text style={styles.statusLabel}>Status Terakhir:</Text>
        <Text style={styles.statusText}>{statusLog}</Text>
        <Text style={styles.metaText}>
          Last ID: {lastNotificationId ?? '-'}
        </Text>
        <Text style={styles.metaText}>
          Study Mission ID (Codelab 2): {studyMissionId ?? '-'}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>2.2 Pemicu Instan & Tertunda</Text>
        <TouchableOpacity
          style={styles.buttonPrimary}
          onPress={triggerInstantNotification}
        >
          <Text style={styles.buttonText}>Kirim Notifikasi Instan (null)</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.buttonPrimary}
          onPress={triggerDelayedNotification}
        >
          <Text style={styles.buttonText}>
            Jadwalkan Notifikasi 5 Detik (Deep Link ke /push)
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Codelab 1: Repeating Daily Alarm
        </Text>
        <TouchableOpacity
          style={styles.buttonAccent}
          onPress={handleDailyLunchAlarm}
        >
          <Text style={styles.buttonText}>
            Jadwalkan Alarm Harian (12:00 — Lunchtime Operative!)
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Codelab 2: Misi Dibatalkan! (Cancel Specific)
        </Text>
        <TouchableOpacity
          style={styles.buttonSecondary}
          onPress={() => handleScheduleStudyMission(30 * 60, '30 menit')}
        >
          <Text style={styles.buttonText}>
            Jadwalkan Sesi Belajar (30 Menit)
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.buttonSecondary}
          onPress={() => handleScheduleStudyMission(15, '15 detik (uji cepat)')}
        >
          <Text style={styles.buttonText}>
            Jadwalkan Sesi Belajar (15 Detik — Uji Cepat)
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.buttonWarning,
            !studyMissionId && styles.buttonDisabled,
          ]}
          onPress={handleCompleteStudyMission}
        >
          <Text style={styles.buttonText}>
            Selesaikan Misi & Batalkan Peringatan (completeMissionAndCancelAlert)
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>2.3 Manajemen Pembatalan</Text>
        <TouchableOpacity
          style={styles.buttonOutline}
          onPress={handleCancelLast}
        >
          <Text style={styles.buttonOutlineText}>
            Batalkan ID Terakhir (cancelSpecificReminder)
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.buttonDanger} onPress={handleClearAll}>
          <Text style={styles.buttonText}>
            Hapus Semua Pengingat & Bersihkan Baki (clearAllReminders)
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
    gap: 16,
  },
  heading: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1E293B',
  },
  subtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: -10,
  },
  statusBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
  },
  statusText: {
    fontSize: 14,
    color: '#0F172A',
  },
  metaText: {
    fontSize: 12,
    color: '#64748B',
    fontFamily: 'monospace',
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E293B',
  },
  buttonPrimary: {
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonAccent: {
    backgroundColor: '#0D9488',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonSecondary: {
    backgroundColor: '#4F46E5',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonWarning: {
    backgroundColor: '#D97706',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonDanger: {
    backgroundColor: '#DC2626',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonOutline: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#2563EB',
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
    textAlign: 'center',
  },
  buttonOutlineText: {
    color: '#2563EB',
    fontWeight: '600',
    fontSize: 14,
    textAlign: 'center',
  },
});
