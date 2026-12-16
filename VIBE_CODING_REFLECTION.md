# Vibe Coding Reflection — Modul 6 (Push Notification)

Dokumentasi ini disusun sesuai ketentuan **VIBE CODING REFLECTION** pada Modul 6 Pemrograman Mobile (halaman 24–25), mencakup strategi pengerjaan Codelab 1, 2, dan 3.

---

## 1. Strategi

Strategi yang digunakan adalah pendekatan bertahap berbasis analisis tipe & spesifikasi sebelum menulis kode:
1. **Memahami dokumentasi dan tipe TypeScript asli** dari paket `expo-notifications` yang terpasang (`Notifications.types.d.ts`, `NotificationsHandler.d.ts`, `NotificationsEmitter.d.ts`) agar tidak mengandalkan kode usang.
2. **Menyusun Prompt Specification Document (PSD)** terlebih dahulu untuk masing-masing fitur (input, tujuan, dan batasan agar hanya mengubah bagian yang diminta).
3. **Mengimplementasikan secara modular** per codelab (`src/module6/code1.ts`, `src/module6/code2.ts`, `src/module6/code3.ts`) dan menghubungkannya dengan layar UI (`src/app/index.tsx`, `src/app/local.tsx`, `src/app/push.tsx`, `src/app/_layout.tsx`) serta layanan push (`src/lib/notificationService.ts`).
4. **Mengaudit dan memverifikasi hasil** menggunakan TypeScript compiler (`npx tsc --noEmit`) serta skenario uji alur Foreground, Background, dan Cold-Start.

---

## 2. Prompt

### Prompt Utama Codelab 1 (Daily Alarm Trigger)
> Saya sedang mengerjakan Codelab 1 Push Notification pada `module6/code1.ts`. Pada fungsi `scheduleDailyLunchReminder` / `scheduleFiveSecondNotification`, bantu saya melengkapi bagian `trigger` agar notifikasi dijadwalkan sebagai alarm harian berulang pada jam 12:00 menggunakan `Notifications.SchedulableTriggerInputTypes.DAILY` sesuai dokumentasi resmi Expo Notifications. Jangan mengubah bagian `content` atau fungsi lain, dan jelaskan alasan pemilihan setiap properti.

### Prompt Utama Codelab 2 (Cancel Specific Notification)
> Saya sedang mengerjakan Codelab 2 Push Notification pada `module6/code2.ts`. Lengkapi fungsi `completeMissionAndCancelAlert(notificationId)` agar membatalkan HANYA notifikasi terjadwal berdasarkan `notificationId` yang tersimpan menggunakan API `expo-notifications` yang tepat. Jangan membatalkan seluruh antrean notifikasi (`cancelAllScheduledNotificationsAsync`) dan jangan mengubah proses scheduling.

### Prompt Utama Codelab 3 (Tactical Dispatcher — `routeToMissionScreen`)
> Saya sedang mengerjakan Codelab 3 Push Notification pada `module6/code3.ts` dan `src/app/_layout.tsx`. Lengkapi fungsi `routeToMissionScreen(response)` agar dapat mengekstrak `data.screen` dari payload `NotificationResponse` dan mengarahkan pengguna ke layar yang sesuai via Expo Router (`router.push`), serta melakukan fallback ke layar beranda (`/`) jika `screen` tidak ditentukan atau tidak valid. Hubungkan fungsi ini ke ketiga siklus hidup notifikasi: Foreground (`addNotificationReceivedListener`), Background/Tap (`addNotificationResponseReceivedListener`), dan Cold-Start (`getLastNotificationResponseAsync`), beserta cleanup `.remove()` di `useEffect`.

---

## 3. Evaluasi

Validasi tidak hanya mengandalkan jawaban AI, melainkan diperiksa terhadap:
1. **Definisi tipe resmi `expo-notifications`** di `node_modules/expo-notifications/build/*.d.ts`.
2. **Pengecekan TypeScript (`npx tsc --noEmit`)** dalam mode `strict: true` untuk memastikan tidak ada properti deprecated/tidak cocok.
3. **Kesesuaian batasan PSD**:
   - Codelab 1 menggunakan `SchedulableTriggerInputTypes.DAILY` dengan `hour: 12` dan `minute: 0`.
   - Codelab 2 menggunakan `cancelScheduledNotificationAsync(notificationId)` (hanya membatalkan ID spesifik, bukan seluruh antrean).
   - Codelab 3 menangani `null`/payload kosong dengan aman, memvalidasi rute, dan membersihkan listener di `useEffect` (`subscription.remove()`).

---

## 4. Debugging

Beberapa perbedaan API versi baru ditemukan saat mengaudit tipe TypeScript `expo-notifications` pada Expo SDK 58:
1. **`DailyTriggerInput` tidak memiliki properti `repeats`**: Pada potongan contoh lama di modul, `repeats` tercantum pada trigger harian. Saat dicek di `Notifications.types.d.ts`, `DailyTriggerInput` hanya menerima `{ type: SchedulableTriggerInputTypes.DAILY, hour, minute, channelId?, delivery? }` karena sifat trigger `DAILY` memang selalu berulang setiap hari (properti `repeats` hanya ada pada `TIME_INTERVAL` dan `CALENDAR`). Solusinya: menghapus `repeats` dari objek `DailyTriggerInput` agar lolos validasi TypeScript dan runtime Expo SDK 58.
2. **`NotificationBehavior` mewajibkan `shouldShowBanner` dan `shouldShowList`**: Properti `shouldShowAlert` sudah ditandai `@deprecated` di SDK terbaru. Solusinya: menggunakan `shouldShowBanner: true` dan `shouldShowList: true` bersama `shouldPlaySound: true` dan `shouldSetBadge: false` pada `Notifications.setNotificationHandler`.

---

## 5. Pemahaman

### Bagaimana `routeToMissionScreen` Bekerja (Codelab 3)
Fungsi `routeToMissionScreen` menerima objek `NotificationResponse` yang dihasilkan ketika pengguna mengetuk notifikasi (baik saat aplikasi sedang berjalan di foreground/background melalui `addNotificationResponseReceivedListener`, maupun saat aplikasi baru dibuka dari kondisi mati/terminated melalui `getLastNotificationResponseAsync`). Di dalamnya:
1. Fungsi memeriksa apakah `response` ada; jika `null`/`undefined`, fungsi langsung berhenti.
2. Fungsi mengekstrak payload kustom dari `response.notification.request.content.data`.
3. Fungsi membaca properti `data.screen`, memastikan bertipe string dan termasuk dalam daftar rute aplikasi yang valid (`/` , `/local`, `/push`).
4. Jika valid, fungsi memanggil `router.push(rawScreen)` untuk membawa pengguna ke layar misi yang diminta.
5. Jika `data.screen` kosong, tidak ada, atau tidak valid, fungsi melakukan fallback dengan memanggil `router.replace('/')` agar pengguna tetap diarahkan dengan aman ke layar beranda.

### Catatan Pemahaman Tambahan (Codelab 1 & 2)
- **Perbedaan trigger sekali jalan vs berulang (Codelab 1)**: Trigger sekali jalan (misalnya `trigger: null` atau `TIME_INTERVAL` dengan `repeats: false`) hanya memicu notifikasi satu kali lalu selesai. Trigger berulang (seperti `SchedulableTriggerInputTypes.DAILY` pada jam & menit tertentu, atau `TIME_INTERVAL` dengan `repeats: true`) secara otomatis menjadwalkan ulang notifikasi secara periodik sampai dibatalkan secara eksplisit.
- **Mengapa `notificationId` harus disimpan saat `scheduleNotificationAsync()` dipanggil (Codelab 2)**: `scheduleNotificationAsync()` mengembalikan string ID unik sebagai pengenal notifikasi terjadwal tersebut di sistem OS. Jika ID ini tidak disimpan (misalnya di React state atau penyimpanan lokal), aplikasi tidak akan tahu notifikasi mana yang harus dibatalkan dengan `cancelScheduledNotificationAsync(id)` sehingga satu-satunya cara tersisa hanyalah membatalkan *semua* notifikasi (`cancelAllScheduledNotificationsAsync`), yang berisiko ikut menghapus pengingat penting lainnya.
