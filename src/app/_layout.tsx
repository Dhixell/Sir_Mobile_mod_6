import React, { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import { Stack } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { routeToMissionScreen } from '@/module6/code3';

// Konfigurasi global agar notifikasi tetap muncul saat aplikasi berada di foreground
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

export default function RootLayout() {
  const notificationListener = useRef<Notifications.EventSubscription | null>(
    null
  );
  const responseListener = useRef<Notifications.EventSubscription | null>(null);

  useEffect(() => {
    if (Platform.OS === 'web') return;

    // Pastikan izin notifikasi & Android Notification Channel aktif sejak awal agar banner lokal muncul di Android 8+/13+
    const prepareLocalNotifications = async () => {
      try {
        if (Platform.OS === 'android') {
          await Notifications.setNotificationChannelAsync('default', {
            name: 'General Tactical Notifications',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#FF231F7C',
          });
        }

        const { status } = await Notifications.getPermissionsAsync();
        if (status !== 'granted') {
          await Notifications.requestPermissionsAsync();
        }
      } catch (error) {
        console.warn('Gagal menyiapkan izin/channel notifikasi:', error);
      }
    };

    prepareLocalNotifications();

    // 1. Penanganan Cold-Start (Aplikasi dibuka dari kondisi mati/terminated lewat ketukan notifikasi)
    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (!response) return;

      console.log(
        'App launched from killed state by notification:',
        response.notification.request.content.data
      );
      routeToMissionScreen(response);
    });

    // 2. Pendengar Kedatangan di Latar Depan (Foreground)
    notificationListener.current =
      Notifications.addNotificationReceivedListener((notification) => {
        console.log(
          'Foreground notification received:',
          notification.request.content
        );
      });

    // 3. Pendengar Respons Ketukan Baki Notifikasi (Foreground & Background tap)
    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        console.log(
          'Notification tapped with payload:',
          response.notification.request.content.data
        );
        routeToMissionScreen(response);
      });

    // 4. Pembersihan Langganan (mencegah kebocoran memori & zombie listener)
    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, []);

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#1E293B' },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Modul 6 — Home' }} />
      <Stack.Screen
        name="local"
        options={{ title: 'Local & Scheduled Notifications' }}
      />
      <Stack.Screen
        name="push"
        options={{ title: 'Remote Push & Token' }}
      />
    </Stack>
  );
}
