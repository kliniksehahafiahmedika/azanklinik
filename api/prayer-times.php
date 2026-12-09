<?php
require_once __DIR__ . '/../config/config.php';
date_default_timezone_set(APP_TIMEZONE);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate');

$date = date('d-m-Y');
$url = 'https://api.aladhan.com/v1/timings/' . $date
     . '?latitude=' . rawurlencode((string)LATITUDE)
     . '&longitude=' . rawurlencode((string)LONGITUDE)
     . '&method=' . CALCULATION_METHOD
     . '&school=' . ASR_SCHOOL;

$response = false;
if (function_exists('curl_init')) {
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 8,
        CURLOPT_TIMEOUT => 15,
        CURLOPT_USERAGENT => 'KlinikSehahAfiahMedikaPrayerDisplay/1.0'
    ]);
    $response = curl_exec($ch);
    $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if ($httpCode < 200 || $httpCode >= 300) $response = false;
} else {
    $context = stream_context_create(['http' => ['timeout' => 15]]);
    $response = @file_get_contents($url, false, $context);
}

if ($response === false) {
    http_response_code(502);
    echo json_encode(['success' => false, 'message' => 'Jadwal belum dapat diambil. Periksa koneksi internet dan konfigurasi PHP.']);
    exit;
}

$data = json_decode($response, true);
if (!is_array($data) || ($data['code'] ?? 0) !== 200 || empty($data['data']['timings'])) {
    http_response_code(502);
    echo json_encode(['success' => false, 'message' => 'Respons penyedia jadwal salat tidak valid.']);
    exit;
}

$timings = $data['data']['timings'];
$keys = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
$clean = [];
foreach ($keys as $key) {
    // API dapat menyertakan keterangan zona dalam tanda kurung.
    $clean[$key] = substr(trim(explode(' ', $timings[$key])[0]), 0, 5);
}

echo json_encode([
    'success' => true,
    'date' => date('Y-m-d'),
    'gregorian' => $data['data']['date']['readable'] ?? date('d M Y'),
    'hijri' => $data['data']['date']['hijri'][' date'] ?? ($data['data']['date']['hijri']['day'] ?? '') . ' ' .
               ($data['data']['date']['hijri']['month']['en'] ?? '') . ' ' .
               ($data['data']['date']['hijri']['year'] ?? ''),
    'timings' => $clean,
    'updated_at' => date('H:i:s')
], JSON_UNESCAPED_UNICODE);
