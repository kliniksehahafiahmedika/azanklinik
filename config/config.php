<?php
// Konfigurasi dasar aplikasi. Sesuaikan koordinat setelah titik klinik dipastikan.
define('APP_TIMEZONE', 'Asia/Jakarta');
define('APP_NAME', 'Klinik Sehah Afiah Medika');

// Titik awal Desa Branang, Lekok. Koordinat ini masih perkiraan tingkat desa.
define('LATITUDE', -7.6868);
define('LONGITUDE', 112.9972);

// AlAdhan: method 20 = Kementerian Agama Indonesia.
// school 0 = Shafi'i; sesuaikan kembali dengan rujukan jadwal lokal klinik.
define('CALCULATION_METHOD', 20);
define('ASR_SCHOOL', 0);
define('REFRESH_INTERVAL', 3600000); // 1 jam, dalam milidetik

define('PRAYER_NAMES', [
  'Fajr' => 'Subuh',
  'Dhuhr' => 'Zuhur',
  'Asr' => 'Asar',
  'Maghrib' => 'Magrib',
  'Isha' => 'Isya'
]);
