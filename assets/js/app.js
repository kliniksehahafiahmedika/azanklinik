(() => {
  const $ = (id) => document.getElementById(id);
  const prayerGrid = $('prayer-grid');
  const audio = $('azan-audio');
  const prayerNames = window.APP_CONFIG.prayerNames;
  let timings = null;
  let audioEnabled = false;
  let lastFiredKey = '';

  const pad = n => String(n).padStart(2, '0');
  const now = () => new Date();
  const dateKey = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  const timeText = d => `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

  function renderDate() {
    const d = now();
    $('current-date').textContent = new Intl.DateTimeFormat('id-ID', {
      weekday:'long', day:'numeric', month:'long', year:'numeric'
    }).format(d);
  }

  function parsePrayerTimes() {
    if (!timings) return [];
    return Object.entries(timings).map(([key, value]) => {
      const [h,m] = value.split(':').map(Number);
      const d = new Date(); d.setHours(h,m,0,0);
      return {key, name:prayerNames[key] || key, value, date:d};
    });
  }

  function getNextPrayer() {
    const current = now();
    const list = parsePrayerTimes();
    return list.find(p => p.date > current) || null;
  }

  function renderPrayerCards(activeKey = '') {
    const list = parsePrayerTimes();
    prayerGrid.innerHTML = list.map(p => `
      <div class="col-6 col-md">
        <div class="prayer-card ${p.key === activeKey ? 'active' : ''}">
          <div class="prayer-name">${p.name}</div>
          <div class="prayer-time">${p.value}</div>
          <div class="prayer-caption">${p.key === activeKey ? 'Waktu salat tiba' : 'Waktu salat'}</div>
        </div>
      </div>`).join('');
  }

  function updateNextPrayer() {
    if (!timings) return;
    const next = getNextPrayer();
    if (!next) {
      $('next-prayer-label').textContent = 'Jadwal salat hari ini telah selesai';
      $('countdown').textContent = '00:00:00';
      return;
    }
    $('next-prayer-label').textContent = `Menuju ${next.name} · ${next.value} WIB`;
    const diff = Math.max(0, next.date - now());
    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    $('countdown').textContent = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }

  
  function checkAdhan() {
      if (!timings || !audioEnabled) return;

      const d = new Date();
      const current =
          `${String(d.getHours()).padStart(2, '0')}:` +
          `${String(d.getMinutes()).padStart(2, '0')}`;

      const match = Object.entries(timings)
          .find(([, value]) => value === current);

      if (!match) return;

      const key = `${dateKey(d)}-${match[0]}`;

      if (lastFiredKey === key) return;

      lastFiredKey = key;

      // Subuh menggunakan audio khusus.
      audio.src = match[0] === 'Fajr'
          ? 'assets/audio/azan-subuh.mp3'
          : 'assets/audio/azan.mp3';

      audio.currentTime = 0;

      audio.play().catch(() => {
          $('schedule-status').textContent =
              'Audio gagal diputar';
      });
  }

  async function loadPrayerTimes() {
    $('schedule-status').textContent = 'Memuat...';
    try {
      const response = await fetch('api/prayer-times.php', {cache:'no-store'});
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Jadwal gagal dimuat.');
      timings = result.timings;
      $('hijri-date').textContent = result.hijri ? `${result.hijri} H` : '';
      $('updated-at').textContent = result.updated_at;
      $('schedule-status').textContent = 'Tersedia';
      $('error-message').classList.add('d-none');
      renderPrayerCards();
      updateNextPrayer();
    } catch (error) {
      $('schedule-status').textContent = 'Tidak tersedia';
      $('error-message').textContent = error.message;
      $('error-message').classList.remove('d-none');
      prayerGrid.innerHTML = '<div class="col-12 text-center py-4">Jadwal belum tersedia. Periksa koneksi internet.</div>';
    }
  }

  $('enable-audio').addEventListener('click', async () => {
    // Interaksi pengguna diperlukan oleh browser sebelum audio dapat diputar.
    try {
      audio.muted = true;
      await audio.play();
      audio.pause();
      audio.currentTime = 0;
      audio.muted = false;
      audioEnabled = true;
      $('enable-audio').textContent = 'Suara Azan Aktif';
      $('enable-audio').classList.remove('btn-light');
      $('enable-audio').classList.add('btn-success');
      $('schedule-status').textContent = 'Audio aktif';
    } catch (e) {
      $('schedule-status').textContent = 'Periksa file azan.mp3';
      alert('Audio belum dapat diaktifkan. Pastikan file assets/audio/azan.mp3 tersedia dan formatnya didukung browser.');
    }
  });

  $('fullscreen-btn').addEventListener('click', () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  });

  renderDate();
  loadPrayerTimes();
  setInterval(() => {
    const d = now();
    $('clock').textContent = timeText(d);
    renderDate();
    updateNextPrayer();
    checkAdhan();
    if (timings && dateKey(d) !== window.loadedDate) {
      window.loadedDate = dateKey(d);
      loadPrayerTimes();
    }
  }, 1000);
  setInterval(loadPrayerTimes, window.APP_CONFIG.refreshInterval);
})();
