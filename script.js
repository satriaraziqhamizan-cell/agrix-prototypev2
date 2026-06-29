/* ===========================================================
   AGRIX — Ekosistem Pertanian Cerdas Nasional
   Prototype vanilla JS. SEMUA DATA DI BAWAH INI DUMMY,
   untuk keperluan demo esai/lomba — bukan data lapangan asli.
   =========================================================== */

const ROLE_COLORS = { petani: '#6FA86A', penyuluh: '#3FA796', pemerintah: '#E8A33D', peneliti: '#9C8FD6' };
const ROLE_LABELS = { petani: 'Petani', penyuluh: 'Penyuluh Pertanian', pemerintah: 'Pemerintah / Dinas', peneliti: 'Peneliti / Akademisi' };

/* ---------- DUMMY DATA SOURCE (1 sumber, dipakai semua role) ---------- */
const LAHAN_DATA = [
  { id: 'L1', nama: 'Lahan Padi — Blok A', komoditas: 'Padi', luas: '1,2 ha', status: 'sehat',
    kelembapan: 68, ph: 6.4, suhu: 29, curahHujan: 12, carbonScore: 82,
    umur: '54 hari (fase generatif)', akar: 'Kuat, tidak ada tanda busuk', daun: 'Hijau tua, tegak',
    penyakit: 'Risiko rendah — pantau rutin' },
  { id: 'L2', nama: 'Lahan Jagung — Blok B', komoditas: 'Jagung', luas: '0,8 ha', status: 'perhatian',
    kelembapan: 41, ph: 5.8, suhu: 33, curahHujan: 2, carbonScore: 64,
    umur: '38 hari (fase vegetatif akhir)', akar: 'Mulai mengering di permukaan', daun: 'Sedikit menggulung saat siang',
    penyakit: 'Waspada stres kekeringan' },
  { id: 'L3', nama: 'Lahan Sayur — Blok C', komoditas: 'Sayuran Campuran', luas: '0,5 ha', status: 'sehat',
    kelembapan: 72, ph: 6.7, suhu: 27, curahHujan: 18, carbonScore: 88,
    umur: 'Rotasi minggu ke-3', akar: 'Sehat, pertumbuhan merata', daun: 'Segar, warna hijau cerah',
    penyakit: 'Tidak terdeteksi risiko' },
  { id: 'L4', nama: 'Lahan Padi — Blok D', komoditas: 'Padi', luas: '1,5 ha', status: 'kritis',
    kelembapan: 29, ph: 5.2, suhu: 35, curahHujan: 0, carbonScore: 47,
    umur: '61 hari (fase pengisian bulir)', akar: 'Mengering, perlu irigasi segera', daun: 'Menguning di ujung',
    penyakit: 'Risiko gagal isi bulir tinggi' }
];

const SCENARIO_TEXT = {
  normal: (l) => `Kondisi diproyeksikan <strong>stabil</strong>. Kelembapan tanah bertahan di sekitar ${l.kelembapan}% dan suhu wajar untuk fase tumbuh ${l.komoditas.toLowerCase()}. Tidak ada tindakan darurat yang diperlukan.`,
  hujan: (l) => `Simulasi Digital Twin memproyeksikan curah hujan naik tajam dalam 48 jam. Risiko <strong>genangan akar</strong> meningkat pada lahan dengan drainase terbatas. Disarankan memeriksa saluran air sebelum hujan turun.`,
  kering: (l) => `Simulasi memproyeksikan kelembapan tanah turun di bawah ${Math.max(l.kelembapan - 25, 10)}% dalam 5 hari. Risiko <strong>stres kekeringan</strong> pada ${l.komoditas.toLowerCase()} meningkat. Disarankan menjadwalkan irigasi tambahan.`
};

const TIMELINE_TEXT = {
  'hari-ini': 'Kondisi lahan saat ini berada dalam rentang normal harian berdasarkan data sensor terakhir.',
  'besok': 'Proyeksi 24 jam ke depan: suhu naik 1–2°C pada siang hari, kelembapan tanah turun bertahap.',
  '7-hari': 'Proyeksi 7 hari: tanpa intervensi, 1 dari 4 lahan berisiko masuk status kritis akibat minimnya curah hujan.',
  '30-hari': 'Proyeksi 30 hari: AI memperkirakan fase panen akan bergeser 4–6 hari lebih lambat dari rencana awal jika tren kekeringan berlanjut.'
};

const RECO_BY_LAHAN = {
  L1: { main: 'Pertahankan jadwal tanam saat ini, lanjutkan ke fase pemupukan susulan minggu ini.',
        reasons: ['Iklim: curah hujan 7 hari ke depan stabil, risiko rendah.', 'Tanah: kelembapan & pH dalam rentang optimal padi.', 'Pasar: harga gabah cenderung naik 5% bulan ini.'] },
  L2: { main: 'Tunda pemupukan nitrogen 3–4 hari, fokus jaga kelembapan tanah terlebih dahulu.',
        reasons: ['Iklim: potensi kekeringan ringan terdeteksi BMKG.', 'Tanah: kelembapan di bawah ambang aman untuk jagung.', 'Pasar: harga jagung relatif stabil, tidak mendesak panen cepat.'] },
  L3: { main: 'Lanjutkan rotasi tanam sayuran, kondisi mendukung penambahan luas tanam musim depan.',
        reasons: ['Iklim: kondisi mikro klimat mendukung.', 'Tanah: pH & kelembapan ideal untuk sayuran daun.', 'Pasar: permintaan sayuran segar meningkat di pasar lokal.'] },
  L4: { main: 'Prioritaskan irigasi darurat dalam 24 jam untuk mencegah gagal panen.',
        reasons: ['Iklim: tidak ada hujan tercatat 10 hari terakhir.', 'Tanah: kelembapan kritis, di bawah ambang aman padi.', 'Pasar: nilai ekonomi panen berisiko turun jika stres berlanjut.'] }
};

const WARNING_BY_LAHAN = {
  L1: 'Tidak ada peringatan aktif untuk lahan ini.',
  L2: 'Potensi kekeringan ringan terdeteksi 5 hari ke depan. Pantau kelembapan tanah secara berkala.',
  L3: 'Tidak ada peringatan aktif untuk lahan ini.',
  L4: 'Peringatan kekeringan tingkat tinggi. Curah hujan nihil, tindakan irigasi disarankan segera.'
};

const KNOWLEDGE_ITEMS = [
  { title: 'Mengelola Stres Kekeringan pada Padi', desc: 'Panduan singkat penjadwalan irigasi saat kelembapan tanah menurun.' },
  { title: 'Membaca Skor Karbon Lahan', desc: 'Cara menginterpretasikan skor karbon dan langkah menurunkannya.' },
  { title: 'Rotasi Tanam untuk Lahan Sayuran', desc: 'Strategi rotasi sederhana untuk menjaga kesuburan tanah jangka panjang.' }
];

const REGIONS = [
  { nama: 'Kabupaten A', ketahanan: 78, risikoIklim: 'Sedang', carbon: 71, trend: 'up' },
  { nama: 'Kabupaten B', ketahanan: 64, risikoIklim: 'Tinggi', carbon: 58, trend: 'down' },
  { nama: 'Kabupaten C', ketahanan: 85, risikoIklim: 'Rendah', carbon: 80, trend: 'up' }
];

const POLICY_INSIGHTS = [
  'Kabupaten B memerlukan intervensi irigasi prioritas — risiko iklim tertinggi dengan ketahanan pangan terendah.',
  'Kabupaten C dapat dijadikan percontohan praktik rendah karbon untuk wilayah lain.',
  'Distribusi pupuk bersubsidi disarankan disesuaikan dengan peta kelembapan tanah real-time, bukan kuota tetap.'
];

const RAW_ROWS = [
  ['L1','Padi','68%','6.4','29°C','12mm','Rp 6.450/kg'],
  ['L2','Jagung','41%','5.8','33°C','2mm','Rp 5.200/kg'],
  ['L3','Sayuran','72%','6.7','27°C','18mm','Rp 8.900/kg'],
  ['L4','Padi','29%','5.2','35°C','0mm','Rp 6.450/kg']
];

const TREND_RAINFALL = [40, 55, 30, 70, 25, 60];
const TREND_HARVEST  = [3.1, 3.4, 2.8, 3.9, 2.6, 3.7];

const WARNING_TYPES = [
  { nama: 'Kekeringan', level: 'tinggi', prediksi: '78%', timeline: '5–7 hari ke depan', solusi: 'Jadwalkan irigasi tambahan, prioritaskan Lahan Blok D.' },
  { nama: 'Banjir', level: 'rendah', prediksi: '12%', timeline: '30 hari ke depan', solusi: 'Pastikan saluran drainase bersih dari sumbatan.' },
  { nama: 'Angin Kencang', level: 'sedang', prediksi: '34%', timeline: '3 hari ke depan', solusi: 'Perkuat penyangga tanaman muda di lahan terbuka.' },
  { nama: 'Wereng', level: 'sedang', prediksi: '41%', timeline: '10 hari ke depan', solusi: 'Pantau populasi wereng mingguan, siapkan agen hayati.' },
  { nama: 'Jamur Akar', level: 'rendah', prediksi: '18%', timeline: '14 hari ke depan', solusi: 'Hindari kelembapan tanah berlebih pada lahan basah.' },
  { nama: 'Belalang', level: 'rendah', prediksi: '9%', timeline: '30 hari ke depan', solusi: 'Tidak ada tindakan mendesak, lanjutkan monitoring rutin.' },
  { nama: 'Heatwave', level: 'sedang', prediksi: '46%', timeline: '7 hari ke depan', solusi: 'Tambah frekuensi penyiraman pagi/sore pada jam tidak terik.' }
];

const SMART_RECOS = [
  { judul: 'Irigasi darurat Lahan Blok D', desc: 'Kelembapan tanah kritis, risiko gagal isi bulir.', prioritas: 'tinggi' },
  { judul: 'Pupuk susulan Lahan Blok A', desc: 'Fase generatif, waktu ideal untuk pemupukan kedua.', prioritas: 'sedang' },
  { judul: 'Pantau hama wereng Blok B', desc: 'Populasi terdeteksi naik dari pekan lalu.', prioritas: 'sedang' },
  { judul: 'Panen bertahap Lahan Blok C', desc: 'Sebagian sayuran sudah memasuki masa panen optimal.', prioritas: 'rendah' },
  { judul: 'Semprot organik pencegah jamur', desc: 'Kelembapan tinggi pada lahan basah meningkatkan risiko jamur akar.', prioritas: 'rendah' }
];

const MARKETPLACE_ITEMS = [
  { icon: '🌱', nama: 'Benih Padi Unggul', harga: 'Rp 38.000/kg' },
  { icon: '🧪', nama: 'Pupuk NPK Organik', harga: 'Rp 145.000/sak' },
  { icon: '🛠️', nama: 'Alat Tanam Manual', harga: 'Rp 210.000' },
  { icon: '🚁', nama: 'Sewa Drone Penyemprot', harga: 'Rp 95.000/jam' },
  { icon: '🚜', nama: 'Sewa Traktor Tangan', harga: 'Rp 180.000/hari' },
  { icon: '🧑‍🌾', nama: 'Konsultasi Penyuluh', harga: 'Gratis (binaan)' }
];

const HISTORY_ROWS = [
  ['12 Mei 2026', 'Padi', '4,6 ton', 'Rp 6.300/kg', 'Rp 28,9 jt'],
  ['03 Jan 2026', 'Jagung', '2,1 ton', 'Rp 5.100/kg', 'Rp 10,7 jt'],
  ['19 Sep 2025', 'Padi', '4,3 ton', 'Rp 6.150/kg', 'Rp 26,4 jt'],
  ['07 Mei 2025', 'Sayuran', '1,2 ton', 'Rp 8.500/kg', 'Rp 10,2 jt']
];

const CHAT_RESPONSES = [
  {
    match: ['siram', 'menyiram'],
    jawaban: 'Untuk Lahan Padi Blok A, hari ini belum perlu disiram tambahan.',
    alasan: 'Kelembapan tanah masih 68%, di atas ambang minimum 55% untuk padi fase generatif.',
    prediksi: 'Kelembapan diproyeksikan turun ke 60% dalam 24 jam, masih dalam batas aman.',
    rekomendasi: 'Cek kembali besok sore, siram bila turun di bawah 55%.',
    keyakinan: 87
  },
  {
    match: ['panen', 'waktu panen'],
    jawaban: 'Waktu panen optimal Lahan Padi Blok A diproyeksikan 12–14 hari dari sekarang.',
    alasan: 'Fase pengisian bulir saat ini menunjukkan kematangan merata di 80% area lahan.',
    prediksi: 'Jika cuaca stabil, bulir akan mencapai kematangan penuh dalam 2 minggu.',
    rekomendasi: 'Siapkan tenaga panen dan logistik pengeringan mulai minggu depan.',
    keyakinan: 81
  },
  {
    match: ['hama', 'wereng', 'penyakit'],
    jawaban: 'Ada risiko sedang populasi wereng pada Lahan Jagung Blok B.',
    alasan: 'Kelembapan tinggi dan suhu hangat 5 hari terakhir mendukung perkembangbiakan wereng.',
    prediksi: 'Populasi diproyeksikan naik 15–20% dalam 10 hari bila tidak ditangani.',
    rekomendasi: 'Pasang perangkap feromon dan pantau mingguan sebelum semprot kimia.',
    keyakinan: 74
  }
];

const CHAT_FALLBACK = {
  jawaban: 'Saya belum punya data spesifik untuk pertanyaan itu di prototype ini.',
  alasan: 'Versi demo hanya mencakup beberapa skenario contoh (penyiraman, panen, hama).',
  prediksi: '—',
  rekomendasi: 'Coba salah satu pertanyaan contoh di atas untuk melihat cara AI menjawab.',
  keyakinan: 0
};

/* ---------- ONBOARDING STATE ---------- */
let onboardingIndex = 0;
const ONBOARDING_SLIDES = 3;
let harvestState = 'awal';
let petaniCurrentZone = 'L1';

/* ---------- INIT ---------- */
document.addEventListener('DOMContentLoaded', () => {
  initSplash();
  initOnboarding();
  initLogin();
  initRoleSelector();
  initPetaniApp();
});

/* =================================================================
   SPLASH → ONBOARDING → LOGIN FLOW
   ================================================================= */
function initSplash() {
  setTimeout(() => {
    document.getElementById('screen-splash').hidden = true;
    document.getElementById('screen-onboarding').hidden = false;
  }, 2200);
}

function initOnboarding() {
  const slides = document.querySelectorAll('.onboarding-slide');
  const dots = document.querySelectorAll('.dot-ind');
  const btnNext = document.getElementById('btnOnboardingNext');

  function showSlide(i) {
    onboardingIndex = i;
    slides.forEach((s, idx) => s.classList.toggle('active', idx === i));
    dots.forEach((d, idx) => d.classList.toggle('active', idx === i));
    btnNext.textContent = i === ONBOARDING_SLIDES - 1 ? 'Mulai' : 'Lanjut';
  }

  dots.forEach(d => d.addEventListener('click', () => showSlide(Number(d.dataset.go))));

  btnNext.addEventListener('click', () => {
    if (onboardingIndex < ONBOARDING_SLIDES - 1) {
      showSlide(onboardingIndex + 1);
    } else {
      goToLogin();
    }
  });

  document.getElementById('btnSkipOnboarding').addEventListener('click', goToLogin);
}

function goToLogin() {
  document.getElementById('screen-onboarding').hidden = true;
  document.getElementById('screen-login').hidden = false;
}

function initLogin() {
  document.getElementById('btnLogin').addEventListener('click', completeLogin);
  document.getElementById('btnGoogleLogin').addEventListener('click', completeLogin);
  document.getElementById('btnGuestMode').addEventListener('click', completeLogin);
}

function completeLogin() {
  document.getElementById('screen-login').hidden = true;
  document.getElementById('mainApp').hidden = false;
}

/* =================================================================
   ROLE SELECTOR + TOPBAR
   ================================================================= */
function initRoleSelector() {
  document.querySelectorAll('.role-card').forEach(card => {
    card.addEventListener('click', () => enterRole(card.dataset.role));
  });
  document.getElementById('btnChangeRole').addEventListener('click', goToLanding);
}

function enterRole(role) {
  document.getElementById('landing').hidden = true;
  document.querySelectorAll('.dashboard').forEach(d => d.hidden = true);
  document.getElementById('dash-' + role).hidden = false;

  document.getElementById('roleIndicator').hidden = false;
  document.getElementById('btnChangeRole').hidden = false;
  document.getElementById('roleLabel').textContent = ROLE_LABELS[role];
  document.documentElement.style.setProperty('--role-color', ROLE_COLORS[role]);

  if (role === 'petani') renderPetaniHome();
  if (role === 'penyuluh') renderPenyuluh();
  if (role === 'pemerintah') renderPemerintah();
  if (role === 'peneliti') renderPeneliti();

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function goToLanding() {
  document.querySelectorAll('.dashboard').forEach(d => d.hidden = true);
  document.getElementById('landing').hidden = false;
  document.getElementById('roleIndicator').hidden = true;
  document.getElementById('btnChangeRole').hidden = true;
}

/* =================================================================
   PETANI APP — INIT ALL SCREENS
   ================================================================= */
function initPetaniApp() {
  // bottom nav
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => showPetaniScreen(btn.dataset.nav));
  });

  // back buttons
  document.querySelectorAll('.back-btn').forEach(btn => {
    btn.addEventListener('click', () => showPetaniScreen(btn.dataset.back));
  });

  // quick actions
  document.querySelectorAll('.quick-action').forEach(btn => {
    btn.addEventListener('click', () => handleQuickAction(btn.dataset.action));
  });

  // ai feature cards
  document.querySelectorAll('.ai-feature-card').forEach(btn => {
    btn.addEventListener('click', () => handleQuickAction(btn.dataset.action));
  });

  document.getElementById('btnOpenTwin').addEventListener('click', () => showPetaniScreen('petani-twin'));
  document.getElementById('btnPetaniNotif').addEventListener('click', () => showToast('3 notifikasi baru: 1 peringatan dini, 2 rekomendasi AI.'));

  // digital twin
  document.getElementById('timelineButtons').addEventListener('click', (e) => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    document.querySelectorAll('#timelineButtons .chip').forEach(b => b.classList.toggle('active', b === btn));
    document.getElementById('timelineResult').innerHTML = `<p>${TIMELINE_TEXT[btn.dataset.timeline]}</p>`;
  });

  // chat
  document.getElementById('btnChatSend').addEventListener('click', () => sendChat(document.getElementById('chatInput').value));
  document.getElementById('chatInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') sendChat(e.target.value); });
  document.getElementById('chatSuggestions').addEventListener('click', (e) => {
    const chip = e.target.closest('.chip-suggestion');
    if (chip) sendChat(chip.textContent);
  });
  document.getElementById('btnChatUpload').addEventListener('click', () => {
    appendChat('user', 'Saya mengunggah foto tanaman saya.');
    setTimeout(() => appendChat('ai', 'AI mendeteksi sedikit bercak kuning pada daun — kemungkinan kekurangan nitrogen ringan. Disarankan pemupukan susulan kecil dalam 3 hari.'), 600);
  });
  document.getElementById('btnChatVoice').addEventListener('click', () => showToast('Voice Assistant disimulasikan — mendengarkan dalam Bahasa Melayu Jambi.'));

  // harvest simulation
  document.getElementById('btnSimDelay').addEventListener('click', () => applyHarvestScenario('tunda'));
  document.getElementById('btnSimVariety').addEventListener('click', () => applyHarvestScenario('varietas'));
  document.getElementById('btnSimReset').addEventListener('click', () => applyHarvestScenario('awal'));

  // logout
  document.getElementById('btnLogout').addEventListener('click', () => {
    document.getElementById('mainApp').hidden = true;
    document.getElementById('screen-login').hidden = false;
  });

  // map period toggle (insight) is wired in renderInsight via delegation
  document.getElementById('petani-insight').addEventListener('click', (e) => {
    const btn = e.target.closest('.chip');
    if (!btn || !btn.dataset.period) return;
    document.querySelectorAll('#petani-insight .chip').forEach(b => b.classList.toggle('active', b === btn));
    renderInsight(btn.dataset.period);
  });
}

function showPetaniScreen(id) {
  document.querySelectorAll('.petani-screen').forEach(s => s.classList.toggle('active', s.id === id));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.nav === id));

  if (id === 'petani-twin') renderDigitalTwin();
  if (id === 'petani-recommendation') renderRecommendations();
  if (id === 'petani-warning') renderWarnings();
  if (id === 'petani-marketplace') renderMarketplace();
  if (id === 'petani-history') renderHistory();
  if (id === 'petani-map') renderMap();
  if (id === 'petani-insight') renderInsight('bulanan');

  const screensEl = document.querySelector('.petani-screens');
  if (screensEl) screensEl.scrollTo({ top: 0, behavior: 'smooth' });
}

function handleQuickAction(action) {
  const map = {
    scan: 'petani-ai', ai: 'petani-ai', harvest: 'petani-harvest', history: 'petani-history',
    marketplace: 'petani-marketplace', recommendation: 'petani-recommendation',
    warning: 'petani-warning', carbon: 'petani-carbon'
  };
  showPetaniScreen(map[action] || 'petani-home');
  if (action === 'scan') {
    setTimeout(() => {
      appendChat('user', 'Saya ingin scan kondisi tanaman saya.');
      setTimeout(() => appendChat('ai', 'Silakan unggah foto tanaman menggunakan tombol kamera di bawah, AI akan menganalisis kondisi daun dan akar.'), 500);
    }, 200);
  }
}

/* ---------- HOME ---------- */
function renderPetaniHome() {
  document.getElementById('statusChipRow').innerHTML = `
    <div class="status-chip"><span class="sc-label">Kelembapan</span><span class="sc-value">68%</span></div>
    <div class="status-chip"><span class="sc-label">Suhu Tanah</span><span class="sc-value">27°</span></div>
    <div class="status-chip"><span class="sc-label">pH</span><span class="sc-value">6.8</span></div>
    <div class="status-chip"><span class="sc-label">Nitrogen</span><span class="sc-value">Optimal</span></div>
    <div class="status-chip" id="carbonChip" style="cursor:pointer"><span class="sc-label">Carbon Score</span><span class="sc-value">A+</span></div>
  `;
  document.getElementById('carbonChip').addEventListener('click', () => showPetaniScreen('petani-carbon'));

  const stats = [
    { label: 'Air', pct: 70, color: 'var(--teal)' },
    { label: 'Tanah', pct: 82, color: 'var(--role-petani)' },
    { label: 'Karbon', pct: 82, color: 'var(--gold)' },
    { label: 'Panen', pct: 64, color: 'var(--violet)' }
  ];
  document.getElementById('miniStatRow').innerHTML = stats.map(s => `
    <div class="mini-stat">
      <div class="mini-stat-label">${s.label}</div>
      <div class="mini-stat-bar"><div style="width:${s.pct}%; background:${s.color}"></div></div>
      <div class="mini-stat-value">${s.pct}%</div>
    </div>
  `).join('');

  drawWeeklyChart();

  document.getElementById('activityList').innerHTML = `
    <li><span>Pemupukan susulan dilakukan di Blok A</span><time>2 hari lalu</time></li>
    <li><span>Peringatan kekeringan terkirim untuk Blok D</span><time>4 hari lalu</time></li>
    <li><span>Simulasi Digital Twin dijalankan untuk Blok B</span><time>5 hari lalu</time></li>
  `;
}

function drawWeeklyChart() {
  const svg = document.getElementById('weeklyChart');
  if (!svg) return;
  const data = [62, 70, 58, 75, 68, 80, 73];
  const days = ['Sen','Sel','Rab','Kam','Jum','Sab','Min'];
  const w = 480, h = 160, pad = 26;
  const barW = (w - pad * 2) / data.length - 10;
  const max = 100;

  const bars = data.map((v, i) => {
    const x = pad + i * ((w - pad * 2) / data.length) + 5;
    const barH = (v / max) * (h - pad * 2);
    const y = h - pad - barH;
    return `<rect x="${x}" y="${y}" width="${barW}" height="${barH}" rx="4" fill="${i === 5 ? '#E8A33D' : '#3FA796'}" opacity="0.9"/>
            <text x="${x + barW/2}" y="${h-8}" font-size="9" fill="#6F8580" text-anchor="middle" font-family="IBM Plex Mono, monospace">${days[i]}</text>`;
  }).join('');

  svg.innerHTML = `<line x1="${pad}" y1="${h-pad}" x2="${w-pad}" y2="${h-pad}" stroke="#234038" />${bars}`;
}

/* ---------- DIGITAL TWIN ---------- */
function renderDigitalTwin() {
  const grid = document.getElementById('zoneGrid');
  grid.innerHTML = LAHAN_DATA.map(l => `
    <button class="zone-cell zone-status-${l.status} ${l.id === petaniCurrentZone ? 'selected' : ''}" data-zone="${l.id}">
      <span class="zc-name">${l.nama}</span>
      <span class="zc-status">${l.status}</span>
    </button>
  `).join('');

  grid.querySelectorAll('.zone-cell').forEach(btn => {
    btn.addEventListener('click', () => {
      petaniCurrentZone = btn.dataset.zone;
      renderDigitalTwin();
      renderZoneDetail(petaniCurrentZone);
    });
  });

  renderZoneDetail(petaniCurrentZone);

  document.querySelectorAll('#timelineButtons .chip').forEach(b => b.classList.toggle('active', b.dataset.timeline === 'hari-ini'));
  document.getElementById('timelineResult').innerHTML = `<p>${TIMELINE_TEXT['hari-ini']}</p>`;
}

function renderZoneDetail(id) {
  const l = LAHAN_DATA.find(x => x.id === id);
  document.getElementById('zoneDetailCard').innerHTML = `
    <div class="card-title-row"><h3 class="card-title">${l.nama}</h3><span class="badge badge-ai">${l.komoditas}</span></div>
    <div class="zone-detail-grid">
      <div class="zone-detail-item"><div class="zone-detail-label">Umur Tanaman</div><div class="zone-detail-value">${l.umur}</div></div>
      <div class="zone-detail-item"><div class="zone-detail-label">Kondisi Akar</div><div class="zone-detail-value">${l.akar}</div></div>
      <div class="zone-detail-item"><div class="zone-detail-label">Kondisi Daun</div><div class="zone-detail-value">${l.daun}</div></div>
      <div class="zone-detail-item"><div class="zone-detail-label">Prediksi Penyakit</div><div class="zone-detail-value">${l.penyakit}</div></div>
      <div class="zone-detail-item"><div class="zone-detail-label">Kelembapan</div><div class="zone-detail-value">${l.kelembapan}%</div></div>
      <div class="zone-detail-item"><div class="zone-detail-label">Carbon Score</div><div class="zone-detail-value">${l.carbonScore}</div></div>
    </div>
  `;
}

/* ---------- AI ASSISTANT ---------- */
function sendChat(text) {
  text = (text || '').trim();
  if (!text) return;
  appendChat('user', text);
  document.getElementById('chatInput').value = '';

  const lower = text.toLowerCase();
  const found = CHAT_RESPONSES.find(r => r.match.some(m => lower.includes(m))) || CHAT_FALLBACK;

  setTimeout(() => appendChat('ai', null, found), 650);
}

function appendChat(sender, plainText, structured) {
  const win = document.getElementById('chatWindow');
  const bubble = document.createElement('div');
  bubble.className = `chat-bubble ${sender}`;

  if (structured) {
    bubble.innerHTML = `
      <p>${structured.jawaban}</p>
      <div class="chat-structured">
        <div class="chat-structured-row"><span class="csr-label">Alasan</span><span>${structured.alasan}</span></div>
        <div class="chat-structured-row"><span class="csr-label">Prediksi</span><span>${structured.prediksi}</span></div>
        <div class="chat-structured-row"><span class="csr-label">Rekomendasi</span><span>${structured.rekomendasi}</span></div>
      </div>
      ${structured.keyakinan ? `<div class="chat-confidence">Tingkat Keyakinan AI: ${structured.keyakinan}%</div>` : ''}
    `;
  } else {
    bubble.innerHTML = `<p>${plainText}</p>`;
  }
  win.appendChild(bubble);
  win.scrollTo({ top: win.scrollHeight, behavior: 'smooth' });
}

/* ---------- SMART RECOMMENDATION ---------- */
function renderRecommendations() {
  const wrap = document.getElementById('recommendationCards');
  wrap.innerHTML = SMART_RECOS.map((r, i) => `
    <div class="reco-card prio-${r.prioritas}" data-idx="${i}">
      <div class="reco-text">
        <div class="reco-title">${r.judul}</div>
        <div class="reco-desc">${r.desc}</div>
      </div>
      <button class="reco-done-btn">Tandai selesai</button>
    </div>
  `).join('');

  wrap.querySelectorAll('.reco-done-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.reco-card');
      card.classList.toggle('done');
      showToast(card.classList.contains('done') ? 'Ditandai selesai.' : 'Ditandai belum selesai.');
    });
  });
}

/* ---------- EARLY WARNING ---------- */
function renderWarnings() {
  const wrap = document.getElementById('warningAccordion');
  wrap.innerHTML = WARNING_TYPES.map((w, i) => `
    <div class="warning-item ${i === 0 ? 'open' : ''}" data-idx="${i}">
      <button class="warning-head">
        <span>${w.nama}</span>
        <span class="warning-level level-${w.level}">${w.level}</span>
      </button>
      <div class="warning-body">
        <div class="wb-row"><span>Prediksi</span><span>${w.prediksi}</span></div>
        <div class="wb-row"><span>Timeline</span><span>${w.timeline}</span></div>
        <div class="wb-row"><span>Solusi</span><span>${w.solusi}</span></div>
      </div>
    </div>
  `).join('');

  wrap.querySelectorAll('.warning-head').forEach(btn => {
    btn.addEventListener('click', () => btn.closest('.warning-item').classList.toggle('open'));
  });
}

/* ---------- PREDIKSI PANEN ---------- */
const HARVEST_SCENARIOS = {
  awal: { weight: '4,8 ton', quality: 'Grade A', profit: 'Rp 31,2 jt', price: 'Rp 6.450/kg', note: 'AI Recommendation: jadwal panen optimal 12–14 hari dari sekarang berdasarkan kombinasi cuaca dan kematangan bulir.' },
  tunda: { weight: '5,1 ton', quality: 'Grade A', profit: 'Rp 32,9 jt', price: 'Rp 6.450/kg', note: 'Menunda tanam 1 minggu memberi waktu pengisian bulir lebih optimal, namun menggeser jadwal panen ke musim dengan risiko hujan sedikit lebih tinggi.' },
  varietas: { weight: '4,3 ton', quality: 'Grade A+', profit: 'Rp 29,8 jt', price: 'Rp 6.900/kg', note: 'Varietas alternatif menghasilkan bobot sedikit lebih rendah namun kualitas dan harga jual lebih tinggi — cocok untuk segmen premium.' }
};

function applyHarvestScenario(key) {
  harvestState = key;
  const s = HARVEST_SCENARIOS[key];
  document.getElementById('hvWeight').textContent = s.weight;
  document.getElementById('hvQuality').textContent = s.quality;
  document.getElementById('hvProfit').textContent = s.profit;
  document.getElementById('hvPrice').textContent = s.price;
  document.getElementById('hvRecommendation').textContent = s.note;
}

/* ---------- RIWAYAT ---------- */
function renderHistory() {
  const table = document.getElementById('historyTable');
  table.innerHTML = `
    <thead><tr><th>Tanggal</th><th>Komoditas</th><th>Jumlah</th><th>Harga</th><th>Total</th></tr></thead>
    <tbody>${HISTORY_ROWS.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>
  `;
}

/* ---------- MARKETPLACE ---------- */
function renderMarketplace() {
  document.getElementById('marketplaceGrid').innerHTML = MARKETPLACE_ITEMS.map(m => `
    <div class="mp-card">
      <span class="mp-icon">${m.icon}</span>
      <span class="mp-name">${m.nama}</span>
      <span class="mp-price">${m.harga}</span>
      <span class="badge badge-ai" style="align-self:flex-start">AI Recommended</span>
      <button class="mp-cta">Lihat</button>
    </div>
  `).join('');

  document.querySelectorAll('.mp-cta').forEach(btn => {
    btn.addEventListener('click', () => showToast('Marketplace simulasi — fitur transaksi belum aktif di prototype ini.'));
  });
}

/* ---------- MAP ---------- */
function renderMap() {
  const grid = document.getElementById('mapGrid');
  grid.innerHTML = LAHAN_DATA.map(l => `
    <button class="map-marker zone-status-${l.status}" data-zone="${l.id}">
      <span class="mm-name">${l.nama}</span>
      <span class="mm-status">${l.status}</span>
    </button>
  `).join('');

  grid.querySelectorAll('.map-marker').forEach(btn => {
    btn.addEventListener('click', () => {
      grid.querySelectorAll('.map-marker').forEach(b => b.classList.toggle('selected', b === btn));
      const l = LAHAN_DATA.find(x => x.id === btn.dataset.zone);
      document.getElementById('mapDetailCard').innerHTML = `
        <div class="card-title-row"><h3 class="card-title">${l.nama}</h3><span class="badge badge-ai">${l.komoditas}</span></div>
        <p class="card-hint">Kelembapan ${l.kelembapan}% · Suhu ${l.suhu}°C · Carbon Score ${l.carbonScore}</p>
        <button class="btn-link" id="btnMapToTwin">Lihat Digital Twin →</button>
      `;
      document.getElementById('btnMapToTwin').addEventListener('click', () => {
        petaniCurrentZone = l.id;
        showPetaniScreen('petani-twin');
      });
    });
  });
}

/* ---------- INSIGHT ---------- */
function renderInsight(period) {
  const datasets = period === 'tahunan'
    ? [
        { label: 'Produksi (ton)', data: [38, 41, 35, 44, 39, 47] },
        { label: 'Karbon (skor)', data: [70, 72, 74, 73, 78, 82] },
        { label: 'Air (m³)', data: [820, 790, 860, 740, 700, 680] },
        { label: 'Pupuk (kg)', data: [120, 118, 130, 110, 105, 98] },
        { label: 'Cuaca (mm hujan)', data: [180, 160, 210, 140, 120, 150] }
      ]
    : [
        { label: 'Produksi (ton)', data: [3.1, 3.4, 2.8, 3.9, 2.6, 3.7] },
        { label: 'Karbon (skor)', data: [76, 78, 79, 80, 81, 82] },
        { label: 'Air (m³)', data: [120, 115, 130, 108, 100, 96] },
        { label: 'Pupuk (kg)', data: [14, 13, 15, 12, 11, 10] },
        { label: 'Cuaca (mm hujan)', data: [40, 55, 30, 70, 25, 60] }
      ];

  document.getElementById('insightGrid').innerHTML = datasets.map((d, i) => `
    <div class="insight-card">
      <h4>${d.label}</h4>
      <svg class="insight-chart" viewBox="0 0 300 90" preserveAspectRatio="none" id="insightChart${i}"></svg>
    </div>
  `).join('');

  datasets.forEach((d, i) => drawSparkline(`insightChart${i}`, d.data));
}

function drawSparkline(id, data) {
  const svg = document.getElementById(id);
  const w = 300, h = 90, pad = 10;
  const max = Math.max(...data), min = Math.min(...data);
  const range = (max - min) || 1;
  const points = data.map((v, i) => {
    const x = pad + (i * (w - pad * 2)) / (data.length - 1);
    const y = h - pad - ((v - min) / range) * (h - pad * 2);
    return `${x},${y}`;
  }).join(' ');
  svg.innerHTML = `<polyline points="${points}" fill="none" stroke="#3FA796" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
}

/* =================================================================
   PENYULUH
   ================================================================= */
function renderPenyuluh() {
  const grid = document.getElementById('binaanGrid');
  grid.innerHTML = LAHAN_DATA.map(l => `
    <div class="binaan-card status-${statusClass(l.status)}">
      <div class="binaan-name">${l.nama}</div>
      <div class="binaan-meta">${l.komoditas} · ${l.luas}</div>
      <div class="binaan-status" style="color:${statusColor(l.status)}">${l.status}</div>
    </div>
  `).join('');

  const priorityIds = LAHAN_DATA.filter(l => l.status !== 'sehat').concat(LAHAN_DATA.filter(l => l.status === 'sehat')).slice(0, 3);
  document.getElementById('priorityList').innerHTML = priorityIds.map(l =>
    `<li><strong>${l.nama}</strong> — ${WARNING_BY_LAHAN[l.id]}</li>`
  ).join('');

  document.getElementById('knowledgeList').innerHTML = KNOWLEDGE_ITEMS.map(k => `
    <div class="knowledge-item"><h4>${k.title}</h4><p>${k.desc}</p></div>
  `).join('');
}

function statusClass(s) { return s === 'sehat' ? 'sehat' : s === 'kritis' ? 'kritis' : 'perhatian'; }
function statusColor(s) { return s === 'sehat' ? 'var(--role-petani)' : s === 'kritis' ? 'var(--rust)' : 'var(--gold)'; }

/* =================================================================
   PEMERINTAH
   ================================================================= */
function renderPemerintah() {
  const avgKetahanan = Math.round(REGIONS.reduce((a, r) => a + r.ketahanan, 0) / REGIONS.length);
  const avgCarbon = Math.round(REGIONS.reduce((a, r) => a + r.carbon, 0) / REGIONS.length);

  document.getElementById('govMetricRow').innerHTML = `
    <div class="metric-card"><div class="metric-label">Indeks Ketahanan Pangan</div><div class="metric-value">${avgKetahanan}</div><div class="metric-trend trend-up">▲ 3 poin vs bulan lalu</div></div>
    <div class="metric-card"><div class="metric-label">Wilayah Risiko Iklim Tinggi</div><div class="metric-value">${REGIONS.filter(r=>r.risikoIklim==='Tinggi').length}/${REGIONS.length}</div><div class="metric-trend trend-down">▼ perlu intervensi</div></div>
    <div class="metric-card"><div class="metric-label">Skor Karbon Wilayah</div><div class="metric-value">${avgCarbon}</div><div class="metric-trend trend-up">▲ tren membaik</div></div>
  `;

  const cells = Array.from({ length: 24 }, () => Math.random());
  document.getElementById('heatmap').innerHTML = cells.map(v => {
    const color = v < 0.33 ? 'var(--rust)' : v < 0.66 ? 'var(--gold)' : 'var(--role-petani)';
    return `<div class="heat-cell" style="background:${color}; opacity:${0.4 + v * 0.6}"></div>`;
  }).join('');

  document.getElementById('policyInsightList').innerHTML = POLICY_INSIGHTS.map(p => `<li>${p}</li>`).join('');
}

/* =================================================================
   PENELITI
   ================================================================= */
function renderPeneliti() {
  const table = document.getElementById('rawTable');
  table.innerHTML = `
    <thead><tr><th>ID Lahan</th><th>Komoditas</th><th>Kelembapan</th><th>pH</th><th>Suhu</th><th>Curah Hujan</th><th>Harga Pasar</th></tr></thead>
    <tbody>${RAW_ROWS.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>
  `;
  drawTrendChart();
  document.getElementById('btnExport').addEventListener('click', () => showToast('Dataset diekspor (simulasi) — fitur nyata akan mengunduh file CSV.'), { once: true });
}

function drawTrendChart() {
  const svg = document.getElementById('trendChart');
  const w = 480, h = 220, pad = 30;
  const months = ['Jan','Feb','Mar','Apr','Mei','Jun'];

  const maxRain = Math.max(...TREND_RAINFALL);
  const maxHarvest = Math.max(...TREND_HARVEST);

  const pointsRain = TREND_RAINFALL.map((v, i) => {
    const x = pad + (i * (w - pad * 2)) / (TREND_RAINFALL.length - 1);
    const y = h - pad - (v / maxRain) * (h - pad * 2);
    return `${x},${y}`;
  }).join(' ');

  const pointsHarvest = TREND_HARVEST.map((v, i) => {
    const x = pad + (i * (w - pad * 2)) / (TREND_HARVEST.length - 1);
    const y = h - pad - (v / maxHarvest) * (h - pad * 2);
    return `${x},${y}`;
  }).join(' ');

  const labels = months.map((m, i) => {
    const x = pad + (i * (w - pad * 2)) / (months.length - 1);
    return `<text x="${x}" y="${h - 8}" font-size="10" fill="#6F8580" text-anchor="middle" font-family="IBM Plex Mono, monospace">${m}</text>`;
  }).join('');

  svg.innerHTML = `
    <line x1="${pad}" y1="${h-pad}" x2="${w-pad}" y2="${h-pad}" stroke="#234038" />
    <polyline points="${pointsRain}" fill="none" stroke="#3FA796" stroke-width="2.5" />
    <polyline points="${pointsHarvest}" fill="none" stroke="#E8A33D" stroke-width="2.5" />
    ${labels}
    <text x="${pad}" y="16" font-size="11" fill="#3FA796" font-family="IBM Plex Mono, monospace">— Curah Hujan</text>
    <text x="${pad + 110}" y="16" font-size="11" fill="#E8A33D" font-family="IBM Plex Mono, monospace">— Hasil Panen</text>
  `;
}

/* ---------- TOAST ---------- */
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
}
