# Jadwal Salat Klinik Sehah Afiah Medika

Aplikasi awal berbasis PHP Native, Bootstrap 5, dan JavaScript.

## Kebutuhan
- XAMPP dengan PHP 7.4+ (disarankan PHP 8.x)
- Koneksi internet untuk mengambil jadwal dari AlAdhan API dan memuat Bootstrap CDN
- File audio azan MP3 milik/pilihan klinik

## Instalasi di Windows / XAMPP
1. Ekstrak folder `jadwal-sholat-klinik` ke `C:\xampp\htdocs\`.
2. Pastikan Apache berjalan melalui XAMPP Control Panel.
3. Pastikan ekstensi PHP cURL aktif. Jika tidak, aplikasi mencoba menggunakan `file_get_contents`.
4. Siapkan file audio MP3 dan simpan dengan nama `azan.mp3` di `assets/audio/`.
5. Buka `http://localhost/jadwal-sholat-klinik/`.
6. Tekan tombol **Aktifkan Suara Azan** satu kali pada browser yang akan digunakan sebagai layar display.
7. Tekan **Layar Penuh** untuk tampilan monitor.

## Konfigurasi lokasi dan metode
Ubah `config/config.php`:
- `LATITUDE` dan `LONGITUDE`: koordinat klinik yang sudah diverifikasi.
- `CALCULATION_METHOD`: 20 (Kementerian Agama Indonesia pada AlAdhan).
- `ASR_SCHOOL`: 0 (Shafi'i).

Koordinat awal pada proyek ini adalah perkiraan tingkat Desa Branang, bukan titik bangunan klinik. Cocokkan hasil jadwal dengan jadwal resmi Kementerian Agama atau masjid setempat sebelum digunakan sebagai acuan operasional.

## Catatan penting pemutaran azan
Browser modern membatasi pemutaran audio otomatis sebelum ada interaksi pengguna. Karena itu, petugas perlu menekan **Aktifkan Suara Azan** setelah halaman dibuka. Browser/komputer harus tetap menyala, halaman tetap terbuka, volume aktif, dan file MP3 tersedia. Pengujian suara perlu dilakukan sebelum layar dipakai secara rutin.

Versi awal ini belum memiliki database dan dashboard admin. Pengaturan lokasi dan metode masih dilakukan melalui file konfigurasi.
