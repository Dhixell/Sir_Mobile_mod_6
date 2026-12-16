import { router, type Href } from 'expo-router';
import * as Notifications from 'expo-notifications';

/**
 * Daftar rute yang valid di aplikasi Modul 6 untuk mencegah navigasi ke rute tidak dikenal.
 */
const ALLOWED_ROUTES = new Set<string>(['/', '/local', '/push']);

/**
 * CODELAB 3: Dispatcher Taktis (Perutean Muatan Dalam Aplikasi)
 *
 * Alur: Notification -> Response -> Payload (data) -> screen -> Router.
 *
 * Membaca payload `data` dari `NotificationResponse` yang diterima saat pengguna
 * mengetuk notifikasi (baik saat Foreground, Background, maupun Cold-Start),
 * lalu mengarahkan pengguna ke layar tujuan (`data.screen`).
 * Jika tujuan tidak ditentukan atau tidak valid, pengguna diarahkan kembali ke
 * layar beranda (`/`).
 */
export function routeToMissionScreen(
  response: Notifications.NotificationResponse | null | undefined
): void {
  if (!response) {
    return;
  }

  const data = response.notification.request.content.data as
    | Record<string, unknown>
    | undefined;

  console.log('Tactical Dispatch received payload:', data);

  const rawScreen = typeof data?.screen === 'string' ? data.screen.trim() : '';

  if (rawScreen && ALLOWED_ROUTES.has(rawScreen)) {
    router.push(rawScreen as Href);
    return;
  }

  // Fallback ke layar beranda jika tujuan tidak ditentukan atau tidak dikenali
  router.replace('/');
}
