/* GOAL TRACKERS — js/core.js (1/4): Inti: utilitas, state, sinkronisasi (outbox), boot, router, helper, kartu */
/* ============================================================
   GOAL TRACKERS — Frontend (JavaScript.html)
   Prinsip Instant UX:
   1. SPA murni: semua halaman dirender dari state lokal (0 ms), tanpa
      panggilan server untuk navigasi & tanpa perubahan URL.
   2. Optimistic UI + localStorage: setiap aksi langsung tampil, disimpan
      ke antrean (outbox) lalu disinkronkan di latar belakang.
   3. Backend GAS = REST API (fetch JSON); server cache + batch: 1 panggilan memuat seluruh data.
   4. Polling ringan 60 detik hanya mengambil data bila ada perubahan.
   ============================================================ */

// ── Utilitas ──
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NF = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 });
const fmtN = n => NF.format(Number(n) || 0);
const fmtVal = (n, unit) => unit === 'Rp' ? 'Rp ' + fmtN(n) : fmtN(n) + ' ' + (unit || '');
const fmtShort = (n, unit) => {
  if (unit !== 'Rp') return fmtVal(n, unit);
  const a = Math.abs(Number(n) || 0);
  if (a >= 1e9) return 'Rp ' + fmtN(Math.round(n / 1e8) / 10) + ' M';
  if (a >= 1e6) return 'Rp ' + fmtN(Math.round(n / 1e5) / 10) + ' jt';
  if (a >= 1e3) return 'Rp ' + fmtN(Math.round(n / 100) / 10) + ' rb';
  return 'Rp ' + fmtN(n);
};
const pad = n => String(n).padStart(2, '0');
const isoDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => isoDate(new Date());
const nowIso = () => { const d = new Date(); return `${isoDate(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
const addDays = (iso, n) => { const d = new Date(iso.slice(0, 10) + 'T12:00:00'); d.setDate(d.getDate() + n); return isoDate(d); };
const dayDiff = (a, b) => Math.round((new Date(b.slice(0, 10) + 'T12:00:00') - new Date(a.slice(0, 10) + 'T12:00:00')) / 864e5);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const MONTHS_LONG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const fmtDate = iso => { if (!iso) return '-'; const [y, m, d] = iso.slice(0, 10).split('-'); return `${+d} ${MONTHS[+m - 1]} ${y}`; };
const fmtDay = iso => { const [, m, d] = iso.slice(0, 10).split('-'); return `${+d} ${MONTHS[+m - 1]}`; };
const fmtLong = iso => { const d = new Date(iso + 'T12:00:00'); return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}`; };
const timeAgo = iso => {
  if (!iso) return '';
  const diff = (Date.now() - new Date(iso.length > 10 ? iso : iso + 'T12:00:00').getTime()) / 1000;
  if (diff < 60) return 'baru saja';
  if (diff < 3600) return Math.floor(diff / 60) + ' menit lalu';
  if (diff < 86400) return Math.floor(diff / 3600) + ' jam lalu';
  if (diff < 86400 * 7) return Math.floor(diff / 86400) + ' hari lalu';
  return fmtDate(iso);
};
const uid = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
const debounce = (fn, ms = 250) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
/** Password: 6 digit angka (lama) atau min. 8 karakter berisi huruf besar, huruf kecil, dan angka */
const passwordValid = p => /^\d{6}$/.test(p) || (p.length >= 8 && p.length <= 64 && !/\s/.test(p) && /[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p));
const PASSWORD_HINT = 'Password harus 6 digit angka, atau minimal 8 karakter berisi huruf besar, huruf kecil, dan angka.';
const lsGet = (k, def) => { try { const v = localStorage.getItem(k); return v === null ? def : JSON.parse(v); } catch (e) { return def; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const lsDel = k => { try { localStorage.removeItem(k); } catch (e) { } };
const parseNum = (s, money) => {
  s = String(s || '').trim();
  if (money) return Number(s.replace(/[^\d]/g, '')) || 0;
  return Number(s.replace(/\s/g, '').replace(',', '.')) || 0;
};
const PASTELS = ['#CFF2D6', '#E8D3F5', '#D5F0F7', '#FBEBB5', '#F8CFE0', '#FFE1C7'];
const CAT_ICONS = ['bi-wallet2', 'bi-bank', 'bi-coin-rp', 'bi-safe2', 'bi-cash-coin', 'bi-graph-up-arrow', 'bi-heart-pulse', 'bi-bicycle', 'bi-briefcase', 'bi-mortarboard', 'bi-book', 'bi-moon-stars',
  'bi-airplane', 'bi-house-heart', 'bi-car-front', 'bi-cup-hot', 'bi-flower1', 'bi-gift', 'bi-music-note-beamed', 'bi-camera',
  'bi-lightning-charge', 'bi-tree', 'bi-people', 'bi-balloon-heart', 'bi-palette', 'bi-laptop', 'bi-basket', 'bi-trophy'];

/** Foto sampul kartu: dicocokkan dari judul goal (kata kunci) */
const GOAL_PH = [[/insta ?360|kamera|camera/i, 'insta360'], [/kopi/i, 'kopi'], [/darurat/i, 'darurat3'], [/luar negeri|luar negri|singapura|singapore|abroad/i, 'luar-negeri'], [/umro|umrah|haji|makkah|mekkah/i, 'umroh'], [/bonus|thr/i, 'bonus'], [/qurban|kurban/i, 'qurban'], [/furnitur|mebel|sofa|perabot/i, 'furniture'], [/sekolah|pendidikan|kuliah|pesantren|mondok/i, 'sekolah2'], [/\bdinar\b/i, 'dinar'], [/tanah|kavling|lahan/i, 'tanah'], [/\bemas\b|gold/i, 'emas2'], [/liburan|wisata|jalan.?jalan|holiday/i, 'liburan']];
const goalPhoto = g => { const t = String((g && g.judul) || ''); const m = GOAL_PH.find(([r]) => r.test(t)); return m ? `img/ph/${m[1]}.webp` : ''; };
/* Muat foto sampul lebih awal supaya kartu langsung tampil saat halaman dibuka */
setTimeout(() => { try { [...new Set(GOAL_PH.map(x => `img/ph/${x[1]}.webp`))].forEach(u => { const i = new Image(); i.decoding = 'async'; i.src = u; }); } catch (e) { } }, 400);
const HARTA_PH = { Emas: 'img/ph/emas2.webp', Dinar: 'img/ph/dinar.webp', Tanah: 'img/ph/tanah.webp', Kendaraan: 'img/ph/kendaraan.webp' };
const ICON_LABEL = { 'bi-bank': 'Bank', 'bi-coin-rp': 'RDPU (koin Rupiah)', 'bi-cash-coin': 'Uang tunai', 'bi-graph-up-arrow': 'Reksadana / investasi', 'bi-safe2': 'Brankas / dana darurat', 'bi-wallet2': 'Dompet / keuangan' };
/** Avatar bergaya garis (Pinterest): kode pendek ≤8 huruf → ikon. Emoji lama otomatis dipetakan. */
const AV_IC = { 'i:ayah': ['bi-person', 'Ayah'], 'i:ibu': ['bi-ibu', 'Ibu'], 'i:anak': ['bi-person-arms-up', 'Anak'], 'i:smile': ['bi-emoji-smile', 'Senyum'],
  'i:keren': ['bi-emoji-sunglasses', 'Keren'], 'i:wink': ['bi-emoji-wink', 'Kedip'], 'i:heart': ['bi-heart', 'Hati'], 'i:bunga': ['bi-flower1', 'Bunga'],
  'i:star': ['bi-star', 'Bintang'], 'i:bulan': ['bi-moon-stars', 'Bulan'], 'i:kopi': ['bi-cup-hot', 'Kopi'], 'i:pohon': ['bi-tree', 'Pohon'] };
const AVATARS = Object.keys(AV_IC);
const AV_LEGACY = { '🧔': 'i:ayah', '👨': 'i:ayah', '🦸‍♂️': 'i:ayah', '👩': 'i:ibu', '🧕': 'i:ibu', '🦸‍♀️': 'i:ibu', '🙂': 'i:smile', '😎': 'i:keren', '🐻': 'i:smile', '🐱': 'i:wink', '🌸': 'i:bunga', '⭐': 'i:star' };
const avKey = a => AV_IC[a] ? a : (AV_LEGACY[a] || '');
/** Isi avatar: ikon garis bila dikenal, selain itu huruf/teks apa adanya */
function avInner(u) { const k = avKey(u && u.avatar); return k ? `<i class="bi ${AV_IC[k][0]}" aria-hidden="true"></i>` : esc((u && u.avatar) || ((u && u.nama) || '?').charAt(0).toUpperCase()); }
const REACTIONS = ['❤️', '🔥', '👏', '💪', '🎉', '🥰'];
const STATE_LABEL = {
  done: ['Selesai', 's-done', 'Selesai'], active: ['Berjalan', 's-active', 'Berjalan'],
  upcoming: ['Akan Datang ⏱', 's-upcoming', 'Akan Datang'], overdue: ['Terlambat', 's-overdue', 'Terlambat'],
  archived: ['Diarsipkan', 's-archived', 'Diarsipkan']
};
const LIB = {
  chart: 'https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.js',
  xlsx: 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js',
  jspdf: 'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js',
  autotable: 'https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js'
};
const KEY = { token: 'gt_token', snap: 'gt_snap_v1', outbox: 'gt_outbox_v1', owner: 'gt_outbox_owner', theme: 'gt_theme', view: 'gt_view' };

// ── State aplikasi (sumber kebenaran untuk render) ──
const DATA_KEYS = ['me', 'users', 'goals', 'milestones', 'logs', 'categories', 'achievements', 'notifications', 'reactions', 'settings', 'version', 'assets', 'assetIncome', 'loans', 'loanPays', 'harta', 'pengeluaran'];
const S = {
  token: null, me: null, users: [], goals: [], milestones: [], logs: [], categories: [], achievements: [],
  notifications: [], reactions: [], settings: {}, version: '0', assets: [], assetIncome: [], loans: [], harta: [], pengeluaran: [],
  ui: {
    page: 'dashboard', history: [], detailId: null,
    goalTab: 'semua', goalView: 'grid', goalQuery: '', goalCat: '', goalStatus: 'aktif', goalSort: 'tenggat',
    reportMode: 'bulan', reportMonth: today().slice(0, 7), reportYear: today().slice(0, 4),
    tblQuery: '', tblUser: '', tblJenis: '', tblCat: '', tblPage: 1, celebUser: '',
    pendingPhoto: null, confirmCb: null, celeT: null, offline: false
  }
};

// ============================================================
// SINKRONISASI: API + OUTBOX (OPTIMISTIC UI)
// ============================================================
function api(fn, ...args) {
  // Panggil backend Google Apps Script (REST API) lewat fetch.
  // Content-Type text/plain wajib agar tidak memicu CORS preflight yang ditolak GAS.
  return fetch(GAS_URL, {
    method: 'POST',
    redirect: 'follow',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action: fn, args })
  }).then(r => {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }).catch(err => {
    throw { message: navigator.onLine === false ? 'Tidak ada koneksi internet.' : 'Server tidak bisa dihubungi (' + ((err && err.message) || 'jaringan') + ').', network: true };
  }).then(res => {
    if (res && res.success) return res.data;
    throw { message: (res && res.message) || 'Terjadi kesalahan.', auth: !!(res && res.auth), server: true };
  });
}

const Outbox = {
  q: lsGet(KEY.outbox, []),
  busy: false, retry: 0, timer: null,
  push(fn, args) {
    this.q.push({ id: uid(), fn, args });
    if (S.me) lsSet(KEY.owner, S.me.user_id);
    this.save();
    this.flush();
  },
  save() {
    if (!lsSet(KEY.outbox, this.q)) {
      // localStorage penuh: simpan tanpa foto (foto tetap terkirim selama sesi ini)
      lsSet(KEY.outbox, this.q.map(op => op.fn === 'addProgress' ? Object.assign({}, op, { args: [op.args[0], null] }) : op));
    }
    updateSync();
  },
  flush() {
    if (this.busy || !this.q.length || !S.token) { updateSync(); return; }
    this.busy = true;
    updateSync();
    const op = this.q[0];
    api(op.fn, S.token, ...op.args).then(data => {
      this.q.shift();
      this.save();
      this.busy = false;
      this.retry = 0;
      S.ui.offline = false;
      if (data && Array.isArray(data.newAchievements)) {
        const streak = data.newAchievements.find(a => /^Streak/.test(a.jenis));
        if (streak) showCelebration({ emoji: '🔥', title: streak.jenis.replace('Streak ', '') + ' hari beruntun!', text: streak.pesan });
      }
      if (!this.q.length && data && data.goals) applyPayload(data);
      this.flush();
    }).catch(err => {
      this.busy = false;
      if (err.auth) { handleAuthLost(); return; }
      if (err.network) {
        S.ui.offline = true;
        this.retry++;
        clearTimeout(this.timer);
        this.timer = setTimeout(() => this.flush(), Math.min(30000, 2000 * this.retry));
        updateSync();
        return;
      }
      // Ditolak server (validasi/hak akses) → buang & kembalikan data dari server
      this.q.shift();
      this.save();
      toast(err.message, 'error', 4200);
      if (!this.q.length) refreshData();
      this.flush();
    });
  },
  clear() { this.q = []; this.save(); }
};

function updateSync() {
  const el = $('#syncState');
  if (!el) return;
  const pending = Outbox.q.length;
  el.className = 'sync' + (S.ui.offline ? ' off' : pending ? ' busy' : '');
  el.innerHTML = `<i class="bi ${S.ui.offline ? 'bi-cloud-slash' : pending ? 'bi-cloud-arrow-up' : 'bi-cloud-check'}"></i>`;
  el.title = S.ui.offline ? `Offline — ${pending} perubahan menunggu` : pending ? `Menyimpan ${pending} perubahan…` : 'Semua perubahan tersimpan';
}

let _snapT;
function saveSnapshot() {
  clearTimeout(_snapT);
  _snapT = setTimeout(() => {
    const snap = {};
    DATA_KEYS.forEach(k => { snap[k] = S[k]; });
    if (!lsSet(KEY.snap, snap)) {
      snap.logs = S.logs.map(l => /^data:/.test(l.foto_url) ? Object.assign({}, l, { foto_url: '' }) : l);
      lsSet(KEY.snap, snap);
    }
  }, 300);
}

function applyPayload(p) {
  if (!p) return;
  DATA_KEYS.forEach(k => { if (p[k] !== undefined) S[k] = p[k]; });
  saveSnapshot();
  renderAll();
}

function refreshData() {
  if (!S.token || Outbox.q.length) return Promise.resolve();
  return api('restoreSession', S.token).then(applyPayload).catch(e => { if (e.auth) handleAuthLost(); });
}

// Polling ringan
let _pollTimer = null;
function startPolling() { stopPolling(); _pollTimer = setInterval(pollNow, 60000); }
function stopPolling() { clearInterval(_pollTimer); }
function pollNow() {
  if (!S.token || document.hidden || Outbox.q.length || Outbox.busy) return;
  api('poll', S.token, S.version).then(r => {
    if (!r.changed) return;
    const before = new Set(S.notifications.map(n => n.notif_id));
    applyPayload(r.payload);
    const fresh = S.notifications.filter(n => !before.has(n.notif_id) && n.dibaca !== 'Ya');
    if (fresh.length) toast('🔔 ' + (fresh.length === 1 ? fresh[0].pesan : fresh.length + ' notifikasi baru'));
  }).catch(e => { if (e.auth) handleAuthLost(); });
}

// ============================================================
// BOOT & AUTENTIKASI
// ============================================================
function boot() {
  applyTheme(lsGet(KEY.theme, null) || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'), true);
  // "Ingat saya" tidak dicentang: sesi berakhir saat aplikasi/browser ditutup
  try { if (lsGet('gt_remember', true) === false && !sessionStorage.getItem('gt_live')) lsDel(KEY.token); } catch (e) { }
  const token = lsGet(KEY.token, null);
  const snap = lsGet(KEY.snap, null);
  if (token && snap && snap.me) {
    // Tampil INSTAN dari snapshot lokal, lalu sinkron di belakang layar
    S.token = token;
    DATA_KEYS.forEach(k => { if (snap[k] !== undefined) S[k] = snap[k]; });
    showApp();
    Outbox.flush();
    refreshData();
    startPolling();
  } else if (token) {
    api('restoreSession', token).then(d => { S.token = token; applyPayload(d); showApp(); startPolling(); })
      .catch(() => { lsDel(KEY.token); showLogin(); });
  } else {
    showLogin();
  }
}

function hideSplash() { const s = $('#splash'); if (!s) return; const wait = Math.max(0, (window.__opEnd || 0) - Date.now()); setTimeout(() => { s.classList.add('hide'); setTimeout(() => { s.remove(); syncThemeColor(); }, 600); }, wait); }
function showLogin(msg) {
  $('#app').hidden = true;
  $('#view-login').hidden = false;
  $('#loginError').textContent = msg || '';
  hideSplash();
  if (typeof mqWide !== 'undefined' && mqWide.matches) setTimeout(() => { const i = $('#view-login input[name=email]'); if (i && !i.value) i.focus(); }, 80);
}
function showApp() {
  $('#view-login').hidden = true;
  $('#app').hidden = false;
  hideSplash();
  navigateTo(S.ui.page || 'dashboard', { noHistory: true });
  updateSync();
  prefetchLibs();
}
function onLoggedIn(data) {
  if (lsGet(KEY.owner, null) && lsGet(KEY.owner, null) !== data.me.user_id) Outbox.clear();
  S.token = data.token;
  lsSet(KEY.token, data.token);
  S.ui.page = 'dashboard';
  S.ui.history = [];
  applyPayload(data);
  showApp();
  Outbox.flush();
  startPolling();
  toast(`Selamat datang, ${data.me.nama}! 💞`);
}
function handleAuthLost() {
  S.token = null;
  lsDel(KEY.token);
  stopPolling();
  closeSheet();
  showLogin('Sesi berakhir. Silakan masuk kembali.');
}
function doLogout() {
  const go = () => {
    if (S.token) api('logout', S.token).catch(() => { });
    S.token = null;
    stopPolling();
    [KEY.token, KEY.snap, KEY.owner].forEach(lsDel);
    Outbox.clear();
    DATA_KEYS.forEach(k => { S[k] = Array.isArray(S[k]) ? [] : (k === 'settings' ? {} : null); });
    closeSheet();
    showLogin(); syncThemeColor();
  };
  if (Outbox.q.length) confirmBox({ title: 'Keluar sekarang?', text: `Masih ada ${Outbox.q.length} perubahan yang belum tersimpan ke server dan akan hilang.`, ok: 'Tetap keluar', danger: true }, go);
  else go();
}

let _prefetched = false;
function prefetchLibs() {
  if (_prefetched) return;
  _prefetched = true;
  const idle = window.requestIdleCallback || (cb => setTimeout(cb, 1200));
  idle(() => loadScript(LIB.chart).catch(() => { }));
}

const _scripts = {};
function loadScript(src) {
  if (!_scripts[src]) {
    _scripts[src] = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = res;
      s.onerror = () => { delete _scripts[src]; rej(new Error('Gagal memuat pustaka. Periksa koneksi internet.')); };
      document.head.appendChild(s);
    });
  }
  return _scripts[src];
}

// ============================================================
// TEMA
// ============================================================
function applyTheme(t, silent) {
  document.documentElement.setAttribute('data-theme', t);
  lsSet(KEY.theme, t);
  const i = $('#themeIcon');
  if (i) i.className = 'bi ' + (t === 'dark' ? 'bi-sun' : 'bi-moon-stars');
  syncThemeColor();
  if (!silent && S.me) renderPage(S.ui.page);
}
/** Warna status bar HP mengikuti latar aplikasi (layar login tetap gelap) */
function syncThemeColor() {
  const meta = document.querySelector('meta[name=theme-color]'); if (!meta) return;
  const app = document.getElementById('app'), sp = document.getElementById('splash'), lg = document.getElementById('view-login');
  const splashOn = !!(sp && !sp.hidden && getComputedStyle(sp).display !== 'none' && getComputedStyle(sp).visibility !== 'hidden' && Number(getComputedStyle(sp).opacity) > 0.05);
  const loginOn = !!(lg && !lg.hidden);
  const inApp = !!(app && !app.hidden) && !splashOn && !loginOn;
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || getComputedStyle(document.body).backgroundColor;
  const onPhoto = inApp && S.ui && S.ui.page === 'dashboard' && !(typeof mqWide !== 'undefined' && mqWide.matches) && (window.scrollY || 0) < 340;
  const c = !inApp ? '#0b0b0c' : onPhoto ? '#A0A6FE' : bg;
  if (meta.content !== c) meta.content = c;
}
window.addEventListener('scroll', () => { if (S && S.ui && S.ui.page === 'dashboard') syncThemeColor(); }, { passive: true });
// Pantau splash & layar login supaya warna status bar ikut berubah saat keduanya muncul/hilang
try { const mo = new MutationObserver(() => syncThemeColor()); ['splash', 'view-login', 'app'].forEach(id => { const e = document.getElementById(id); if (e) mo.observe(e, { attributes: true, attributeFilter: ['hidden', 'class', 'style'] }); }); } catch (e) { }

// ============================================================
// ROUTER SPA (tanpa URL, tanpa server)
// ============================================================
// Dibuat saat dipakai (fungsi render ada di JS2/JS3 yang dimuat setelah berkas ini)
let _render = null;
const RENDER = () => _render || (_render = {
  dashboard: renderDashboard, goals: renderGoals, detail: renderDetail, finance: renderFinance,
  celebrate: renderCelebrate, reports: renderReports, settings: renderSettings, notifications: renderNotifications, info: () => renderFinInfo()
});
const NAV_GROUP = { detail: 'goals', celebrate: 'more', reports: 'more', settings: 'more', notifications: 'more', info: 'more' };

function navigateTo(page, opts = {}) {
  if (!RENDER()[page]) page = 'dashboard';
  if (S.ui.page !== page) { S.ui.assetOpen = S.ui.loanOpen = S.ui.loanJenis = S.ui.rekOpen = S.ui.invOpen = S.ui.hartaItem = null; S.ui.hartaOpen = false; }
  if (page !== 'detail' && !opts.fromPop) {
    // Halaman inti (navbar): riwayat dirapatkan — kembali selalu ke Beranda, bukan semua halaman yang pernah dibuka
    S.ui.history = page === 'dashboard' ? [] : [{ page: 'dashboard', detailId: null }];
  } else if (!opts.noHistory && S.ui.page && (S.ui.page !== page || page === 'detail')) {
    S.ui.history.push({ page: S.ui.page, detailId: S.ui.detailId });
    if (S.ui.history.length > 30) S.ui.history.shift();
  }
  if (opts.detailId) S.ui.detailId = opts.detailId;
  S.ui.page = page;
  if (!opts.fromPop && typeof Hist !== 'undefined') Hist.onNav(page, opts.noHistory);
  $$('.page').forEach(p => p.classList.toggle('active', p.dataset.page === page));
  renderHeader();
  renderPage(page);
  syncThemeColor();
  window.scrollTo(0, 0);
  closeSheet();
}
function goBack() {
  // Selaraskan dengan riwayat browser: biarkan popstate yang merender halaman sebelumnya
  if (typeof Hist !== 'undefined' && Hist.canBack()) { history.back(); return; }
  const prev = S.ui.history.pop();
  if (prev) { S.ui.detailId = prev.detailId; navigateTo(prev.page, { noHistory: true }); }
  else navigateTo('dashboard', { noHistory: true });
}
function renderPage(page) {
  // Pertahankan fokus & posisi kursor saat render ulang (mis. data baru dari polling)
  const a = document.activeElement;
  const id = a && a.id && a.closest && a.closest('.page') ? a.id : null;
  let pos = null;
  try { pos = id ? a.selectionStart : null; } catch (e) { }
  if (RENDER()[page]) RENDER()[page]();
  mobileTools(page);
  if (id) {
    const el = document.getElementById(id);
    if (el) { el.focus(); try { if (pos !== null) el.setSelectionRange(pos, pos); } catch (e) { } }
  }
}
/** Mobile: tombol tambah (+ Goal Baru, + Tambah rekening, dst) satu baris horizontal dengan tombol tampilan/filter */
/** Kolom kartu (masonry) = jumlah yang benar-benar terisi, agar tidak ada kolom kosong di kanan */
function fitCols(root) {
  const mob = typeof mqWide !== 'undefined' && !mqWide.matches;
  (root || document).querySelectorAll('.ggrid').forEach(g => {
    if (mob) { g.style.cssText = ''; return; }   // mobile: satu kolom, jarak diatur CSS
    const n = g.children.length, w = g.clientWidth; if (!n || !w) return;
    const max = Math.max(1, Math.floor((w + 18) / (290 + 18)));
    const cols = Math.min(n, max);                          // kolom penuh (mis. 4); kartu diisi kiri→kanan, baris demi baris
    g.style.display = 'grid'; g.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`; g.style.columnGap = '18px'; g.style.rowGap = '18px'; g.style.alignItems = 'start';
    g.style.columnCount = ''; g.style.columnWidth = '';
    g.style.maxWidth = n < max ? (cols * 460) + 'px' : '';    // 1–2 kartu jangan melar selebar layar
  });
}
window.addEventListener('resize', () => fitCols());
function mobileTools(page) {
  fitCols(document.getElementById('page-' + page));
  if (typeof mqWide !== 'undefined' && mqWide.matches) return;
  const root = document.getElementById('page-' + page); if (!root) return;
  root.querySelectorAll('.goals-layout').forEach(lay => {
    const rail = lay.querySelector(':scope > .rail-stack, :scope > .view-rail'); if (!rail) return;
    const btns = [...root.querySelectorAll('.btn.btn-dark')].filter(b => !b.closest('.card, .sheet, .goals-layout, .m-tools')
      && (b.compareDocumentPosition(lay) & Node.DOCUMENT_POSITION_FOLLOWING));
    const plus = btns.filter(b => b.querySelector('.bi-plus-lg, .bi-plus'));
    const btn = plus[plus.length - 1]; if (!btn) return;
    const row = document.createElement('div'); row.className = 'm-tools';
    const prevHead = lay.previousElementSibling && lay.previousElementSibling.classList.contains('inv-head') ? lay.previousElementSibling : lay;
    lay.parentNode.insertBefore(row, prevHead);
    const back = root.querySelector('.hx-back');
    if (back) { back.innerHTML = '<i class="bi bi-arrow-left"></i>'; back.setAttribute('aria-label', 'Semua harta'); row.appendChild(back); btn.remove(); }
    else { if (page === 'finance') { btn.setAttribute('aria-label', btn.textContent.trim()); btn.classList.add('m-plus'); } row.appendChild(btn); }
    row.appendChild(rail);
  });
}
function renderAll() {
  if (!S.me) return;
  renderHeader();
  keepRows('#page-' + S.ui.page, () => renderPage(S.ui.page));   // pembaruan data tidak menggeser tab/chip ke awal
}
function renderHeader() {
  if (!S.me) return;
  const me = S.me;
  const av = $('#meAvatar');
  av.style.setProperty('--c', me.warna_profil || '#CFF2D6');
  const foto = me.foto && /^data:image\//.test(me.foto) ? me.foto : '';
  av.classList.toggle('has-foto', !!foto);
  if (foto) { av.innerHTML = ''; const im = document.createElement('img'); im.src = foto; im.alt = me.nama; av.appendChild(im); }
  else av.innerHTML = avInner(me);
  $('#meName').textContent = me.nama;
  $('#meEmail').textContent = me.email;
  const unread = S.notifications.filter(n => n.dibaca !== 'Ya').length;
  const bc = $('#bellCount');
  bc.hidden = !unread;
  bc.textContent = unread > 99 ? '99+' : unread;
  const group = NAV_GROUP[S.ui.page] || S.ui.page;
  $$('[data-nav]').forEach(b => {
    const on = b.dataset.nav === S.ui.page || (b.closest('.bottom-nav') && b.dataset.nav === group) || (b.closest('.top-nav') && S.ui.page === 'detail' && b.dataset.nav === 'goals');
    b.classList.toggle('active', !!on);
    if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
}

// ============================================================
// HELPER DOMAIN
// ============================================================
const goalById = id => S.goals.find(g => g.goal_id === id) || (S.rekening || []).find(g => g.goal_id === id);
const catById = id => S.categories.find(c => c.kategori_id === id) || { kategori_id: '', nama: 'Lainnya', ikon: 'bi-bookmark', warna: '#D5F0F7' };
const userById = id => S.users.find(u => u.user_id === id) || { user_id: id, nama: 'Pengguna', avatar: '', warna_profil: '#D5F0F7' };
const partner = () => S.users.find(u => S.me && u.user_id !== S.me.user_id);
const activeCats = () => S.categories.filter(c => c.aktif !== 'Tidak').sort((a, b) => a.urutan - b.urutan);
const goalPct = g => { const t = Number(g.nilai_target) || 0; return t > 0 ? Math.min(100, (Number(g.nilai_saat_ini) || 0) / t * 100) : 0; };
const pctInt = g => Math.floor(goalPct(g) + 1e-9);
const goalColor = g => g.warna || catById(g.kategori_id).warna;
/** Versi tegas dari warna pastel kategori (untuk pil & header), selaras dengan warna menu cepat */
const VIVID = { '#FFE1C7': '#E5793B', '#FBEBB5': '#D9A21B', '#CFF2D6': '#1DB45A', '#D5F0F7': '#2B8FD6', '#F8CFE0': '#D9508A', '#E8D3F5': '#8E4FC7', '#E2F4E8': '#2E9E6B', '#DCE8F6': '#2C7FA8', '#E6E8EE': '#6B6B6B', '#E6E2DB': '#6B6B6B', '#FDDCD8': '#D9534F' };
function vividColor(c) {
  c = String(c || '').toUpperCase(); if (VIVID[c]) return VIVID[c];
  const m = /^#([0-9A-F]{6})$/.exec(c); if (!m) return '#6B6B6B';
  let [r, g, b] = [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16) / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0;
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = Math.round(h * 60 + 360) % 360;
  return d < .04 ? '#6B6B6B' : `hsl(${h} 60% 48%)`;
}
const goalIcon = g => g.ikon || catById(g.kategori_id).ikon;
const canEdit = g => g.jenis === 'Bersama' || (S.me && (g.pemilik_id === S.me.user_id || (S.me.peran === 'Admin' && g.visibilitas === 'Terlihat pasangan')));
const canLog = g => canEdit(g) && g.status !== 'Arsip';
const canDelete = g => g.jenis === 'Bersama' ? isAdmin() : g.pemilik_id === S.me.user_id;
const isAdmin = () => S.me && S.me.peran === 'Admin';
const msOf = id => S.milestones.filter(m => m.goal_id === id).sort((a, b) => a.urutan - b.urutan);
const logsOf = id => S.logs.filter(l => l.goal_id === id).sort((a, b) => (b.tanggal + b.dibuat_pada).localeCompare(a.tanggal + a.dibuat_pada));
const units = () => String(S.settings.satuan_kustom || 'kali,km,kg,buku,jam').split(',').map(s => s.trim()).filter(Boolean);
const PRIO_RANK = { Tinggi: 0, Sedang: 1, Rendah: 2 };

function goalState(g) {
  if (g.status === 'Arsip') return 'archived';
  if (g.status === 'Selesai' || goalPct(g) >= 100) return 'done';
  const t = today();
  if (g.tgl_mulai > t) return 'upcoming';
  if (g.tenggat < t) return 'overdue';
  return 'active';
}
function avatarHtml(u, cls = '') {
  if (u.foto && /^data:image\//.test(u.foto)) return `<span class="avatar has-foto ${cls}" style="--c:${esc(u.warna_profil || '#CFF2D6')}" title="${esc(u.nama)}"><img src="${esc(u.foto)}" alt="${esc(u.nama)}"></span>`;
  return `<span class="avatar ${cls}" style="--c:${esc(u.warna_profil || '#CFF2D6')}" title="${esc(u.nama)}">${avInner(u)}</span>`;
}
function ownerAvatars(g) {
  return g.jenis === 'Bersama' ? `<span class="avatars">${S.users.map(u => avatarHtml(u, 'sm')).join('')}</span>` : avatarHtml(userById(g.pemilik_id), 'sm');
}
function valueText(g) { return g.tipe_target === 'Checklist' ? `${fmtN(g.nilai_saat_ini)}/${fmtN(g.nilai_target)} tugas` : fmtShort(g.nilai_saat_ini, g.satuan); }
function targetText(g) { return g.tipe_target === 'Checklist' ? '' : fmtShort(g.nilai_target, g.satuan); }
function projection(g) {
  const since = addDays(today(), -30);
  let sum;
  if (g.tipe_target === 'Checklist') sum = S.milestones.filter(m => m.goal_id === g.goal_id && m.status === 'Selesai' && (m.tgl_selesai || '') >= since).length;
  else sum = S.logs.filter(l => l.goal_id === g.goal_id && l.tanggal >= since).reduce((s, l) => s + (Number(l.nilai_tambah) || 0), 0);
  const remain = Math.max(0, g.nilai_target - g.nilai_saat_ini);
  if (remain <= 0) return { done: true, rate: sum / 30 };
  const rate = sum / 30;
  if (rate <= 0) return { rate: 0, eta: null };
  return { rate, eta: addDays(today(), Math.ceil(remain / rate)) };
}
function monthlyNeed(g) {
  const remain = Math.max(0, g.nilai_target - g.nilai_saat_ini);
  const days = Math.max(1, dayDiff(today(), g.tenggat));
  return remain / Math.max(1, days / 30.44);
}
function sortGoals(list, by) {
  const s = list.slice();
  if (by === 'progres') s.sort((a, b) => goalPct(b) - goalPct(a));
  else if (by === 'terbaru') s.sort((a, b) => String(b.dibuat_pada).localeCompare(String(a.dibuat_pada)));
  else if (by === 'prioritas') s.sort((a, b) => (PRIO_RANK[a.prioritas] - PRIO_RANK[b.prioritas]) || a.tenggat.localeCompare(b.tenggat));
  else s.sort((a, b) => a.tenggat.localeCompare(b.tenggat));
  return s;
}
function emptyHtml(icon, text, extra = '') { return `<div class="empty"><i class="bi ${icon}"></i><p class="mb-1">${text}</p>${extra}</div>`; }
/** Perayaan yang masih berlaku: goal masih ada & tidak dibatalkan (arsip sebelum 100%),
 *  ambang % masih tercapai, dan milestone-nya masih tercentang. Yang tidak berlaku disembunyikan. */
function achValid(a) {
  const g = goalById(a.goal_id);
  if (!g || (typeof isRek === 'function' && isRek(g))) return false;
  const pct = goalPct(g);
  if (g.status === 'Arsip' && pct < 100) return false;
  const t = /^(\d+)%$/.exec(a.jenis);
  if (t) return pct + 1e-9 >= Number(t[1]);
  if (a.jenis === 'Milestone') {
    const m = /^Milestone "([\s\S]*)" pada "/.exec(String(a.pesan));
    if (!m) return true;
    const ms = msOf(g.goal_id).find(x => x.judul === m[1]);
    return !!ms && ms.status === 'Selesai';
  }
  return true;
}
const liveAch = () => S.achievements.filter(achValid);
function hasAch(goalId, jenis, pesan) { return liveAch().some(a => a.goal_id === goalId && a.jenis === jenis && (!pesan || a.pesan === pesan)); }

/** Cermin logika server: sinkron status milestone & goal. */
function syncStatusLocal(g) {
  const ms = msOf(g.goal_id);
  const newly = [];
  if (g.tipe_target === 'Checklist') {
    g.nilai_target = ms.length;
    g.nilai_saat_ini = ms.filter(m => m.status === 'Selesai').length;
  } else {
    ms.forEach(m => {
      if (!(m.nilai_target > 0)) return;
      if (g.nilai_saat_ini >= m.nilai_target && m.status !== 'Selesai') { m.status = 'Selesai'; m.tgl_selesai = today(); newly.push(m); }
      else if (g.nilai_saat_ini < m.nilai_target && m.status === 'Selesai') { m.status = 'Belum'; m.tgl_selesai = ''; }
    });
  }
  if (g.status !== 'Arsip') g.status = goalPct(g) >= 100 ? 'Selesai' : 'Aktif';
  return newly;
}
/** Buat pencapaian lokal (sementara) & kembalikan yang perlu dirayakan. */
function localCelebrate(g, before, newly) {
  const after = goalPct(g);
  const out = [];
  [25, 50, 75, 100].forEach(t => {
    if (before < t && after >= t && !hasAch(g.goal_id, t + '%')) {
      const a = { ach_id: 'tmp-' + uid(), goal_id: g.goal_id, user_id: S.me.user_id, jenis: t + '%', pesan: t === 100 ? `Goal "${g.judul}" tercapai 100%! 🏆` : `Goal "${g.judul}" sudah ${t}% 🎉`, tanggal: nowIso() };
      S.achievements.push(a);
      out.push(a);
    }
  });
  newly.forEach(m => {
    const pesan = `Milestone "${m.judul}" pada "${g.judul}" selesai ✅`;
    if (!hasAch(g.goal_id, 'Milestone', pesan)) {
      const a = { ach_id: 'tmp-' + uid(), goal_id: g.goal_id, user_id: S.me.user_id, jenis: 'Milestone', pesan, tanggal: nowIso() };
      S.achievements.push(a);
      out.push(a);
    }
  });
  return out;
}
function celebrateList(list, g) {
  if (!list.length) return false;
  const top = list.find(a => a.jenis === '100%') || list.filter(a => /%$/.test(a.jenis)).pop() || list[0];
  const map = { '100%': ['🏆', 'Goal tercapai!'], '75%': ['🚀', '75% tercapai!'], '50%': ['🎯', 'Setengah jalan!'], '25%': ['🎉', '25% tercapai!'], Milestone: ['✅', 'Milestone selesai!'] };
  const [emoji, title] = map[top.jenis] || ['🎉', 'Hore!'];
  let text = top.pesan;
  if (top.jenis === '100%' && g && needsExecDate(g)) text += ' Dana terkumpul — saatnya menetapkan tanggal pelaksanaan 🗓️';
  showCelebration({ emoji, title, text });
  return true;
}

// ============================================================
// KOMPONEN KARTU
// ============================================================
function goalCard(g, o = {}) {
  const st = goalState(g);
  const [lbl, cls] = STATE_LABEL[st];
  const cat = catById(g.kategori_id);
  const color = goalColor(g);
  const pct = goalPct(g);
  const priv = g.jenis === 'Pribadi' && g.visibilitas === 'Privat';
  const corner = priv
    ? `<span class="gc-corner lock" title="Privat"><i class="bi bi-lock"></i></span>`
    : `<span class="gc-corner" style="--c:${esc(color)}"><i class="bi ${esc(goalIcon(g))}"></i></span>`;
  const owner = g.jenis === 'Bersama' ? 'Bersama' : esc(userById(g.pemilik_id).nama);
  const logBtn = canLog(g)
    ? `<button class="icon-btn sm" data-action="${g.tipe_target === 'Checklist' ? 'addTask' : 'logProgress'}" data-id="${g.goal_id}" aria-label="${g.tipe_target === 'Checklist' ? 'Tambah tugas ke' : 'Catat progres'} ${esc(g.judul)}" title="${g.tipe_target === 'Checklist' ? 'Tambah tugas' : 'Catat progres'}"><i class="bi bi-plus-lg"></i></button>` : '';
  return `<article class="gcard tint${o.featured ? ' featured' : ''}" style="--c:${esc(color)}" data-id="${g.goal_id}" aria-label="${esc(g.judul)}">
    ${corner}
    ${o.featured ? '<span class="fx-note" aria-hidden="true"><i class="bi bi-stars"></i></span>' : ''}
    <span class="gc-cat"><i class="bi ${esc(cat.ikon)}"></i>${esc(cat.nama)} · ${owner}</span>
    <h3>${esc(g.judul)}</h3>
    ${g.deskripsi ? `<p class="clamp2">${esc(g.deskripsi)}</p>` : ''}
    <div class="pbar" role="progressbar" aria-valuenow="${Math.floor(pct)}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div>
    <div class="gc-meta"><span><b>${valueText(g)}</b>${targetText(g) ? ' / ' + targetText(g) : ''}</span><span>${pctInt(g)}%</span></div>
    ${cardChecklist(g)}
    <div class="gc-foot">
      <span class="badge-s ${cls}">${lbl}</span>
      <div class="gc-actions">${o.featured ? ownerAvatars(g) : ''}${logBtn}<button class="icon-btn sm dark" data-action="openGoal" data-id="${g.goal_id}" aria-label="Buka detail"><i class="bi bi-arrow-up-right"></i></button></div>
    </div>
  </article>`;
}
/** Daftar tugas langsung di kartu goal Checklist — bisa dicentang tanpa membuka detail */
function cardChecklist(g, max = 6) {
  const ms = msOf(g.goal_id);
  if (!ms.length) return '';
  const checklist = g.tipe_target === 'Checklist';
  const canG = canEdit(g) && g.status !== 'Arsip';
  const canM = m => canG && (checklist || !(Number(m.nilai_target) > 0));   // tahapan bernominal tercentang otomatis
  const shown = ms.slice(0, max);
  return `<ul class="gc-tasks" aria-label="Daftar tugas ${esc(g.judul)}">${shown.map(m => {
    const done = m.status === 'Selesai';
    return `<li><button type="button" class="gc-task ${done ? 'done' : ''}" ${canM(m) ? `data-action="toggleMs" data-id="${m.milestone_id}"` : `disabled title="${Number(m.nilai_target) > 0 ? 'Tercentang otomatis saat nominal tercapai' : 'Hanya pemilik goal yang bisa mencentang'}"`} aria-pressed="${done}" aria-label="${done ? 'Batalkan centang' : 'Centang'} ${esc(m.judul)}">
      <span class="ms-check"><i class="bi bi-check-lg"></i></span><span class="t">${esc(m.judul)}</span>${!checklist && m.nilai_target ? `<span class="v">${fmtShort(m.nilai_target, g.satuan)}</span>` : ''}</button></li>`;
  }).join('')}${ms.length > max ? `<li class="tiny muted ps-1">+${ms.length - max} tugas lagi — buka detail</li>` : ''}</ul>`;
}
function rowItem(g) {
  const [lbl, cls] = STATE_LABEL[goalState(g)];
  return `<button class="row-item" data-action="openGoal" data-id="${g.goal_id}">
    <span class="ic tint" style="--c:${esc(goalColor(g))}"><i class="bi ${esc(goalIcon(g))}"></i></span>
    <span><b>${esc(g.judul)}</b><span class="sub"><span class="badge-s ${cls}" style="padding:2px 8px">${lbl}</span>${valueText(g)} · ${fmtDay(g.tenggat)}</span>
      <span class="pbar sm mt-2"><span style="width:${goalPct(g)}%"></span></span></span>
    <span class="pct">${pctInt(g)}%</span>
  </button>`;
}
function miniList(list, theirs) {
  if (!list.length) return `<p class="muted tiny mb-0">${theirs ? 'Belum ada goal pribadi pasangan yang dibagikan.' : 'Belum ada goal pribadi. <button class="link-btn" data-action="newGoal" data-jenis="Pribadi">Buat sekarang</button>'}</p>`;
  return sortGoals(list, 'tenggat').slice(0, 5).map(g => `
    <button class="mini" data-action="openGoal" data-id="${g.goal_id}">
      <span class="ic tint" style="--c:${esc(goalColor(g))}"><i class="bi ${esc(goalIcon(g))}"></i></span>
      <span><b>${esc(g.judul)}</b><span class="pbar sm"><span style="width:${goalPct(g)}%"></span></span></span>
      <span class="pct">${pctInt(g)}%</span>
    </button>`).join('');
}

window.__GT_PARTS = (window.__GT_PARTS || []).concat('JS1');

/** Render ulang tanpa mengembalikan baris geser (tab/chip/kartu) ke awal; pilihan aktif tetap terlihat. */
function keepRows(root, fn) {
  const sel = '.chips, .tabs, .hscroll, .stats, .jenis-scroll, .text-tabs';
  const r0 = document.querySelector(root);
  const pos = r0 ? [...r0.querySelectorAll(sel)].map(e => e.scrollLeft) : [];
  const y = window.scrollY;
  fn();
  window.scrollTo(0, y);
  const r1 = document.querySelector(root); if (!r1) return;
  [...r1.querySelectorAll(sel)].forEach((e, i) => {
    if (pos[i] !== undefined) e.scrollLeft = pos[i];
    const on = e.querySelector('.on, [aria-selected="true"]');
    if (on) { const a = on.getBoundingClientRect(), b = e.getBoundingClientRect();
      if (a.left < b.left || a.right > b.right) e.scrollBy({ left: (a.left + a.width / 2) - (b.left + b.width / 2), behavior: 'smooth' }); }   // geser horizontal saja, halaman tidak ikut bergulir
  });
}

// ============================================================
// BERANDA: foto keluarga bergerak lebih pelan dari halaman (parallax),
// salam & ayat ikut bergeser lalu memudar. Mati bila "kurangi animasi".
// ============================================================
const HeroFx = {
  reduce: !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches),
  ticking: false,
  frame() {
    HeroFx.ticking = false;
    if (HeroFx.reduce || S.ui.page !== 'dashboard') return;
    const nk = document.querySelector('#page-dashboard .nk-ph');
    if (nk && nk.offsetWidth) { const y = Math.max(0, window.scrollY || 0), im = nk.querySelector('.nk-ph-img'), tx = nk.querySelector('.nk-ph-tx'); if (y < 700) { if (im) im.style.transform = `translate3d(0,${(y * 0.45).toFixed(1)}px,0)`; if (tx) tx.style.opacity = Math.max(0, 1 - y / 260).toFixed(2); } return; }
    const hero = document.querySelector('#page-dashboard .dash-hero'); if (!hero) return;
    const h = hero.offsetHeight || 400, top = hero.getBoundingClientRect().top + window.scrollY;
    const y = Math.max(0, (window.scrollY || 0) - Math.max(0, top - 80));
    if (y > h * 1.5) return;
    const ph = hero.querySelector('.dh-photo'), tx = hero.querySelector('.dh-text');
    if (ph) ph.style.transform = `translate3d(0,${(y * 0.5).toFixed(1)}px,0)`;
    if (tx) { tx.style.transform = `translate3d(0,${(y * 0.3).toFixed(1)}px,0)`; tx.style.opacity = Math.max(0, 1 - y / (h * 0.45)).toFixed(2); }
  }
};
window.addEventListener('scroll', () => { if (!HeroFx.ticking) { HeroFx.ticking = true; requestAnimationFrame(HeroFx.frame); } }, { passive: true });

/** Isi variabel --cv (versi tegas warna pastel --c) pada setiap elemen bergaya --c, agar CSS bisa memakai warna tegas */
(() => {
  const run = root => (root.querySelectorAll ? root : document).querySelectorAll('[style*="--c:"]').forEach(el => {
    const m = /--c:\s*(#[0-9A-Fa-f]{6})/.exec(el.getAttribute('style') || ''); if (!m) return;
    const v = vividColor(m[1]); if (el.style.getPropertyValue('--cv') !== v) el.style.setProperty('--cv', v);
  });
  let q = false;
  const mo = new MutationObserver(() => { if (q) return; q = true; requestAnimationFrame(() => { q = false; run(document); }); });
  const start = () => { run(document); mo.observe(document.body, { childList: true, subtree: true }); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
