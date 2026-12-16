import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import {
  getLastPushTokenError,
  isAndroidExpoGo,
  registerForPushNotificationsAsync,
} from '@/lib/notificationService';

export default function PushNotificationScreen() {
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [status, setStatus] = useState<string>(
    'Belum terdaftar. Tekan tombol di bawah untuk meminta izin dan mengambil ExponentPushToken.'
  );

  const handleRegisterToken = async () => {
    setLoading(true);
    setStatus('Memeriksa perangkat fisik, saluran Android, dan izin...');
    try {
      const token = await registerForPushNotificationsAsync();
      if (token) {
        setExpoPushToken(token);
        setStatus('Berhasil! Perangkat terdaftar dan siap menerima Push Notification.');
      } else if (isAndroidExpoGo()) {
        setStatus(
          'Izin notifikasi berhasil dicek, tetapi Remote Push Token tidak tersedia di Expo Go Android (sejak SDK 53). Gunakan Development Build (npx expo start --dev-client) + Firebase FCM untuk mengambil ExponentPushToken.'
        );
      } else {
        const detailError = getLastPushTokenError();
        setStatus(
          detailError
            ? `Gagal memperoleh token: ${detailError}`
            : 'Gagal memperoleh token. Pastikan menggunakan perangkat fisik, izin notifikasi disetujui, dan projectId EAS sudah terkonfigurasi.'
        );
      }
    } catch (error) {
      setStatus(`Terjadi kesalahan: ${String(error)}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyToken = async () => {
    if (!expoPushToken) {
      Alert.alert('Token Kosong', 'Daftarkan perangkat terlebih dahulu.');
      return;
    }
    await Clipboard.setStringAsync(expoPushToken);
    Alert.alert(
      'Token Disalin!',
      'ExponentPushToken berhasil disalin ke clipboard. Tempelkan ke https://expo.dev/notifications untuk pengujian.'
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <Text style={styles.heading}>Remote Push Notifications</Text>
      <Text style={styles.subtitle}>
        Modul 6 — Bagian 3: Validasi Perangkat, Saluran Android, Izin &
        ExponentPushToken
      </Text>

      <View style={styles.card}>
        <Text style={styles.label}>Status Pendaftaran</Text>
        <Text style={styles.statusText}>{status}</Text>

        <Text style={[styles.label, { marginTop: 12 }]}>ExponentPushToken</Text>
        <View style={styles.tokenBox}>
          <Text selectable style={styles.tokenText}>
            {expoPushToken ?? 'ExponentPushToken[belum tersedia]'}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.buttonPrimary}
          onPress={handleRegisterToken}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>
              Daftarkan Perangkat & Ambil Push Token
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.buttonCopy,
            !expoPushToken && styles.buttonDisabled,
          ]}
          onPress={handleCopyToken}
          disabled={!expoPushToken}
        >
          <Text style={styles.buttonText}>Salin Token (expo-clipboard)</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Panduan Uji Expo Push Tool</Text>
        <Text style={styles.guideText}>
          1. Jalankan aplikasi di perangkat fisik menggunakan Expo Go.{'\n'}
          2. Salin ExponentPushToken di atas.{'\n'}
          3. Buka https://expo.dev/notifications di browser.{'\n'}
          4. Isi Judul: &quot;Diskon Spesial 99%!&quot; dan Isi pesan.{'\n'}
          5. Isi Data (JSON) untuk menguji Codelab 3 (Dispatcher Taktis):
        </Text>
        <View style={styles.codeBox}>
          <Text selectable style={styles.codeText}>
            {`{\n  "screen": "/local",\n  "orderId": "ORD-771",\n  "discount": 99\n}`}
          </Text>
        </View>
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
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
  },
  statusText: {
    fontSize: 14,
    color: '#0F172A',
    lineHeight: 20,
  },
  tokenBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  tokenText: {
    fontSize: 13,
    color: '#0F172A',
    fontFamily: 'monospace',
  },
  buttonPrimary: {
    backgroundColor: '#2563EB',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonCopy: {
    backgroundColor: '#0D9488',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  guideText: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 20,
  },
  codeBox: {
    backgroundColor: '#0F172A',
    borderRadius: 8,
    padding: 12,
  },
  codeText: {
    color: '#E2E8F0',
    fontFamily: 'monospace',
    fontSize: 12,
  },
});
