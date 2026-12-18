/* GOAL TRACKERS — js/finance.js (5/5): Keuangan — template rencana, tanggal pelaksanaan, investasi (SBN/SR), pinjaman, start aplikasi */

const ASSET_TYPES = ['SBN', 'SR', 'ORI', 'ST', 'SBR', 'Deposito', 'Obligasi', 'USD', 'Lainnya'];
const ASSET_LABEL = { USD: 'USD — Tabungan Dolar' };
/* ── Tabungan dolar: nominal disimpan dalam USD, dinilai ke Rupiah dengan kurs (Settings.kurs_USD) ── */
const isUsd = a => a && a.jenis === 'USD';
/** Waktu kurs dari server (tanggal + "jam HH.mm"), dalam ms */
const kursSrvAt = () => { const s = S.settings || {}; if (!s.kurs_USD_tgl) return 0;
  const m = /(\d{1,2})[.:](\d{2})/.exec(String(s.kurs_USD_jam || '')); return new Date(`${s.kurs_USD_tgl}T${m ? m[1].padStart(2, '0') + ':' + m[2] : '07:00'}:00+08:00`).getTime() || 0; };
/** Kurs yang dipakai: manual → selalu itu; otomatis → yang paling baru antara server & browser */
const kursUsd = () => { const s = S.settings || {}, srv = Number(s.kurs_USD) || 0;
  if (s.kurs_USD_src === 'manual') return srv || 16000;
  const live = S.ui && S.ui.kursLive;
  if (live && (!srv || (S.ui.kursAt || 0) > kursSrvAt())) return live;
  return srv || live || 16000; };
const kursPakaiLive = () => { const s = S.settings || {}; return s.kurs_USD_src !== 'manual' && !!(S.ui && S.ui.kursLive) && (!Number(s.kurs_USD) || (S.ui.kursAt || 0) > kursSrvAt()); };
/** Kurs terkini langsung dari browser (Coinbase), disegarkan tiap 15 menit; nilai rupiah tabungan dolar ikut berubah */
function ensureKurs(force) {
  const s = S.settings || {};
  if (s.kurs_USD_src === 'manual' || ensureKurs.busy) return;
  const c = lsGet('gt_kurs', null), fresh = c && c.t && Date.now() - c.t < 15 * 60000;
  if (c && c.t && (!S.ui.kursAt || c.t > S.ui.kursAt)) { S.ui.kursLive = c.v; S.ui.kursAt = c.t; }
  if (fresh && !force) return;
  ensureKurs.busy = true;
  fetch('https://api.coinbase.com/v2/exchange-rates?currency=USD', { cache: 'no-store' }).then(r => r.json()).then(j => {
    const v = Math.round(Number(j && j.data && j.data.rates && j.data.rates.IDR));
    if (v > 1000 && v < 100000) {
      const before = kursUsd();
      S.ui.kursLive = v; S.ui.kursAt = Date.now(); lsSet('gt_kurs', { t: S.ui.kursAt, v });
      if (kursUsd() !== before && S.ui.page === 'finance') keepScroll(renderFinance); else if (kursUsd() !== before) renderAll();
    }
  }).catch(() => { }).finally(() => { ensureKurs.busy = false; });
}
setInterval(() => { if (document.visibilityState === 'visible' && S.token && ((S.rekening || []).some(g => isUsdRek(g)) || (S.assets || []).some(a => isUsd(a)))) ensureKurs(true); }, 15 * 60000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.token) ensureKurs(); });
const nomRp = a => Number(a.nominal) * (isUsd(a) ? kursUsd() : 1);
const fmtUsd = n => 'US$ ' + Number(n || 0).toLocaleString('id-ID', { maximumFractionDigits: 2 });
const parseUsd = v => { v = String(v || '').replace(/[^\d.,]/g, ''); if (v.includes(',')) v = v.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, ''); return Number(v) || 0; };
const nomText = (a, short) => isUsd(a) ? `${fmtUsd(a.nominal)} <span class="muted tiny">≈ ${fmtShort(nomRp(a), 'Rp')}</span>` : (short ? fmtShort(a.nominal, 'Rp') : fmtVal(a.nominal, 'Rp'));
function kursInfoHtml() {
  const s = S.settings || {}, man = s.kurs_USD_src === 'manual';
  ensureKurs();
  const lv = kursPakaiLive(), at = lv ? new Date(S.ui.kursAt) : null;
  const tgl = lv ? today() : s.kurs_USD_tgl;
  const jam = lv ? ', ' + String(at.getHours()).padStart(2, '0') + '.' + String(at.getMinutes()).padStart(2, '0') : (!man && s.kurs_USD_jam ? ', ' + String(s.kurs_USD_jam).replace(/^jam\s*/, '') : '');
  return `<span class="kurs-pill"><i class="bi bi-currency-dollar"></i> Kurs ${fmtVal(kursUsd(), 'Rp')}/USD <small class="muted">${(s.kurs_USD || S.ui.kursLive) ? (man ? 'manual' : 'otomatis') + (tgl ? ' · ' + fmtDate(tgl) + jam : '') : 'perkiraan'}</small>
    <button type="button" class="link-btn" data-action="kursRefresh" title="Ambil kurs terbaru"><i class="bi bi-arrow-clockwise"></i> Perbarui</button>
    <button type="button" class="link-btn" data-action="kursEdit">Ubah</button></span>`;
}
const LOAN_METODE = ['Tanpa bunga', 'Flat', 'Anuitas'];
const JENJANG = ['TK', 'SD', 'SMP', 'SMA', 'Kuliah'];
const TPL_BASE = {
  liburan: { label: 'Rencana Liburan', emoji: '🏖️', cat: 'cat-liburan', judul: 'Rencana Liburan', hint: 'Target = total dana yang dibutuhkan. Tanggal pelaksanaan ditetapkan setelah dana terkumpul.' },
  darurat: { label: 'Dana Darurat', emoji: '🛟', cat: 'cat-darurat', judul: 'Dana Darurat Keluarga', hint: 'Idealnya 6–12 × pengeluaran bulanan rumah tangga.' },
  sekolah: { label: 'Tabungan Sekolah Anak', emoji: '🎓', cat: 'cat-pendidikan', judul: 'Dana Sekolah Anak', hint: 'Target sudah memperhitungkan kenaikan biaya pendidikan per tahun.' }
};
/** Template aktif = daftar dari Pengaturan (Settings.goal_templates) atau bawaan bila belum diatur.
 *  Template bawaan (liburan/darurat/sekolah) tetap punya kalkulator khusus; template baru memakai id "tp-…". */
let _tplRaw = {}, _tplObj = null;
function tplAll() {
  const raw = S.settings ? S.settings.goal_templates : undefined;
  if (raw === _tplRaw && _tplObj) return _tplObj;
  _tplRaw = raw;
  let arr = null;
  try { arr = raw ? JSON.parse(raw) : null; } catch (e) { arr = null; }
  if (!Array.isArray(arr)) arr = Object.keys(TPL_BASE).map(k => ({ id: k, base: k }));
  const o = {};
  arr.forEach(t => {
    if (!t || !t.id) return;
    const b = t.base && TPL_BASE[t.base];
    o[t.id] = b ? Object.assign({}, b, { tipe: 'Finansial', jenis: 'Bersama' }, clean_(t), { base: t.base })
      : Object.assign({ tipe: 'Finansial', jenis: 'Bersama', target: 0, satuan: '', tugas: [] }, t);
  });
  _tplObj = o;
  return o;
}
const clean_ = t => { const o = {}; ['label', 'judul', 'cat', 'hint', 'ikon', 'warna'].forEach(k => { if (t[k]) o[k] = t[k]; }); return o; };
const tplListRaw = () => Object.keys(tplAll()).map(k => { const t = tplAll()[k];
  return t.base ? { id: k, base: t.base, label: t.label, judul: t.judul, cat: t.cat, hint: t.hint, ikon: t.ikon || '', warna: t.warna || '' }
    : { id: k, label: t.label, judul: t.judul, cat: t.cat, hint: t.hint, ikon: t.ikon || '', warna: t.warna || '', tipe: t.tipe, jenis: t.jenis, target: t.target, satuan: t.satuan, tugas: t.tugas || [] }; });
const TPL = new Proxy({}, {
  get: (_, k) => tplAll()[k],
  has: (_, k) => k in tplAll(),
  ownKeys: () => Reflect.ownKeys(tplAll()),
  getOwnPropertyDescriptor: (_, k) => { const o = tplAll(); return k in o ? { value: o[k], enumerable: true, configurable: true, writable: true } : undefined; }
});

// ── Tanggal: tambah k bulan, tanggal disesuaikan ke hari tertentu ──
function addMonthsDay(iso, k, day) {
  const y = Number(iso.slice(0, 4)), m = Number(iso.slice(5, 7)) - 1 + k, d0 = Number(iso.slice(8, 10));
  const t = new Date(y, m, 1);
  const dim = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
  return t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(Math.min(Number(day) || d0, dim));
}
const parseMeta = s => { try { return s ? JSON.parse(s) : {}; } catch (e) { return {}; } };
const ownerName = id => id ? userById(id).nama : 'Bersama';

// ── Perhitungan investasi ──
function assetInfo(a) {
  const n = Math.max(1, Number(a.tenor_bulan) || 1), t = today();
  const netAsli = Number(a.nominal) * Number(a.kupon_persen) / 100 / 12 * (1 - Number(a.pajak_persen || 0) / 100);
  const net = Math.round(isUsd(a) ? netAsli * kursUsd() : netAsli);
  let k = 0;
  for (let i = 1; i <= n; i++) { if (addMonthsDay(a.tgl_mulai, i, a.tgl_kupon) <= t) k = i; else break; }
  const maturity = addMonthsDay(a.tgl_mulai, n, a.tgl_kupon);
  const next = k < n ? addMonthsDay(a.tgl_mulai, k + 1, a.tgl_kupon) : null;
  const posted = S.assetIncome.filter(x => x.aset_id === a.aset_id).reduce((s, x) => s + Number(x.jumlah), 0);
  return { n, k, left: n - k, net, maturity, next, posted, received: k * net, pct: k / n * 100, done: k >= n || a.status !== 'Aktif' };
}
// ── Utang / Piutang: penanda disimpan di awal catatan "[piutang]" (tanpa ubah backend) ──
const isPiutang = l => /^\[piutang(:bebas)?\]/i.test(String((l && l.catatan) || ''));
/** Piutang "cicilan tidak tentu": tanpa tenor; sisa = pokok − pembayaran yang dicatat masuk ke rekening */
const isBebas = l => /^\[piutang:bebas\]/i.test(String((l && l.catatan) || ''));
const loanNote = l => String((l && l.catatan) || '').replace(/^\[piutang(:bebas)?\]\s*/i, '').replace(/\[b:[^\]]*\]\s*/, '');
/** Pembayaran piutang yang tidak masuk rekening disimpan ringkas di catatan: [b:YYMMDD:jumlah36,...] */
const PL_D0 = Date.UTC(2000, 0, 1);
const plD2s = d => /^\d{6}$/.test(d) ? '20' + d.slice(0, 2) + '-' + d.slice(2, 4) + '-' + d.slice(4, 6) : new Date(PL_D0 + parseInt(d, 36) * 864e5).toISOString().slice(0, 10);
const plS2d = t => Math.round((Date.parse(t + 'T00:00:00Z') - PL_D0) / 864e5).toString(36);
const plCatGet = l => { const m = /\[b:([^\]]*)\]/.exec(String((l && l.catatan) || '')); return m && m[1] ? m[1].split(',').filter(Boolean).map(x => { const [d, v] = x.split(':'); return { tanggal: plD2s(d), nilai_tambah: parseInt(v, 36) || 0 }; }) : []; };
const plCatStr = arr => arr.length ? '[b:' + arr.map(x => plS2d(x.tanggal) + ':' + Math.round(x.nilai_tambah).toString(36)).join(',') + '] ' : '';
const plCatSet = (l, arr) => { l.catatan = ('[piutang:bebas] ' + plCatStr(arr) + loanNote(l)).trim(); };
const PL_RE = n => new RegExp('^Terima piutang ' + String(n || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '( · |$)');
const piutangBayar = l => { const re = PL_RE(l.nama);
  return S.logs.filter(x => re.test(String(x.catatan || '')) && Number(x.nilai_tambah) > 0)
    .concat(plCatGet(l).map((x, i) => Object.assign(x, { cat: i, goal_id: '', catatan: '' })))
    .concat((S.loanPays || []).filter(x => x.pinjaman_id === l.pinjaman_id).map(x => ({ pay: x.bayar_id, tanggal: String(x.tanggal).slice(0, 10), nilai_tambah: Number(x.jumlah) || 0, note: x.catatan || '', goal_id: '' })))
    .sort((a, b) => String(b.tanggal).localeCompare(String(a.tanggal))); };
const utangList = () => S.loans.filter(l => !isPiutang(l));
const piutangList = () => S.loans.filter(isPiutang);
// ── Perhitungan pinjaman ──
function loanCalc(pokok, bunga, n, metode) {
  const P = Number(pokok) || 0, r = (Number(bunga) || 0) / 100 / 12;
  n = Math.max(1, Number(n) || 1);
  if (metode === 'Anuitas' && r > 0) return Math.round(P * r / (1 - Math.pow(1 + r, -n)));
  if (metode === 'Flat') return Math.round(P / n + P * (Number(bunga) || 0) / 100 / 12);
  return Math.round(P / n);
}
function loanInfo(l) {
  if (isBebas(l)) {
    const pays = piutangBayar(l), paid = pays.reduce((t, x) => t + Number(x.nilai_tambah), 0), P = Number(l.pokok) || 0, sisa = Math.max(0, P - paid);
    const done = l.status === 'Lunas' || (P > 0 && sisa <= 0);
    return { bebas: true, pays, paid, n: pays.length, k: pays.length, left: 0, c: 0, sisaPokok: done ? 0 : sisa, sisaBayar: done ? 0 : sisa, pct: done ? 100 : P ? paid / P * 100 : 0, done, lunas: pays[0] ? pays[0].tanggal : '', next: null };
  }
  const n = Math.max(1, Number(l.tenor_bulan) || 1), t = today();
  const c = Number(l.cicilan) || loanCalc(l.pokok, l.bunga_persen, n, l.metode);
  let k = 0;
  for (let i = 0; i < n; i++) { if (addMonthsDay(l.tgl_mulai, i, l.tgl_potong) <= t) k = i + 1; else break; }
  if (l.status === 'Lunas') k = n;
  const P = Number(l.pokok), r = (Number(l.bunga_persen) || 0) / 100 / 12;
  let sisaPokok = l.metode === 'Anuitas' && r > 0 ? P * Math.pow(1 + r, k) - c * (Math.pow(1 + r, k) - 1) / r : P - P / n * k;
  sisaPokok = Math.max(0, Math.round(sisaPokok));
  return {
    n, k, left: n - k, c, sisaPokok, sisaBayar: (n - k) * c, pct: k / n * 100, done: k >= n,
    lunas: addMonthsDay(l.tgl_mulai, n - 1, l.tgl_potong), next: k < n ? addMonthsDay(l.tgl_mulai, k, l.tgl_potong) : null
  };
}

// ============================================================
// TEMPLATE RENCANA (form goal)
// ============================================================
function needsExecDate(g) {
  return g.tipe_target === 'Finansial' && g.template !== 'darurat' && g.template !== 'sekolah' && !isRek(g);
}
function tplChipsHtml(cur) {
  return `<div class="field"><span>Mulai dari template <small>(opsional)</small></span><div class="chips chips-wrap">
    ${Object.keys(TPL).map(k => `<button type="button" class="chip-btn cat-chip ${cur === k ? 'on' : ''}" data-action="tplPick" data-tpl="${k}">${tplIc(k)}${TPL[k].label}</button>`).join('')}
    <button type="button" class="chip-btn cat-chip ${!cur ? 'on' : ''}" data-action="tplPick" data-tpl=""><span class="cat-ic" style="--c:#ECECEA"><i class="bi bi-pencil"></i></span>Kustom</button></div></div>`;
}
/** Ikon bulat berwarna (gaya Pinterest) untuk template, mengikuti kategori */
function tplIc(k, cls = 'cat-ic') {
  const t = TPL[k] || {}, c = (S.categories || []).find(x => x.kategori_id === t.cat) || {};
  const ic = t.ikon || c.ikon || { liburan: 'bi-airplane', darurat: 'bi-shield-check', sekolah: 'bi-mortarboard' }[k] || 'bi-bookmark-star';
  return `<span class="${cls}" style="--c:${esc(t.warna || c.warna || '#D5F0F7')}"><i class="bi ${esc(ic)}"></i></span>`;
}
function tplBoxHtml(tpl, m) {
  if (!TPL[tpl]) return '';
  const box = inner => `<div class="card mb-3" style="box-shadow:none;background:var(--soft)"><p class="tiny ${inner ? 'mb-2' : 'mb-0'}"><i class="bi bi-lightbulb"></i> ${esc(TPL[tpl].hint || '')}</p>${inner}</div>`;
  if (tpl === 'liburan') {
    return box(`<label class="field mb-0"><span>Tujuan / destinasi</span><input name="tpl_tujuan" maxlength="60" value="${esc(m.tujuan || '')}" placeholder="mis. Batu, Malang"></label>`);
  }
  if (tpl === 'darurat') {
    return box(`<div class="grid-2">
      <label class="field"><span>Pengeluaran per bulan (Rp)</span><input name="tpl_pengeluaran" inputmode="numeric" data-money data-input="tplCalc" value="${m.pengeluaran ? fmtN(m.pengeluaran) : ''}" placeholder="8.000.000"></label>
      <label class="field"><span>Berapa bulan?</span><select name="tpl_bulan" data-change="tplCalc">${[3, 6, 9, 12].map(b => `<option value="${b}" ${Number(m.bulan || 6) === b ? 'selected' : ''}>${b} bulan</option>`).join('')}</select></label>
    </div><p class="tiny mb-0 fw-bold" id="tplResult"></p>`);
  }
  if (tpl !== 'sekolah') return TPL[tpl].hint ? box('') : '';
  const y = new Date().getFullYear();
  return box(`<div class="grid-2">
      <label class="field"><span>Nama anak</span><input name="tpl_anak" maxlength="40" value="${esc(m.anak || '')}" placeholder="mis. Aisyah"></label>
      <label class="field"><span>Jenjang</span><select name="tpl_jenjang">${JENJANG.map(j => `<option ${m.jenjang === j ? 'selected' : ''}>${j}</option>`).join('')}</select></label>
      <label class="field"><span>Tahun masuk</span><input name="tpl_tahun" type="number" min="${y}" max="${y + 25}" data-input="tplCalc" value="${esc(m.tahun || y + 3)}"></label>
      <label class="field"><span>Kenaikan biaya/thn (%)</span><input name="tpl_inflasi" inputmode="decimal" data-input="tplCalc" value="${esc(m.inflasi === undefined ? 10 : m.inflasi)}"></label>
    </div>
    <label class="field"><span>Biaya masuk saat ini (Rp)</span><input name="tpl_biaya" inputmode="numeric" data-money data-input="tplCalc" value="${m.biaya ? fmtN(m.biaya) : ''}" placeholder="25.000.000"></label>
    <p class="tiny mb-0 fw-bold" id="tplResult"></p>`);
}
function tplPick(tpl) {
  const f = $('#sheet form[data-form=goal]');
  if (!f) return;
  f.template.value = tpl;
  $$('[data-action=tplPick]', f).forEach(b => b.classList.toggle('on', b.dataset.tpl === tpl));
  $('#tplBox').innerHTML = tplBoxHtml(tpl, {});
  const T = TPL[tpl];
  if (!T) return;
  const tr = f.querySelector(`input[name=tipe_target][value=${T.tipe || 'Finansial'}]`);
  if (tr) { tr.checked = true; goalFormTipeChanged(f); }
  const jb = f.querySelector(`input[name=jenis][value=${T.jenis === 'Pribadi' ? 'Pribadi' : 'Bersama'}]`);
  if (jb && !jb.disabled) { jb.checked = true; $('#visField').hidden = jb.value === 'Bersama'; }
  if ([...f.kategori_id.options].some(o => o.value === T.cat)) f.kategori_id.value = T.cat;
  if (T.judul && (!f.judul.value || Object.keys(TPL).some(k => TPL[k].judul === f.judul.value))) f.judul.value = T.judul;
  if (!T.base) {
    if (T.target && T.tipe !== 'Checklist') f.nilai_target.value = fmtN(T.target);
    if (T.satuan && f.satuan && T.tipe !== 'Finansial' && T.tipe !== 'Checklist') f.satuan.value = T.satuan;
    if (T.tugas && T.tugas.length) $('#msList').innerHTML = T.tugas.map(m => msRow({ judul: m.judul, nilai_target: m.nilai || '' }, T.tipe !== 'Checklist')).join('');
  }
  recalcTpl(f);
}
function recalcTpl(f) {
  const t = f.template.value, r = $('#tplResult');
  if (!r) return;
  if (t === 'darurat') {
    const p = parseNum(f.tpl_pengeluaran.value, true), b = Number(f.tpl_bulan.value) || 6;
    if (p > 0) { f.nilai_target.value = fmtN(p * b); r.textContent = `Target = ${b} × ${fmtVal(p, 'Rp')} = ${fmtVal(p * b, 'Rp')}`; }
    else r.textContent = 'Isi pengeluaran bulanan untuk menghitung target.';
  }
  if (t === 'sekolah') {
    const now = new Date().getFullYear();
    const thn = parseInt(f.tpl_tahun.value, 10) || now;
    const biaya = parseNum(f.tpl_biaya.value, true), inf = parseNum(f.tpl_inflasi.value) || 0;
    const yrs = Math.max(0, thn - now);
    if (thn >= now) f.tenggat.value = thn + '-07-01';
    if (biaya > 0) {
      const target = Math.ceil(biaya * Math.pow(1 + inf / 100, yrs) / 100000) * 100000;
      f.nilai_target.value = fmtN(target);
      r.textContent = `Kebutuhan tahun ${thn}: ${fmtVal(target, 'Rp')} (${yrs} tahun lagi, naik ${inf}%/thn)`;
    } else r.textContent = 'Isi biaya masuk saat ini untuk menghitung target.';
  }
}
function tplMetaFromForm(f) {
  const raw = tplMetaFromForm0_(f), ex = goalById(f.goal_id && f.goal_id.value);
  if (ex && isRek(ex)) return raw;
  let m = {}; try { m = JSON.parse(raw || '{}') || {}; } catch (e) { m = {}; }
  const r = f.rek_tujuan && f.tipe_target && f.tipe_target.value === 'Finansial' ? f.rek_tujuan.value : '';
  if (r) m.rek = r; else delete m.rek;
  if (ex) { const old = parseMeta(ex.meta); ['itin', 'prep'].forEach(k => { if (old[k]) m[k] = old[k]; }); }   // itinerary & persiapan tidak hilang saat goal diedit
  return Object.keys(m).length ? JSON.stringify(m) : '';
}
/** Rekening tujuan setoran sebuah target tabungan (meta.rek), bila masih ada */
const rekTujuan = g => { const id = parseMeta(g && g.meta).rek; const r = id && (S.rekening || []).find(x => x.goal_id === id && x.status !== 'Arsip'); return r && !isUsdRek(r) ? r : null; };
function rekFieldHtml(d) {
  const list = (typeof rekList === 'function' ? rekList() : []).filter(r => !isUsdRek(r));
  if (!list.length || (d.goal_id && isRek(d))) return '';
  const cur = parseMeta(d.meta).rek || '';
  return `<label class="field" id="rekField" ${d.tipe_target === 'Finansial' ? '' : 'hidden'}><span>Setoran masuk ke rekening <small>(opsional)</small></span>
    <select name="rek_tujuan"><option value="">— tidak dihubungkan —</option>${list.map(r => `<option value="${r.goal_id}" ${r.goal_id === cur ? 'selected' : ''}>${esc(r.judul)} · ${esc(rekJenis(r))}</option>`).join('')}</select>
    <small class="muted">Setiap setor/tarik di target ini otomatis menambah/mengurangi saldo rekening tersebut.</small></label>`;
}
/** Catatan rekening yang berasal dari setoran target g (dikenali dari keterangannya) */
const mirrorLogs_ = (g, r) => { const j = String(g.judul || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return S.logs.filter(l => l.goal_id === r.goal_id && new RegExp('^(Setoran|Penarikan|Pembatalan) ' + j + '( · |$)').test(String(l.catatan || ''))); };
const mirrorNet_ = (g, r) => mirrorLogs_(g, r).reduce((s, l) => s + Number(l.nilai_tambah || 0), 0);
/** Target dihapus / dibatalkan → setoran yang ikut masuk ke rekening ditarik kembali (dicatat sebagai Pembatalan) */
function batalkanMirror_(g) {
  const r = g && !isRek(g) && rekTujuan(g); if (!r) return;
  const net = mirrorNet_(g, r); if (!net) return;
  const log = { log_id: uid(), goal_id: r.goal_id, tanggal: today(), user_id: S.me.user_id, nilai_tambah: -net,
    catatan: `Pembatalan ${g.judul}`.slice(0, 300), foto_url: '', dibuat_pada: nowIso() };
  S.logs.push(log);
  r.nilai_saat_ini = Math.max(0, Number(r.nilai_saat_ini) - net); r.diubah_pada = nowIso();
  Outbox.push('addProgress', [{ log_id: log.log_id, goal_id: r.goal_id, nilai_tambah: -net, catatan: log.catatan, tanggal: log.tanggal }, null]);
  setTimeout(() => toast(`Saldo ${r.judul} ${net > 0 ? 'dikurangi' : 'ditambah'} ${fmtVal(Math.abs(net), 'Rp')}`), 900);
}
/** Target dipulihkan dari arsip → saldonya masuk lagi ke rekening */
function pulihkanMirror_(g) {
  const r = g && !isRek(g) && rekTujuan(g); if (!r || mirrorNet_(g, r)) return;
  const n = Number(g.nilai_saat_ini) || 0; if (n > 0) mirrorKeRekening_(g, n, today(), 'dipulihkan');
}
/** Pasangan sebuah catatan: setoran target ↔ catatan rekening yang dibuat bersamanya */
function logPair_(l) {
  if (!l) return null;
  const id = String(l.log_id);
  if (id.startsWith('rk-')) return S.logs.find(x => x.log_id === id.slice(3)) || null;
  const m = S.logs.find(x => x.log_id === 'rk-' + id); if (m) return m;
  // Catatan lama (sebelum dipasangkan): cocokkan dari keterangan, jumlah & tanggal
  const g = goalById(l.goal_id); if (!g) return null;
  const same = x => x.log_id !== l.log_id && x.user_id === l.user_id && Number(x.nilai_tambah) === Number(l.nilai_tambah) && x.tanggal === l.tanggal;
  if (isRek(g)) {
    const mt = /^(Setoran|Penarikan) (.+?)(?: · .*)?$/.exec(String(l.catatan || '')); if (!mt) return null;
    const src = S.goals.find(x => !isRek(x) && x.judul === mt[2] && parseMeta(x.meta).rek === g.goal_id);
    return src ? S.logs.find(x => x.goal_id === src.goal_id && same(x)) || null : null;
  }
  const r = rekTujuan(g); if (!r) return null;
  return mirrorLogs_(g, r).find(x => same(x) && !/^Pembatalan /.test(x.catatan || '')) || null;
}
/** Hapus satu catatan progres (beserta pasangannya di rekening / target) — saldo keduanya ikut turun */
function hapusLogBerpasangan_(id) {
  const l = S.logs.find(x => x.log_id === id); if (!l) return null;
  const p = logPair_(l), ls = [l].concat(p && p.user_id === S.me.user_id ? [p] : []);
  ls.forEach(x => {
    S.logs = S.logs.filter(y => y.log_id !== x.log_id);
    const g = goalById(x.goal_id);
    if (g) { g.nilai_saat_ini = Math.max(0, Number(g.nilai_saat_ini) - Number(x.nilai_tambah)); g.diubah_pada = nowIso(); if (!isRek(g)) syncStatusLocal(g); }
    Outbox.push('deleteProgress', [x.log_id]);
  });
  saveSnapshot(); renderAll();
  const o = ls[1] && goalById(ls[1].goal_id);
  toast(o ? `Catatan dihapus — saldo ${o.judul} ikut disesuaikan` : 'Catatan dihapus');
  return l;
}
/** Setor/tarik di target tabungan → ikut dicatat di rekening tujuannya */
function mirrorKeRekening_(g, n, tanggal, catatan, srcId) {
  if (!g || isRek(g)) return;
  const r = rekTujuan(g); if (!r) return;
  const log = { log_id: srcId ? 'rk-' + srcId : uid(), goal_id: r.goal_id, tanggal: tanggal || today(), user_id: S.me.user_id, nilai_tambah: n,
    catatan: `${n > 0 ? 'Setoran' : 'Penarikan'} ${g.judul}${catatan ? ' · ' + catatan : ''}`.slice(0, 300), foto_url: '', dibuat_pada: nowIso() };
  S.logs.push(log);
  r.nilai_saat_ini = Math.max(0, Number(r.nilai_saat_ini) + n); r.diubah_pada = nowIso();
  saveSnapshot(); renderAll();
  Outbox.push('addProgress', [{ log_id: log.log_id, goal_id: r.goal_id, nilai_tambah: n, catatan: log.catatan, tanggal: log.tanggal }, null]);
  toast(`${n > 0 ? '+' : ''}${fmtVal(n, 'Rp')} juga masuk ke ${r.judul}`);
}
function tplMetaFromForm0_(f) {
  const ex = goalById(f.goal_id && f.goal_id.value);
  if (ex && isRek(ex)) return ex.meta;            // Tabungan Utama: pertahankan penanda
  const t = f.template.value;
  if (t === 'liburan') return JSON.stringify({ tujuan: f.tpl_tujuan.value.trim() });
  if (t === 'darurat') return JSON.stringify({ pengeluaran: parseNum(f.tpl_pengeluaran.value, true), bulan: Number(f.tpl_bulan.value) || 6 });
  if (t === 'sekolah') return JSON.stringify({ anak: f.tpl_anak.value.trim(), jenjang: f.tpl_jenjang.value, tahun: parseInt(f.tpl_tahun.value, 10) || '', biaya: parseNum(f.tpl_biaya.value, true), inflasi: parseNum(f.tpl_inflasi.value) });
  return '';
}

// ============================================================
// KARTU TAMBAHAN DI DETAIL GOAL & AGENDA
// ============================================================
function extraDetailCards(g) {
  let out = '';
  const m = parseMeta(g.meta);
  if (g.template === 'darurat' && m.pengeluaran) {
    const cover = Number(g.nilai_saat_ini) / m.pengeluaran;
    out += `<div class="card tint" style="--c:#CFF2D6"><h3><span class="hd-t"><i class="bi bi-life-preserver hd-ic"></i>Dana Darurat</span></h3>
      <p class="mb-2">Target ${m.bulan} × pengeluaran ${fmtShort(m.pengeluaran, 'Rp')}/bln.</p>
      <div class="kv"><div><small>Saat ini cukup untuk</small><b>${fmtN(Math.floor(cover * 10) / 10)} bulan</b></div><div><small>Target</small><b>${m.bulan} bulan</b></div></div></div>`;
  }
  if (g.template === 'sekolah' && m.biaya) {
    out += `<div class="card tint" style="--c:#D5F0F7"><h3><span class="hd-t"><i class="bi bi-mortarboard hd-ic"></i>Sekolah ${esc(m.anak || 'Anak')}</span></h3>
      <p class="mb-2">Masuk ${esc(m.jenjang || '')} tahun ${esc(m.tahun)}. Biaya saat ini ${fmtShort(m.biaya, 'Rp')}, asumsi naik ${esc(m.inflasi)}%/thn.</p>
      <div class="kv"><div><small>Perlu disisihkan</small><b>${fmtShort(Math.ceil(monthlyNeed(g)), 'Rp')}/bln</b></div><div><small>Sisa waktu</small><b>${Math.max(0, dayDiff(today(), g.tenggat))} hari</b></div></div></div>`;
  }
  if (needsExecDate(g)) {
    const done = goalState(g) === 'done';
    const tujuan = m.tujuan ? ' ke ' + esc(m.tujuan) : '';
    if (g.tgl_pelaksanaan) {
      const h = dayDiff(today(), g.tgl_pelaksanaan);
      out += `<div class="card hc"><h3 class="d-flex align-items-center justify-content-between gap-2"><span class="hd-t"><i class="bi bi-calendar-event hd-ic"></i>Pelaksanaan${tujuan}</span>${canEdit(g) ? cardMenuBtn(`<button data-action="execDate" data-id="${g.goal_id}"><i class="bi bi-calendar-event"></i> Ubah tanggal</button>`, 'Pelaksanaan') : ''}</h3>
        <p class="mb-0 exec-when"><b>${fmtLong(g.tgl_pelaksanaan)}</b><br><span class="muted">${h > 0 ? 'H-' + h : h === 0 ? 'Hari ini!' : 'Sudah terlaksana ' + (-h) + ' hari lalu'}</span></p></div>`;
    } else if (done) {
      out += `<div class="card tint" style="--c:#CFF2D6"><h3><span class="hd-t"><i class="bi bi-stars hd-ic"></i>Dana terkumpul!</span></h3><p class="mb-3">Saatnya menetapkan tanggal pelaksanaan${tujuan}.</p>
        ${canEdit(g) ? `<button class="btn btn-dark btn-sm" data-action="execDate" data-id="${g.goal_id}"><i class="bi bi-calendar-plus"></i> Tetapkan tanggal</button>` : ''}</div>`;
    } else {
      out += `<div class="card hc"><h3><span class="hd-t"><i class="bi bi-calendar-event hd-ic"></i>Tanggal Pelaksanaan</span></h3><p class="muted tiny mb-2">Ditetapkan setelah dana terkumpul. Sisa ${fmtShort(Math.max(0, g.nilai_target - g.nilai_saat_ini), 'Rp')} lagi.</p>
        ${canEdit(g) ? `<button class="link-btn p-0" style="min-height:0" data-action="execDate" data-id="${g.goal_id}">Tetapkan sekarang saja</button>` : ''}</div>`;
    }
  }
  out += pengeluaranCardHtml(g);
  return out;
}
function financeAgendaHtml() {
  const t = today(), ev = [];
  S.goals.forEach(g => {
    if (g.tgl_pelaksanaan && g.tgl_pelaksanaan >= t && dayDiff(t, g.tgl_pelaksanaan) <= 60) {
      ev.push({ ph: goalPhoto(g), d: g.tgl_pelaksanaan, c: goalColor(g), head: '<i class="bi bi-calendar-event ag-ic"></i> Pelaksanaan', body: g.judul, foot: 'H-' + dayDiff(t, g.tgl_pelaksanaan), act: `data-action="openGoal" data-id="${g.goal_id}"` });
    }
  });
  S.assets.filter(a => a.status === 'Aktif').forEach(a => {
    const i = assetInfo(a);
    if (i.next && dayDiff(t, i.next) <= 10) ev.push({ ph: INV_PH[a.jenis], d: i.next, c: '#CFF2D6', head: '<i class="bi bi-cash-coin ag-ic"></i> Kupon masuk', body: a.nama + ' · ' + fmtShort(i.net, 'Rp'), foot: dayDiff(t, i.next) ? 'Sisa ' + dayDiff(t, i.next) + ' hari' : 'Hari ini', act: 'data-action="nav" data-page="finance" data-fintab="investasi"' });
    if (dayDiff(t, i.maturity) >= 0 && dayDiff(t, i.maturity) <= 60) ev.push({ ph: INV_PH[a.jenis], d: i.maturity, c: '#FBEBB5', head: '<i class="bi bi-bank ag-ic"></i> Jatuh tempo', body: a.nama + ' · pokok ' + (isUsd(a) ? fmtUsd(a.nominal) : fmtShort(a.nominal, 'Rp')) + ' kembali', foot: 'Sisa ' + dayDiff(t, i.maturity) + ' hari', act: 'data-action="nav" data-page="finance" data-fintab="investasi"' });
  });
  S.loans.filter(l => l.status !== 'Lunas').forEach(l => {
    const i = loanInfo(l), pi = isPiutang(l);
    if (i.next && dayDiff(t, i.next) <= 10) ev.push({ d: i.next, c: pi ? '#CFF2D6' : '#E8D3F5', head: pi ? '<i class="bi bi-cash-coin ag-ic"></i> Terima cicilan piutang' : '<i class="bi bi-credit-card ag-ic"></i> Potong cicilan', body: l.nama + ' · ke-' + (i.k + 1) + '/' + i.n + ' · ' + fmtShort(i.c, 'Rp'), foot: dayDiff(t, i.next) ? 'Sisa ' + dayDiff(t, i.next) + ' hari' : 'Hari ini', act: 'data-action="nav" data-page="finance" data-fintab="pinjaman"' });
  });
  return ev.sort((a, b) => a.d.localeCompare(b.d)).slice(0, 4).map(e => `<div class="ev tint sl-card" style="--c:${esc(e.c)}">${e.ph ? `<img class="sl-ph${/inv-/.test(e.ph) ? ' sl-logo' : ''}" src="${e.ph}" alt="" loading="lazy" decoding="async">` : ''}
    <div class="ev-head"><span>${e.head}</span><span class="date">${fmtDay(e.d)}</span></div>
    <div class="ev-body">${esc(e.body)}</div>
    <button class="ev-foot w-100" ${e.act}><i class="bi bi-clock"></i> ${esc(e.foot)}</button></div>`).join('');
}
function finExtraHtml() {
  const act = S.assets.filter(a => a.status === 'Aktif');
  const loans = utangList().filter(l => l.status !== 'Lunas' && !loanInfo(l).done);
  const rk = rekList().filter(g => ['RDPU', 'RDPT', 'Dolar'].includes(rekJenis(g)));
  const rdpu = rk.filter(g => ['RDPU', 'RDPT'].includes(rekJenis(g))).reduce((s, g) => s + rekRp(g), 0);
  const usd = rk.filter(isUsdRek).reduce((s, g) => s + rekUsd(g), 0), usdRp = rk.filter(isUsdRek).reduce((s, g) => s + rekRp(g), 0);
  const rkRow = rk.length ? `<div class="fin-row tiny"><span class="muted">Rekening</span><strong>± ${fmtVal(rdpu + usdRp, 'Rp')}</strong></div>` : '';
  const dd = (S.goals || []).filter(g => g.tipe_target === 'Finansial' && g.status !== 'Arsip' && !isRek(g) && (g.template === 'darurat' || g.kategori_id === 'cat-darurat' || /darurat/i.test(g.judul || '')));
  const ddSisa = dd.reduce((s, g) => s + anggaranInfo(g).sisa, 0), ddTarget = dd.reduce((s, g) => s + (Number(g.nilai_target) || 0), 0);
  const ddRow = dd.length ? `<div class="fin-row tiny"><span class="muted">Dana darurat</span><strong>${fmtVal(ddSisa, 'Rp')}${ddTarget ? ` <span class="muted fw-normal">dari ${fmtShort(ddTarget, 'Rp')}</span>` : ''}</strong></div>` : '';
  const hx = ddRow + rkRow + hartaExtraHtml();
  if (!act.length && !loans.length) return hx;
  return `${act.length ? `<div class="fin-row tiny"><span class="muted">Investasi aktif</span><strong>${fmtShort(act.reduce((s, a) => s + nomRp(a), 0), 'Rp')} · kupon ${fmtShort(act.reduce((s, a) => s + assetInfo(a).net, 0), 'Rp')}/bln</strong></div>` : ''}
    ${loans.length ? `<div class="fin-row tiny"><span class="muted">Sisa cicilan</span><strong>${fmtShort(loans.reduce((s, l) => s + loanInfo(l).sisaBayar, 0), 'Rp')}</strong></div>` : ''}${hx}`;
}

// ============================================================
// HALAMAN: PUSAT FINANSIAL (Tabungan & Rencana | Investasi | Pinjaman)
// ============================================================
function renderFinance() {
  const _hs = document.querySelector('#page-finance .harta-scroll'), _hp = _hs ? [_hs.scrollTop, _hs.scrollLeft, S.ui.hartaJenis] : null;
  if (!S.ui.finTab || S.ui.finTab === 'tabungan') S.ui.finTab = 'rekening';  // Tabungan & Rencana kini di halaman Goals
  const tab = S.ui.finTab;
  const f = finSummary();
  const act = S.assets.filter(a => a.status === 'Aktif');
  const invest = act.reduce((s, a) => s + nomRp(a), 0);
  const kupon = act.reduce((s, a) => s + assetInfo(a).net, 0);
  const runLoans = utangList().filter(l => l.status !== 'Lunas' && !loanInfo(l).done);
  const sisaPinjam = runLoans.reduce((s, l) => s + loanInfo(l).sisaBayar, 0);
  const cicilan = runLoans.reduce((s, l) => s + loanInfo(l).c, 0);
  const tabs = [['rekening', 'Rekening', rekList().length, 'bi-bank', '#E2F4E8'], ['investasi', 'Investasi', S.assets.length, 'bi-graph-up-arrow', '#D5F0F7'],
    ['pinjaman', 'Pinjaman', S.loans.length, 'bi-credit-card', '#E8D3F5'], ['harta', 'Harta', hartaOwned().length, 'bi-gem', '#FBEBB5']]
    .map(([k, l, n, ic, c]) => `<button role="tab" aria-selected="${tab === k}" class="${tab === k ? 'on' : ''}" style="--tc:${c}" data-action="finTab" data-tab="${k}"><span class="tab-ic"><i class="bi ${ic}"></i></span>${l}<span class="n">${n}</span></button>`).join('');
  let body = '';
  if (tab === 'tabungan') body = finSavingsHtml(f);
  else if (tab === 'rekening') body = finRekHtml();
  else if (tab === 'investasi') body = finAssetsHtml();
  else if (tab === 'harta') body = finHartaHtml();
  else body = finLoansHtml();
  const hs = hartaSummary(hartaOwned());
  const hartaTotal = Object.keys(hs).reduce((s, k) => s + hs[k].nilai, 0);
  const hartaSub = ['Emas', 'Tanah'].filter(k => hs[k]).map(k => qtyText(hs[k].qty)).join(' · ');
  if (tab === 'harta' && S.ui.hartaOpen && S.ui.hartaItem) { const hi = (S.harta || []).find(x => x.harta_id === S.ui.hartaItem); if (hi) { $('#page-finance').innerHTML = `<div class="nkd ln-detail hr-page" style="--hc:${(HARTA[hi.jenis] || HARTA.Lainnya).c};--hv:${vividColor((HARTA[hi.jenis] || HARTA.Lainnya).c)}">${hartaItemHtml(hi)}</div>`; return; } S.ui.hartaItem = null; }
  if (tab === 'harta' && S.ui.hartaOpen && S.ui.hartaView !== 'tabel' && typeof hartaRincianHtml === 'function') { const own = hartaOwned(), sm = hartaSummary(own), kk = S.ui.hartaJenis; $('#page-finance').innerHTML = `<div class="nkd ln-detail hr-page" style="--hc:${(HARTA[kk] || HARTA.Lainnya).c};--hv:${vividColor((HARTA[kk] || HARTA.Lainnya).c)}">${hartaRincianHtml(kk, own.filter(h => h.jenis === kk), sm[kk])}</div>`; return; }
  if (tab === 'rekening' && S.ui.rekOpen && goalById(S.ui.rekOpen)) { $('#page-finance').innerHTML = rekDetailHtml(goalById(S.ui.rekOpen)); return; }
  S.ui.rekOpen = null;
  if (tab === 'investasi' && S.ui.assetOpen && S.assets.find(x => x.aset_id === S.ui.assetOpen)) { $('#page-finance').innerHTML = assetDetailHtml(S.assets.find(x => x.aset_id === S.ui.assetOpen)); return; }
  S.ui.assetOpen = null;
  if (tab === 'pinjaman' && S.ui.loanOpen && S.loans.find(x => x.pinjaman_id === S.ui.loanOpen)) { $('#page-finance').innerHTML = loanDetailHtml(S.loans.find(x => x.pinjaman_id === S.ui.loanOpen)); return; }
  S.ui.loanOpen = null;
  $('#page-finance').innerHTML = `
    <div class="page-head fin-head"><div><p class="eyebrow">Tabungan, investasi, cicilan & harta keluarga</p><h1>Pusat Finansial <span class="h-ic" style="--c:#FFE1C7" aria-hidden="true"><i class="bi bi-wallet2"></i></span></h1></div>
      <nav class="fin-secs hscroll" aria-label="Bagian finansial">${finMenuItems().map(([k, l, n]) => `<button class="fin-sec-t ${k === tab ? 'on' : ''}" data-action="finGo" data-tab="${k}" aria-pressed="${k === tab}">${l}${n ? ` <span class="n">${n}</span>` : ''}</button>`).join('')}</nav></div>
    <div class="fin-tabbar mb-3">${(() => { const t = finMenuItems().find(x => x[0] === tab) || finMenuItems()[0]; return tab === 'harta' ? `<div class="fin-left">${hartaTotalBlock()}</div><button class="btn btn-dark btn-sm" data-action="newHarta"><i class="bi bi-plus-lg"></i> Harta lain</button>` : ''; })()}</div>
    ${body}`;
  if (tab === 'tabungan') withChart(() => drawTrend('chFin', savingsSeries(monthsBack(today().slice(0, 7), 12))));
  const _hn = document.querySelector('#page-finance .harta-scroll');
  if (_hn && _hp && _hp[2] === S.ui.hartaJenis) { _hn.scrollTop = _hp[0]; _hn.scrollLeft = _hp[1]; }
}
/** Tampilan per tab (disimpan terpisah): Harta bawaan Daftar (tabel), lainnya Kartu */
const finView = () => { const t = S.ui.finTab || 'rekening'; S.ui.finViews = S.ui.finViews || {};
  return 'grid'; };
/** Pilihan tampilan (peta perjalanan / daftar / kartu) — dipakai semua tab Finansial */
function viewRailHtml(extra = '') {
  return `${extra ? '<div class="rail-stack">' : ''}<div class="view-rail" role="group" aria-label="Pilih tampilan" hidden>${[]
    .map(([k, i, l]) => `<button class="${finView() === k ? 'on' : ''}" data-action="finView" data-view="${k}" aria-label="${l}" title="${l}" aria-pressed="${finView() === k}"><i class="bi ${i}"></i></button>`).join('')}</div>${extra ? extra + '</div>' : ''}`;
}
function finViewBody(cards, listHtml) {
  const v = finView();
  if (v === 'list') return listHtml;
  if (v === 'journey') {
    const item = c => `<div class="j-item">${c}</div>`;
    if (mqWide.matches) {
      const l = cards.filter((_, i) => i % 2 === 0), r = cards.filter((_, i) => i % 2 === 1);
      return `<div class="journey"><div class="j-col">${l.map(item).join('')}</div><div class="j-col">${r.map(item).join('')}</div></div>`;
    }
    return `<div class="journey">${cards.map(item).join('')}</div>`;
  }
  return `<div class="ggrid">${cards.map(c => `<div class="m-item">${c}</div>`).join('')}</div>`;
}
/** Lencana instrumen investasi (ilustrasi sendiri, bukan logo resmi): warna per jenis + kode seri */
const ASSET_BADGE = {
  SR: ['#8B1A8F', '#F1DDF2', 'SUKUK RITEL'], ST: ['#1B4F8A', '#DCE8F6', 'SUKUK TAB.'], ORI: ['#B42318', '#FDECEA', 'OBLIGASI RI'],
  SBR: ['#A15C07', '#FEF3E2', 'SAVINGS BOND'], SBN: ['#1D4ED8', '#E6EEFD', 'SURAT NEGARA'], Deposito: ['#6D28D9', '#F0E9FD', 'DEPOSITO'],
  Obligasi: ['#334155', '#EEF1F5', 'OBLIGASI'], USD: ['#1E7A46', '#E2F4E8', 'TABUNGAN USD'], Lainnya: ['#475569', '#EEF1F5', 'INVESTASI']
};
/** Ikon gambar per jenis (diunggah pengguna). Jenis lain memakai lencana gambar sendiri. */
/* Logo ST disematkan langsung (data URI) agar tampil seketika tanpa menunggu unduhan gambar */
const ASSET_IMG = { ST: 'data:image/png;base64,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' };
function assetBadgeSvg(a, size) {
  if (a.jenis === 'SR') {                                   // SR: bintang delapan ungu (digambar ulang dari ikon pengguna)
    const w = size || 44, seri = (String(a.nama).match(/\d{2,4}/) || [''])[0];
    return `<svg viewBox="0 0 48 48" width="${w}" height="${w}" role="img" aria-label="SR ${esc(seri)}">
      <polygon points="24.00,3.00 30.15,9.15 38.85,9.15 38.85,17.85 45.00,24.00 38.85,30.15 38.85,38.85 30.15,38.85 24.00,45.00 17.85,38.85 9.15,38.85 9.15,30.15 3.00,24.00 9.15,17.85 9.15,9.15 17.85,9.15" fill="#fff" stroke="#8B1A8F" stroke-width="3.4" stroke-linejoin="round"/>
      <text x="24" y="${seri ? 23.5 : 28.5}" text-anchor="middle" font-family="Arial,sans-serif" font-size="12" font-weight="900" fill="#8B1A8F">SR</text>
      ${seri ? `<text x="24" y="33.5" text-anchor="middle" font-family="Arial,sans-serif" font-size="8.5" font-weight="800" fill="#8B1A8F">${esc(seri)}</text>` : ''}
    </svg>`;
  }
  if (ASSET_IMG[a.jenis]) {
    const w = size || 44, seri = (String(a.nama).match(/\d{2,4}/) || [''])[0];
    return `<span class="asset-img" style="width:${w}px;height:${w}px"><img src="${ASSET_IMG[a.jenis]}" alt="${esc(a.jenis)}" width="${w}" height="${w}">${seri ? `<i>${esc(seri)}</i>` : ''}</span>`;
  }
  const [fg, bg, cap] = ASSET_BADGE[a.jenis] || ASSET_BADGE.Lainnya;
  const kode = a.jenis.length <= 3 ? a.jenis : a.jenis.slice(0, 3).toUpperCase();
  const seri = (String(a.nama).match(/\d{2,4}/) || [''])[0];
  const w = size || 44;
  return `<svg viewBox="0 0 48 48" width="${w}" height="${w}" role="img" aria-label="${esc(a.jenis)} ${esc(seri)}">
    <rect x="1" y="1" width="46" height="46" rx="12" fill="${bg}" stroke="${fg}" stroke-opacity=".35"/>
    <rect x="1" y="1" width="46" height="11" rx="6" fill="${fg}"/><rect x="1" y="7" width="46" height="5" fill="${fg}"/>
    <text x="24" y="9.6" text-anchor="middle" font-family="Arial,sans-serif" font-size="5.2" font-weight="700" fill="#fff" letter-spacing=".3">${cap}</text>
    <text x="24" y="${seri ? 30 : 34}" text-anchor="middle" font-family="Arial,sans-serif" font-size="${kode.length > 2 ? 13 : 16}" font-weight="900" fill="${fg}">${esc(kode)}</text>
    ${seri ? `<text x="24" y="41.5" text-anchor="middle" font-family="Arial,sans-serif" font-size="9" font-weight="800" fill="${fg}" opacity=".85">${esc(seri)}</text>` : ''}
  </svg>`;
}
const finLayout = (cards, listHtml) => `<div class="goals-layout">${viewRailHtml()}<div style="min-width:0">${finViewBody(cards, listHtml)}</div></div>`;
/** Baris ringkas untuk tampilan Daftar */
const finRow = o => `<button class="row-item${o.tint ? ' row-tint' : ''}" ${o.act}${o.tint ? ` style="--c:${o.tint};--fg:${o.fg || 'inherit'}"` : ''}>
    ${o.raw ? `<span class="ic-raw">${o.raw}</span>` : `<span class="ic tint" style="--c:${o.c}">${o.ic}</span>`}
    <span><b>${esc(o.title)}</b><span class="sub">${o.badge || ''}${o.sub}</span>
      <span class="pbar sm mt-2"><span style="width:${Math.min(100, o.pct)}%"></span></span></span>
    <span class="pct">${o.right}</span>
  </button>`;
/** Kartu goal tabungan (gaya Tabungan & Rencana) — dipakai di halaman Goals */
function savingsCard(g) {
    const done = goalState(g) === 'done';
    const m = parseMeta(g.meta);
    const gc = g.kategori_id && S.categories.find(c => c.kategori_id === g.kategori_id);
    const tag = TPL[g.template] ? `<span class="chip tint tpl-tag" style="--c:${esc(goalColor(g))}"><i class="bi ${esc(TPL[g.template].ikon || (catById(TPL[g.template].cat) || {}).ikon || 'bi-bookmark')}"></i><span class="tt-l">${TPL[g.template].label}</span></span>`
      : gc ? `<span class="chip tint tpl-tag" style="--c:${esc(goalColor(g))}"><i class="bi ${esc(gc.ikon || 'bi-bookmark')}"></i><span class="tt-l">${esc(gc.nama)}</span></span>` : '';
    const mItems = [
      `<button data-action="openGoal" data-id="${g.goal_id}"><i class="bi bi-list-ul"></i> Rincian</button>`,
      done && needsExecDate(g) && !g.tgl_pelaksanaan && canEdit(g) ? `<button data-action="execDate" data-id="${g.goal_id}"><i class="bi bi-calendar-plus"></i> Tetapkan tanggal pelaksanaan</button>` : '',
      canEdit(g) ? `<button data-action="editGoal" data-id="${g.goal_id}"><i class="bi bi-pencil"></i> Edit</button>` : ''].join('');
    const lbl = TPL[g.template] ? [TPL[g.template].ikon || (catById(TPL[g.template].cat) || {}).ikon || 'bi-bookmark', TPL[g.template].label] : gc ? [gc.ikon || 'bi-bookmark', gc.nama] : null;
    const ph = goalPhoto(g), pct = pctInt(g), ym = today().slice(0, 7);
    const masuk = S.logs.filter(l => l.goal_id === g.goal_id && String(l.tanggal).slice(0, 7) === ym).reduce((t, l) => t + (Number(l.nilai_tambah) || 0), 0);
    const hari = g.tenggat ? dayDiff(today(), g.tenggat) : null, need = Math.ceil(monthlyNeed(g) || 0);
    const owner = g.jenis === 'Bersama' ? 'Bersama' : esc(userById(g.pemilik_id).nama);
    return `<div class="card tint fin-note iv-card gk1 tap-card" data-action="openGoal" data-id="${g.goal_id}" role="button" tabindex="0" style="--c:${esc(goalColor(g))};--cv:${vividColor(goalColor(g))};--fg:#1B8A47">
      <div class="iv-top">
        <span class="gk1-ph">${ph ? `<img src="${ph}" alt="" loading="lazy" decoding="async">` : `<i class="bi ${esc(lbl ? lbl[0] : 'bi-piggy-bank')}"></i>`}</span>
        <div class="iv-id"><div class="iv-name">${esc(g.judul)}</div><div class="iv-pills">${lbl ? `<span class="iv-pill"><i class="bi ${esc(lbl[0])}"></i> ${esc(lbl[1])}</span>` : ''}<span class="iv-pill">${owner}</span></div></div>
        <div class="iv-amt"><b>${fmtShort(g.nilai_target, 'Rp')}</b><small>target</small></div>
      </div>
      ${done ? `<div class="iv-next done"><i class="bi bi-check2-circle"></i><div class="iv-nx"><b>Tercapai</b><small>${fmtShort(g.nilai_saat_ini, 'Rp')} terkumpul</small></div></div>`
        : `<div class="iv-next"><span class="iv-ring" style="--rp:${Math.min(100, pct)}%"><span>${pct}%</span></span><div class="iv-nx"><small>Setoran bulan ini</small><b>${need ? 'Saran ' + fmtShort(need, 'Rp') + '/bln' : 'Setor kapan saja'}</b></div><b class="iv-plus">+${fmtShort(masuk, 'Rp')}</b></div>`}
      <div class="iv-bar"><i style="width:${Math.min(100, pct)}%"></i></div>
      <div class="iv-foot"><span>${fmtShort(g.nilai_saat_ini, 'Rp')} terkumpul</span><span>${g.tenggat ? MONTHS[+g.tenggat.slice(5, 7) - 1] + ' ' + g.tenggat.slice(0, 4) + (hari !== null && hari >= 0 ? ' · ' + hari + ' hari lagi' : '') : 'tanpa tenggat'}</span></div>
    </div>`;
}
function finSavingsHtml(f) {
  const list = sortGoals(f.goals, 'tenggat');
  const cards = list.map(savingsCard);
  const cardArr = cards;
  return `${finSumHead(`Total tabungan terkumpul ${fmtVal(f.saved, 'Rp')}`, `setoran bulan ini ${fmtVal(f.month, 'Rp')}`, '', '<button class="btn btn-dark btn-sm" data-action="newGoal" data-tipe="Finansial"><i class="bi bi-plus-lg"></i> Target tabungan lain</button>')}
    ${list.length ? finLayout(cardArr, `<div class="glist">${list.map(rowItem).join('')}</div>`) : `<div class="card">${emptyHtml('bi-wallet2', 'Belum ada rencana tabungan. Klik “Target tabungan lain” di kanan atas untuk mulai.')}</div>`}
    <div class="card mt-3"><h3>Tren Tabungan 12 Bulan <span class="muted tiny">batang = setoran per bulan · garis = total terkumpul</span></h3><div class="chart-box"><canvas id="chFin" aria-label="Grafik tren tabungan per bulan" role="img"></canvas></div></div>`;
}
// ── TABUNGAN UTAMA: rekening penampung kupon / imbalan investasi (SR, SBN, ORI, deposito, dll) ──
const utamaGoal = () => (S.rekening || []).find(g => g.status !== 'Arsip' && parseMeta(g.meta).utama);
function createUtama(arahkan) {
  if (utamaGoal()) return utamaGoal();
  const t = today();
  const g = {
    goal_id: uid(), judul: 'Tabungan Utama', deskripsi: 'Penampung kupon & imbalan investasi (SR, SBN, ORI, deposito, dll).',
    kategori_id: S.categories.some(c => c.kategori_id === 'cat-keuangan') ? 'cat-keuangan' : (S.categories[0] || {}).kategori_id,
    jenis: 'Bersama', visibilitas: 'Terlihat pasangan', tipe_target: 'Finansial', nilai_target: 100000000, satuan: 'Rp',
    tgl_mulai: t, tenggat: (Number(t.slice(0, 4)) + 10) + t.slice(4), prioritas: 'Tinggi', ikon: '', warna: '#CFF2D6',
    tgl_pelaksanaan: '', template: '', meta: JSON.stringify({ utama: true })
  };
  S.goals.push(Object.assign({}, g, { pemilik_id: S.me.user_id, nilai_saat_ini: 0, status: 'Aktif', dibuat_pada: nowIso(), diubah_pada: nowIso() }));
  Outbox.push('saveGoal', [g, []]);
  if (arahkan) arahkanKupon(g.goal_id, true);
  saveSnapshot();
  return goalById(g.goal_id);
}
function arahkanKupon(goalId, silent) {
  const list = S.assets.filter(a => a.status === 'Aktif' && a.goal_tujuan_id !== goalId);
  list.forEach(a => { a.goal_tujuan_id = goalId; a.diubah_pada = nowIso(); Outbox.push('saveAsset', [Object.assign({}, a)]); });
  saveSnapshot();
  if (!silent) toast(list.length ? `${list.length} investasi kini mengirim kupon ke Tabungan Utama 🏦` : 'Semua kupon sudah masuk ke Tabungan Utama');
  return list.length;
}
/* ── REKENING PENAMPUNG: rekening bank, RDPU, e-wallet, deposito, dll (disimpan sebagai goal Finansial ber-meta rekening) ── */
const REK_JENIS = {
  Bank: { ic: 'bi-bank', c: '#CFF2D6', ph: 'mis. BSI a.n. Ayah' },
  RDPU: { ic: 'bi-coin-rp', c: '#D5F0F7', ph: 'mis. RDPU Sucorinvest Money Market' },
  RDPT: { ic: 'bi-graph-up-arrow', c: '#F8CFE0', ph: 'mis. RDPT Syariah Sucorinvest' },
  'E-Wallet': { ic: 'bi-phone', c: '#E8D3F5', ph: 'mis. GoPay / OVO / DANA' },
  Deposito: { ic: 'bi-safe2', c: '#FBEBB5', ph: 'mis. Deposito Mandiri 12 bln' },
  Dolar: { ic: 'bi-currency-dollar', c: '#E2F4E8', ph: 'mis. Tabungan Dolar BSI', usd: true },
  Lainnya: { ic: 'bi-wallet2', c: '#FFE1C7', ph: 'mis. Celengan rumah' }
};
const REK_TARGET = 1e15;
const rekLabel = j => j === 'Dolar' ? 'USD' : j;
/** Rekening bersama boleh dihapus suami maupun istri (bukan hanya Admin) */
const canDelRek = g => g.jenis === 'Bersama' ? true : g.pemilik_id === S.me.user_id;
const isRek = g => { const m = parseMeta(g && g.meta); return !!(m.utama || m.rekening); };
const rekJenis = g => { const m = parseMeta(g.meta); return (m.rekening && REK_JENIS[m.rekening.jenis]) ? m.rekening.jenis : 'Bank'; };
const rekList = () => (S.rekening || []).filter(g => g.status !== 'Arsip')
  .sort((a, b) => (parseMeta(b.meta).utama ? 1 : 0) - (parseMeta(a.meta).utama ? 1 : 0) || String(a.dibuat_pada).localeCompare(String(b.dibuat_pada)));
const isUsdRek = g => isRek(g) && rekJenis(g) === 'Dolar';
const rekUsd = g => Number(parseMeta(g.meta).usd) || 0;
/** Nilai rekening dalam Rupiah hari ini (rekening dolar: saldo USD × kurs hari ini) */
const rekRp = g => isUsdRek(g) ? Math.round(rekUsd(g) * kursUsd()) : Number(g.nilai_saat_ini || 0);
const REK_LOGO = { Dolar: "data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2064%2064%27%3E%3Ccircle%20cx%3D%2732%27%20cy%3D%2732%27%20r%3D%2730%27%20fill%3D%27%23F7D33F%27/%3E%3Ctext%20x%3D%2732%27%20y%3D%2745%27%20text-anchor%3D%27middle%27%20font-family%3D%27Arial%20Black%2CArial%2Csans-serif%27%20font-weight%3D%27900%27%20font-size%3D%2738%27%20fill%3D%27%23111%27%3E%24%3C/text%3E%3C/svg%3E", RDPU: 'data:image/png;base64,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', RDPT: 'data:image/png;base64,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' };
const rekIc = (j, size = 46) => { const r = REK_JENIS[j] || REK_JENIS.Lainnya; return `<span class="rek-ic" style="--c:${r.c};width:${size}px;height:${size}px">${REK_LOGO[j] ? `<img src="${REK_LOGO[j]}" alt="${j === 'Dolar' ? 'Dolar' : 'Reksa dana'}" style="width:${j === 'Dolar' ? 84 : 68}%;height:${j === 'Dolar' ? 84 : 68}%;object-fit:contain">` : `<i class="bi ${r.ic}"></i>`}</span>`; };
/** Ringkasan jenis harta: lebar & tepi kiri disamakan dengan deretan pilihan jenis di atasnya */
function alignHartaSummary() {
  const nav = document.querySelector('#page-finance .harta-nav'), sm = document.querySelector('#page-finance .fin-tabbar .harta-head-plain');
  if (!nav || !sm) return;
  sm.style.width = innerWidth >= 992 ? Math.round(nav.getBoundingClientRect().width) + 'px' : '';
}
window.addEventListener('resize', () => { if (S.ui && S.ui.page === 'finance' && S.ui.finTab === 'harta') alignHartaSummary(); });
/** Ringkasan di atas tiap bagian Finansial: total besar + keterangan (gaya sama dengan Rekening) */
const finSumHead = (main, extra, desc, btn = '') => `<div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
    <div style="min-width:0"><div class="fw-bold fin-total">${main}</div>${extra ? `<div class="tiny muted fin-sub">${extra.charAt(0).toUpperCase() + extra.slice(1)}</div>` : ''}${desc ? `<p class="tiny muted mb-0" style="max-width:640px">${desc}</p>` : ''}</div>${btn}</div>`;
function finRekHtml() {
  const list = rekList(), u = utamaGoal();
  const add = `<button class="btn btn-dark btn-sm" data-action="rekBaru"><i class="bi bi-plus-lg"></i> Tambah rekening</button>`;
  const intro = '';
  if (!list.length) return `<div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">${intro}${add}</div>
    <div class="card">${emptyHtml('bi-bank', 'Belum ada rekening. Tambahkan rekening bank, RDPU, e-wallet, deposito atau tabungan dolar.', add)}</div>`;
  const ym = today().slice(0, 7), ids = new Set(list.map(g => g.goal_id));
  const bulanIni = S.assetIncome.filter(x => ids.has(x.goal_id) && String(x.periode || x.tanggal).slice(0, 7) === ym).reduce((s, x) => s + Number(x.jumlah), 0);
  const saldo = list.reduce((s, g) => s + rekRp(g), 0);
  const lain = S.assets.filter(a => a.status === 'Aktif' && !ids.has(a.goal_tujuan_id));
  const info = g => { const linked = S.assets.filter(a => a.status === 'Aktif' && a.goal_tujuan_id === g.goal_id);
    return { linked, perBulan: linked.reduce((s, a) => s + assetInfo(a).net, 0), main: !!parseMeta(g.meta).utama }; };
  const selisih = g => { const sel = rekRp(g) - Number(g.nilai_saat_ini || 0);
    return Math.abs(sel) >= 1000 ? ` <span style="color:${sel > 0 ? 'var(--green-ink,#1B7F3A)' : 'var(--red-ink)'}">(${sel > 0 ? '+' : '−'}${fmtShort(Math.abs(sel), 'Rp')} kurs)</span>` : ''; };
  const btns = (g, big) => `<button class="btn btn-soft btn-sm" data-action="rekOpen" data-id="${g.goal_id}"><i class="bi bi-list-ul"></i> Rincian</button><button class="btn ${big ? 'btn-mint' : 'btn-soft'} btn-sm" data-action="${isUsdRek(g) ? 'usdTx' : 'logProgress'}" data-id="${g.goal_id}"><i class="bi bi-arrow-left-right"></i> Setor / tarik</button>
      <button class="btn btn-soft btn-sm" data-action="rekHist" data-id="${g.goal_id}"><i class="bi bi-clock-history"></i> Riwayat</button>
      ${canEdit(g) ? `<button class="btn btn-soft btn-sm" data-action="rekEdit" data-id="${g.goal_id}"><i class="bi bi-pencil"></i> Edit</button>` : ''}
      ${canDelRek(g) ? `<button class="btn btn-soft btn-sm rek-del" data-action="rekHapus" data-id="${g.goal_id}" aria-label="Hapus ${esc(g.judul)}"><i class="bi bi-trash3"></i> Hapus</button>` : ''}`;
  const cards = list.map(g => { const r = REK_JENIS[rekJenis(g)] || REK_JENIS.Lainnya, x = info(g);
    return `<div class="card tint fin-note rek-card rk2 tap-card" data-action="rekOpen" data-id="${g.goal_id}" role="button" tabindex="0" style="--c:${r.c};--cv:${vividColor(r.c)}">
      <div class="rk2-row">
        ${rekIc(rekJenis(g), 56)}
        <div class="rk2-tx">
          <div class="rk2-meta"><span><i class="bi ${r.ic}"></i> ${esc(rekLabel(rekJenis(g)))}</span>${x.main ? '<span class="rk2-star"><i class="bi bi-star-fill"></i> Penerima kupon</span>' : ''}</div>
          <div class="rek-name">${esc(g.judul)}</div>
          <div class="rk2-bal">${isUsdRek(g) ? `${fmtUsd(rekUsd(g))}<small>≈ ${fmtShort(rekRp(g), 'Rp')}${selisih(g)}</small>` : fmtVal(g.nilai_saat_ini, 'Rp')}</div>
        </div>
      </div>
    </div>`; });
  const rows = list.map(g => { const x = info(g);
    return `<div class="rek-row">
      ${rekIc(rekJenis(g))}
      <div class="flex-grow-1" style="min-width:0">
        <div class="d-flex align-items-center gap-2 flex-wrap"><b>${esc(g.judul)}</b><span class="tiny muted">${esc(rekLabel(rekJenis(g)))}</span>${x.main ? '<span class="badge-s s-done" style="padding:2px 8px;font-size:11px"><i class="bi bi-star-fill"></i> Penerima kupon utama</span>' : ''}</div>
        <div class="tiny muted">${x.linked.length ? `${x.linked.length} investasi mengirim kupon · ±${fmtShort(x.perBulan, 'Rp')}/bln` : 'Belum ada kupon yang diarahkan ke sini'}</div>
      </div>
      <div class="rek-saldo text-end">${isUsdRek(g) ? `${fmtUsd(rekUsd(g))}<small class="d-block muted fw-semibold">≈ ${fmtShort(rekRp(g), 'Rp')}${selisih(g)}</small>` : fmtShort(g.nilai_saat_ini, 'Rp')}</div>
      <div class="d-flex gap-1">
        <button class="icon-btn sm" data-action="${isUsdRek(g) ? 'usdTx' : 'logProgress'}" data-id="${g.goal_id}" title="Setor / tarik" aria-label="Setor atau tarik ${esc(g.judul)}"><i class="bi bi-arrow-left-right"></i></button>
        <button class="icon-btn sm" data-action="rekHist" data-id="${g.goal_id}" title="Riwayat" aria-label="Riwayat ${esc(g.judul)}"><i class="bi bi-clock-history"></i></button>
        ${canEdit(g) ? `<button class="icon-btn sm" data-action="rekEdit" data-id="${g.goal_id}" title="Edit" aria-label="Edit ${esc(g.judul)}"><i class="bi bi-pencil"></i></button>` : ''}
        ${canDelRek(g) ? `<button class="icon-btn sm" data-action="rekHapus" data-id="${g.goal_id}" title="Hapus" aria-label="Hapus ${esc(g.judul)}"><i class="bi bi-trash3"></i></button>` : ''}
      </div></div>`; }).join('');
  return `<div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
      <div><div class="fw-bold fin-total">Total saldo ${fmtVal(saldo, 'Rp')}</div><div class="tiny muted fin-sub">Kupon masuk bulan ini ${fmtVal(bulanIni, 'Rp')}</div>${intro}${list.some(isUsdRek) ? `<div class="mt-2">${kursInfoHtml()}</div>` : ''}</div>${add}</div>
    ${lain.length && u ? `<div class="price-box mb-3"><div><small class="muted">${lain.length} investasi aktif belum mengirim kupon ke rekening mana pun</small><b style="font-size:14px">${lain.map(a => esc(a.nama)).join(', ')}</b></div>
      <button class="btn btn-dark btn-sm" data-action="utamaArahkan"><i class="bi bi-arrow-down-circle"></i> Arahkan ke ${esc(u.judul)}</button></div>` : ''}
    ${finLayout(cards, `<div class="card"><div class="rek-list">${rows}</div></div>`)}`;
}
function utamaCardHtml() {
  const list = rekList(), u = utamaGoal();
  const add = `<button class="btn btn-dark btn-sm" data-action="rekBaru"><i class="bi bi-plus-lg"></i> Tambah rekening</button>`;
  if (!list.length) return `<div class="card utama-card mb-3"><div class="d-flex align-items-center gap-3 flex-wrap">
      ${rekIc('Bank', 52)}
      <div class="flex-grow-1" style="min-width:200px"><h3 class="mb-1">Belum ada rekening</h3><p class="tiny muted mb-0">Catat rekening bank, RDPU, e-wallet atau deposito. Pilih satu sebagai penerima kupon utama — kupon bersih investasi (SR, ST, ORI, dll) masuk otomatis tiap tanggal kupon.</p></div>
      ${add}</div></div>`;
  const ym = today().slice(0, 7), ids = new Set(list.map(g => g.goal_id));
  const inc = S.assetIncome.filter(x => ids.has(x.goal_id));
  const bulanIni = inc.filter(x => String(x.periode || x.tanggal).slice(0, 7) === ym).reduce((s, x) => s + Number(x.jumlah), 0);
  const saldo = list.reduce((s, g) => s + rekRp(g), 0);
  const lain = S.assets.filter(a => a.status === 'Aktif' && !ids.has(a.goal_tujuan_id));
  const rows = list.map(g => {
    const linked = S.assets.filter(a => a.status === 'Aktif' && a.goal_tujuan_id === g.goal_id);
    const perBulan = linked.reduce((s, a) => s + assetInfo(a).net, 0);
    const main = parseMeta(g.meta).utama;
    return `<div class="rek-row">
      ${rekIc(rekJenis(g))}
      <div class="flex-grow-1" style="min-width:0">
        <div class="d-flex align-items-center gap-2 flex-wrap"><b>${esc(g.judul)}</b><span class="tiny muted">${esc(rekLabel(rekJenis(g)))}</span>${main ? '<span class="badge-s s-done" style="padding:2px 8px;font-size:11px"><i class="bi bi-star-fill"></i> Penerima kupon utama</span>' : ''}</div>
        <div class="tiny muted">${linked.length ? `${linked.length} investasi mengirim kupon · ±${fmtShort(perBulan, 'Rp')}/bln` : 'Belum ada kupon yang diarahkan ke sini'}</div>
      </div>
      ${isUsdRek(g) ? (() => { const sel = rekRp(g) - Number(g.nilai_saat_ini || 0);
        return `<div class="rek-saldo text-end">${fmtUsd(rekUsd(g))}<small class="d-block muted fw-semibold">≈ ${fmtShort(rekRp(g), 'Rp')}${Math.abs(sel) >= 1000 ? ` <span style="color:${sel > 0 ? 'var(--green-ink,#1B7F3A)' : 'var(--red-ink)'}">(${sel > 0 ? '+' : '−'}${fmtShort(Math.abs(sel), 'Rp')} kurs)</span>` : ''}</small></div>`; })() : `<div class="rek-saldo">${fmtShort(g.nilai_saat_ini, 'Rp')}</div>`}
      <div class="d-flex gap-1">
        <button class="icon-btn sm" data-action="${isUsdRek(g) ? 'usdTx' : 'logProgress'}" data-id="${g.goal_id}" title="Setor / tarik" aria-label="Setor atau tarik ${esc(g.judul)}"><i class="bi bi-arrow-left-right"></i></button>
        <button class="icon-btn sm" data-action="rekHist" data-id="${g.goal_id}" title="Riwayat" aria-label="Riwayat ${esc(g.judul)}"><i class="bi bi-clock-history"></i></button>
        ${canEdit(g) ? `<button class="icon-btn sm" data-action="rekEdit" data-id="${g.goal_id}" title="Edit" aria-label="Edit ${esc(g.judul)}"><i class="bi bi-pencil"></i></button>` : ''}
      </div></div>`;
  }).join('');
  return `<div class="card utama-card mb-3">
    <div class="d-flex align-items-center justify-content-between gap-2 flex-wrap mb-2">
      <div><h3 class="mb-0">Daftar Rekening</h3><div class="tiny muted">Total saldo ${fmtVal(saldo, 'Rp')} · kupon masuk bulan ini ${fmtShort(bulanIni, 'Rp')}</div>${list.some(isUsdRek) ? `<div class="mt-1">${kursInfoHtml()}</div>` : ''}</div>${add}</div>
    <div class="rek-list">${rows}</div>
    ${lain.length && u ? `<div class="price-box mt-2"><div><small class="muted">${lain.length} investasi aktif belum mengirim kupon ke rekening mana pun</small><b style="font-size:14px">${lain.map(a => esc(a.nama)).join(', ')}</b></div>
      <button class="btn btn-dark btn-sm" data-action="utamaArahkan"><i class="bi bi-arrow-down-circle"></i> Arahkan ke ${esc(u.judul)}</button></div>` : ''}
  </div>`;
}
function openRekForm(id) {
  const g = id ? goalById(id) : null;
  const jenis = g ? rekJenis(g) : 'Bank';
  const main = g ? !!parseMeta(g.meta).utama : !utamaGoal();
  openSheet(g ? 'Edit Rekening' : 'Rekening Baru', `
  <form data-form="rekening" novalidate>
    <input type="hidden" name="goal_id" value="${g ? g.goal_id : ''}">
    <div class="field"><span>Jenis</span><div class="chips chips-wrap">${Object.keys(REK_JENIS).map(k => `<label class="chip-btn cat-chip ${k === jenis ? 'on' : ''}"><input type="radio" name="jenis" value="${k}" class="visually-hidden" data-change="rekJenis" ${k === jenis ? 'checked' : ''}><span class="cat-ic" style="--c:${REK_JENIS[k].c}"><i class="bi ${REK_JENIS[k].ic}"></i></span>${rekLabel(k)}</label>`).join('')}</div></div>
    <label class="field"><span>Nama rekening</span><input name="nama" maxlength="60" required value="${esc(g ? g.judul : '')}" placeholder="${esc(REK_JENIS[jenis].ph)}"><em class="field-err"></em></label>
    ${g ? '' : `<label class="field"><span id="rekSaldoLbl">Saldo saat ini (${jenis === 'Dolar' ? 'USD' : 'Rp'}) <small>(opsional)</small></span><input name="saldo" inputmode="decimal" ${jenis === 'Dolar' ? '' : 'data-money'} placeholder="0"></label>`}
    <div id="rekKurs" class="mb-3" ${jenis === 'Dolar' ? '' : 'hidden'}>${kursInfoHtml()}<small class="d-block muted mt-1">Saldo disimpan dalam USD dan dinilai ke Rupiah dengan kurs hari ini.</small></div>
    <label class="check-row"><input type="checkbox" name="utama" ${main ? 'checked' : ''} ${main && g ? 'disabled' : ''}> <span>Jadikan <b>penerima kupon utama</b> <small class="muted d-block">Kupon investasi baru otomatis diarahkan ke rekening ini.</small></span></label>
    <div class="sheet-foot">${g && canDelRek(g) ? `<button type="button" class="btn btn-soft rek-del" data-action="rekHapus" data-id="${g.goal_id}"><i class="bi bi-trash3"></i> Hapus</button>` : `<button type="button" class="btn btn-soft" data-action="closeSheet">Batal</button>`}<button class="btn btn-dark" type="submit">Simpan</button></div>
  </form>`);
}
function goalSaveArgs_(g) {
  return [{ goal_id: g.goal_id, judul: g.judul, deskripsi: g.deskripsi, kategori_id: g.kategori_id, jenis: g.jenis, visibilitas: g.visibilitas, tipe_target: g.tipe_target,
    nilai_target: g.nilai_target, satuan: g.satuan, tgl_mulai: g.tgl_mulai, tenggat: g.tenggat, prioritas: g.prioritas, ikon: g.ikon, warna: g.warna,
    tgl_pelaksanaan: g.tgl_pelaksanaan, template: g.template, meta: g.meta }, msOf(g.goal_id).map(m => ({ milestone_id: m.milestone_id, judul: m.judul, nilai_target: m.nilai_target }))];
}
function setUtama_(goalId) {
  rekList().forEach(g => {
    const m = parseMeta(g.meta), want = g.goal_id === goalId;
    if (!!m.utama === want) return;
    if (want) m.utama = true; else delete m.utama;
    if (!m.rekening) m.rekening = { jenis: 'Bank' };
    g.meta = JSON.stringify(m); g.diubah_pada = nowIso();
    Outbox.push('saveGoal', goalSaveArgs_(g));
  });
}
function submitRek(f) {
  const nama = f.nama.value.trim();
  if (!nama) { const fd = f.nama.closest('.field'); fd.classList.add('invalid'); fd.querySelector('.field-err').textContent = 'Nama rekening wajib diisi.'; return; }
  const jenis = (f.querySelector('input[name=jenis]:checked') || {}).value || 'Bank';
  const target = REK_TARGET;   // rekening bukan target: nilai teknis sangat besar agar tak pernah 'tercapai'
  const wantMain = f.utama.checked;
  let g = goalById(f.goal_id.value);
  if (g) {
    const m = parseMeta(g.meta); m.rekening = { jenis };
    Object.assign(g, { judul: nama, nilai_target: target, meta: JSON.stringify(m), diubah_pada: nowIso() });
    Outbox.push('saveGoal', goalSaveArgs_(g));
  } else {
    const t = today();
    const meta = { rekening: { jenis } };
    const base = { goal_id: uid(), judul: nama, deskripsi: `Rekening ${jenis} — penampung dana & kupon investasi.`,
      kategori_id: S.categories.some(c => c.kategori_id === 'cat-keuangan') ? 'cat-keuangan' : (S.categories[0] || {}).kategori_id,
      jenis: 'Bersama', visibilitas: 'Terlihat pasangan', tipe_target: 'Finansial', nilai_target: target, satuan: 'Rp',
      tgl_mulai: t, tenggat: (Number(t.slice(0, 4)) + 10) + t.slice(4), prioritas: 'Sedang', ikon: '', warna: REK_JENIS[jenis].c,
      tgl_pelaksanaan: '', template: '', meta: JSON.stringify(meta) };
    g = Object.assign({}, base, { pemilik_id: S.me.user_id, nilai_saat_ini: 0, status: 'Aktif', dibuat_pada: nowIso(), diubah_pada: nowIso() });
    (S.rekening = S.rekening || []).push(g);
    const usd = jenis === 'Dolar' ? parseUsd(f.saldo && f.saldo.value) : 0;
    const saldo = jenis === 'Dolar' ? Math.round(usd * kursUsd()) : (f.saldo ? parseNum(f.saldo.value, true) : 0);
    if (usd > 0) { meta.usd = usd; g.meta = base.meta = JSON.stringify(meta); }
    Outbox.push('saveGoal', [base, []]);
    if (saldo > 0) {
      const cat = usd > 0 ? `Saldo awal ${fmtUsd(usd)} @ ${fmtVal(kursUsd(), 'Rp')}` : 'Saldo awal';
      const log = { log_id: uid(), goal_id: g.goal_id, tanggal: t, user_id: S.me.user_id, nilai_tambah: saldo, catatan: cat, foto_url: '', dibuat_pada: nowIso() };
      S.logs.push(log); g.nilai_saat_ini = saldo; syncStatusLocal(g);
      Outbox.push('addProgress', [{ log_id: log.log_id, goal_id: g.goal_id, nilai_tambah: saldo, catatan: cat, tanggal: t }, null]);
    }
  }
  if (wantMain && !parseMeta(g.meta).utama) setUtama_(g.goal_id);
  saveSnapshot(); closeSheet(); renderAll();
  const ada = wantMain && S.assets.some(a => a.status === 'Aktif' && a.goal_tujuan_id !== g.goal_id);
  if (ada) confirmBox({ title: `Arahkan kupon ke "${g.judul}"?`, text: 'Kupon semua investasi aktif akan masuk ke rekening ini mulai kupon berikutnya. Setoran yang sudah tercatat tidak berubah.', ok: 'Ya, arahkan' }, () => { closeSheet(); arahkanKupon(g.goal_id); renderAll(); });
  else toast(f.goal_id.value ? 'Rekening diperbarui' : 'Rekening ditambahkan 🏦');
}
function finAssetsHtml() {
  const list = S.assets.slice().sort((a, b) => (a.status === 'Aktif' ? 0 : 1) - (b.status === 'Aktif' ? 0 : 1) || a.tgl_mulai.localeCompare(b.tgl_mulai));
  const cards = list.map(a => {
    const i = assetInfo(a);
    const g = goalById(a.goal_tujuan_id);
    const st = a.status !== 'Aktif' ? `<span class="badge-s s-done"><i class="bi bi-check2-circle"></i> ${esc(a.status)}</span>` : `<span class="badge-s s-active">Aktif</span>`;
    const [afg, abg] = ASSET_BADGE[a.jenis] || ASSET_BADGE.Lainnya;
    const aktif = a.status === 'Aktif' && i.next, nno = i.k + 1;
    const prev = i.k === 0 ? a.tgl_mulai : addMonthsDay(a.tgl_mulai, i.k, a.tgl_kupon);
    const tot = aktif ? Math.max(1, dayDiff(prev, i.next)) : 1, sisaH = aktif ? Math.max(0, dayDiff(today(), i.next)) : 0, rp = aktif ? Math.round(Math.min(tot, Math.max(0, tot - sisaH)) / tot * 100) : 100;
    return `<div class="card tint fin-note iv-card tap-card" data-action="assetOpen" data-id="${a.aset_id}" role="button" tabindex="0" style="--c:${abg};--cv:${vividColor(abg)};--fg:${afg}">
      <div class="iv-top">
        <span class="iv-logo">${assetBadgeSvg(Object.assign({}, a, { nama: '' }), 42)}</span>
        <div class="iv-id"><div class="iv-name">${esc(a.nama)}</div><div class="iv-pills"><span class="iv-pill">${esc(a.jenis)}</span><span class="iv-pill"><i class="bi bi-person"></i> ${esc(ownerName(a.pemilik_id))}</span></div></div>
        <div class="iv-amt"><b>${isUsd(a) ? fmtUsd(a.nominal) : fmtShort(a.nominal, 'Rp')}</b><small>${fmtN(a.kupon_persen)}%/thn</small></div>
      </div>
      ${aktif ? `<div class="iv-next"><span class="iv-ring" style="--rp:${rp}%"><span>${nno}</span></span><div class="iv-nx"><small>Kupon berikutnya</small><b>${fmtDay(i.next)} · ${sisaH ? sisaH + ' hari lagi' : 'hari ini'}</b></div><b class="iv-plus">+${fmtShort(i.net, 'Rp')}</b></div>`
        : `<div class="iv-next done"><i class="bi bi-check2-circle"></i><div class="iv-nx"><b>${esc(a.status === 'Aktif' ? 'Kupon selesai' : a.status)}</b><small>Total kupon ±${fmtShort(i.received, 'Rp')}</small></div></div>`}
      <div class="iv-bar"><i style="width:${Math.min(100, i.pct)}%"></i></div>
      <div class="iv-foot"><span>${i.k} dari ${i.n} kupon</span><span>jatuh tempo ${MONTHS[+i.maturity.slice(5, 7) - 1]} ${i.maturity.slice(0, 4)}</span></div>
    </div>`;
  });
  const rowsA = `<div class="glist">${list.map(a => { const i = assetInfo(a); return finRow({ act: `data-action="assetOpen" data-id="${a.aset_id}"`, raw: assetBadgeSvg(a, 44), title: a.nama, tint: (ASSET_BADGE[a.jenis] || ASSET_BADGE.Lainnya)[1], fg: (ASSET_BADGE[a.jenis] || ASSET_BADGE.Lainnya)[0],
    badge: a.status !== 'Aktif' ? `<span class="badge-s s-done" style="padding:2px 8px">${esc(a.status)}</span>` : '<span class="badge-s s-active" style="padding:2px 8px">Aktif</span>',
    sub: `${esc(a.jenis)} · ${isUsd(a) ? fmtUsd(a.nominal) + ' ≈ ' + fmtShort(nomRp(a), 'Rp') : fmtShort(a.nominal, 'Rp')} · ${isUsd(a) ? 'bunga' : 'kupon'} ${fmtShort(i.net, 'Rp')}/bln · ${i.k}/${i.n} bln`, pct: i.pct, right: Math.round(i.pct) + '%' }); }).join('')}</div>`;
  const u = utamaGoal();
  const kuponInfo = `<div class="rek-hint mb-3"><i class="bi bi-arrow-return-right"></i> ${u ? `Kupon baru otomatis masuk ke <b>${esc(u.judul)}</b> <i class="bi bi-star-fill" style="color:#E0A800"></i>` : 'Belum ada rekening penerima kupon.'}
    <button class="link-btn" data-action="finTab" data-tab="rekening">${u ? 'Atur rekening' : 'Tambah rekening'}</button></div>`;
  const actA = S.assets.filter(a => a.status === 'Aktif');
  return `${finSumHead(`Total investasi aktif ${fmtVal(Math.round(actA.reduce((s, a) => s + nomRp(a), 0)), 'Rp')}`, '',
      `Kupon bersih ${fmtVal(actA.reduce((s, a) => s + assetInfo(a).net, 0), 'Rp')}/bln`,
      '<button class="btn btn-dark btn-sm" data-action="newAsset"><i class="bi bi-plus-lg"></i> Tambah investasi</button>')}
    ${S.assets.some(isUsd) ? `<div class="mb-3">${kursInfoHtml()}</div>` : ''}${kuponInfo}
    ${!list.length ? `<div class="card">${emptyHtml('bi-bank', 'Belum ada investasi tercatat.', '<button class="btn btn-dark btn-sm" data-action="newAsset">Tambah investasi pertama</button>')}</div>` : invTilesOrList(list, cards, rowsA)}`;
}
const INV_PH = { SR: 'img/ph/inv-sr.webp?v=4', ST: 'img/ph/inv-st.webp?v=4' };
const INV_NAMA = { SR: 'Sukuk Ritel', ST: 'Sukuk Tabungan', ORI: 'Obligasi Ritel', SBR: 'Savings Bond Ritel', SBN: 'Surat Berharga Negara', Deposito: 'Deposito', Obligasi: 'Obligasi', USD: 'Tabungan USD', Lainnya: 'Investasi lain' };
/** Investasi: kotak per jenis (seperti Harta); ketuk kotak untuk melihat seri-serinya */
function invTilesOrList(list, cards, rowsA) {
  const jenisOf = a => ASSET_BADGE[a.jenis] ? a.jenis : 'Lainnya';
  const order = [...new Set(list.map(jenisOf))];
  if (!S.ui.invOpen || !order.includes(S.ui.invOpen)) {
    S.ui.invOpen = null;
    const tiles = order.map(j => {
      const items = list.filter(a => jenisOf(a) === j), act = items.filter(a => a.status === 'Aktif');
      const nom = act.reduce((s, a) => s + nomRp(a), 0), kup = act.reduce((s, a) => s + assetInfo(a).net, 0);
      const [fg, bg] = ASSET_BADGE[j];
      return `<article class="nk-card hx-tile inv-tile" data-action="invPilih" data-jenis="${esc(j)}" style="--c:${bg}" aria-label="Buka ${esc(INV_NAMA[j] || j)}">
        ${INV_PH[j] ? `<div class="nk-thumb inv-logo"><img src="${INV_PH[j]}" alt="" decoding="async"></div>` : `<div class="nk-thumb"><span class="inv-big">${assetBadgeSvg(Object.assign({}, items[0], { nama: "" }), 64)}</span></div>`}
        <h4>${esc(INV_NAMA[j] || j)}</h4><p>${items.length} seri · ${esc(items.slice(0, 3).map(a => a.nama).join(', '))}${items.length > 3 ? '…' : ''}</p>
        <p>kupon ${fmtShort(kup, 'Rp')}/bln</p>
        <div class="nk-foot"><b>${fmtShort(nom, 'Rp')}</b><span class="nk-plus"><i class="bi bi-arrow-up-right"></i></span></div></article>`;
    }).join('');
    return `<div class="nk-grid hx-tiles mt-1">${tiles}</div>`;
  }
  const j = S.ui.invOpen, idx = list.map((a, i) => jenisOf(a) === j ? i : -1).filter(i => i >= 0);
  const sub = list.filter(a => jenisOf(a) === j), act = sub.filter(a => a.status === 'Aktif');
  const head = `<div class="inv-head"><button class="inv-back" data-action="invTutup" aria-label="Semua investasi"><i class="bi bi-arrow-left"></i></button>
    <div class="inv-ht"><b>${esc(INV_NAMA[j] || j)}</b><span>${sub.length} seri · ${fmtShort(act.reduce((s, a) => s + nomRp(a), 0), 'Rp')} · kupon ${fmtShort(act.reduce((s, a) => s + assetInfo(a).net, 0), 'Rp')}/bln</span></div></div>`;
  return head + finLayout(idx.map(i => cards[i]), invRows(sub));
}
function invRows(list) {
  return `<div class="glist">${list.map(a => { const i = assetInfo(a); return finRow({ act: `data-action="assetOpen" data-id="${a.aset_id}"`, raw: assetBadgeSvg(a, 44), title: a.nama, tint: (ASSET_BADGE[a.jenis] || ASSET_BADGE.Lainnya)[1], fg: (ASSET_BADGE[a.jenis] || ASSET_BADGE.Lainnya)[0],
    badge: a.status !== 'Aktif' ? `<span class="badge-s s-done" style="padding:2px 8px">${esc(a.status)}</span>` : '<span class="badge-s s-active" style="padding:2px 8px">Aktif</span>',
    sub: `${esc(a.jenis)} · ${isUsd(a) ? fmtUsd(a.nominal) + ' ≈ ' + fmtShort(nomRp(a), 'Rp') : fmtShort(a.nominal, 'Rp')} · ${isUsd(a) ? 'bunga' : 'kupon'} ${fmtShort(i.net, 'Rp')}/bln · ${i.k}/${i.n} bln`, pct: i.pct, right: Math.round(i.pct) + '%' }); }).join('')}</div>`;
}
Object.assign(Actions, {
  invPilih: d => { Hist.onSub(); S.ui.invOpen = d.jenis; renderFinance(); window.scrollTo(0, 0); },
  invTutup: () => { if (Hist.backSub()) return; S.ui.invOpen = null; renderFinance(); window.scrollTo(0, 0); }
});
/** Detail pinjaman (gaya detail goal): cincin besar, kartu info, jadwal cicilan */
function loanDetailHtml(l) {
  const i = loanInfo(l), t = today(), pi = isPiutang(l), J = LOAN_JENIS[pi ? 'Piutang' : 'Utang'];
  if (i.bebas) return loanBebasDetailHtml(l, i, J);
  const sched = Array.from({ length: i.n }, (_, x) => ({ no: x + 1, tgl: addMonthsDay(l.tgl_mulai, x, l.tgl_potong) }));
  const all = S.ui.loanAll === l.pinjaman_id, from = all ? 0 : Math.max(0, i.k - 2), to = all ? i.n : Math.min(i.n, i.k + 6);
  const rows = sched.slice(from, to).map(r => { const paid = r.no <= i.k; return `<div class="ln-row ${paid ? 'paid' : ''}${!paid && r.no === i.k + 1 ? ' next' : ''}"><span class="ln-no">${paid ? '<i class="bi bi-check-lg"></i>' : r.no}</span><span class="ln-d">Cicilan ke-${r.no}<small>${fmtDate(r.tgl)}</small></span><b>${fmtShort(i.c, 'Rp')}</b></div>`; }).join('');
  return `<section class="nkd ln-detail" style="--hc:${J.c};--hv:${J.v}" aria-label="Rincian ${pi ? 'piutang' : 'utang'}">
    <div class="nkd-top"><button class="nkd-ib" data-action="loanClose" aria-label="Kembali"><i class="bi bi-arrow-left"></i></button>
      <div class="nkd-tt"><b>Rincian ${pi ? 'piutang' : 'utang'}</b><span>${esc(l.pemberi)} · ${esc(ownerName(l.pemilik_id))}</span></div>
      ${cardMenuBtn(`${!i.done ? `<button data-action="loanLunas" data-id="${l.pinjaman_id}"><i class="bi bi-check2-circle"></i> Tandai lunas</button>` : ''}<button data-action="editLoan" data-id="${l.pinjaman_id}"><i class="bi bi-pencil"></i> Edit</button><button class="danger" data-action="delLoan" data-id="${l.pinjaman_id}"><i class="bi bi-trash3"></i> Hapus</button>`, l.nama)}</div>
    <div class="nkd-ringwrap"><div class="nkd-ring" style="--p:${Math.min(100, i.pct)}%"><div><b>${i.k}<span class="ln-of">/${i.n}</span></b><small>bulan ${pi ? 'diterima' : 'terbayar'}</small></div></div></div>
    <div class="nkd-card">
      <div class="nkd-chips"><span class="nkd-chip"><i class="bi ${pi ? 'bi-person' : 'bi-building'}"></i>${esc(l.pemberi)}</span><span class="nkd-chip"><i class="bi bi-percent"></i>${esc(l.metode)}${Number(l.bunga_persen) ? ' ' + fmtN(l.bunga_persen) + '%' : ''}</span>${i.done ? '<span class="badge-s s-lunas">Lunas</span>' : '<span class="badge-s s-active">Berjalan</span>'}</div>
      <h1>${esc(l.nama)}</h1>
      <div class="nkd-kv"><div><small>Cicilan</small><b>${fmtShort(i.c, 'Rp')}</b></div><div><small>${i.done ? 'Status' : 'Berikutnya'}</small><b>${i.done ? 'Lunas' : fmtDay(i.next)}</b></div><div><small>Lunas</small><b>${MONTHS[+i.lunas.slice(5, 7) - 1]} ${i.lunas.slice(0, 4)}</b></div></div>
      <div class="nkd-val"><div><small>${pi ? 'Sisa diterima' : 'Sisa bayar'}</small><b>${fmtShort(i.sisaBayar, 'Rp')} <span>/ ${fmtShort(i.c * i.n, 'Rp')}</span></b></div>
        <div class="ln-side"><small>Sisa pokok</small><b>${fmtShort(i.sisaPokok, 'Rp')}</b></div></div>
      <div class="ln-meta">Pokok ${fmtVal(l.pokok, 'Rp')} · ${i.n} bulan · potong tiap tgl ${esc(l.tgl_potong)} · mulai ${fmtDate(l.tgl_mulai)}</div>
    </div>
    <div class="card mt-3 ln-sched"><h3>Riwayat cicilan <span class="muted tiny">${i.k} dari ${i.n} ${pi ? 'diterima' : 'terbayar'}</span></h3>${rows}
      ${i.n > to - from ? `<button class="ln-more" data-action="loanAll" data-id="${l.pinjaman_id}">${all ? 'Ringkas riwayat' : `Lihat semua ${i.n} cicilan`}</button>` : all ? `<button class="ln-more" data-action="loanAll" data-id="${l.pinjaman_id}">Ringkas riwayat</button>` : ''}</div>
  </section>`;
}
function loanBebasDetailHtml(l, i, J) {
  const rows = i.pays.map(x => { const r = goalById(x.goal_id); return `<div class="ln-row pl-row"><span class="ln-no in"><i class="bi bi-arrow-down-left"></i></span><span class="ln-d">${fmtDate(x.tanggal)}<small>${x.pay ? esc(x.note || 'Pembayaran') : x.cat !== undefined ? 'Pembayaran' : 'ke ' + esc(r ? r.judul : 'rekening')}${String(x.catatan).includes(' · ') ? ' · ' + esc(String(x.catatan).split(' · ').slice(1).join(' · ')) : ''}</small></span><b class="text-success">+${fmtShort(x.nilai_tambah, 'Rp')}</b><span class="pl-acts">${x.pay ? `<button class="icon-btn sm ghost" data-action="loanBayar" data-id="${l.pinjaman_id}" data-pay="${x.pay}" aria-label="Edit pembayaran"><i class="bi bi-pencil"></i></button><button class="icon-btn sm ghost" data-action="plPayDel" data-id="${x.pay}" aria-label="Hapus pembayaran"><i class="bi bi-trash3"></i></button>` : x.cat !== undefined ? `<button class="icon-btn sm ghost" data-action="loanBayar" data-id="${l.pinjaman_id}" data-i="${x.cat}" aria-label="Edit pembayaran"><i class="bi bi-pencil"></i></button><button class="icon-btn sm ghost" data-action="plCatDel" data-id="${l.pinjaman_id}" data-i="${x.cat}" aria-label="Hapus pembayaran"><i class="bi bi-trash3"></i></button>` : x.user_id === S.me.user_id ? `<button class="icon-btn sm ghost" data-action="deleteLog" data-id="${x.log_id}" aria-label="Hapus pembayaran"><i class="bi bi-trash3"></i></button>` : ''}</span></div>`; }).join('');
  return `<section class="nkd ln-detail" style="--hc:${J.c};--hv:${J.v}" aria-label="Rincian piutang">
    <div class="nkd-top"><button class="nkd-ib" data-action="loanClose" aria-label="Kembali"><i class="bi bi-arrow-left"></i></button>
      <div class="nkd-tt"><b>Rincian piutang</b><span>${esc(l.pemberi)} · ${esc(ownerName(l.pemilik_id))}</span></div>
      ${cardMenuBtn(`${!i.done ? `<button data-action="loanBayar" data-id="${l.pinjaman_id}"><i class="bi bi-plus-lg"></i> Catat pembayaran</button><button data-action="loanLunas" data-id="${l.pinjaman_id}"><i class="bi bi-check2-circle"></i> Tandai lunas</button>` : ''}<button data-action="editLoan" data-id="${l.pinjaman_id}"><i class="bi bi-pencil"></i> Edit</button><button class="danger" data-action="delLoan" data-id="${l.pinjaman_id}"><i class="bi bi-trash3"></i> Hapus</button>`, l.nama)}</div>
    <div class="nkd-ringwrap"><div class="nkd-ring" style="--p:${Math.min(100, i.pct)}%"><div><b>${Math.round(i.pct)}<span class="ln-of">%</span></b><small>sudah diterima</small></div></div></div>
    <div class="nkd-card">
      <div class="nkd-chips"><span class="nkd-chip"><i class="bi bi-person"></i>${esc(l.pemberi)}</span><span class="nkd-chip"><i class="bi bi-shuffle"></i>Cicilan tidak tentu</span>${i.done ? '<span class="badge-s s-lunas">Lunas</span>' : '<span class="badge-s s-active">Berjalan</span>'}</div>
      <h1>${esc(l.nama)}</h1>
      <div class="nkd-kv"><div><small>Diterima</small><b>${fmtShort(i.paid, 'Rp')}</b></div><div><small>Pembayaran</small><b>${i.n}×</b></div><div><small>Terakhir</small><b>${i.lunas ? fmtDay(i.lunas) : '—'}</b></div></div>
      <div class="nkd-val"><div><small>Sisa diterima</small><b>${fmtShort(i.sisaBayar, 'Rp')} <span>/ ${fmtShort(l.pokok, 'Rp')}</span></b></div>
        ${!i.done ? `<button class="btn btn-dark btn-sm ln-bayar" data-action="loanBayar" data-id="${l.pinjaman_id}"><i class="bi bi-plus-lg"></i> Catat bayar</button>` : ''}</div>
      <div class="ln-meta">Pokok ${fmtVal(l.pokok, 'Rp')} · dipinjam ${fmtDate(l.tgl_mulai)}${loanNote(l) ? ' · ' + esc(loanNote(l)) : ''}</div>
    </div>
    <div class="card mt-3 ln-sched"><h3>Riwayat pembayaran <span class="muted tiny">${i.n} kali</span></h3>${rows || '<p class="muted tiny mb-0">Belum ada pembayaran. Ketuk <b>Catat pembayaran</b> setiap kali menerima uang.</p>'}</div>
  </section>`;
}
function openLoanBayar(id, idx, payId) {
  const l = S.loans.find(x => x.pinjaman_id === id); if (!l) return;
  const pr = payId ? (S.loanPays || []).find(x => x.bayar_id === payId) : null;
  const i = loanInfo(l), ed = pr ? { tanggal: String(pr.tanggal).slice(0, 10), nilai_tambah: Number(pr.jumlah), note: pr.catatan || '' } : idx !== undefined && idx !== '' ? plCatGet(l)[Number(idx)] : null;
  const srv = Array.isArray(S.loanPays);
  openSheet(ed ? 'Edit Pembayaran Piutang' : 'Catat Pembayaran Piutang', `<form data-form="loanBayar" novalidate>
    <input type="hidden" name="pinjaman_id" value="${esc(id)}"><input type="hidden" name="idx" value="${ed && !pr ? Number(idx) : ''}"><input type="hidden" name="pay" value="${pr ? esc(pr.bayar_id) : ''}">
    <p class="muted tiny">${esc(l.nama)} · sisa ${fmtVal(i.sisaBayar, 'Rp')}</p>
    <div class="grid-2">
      <label class="field"><span>Jumlah diterima (Rp)</span><input name="jumlah" inputmode="numeric" data-money placeholder="${fmtN(Math.min(i.sisaBayar, 1000000))}" value="${ed ? fmtN(ed.nilai_tambah) : ''}" required><em class="field-err"></em></label>
      <label class="field"><span>Tanggal</span><input type="date" name="tanggal" value="${ed ? ed.tanggal : today()}"></label>
    </div>
    ${srv ? `<label class="field"><span>Catatan <small>(opsional)</small></span><input name="catatan" maxlength="120" value="${esc(ed && ed.note || '')}" placeholder="mis. transfer, tunai"></label>` : ''}
    <div class="sheet-foot"><button type="button" class="btn btn-soft" data-action="closeSheet">Batal</button><button class="btn btn-dark" type="submit">Simpan</button></div>
  </form>`);
}
Object.assign(Forms, {
  loanBayar: f => {
    const l = S.loans.find(x => x.pinjaman_id === f.pinjaman_id.value), g = null; if (!l) return;
    const n = parseNum(f.jumlah.value, true), fd = f.jumlah.closest('.field');
    if (!(n > 0)) { fd.classList.add('invalid'); fd.querySelector('.field-err').textContent = 'Isi jumlah yang diterima.'; return; }
    if (!g && Array.isArray(S.loanPays)) {
      const ex = f.pay.value ? S.loanPays.find(x => x.bayar_id === f.pay.value) : null;
      const rec = Object.assign(ex || { bayar_id: uid(), pinjaman_id: l.pinjaman_id, dibuat_oleh: S.me.user_id, dibuat_pada: nowIso() },
        { tanggal: f.tanggal.value || today(), jumlah: n, catatan: f.catatan ? f.catatan.value.trim() : '', diubah_pada: nowIso() });
      if (!ex) S.loanPays.push(rec);
      const st0 = l.status; if (l.status === 'Lunas') l.status = 'Berjalan';
      const i = loanInfo(l); if (i.done) l.status = 'Lunas';
      const stChanged = st0 !== l.status;
      saveSnapshot(); closeSheet(); renderAll(); toast(i.done ? 'Piutang lunas 🎉' : ex ? `Pembayaran diperbarui · sisa ${fmtShort(i.sisaBayar, 'Rp')}` : `+${fmtShort(n, 'Rp')} diterima · sisa ${fmtShort(i.sisaBayar, 'Rp')}`);
      Outbox.push('saveLoanPay', [{ bayar_id: rec.bayar_id, pinjaman_id: rec.pinjaman_id, tanggal: rec.tanggal, jumlah: rec.jumlah, catatan: rec.catatan }]);
      if (stChanged) { l.diubah_pada = nowIso(); Outbox.push('saveLoan', [l]); }
      return;
    }
    if (!g) {
      const arr = plCatGet(l), rec = { tanggal: f.tanggal.value || today(), nilai_tambah: n }, ei = f.idx.value;
      if (ei !== '' && arr[Number(ei)]) arr[Number(ei)] = rec; else arr.push(rec);
      const old = l.catatan; plCatSet(l, arr);
      if (l.catatan.length > 300) { l.catatan = old; fd.classList.add('invalid'); fd.querySelector('.field-err').textContent = 'Ruang penyimpanan pembayaran piutang ini sudah penuh.'; return; }
      if (l.status === 'Lunas') l.status = 'Berjalan';
      const i = loanInfo(l); if (i.done) l.status = 'Lunas'; l.diubah_pada = nowIso();
      saveSnapshot(); closeSheet(); renderAll(); toast(i.done ? 'Piutang lunas 🎉' : ei !== '' ? `Pembayaran diperbarui · sisa ${fmtShort(i.sisaBayar, 'Rp')}` : `+${fmtShort(n, 'Rp')} diterima · sisa ${fmtShort(i.sisaBayar, 'Rp')}`);
      Outbox.push('saveLoan', [l]); return;
    }
    const t = f.tanggal.value || today(), cat = `Terima piutang ${l.nama}${f.catatan.value.trim() ? ' · ' + f.catatan.value.trim() : ''}`.slice(0, 300);
    const log = { log_id: uid(), goal_id: g.goal_id, tanggal: t, user_id: S.me.user_id, nilai_tambah: n, catatan: cat, foto_url: '', dibuat_pada: nowIso() };
    S.logs.push(log); g.nilai_saat_ini = Number(g.nilai_saat_ini) + n; syncStatusLocal(g); S.ui.plRek = g.goal_id;
    const i = loanInfo(l); if (i.done && l.status !== 'Lunas') { l.status = 'Lunas'; l.diubah_pada = nowIso(); Outbox.push('saveLoan', [l]); }
    saveSnapshot(); closeSheet(); renderAll(); toast(i.done ? 'Piutang lunas 🎉' : `+${fmtShort(n, 'Rp')} diterima · sisa ${fmtShort(i.sisaBayar, 'Rp')}`);
    Outbox.push('addProgress', [{ log_id: log.log_id, goal_id: g.goal_id, nilai_tambah: n, catatan: cat, tanggal: t }, null]);
  }
});
Object.assign(Actions, {
  loanBayar: d => openLoanBayar(d.id, d.i, d.pay),
  plPayDel: d => confirmBox({ title: 'Hapus pembayaran ini?', text: 'Sisa piutang akan bertambah lagi.', ok: 'Hapus', danger: true }, () => {
    const p = (S.loanPays || []).find(x => x.bayar_id === d.id); if (!p) return;
    S.loanPays = S.loanPays.filter(x => x.bayar_id !== d.id);
    const l = S.loans.find(x => x.pinjaman_id === p.pinjaman_id);
    if (l && l.status === 'Lunas' && !loanInfo(Object.assign({}, l, { status: 'Berjalan' })).done) { l.status = 'Berjalan'; l.diubah_pada = nowIso(); Outbox.push('saveLoan', [l]); }
    saveSnapshot(); renderAll(); toast('Pembayaran dihapus'); Outbox.push('deleteLoanPay', [d.id]);
  }),
  plCatDel: d => confirmBox({ title: 'Hapus pembayaran ini?', text: 'Sisa piutang akan bertambah lagi.', ok: 'Hapus', danger: true }, () => {
    const l = S.loans.find(x => x.pinjaman_id === d.id); if (!l) return;
    const arr = plCatGet(l); arr.splice(Number(d.i), 1); plCatSet(l, arr);
    if (l.status === 'Lunas' && !loanInfo(Object.assign({}, l, { status: 'Berjalan' })).done) l.status = 'Berjalan';
    l.diubah_pada = nowIso(); saveSnapshot(); renderAll(); toast('Pembayaran dihapus'); Outbox.push('saveLoan', [l]);
  }),
  loanOpen: d => { Hist.onSub(); S.ui.loanOpen = d.id; renderFinance(); window.scrollTo(0, 0); },
  loanAll: d => { S.ui.loanAll = S.ui.loanAll === d.id ? null : d.id; const y = window.scrollY; renderFinance(); window.scrollTo(0, y); },
  loanClose: () => { if (Hist.backSub()) return; S.ui.loanOpen = null; renderFinance(); window.scrollTo(0, 0); }
});
/** Rincian rekening (gaya rincian pinjaman) */
function rekDetailHtml(g) {
  const r = REK_JENIS[rekJenis(g)] || REK_JENIS.Lainnya, usd = isUsdRek(g), ym = today().slice(0, 7);
  const linked = S.assets.filter(a => a.status === 'Aktif' && a.goal_tujuan_id === g.goal_id), perBulan = linked.reduce((t, a) => t + assetInfo(a).net, 0);
  const main = !!parseMeta(g.meta).utama, total = rekList().reduce((t, x) => t + rekRp(x), 0), share = total ? rekRp(g) / total * 100 : 0;
  const logs = S.logs.filter(l => l.goal_id === g.goal_id).sort((a, b) => String(b.tanggal + b.dibuat_pada).localeCompare(String(a.tanggal + a.dibuat_pada)));
  const masuk = logs.filter(l => String(l.tanggal).slice(0, 7) === ym && Number(l.nilai_tambah) > 0).reduce((t, l) => t + Number(l.nilai_tambah), 0);
  const keluar = logs.filter(l => String(l.tanggal).slice(0, 7) === ym && Number(l.nilai_tambah) < 0).reduce((t, l) => t - Number(l.nilai_tambah), 0);
  let kv, meta;
  if (usd) {   // tabungan dolar: yang penting kurs, modal rata-rata, dan untung/rugi selisih kurs
    const u = rekUsd(g), modal = Number(g.nilai_saat_ini || 0), avg = u ? modal / u : 0, sel = rekRp(g) - modal;
    kv = [['Kurs hari ini', fmtVal(Math.round(kursUsd()), 'Rp')], ['Rata-rata beli', avg ? fmtVal(Math.round(avg), 'Rp') : '-'],
      ['Selisih kurs', `${sel >= 0 ? '+' : '−'}${fmtShort(Math.abs(sel), 'Rp')}`, sel >= 0 ? 'var(--green-ink,#1B7F3A)' : 'var(--red-ink)']];
    meta = `<i class="bi bi-cash-stack"></i> Modal rupiah ${fmtVal(modal, 'Rp')} · nilai sekarang ${fmtVal(rekRp(g), 'Rp')}${avg ? ` · ${sel >= 0 ? 'untung' : 'rugi'} ${fmtN(Math.round(Math.abs(sel) / modal * 1000) / 10)}%` : ''}`;
  } else if (linked.length || main) {   // rekening penerima kupon investasi
    kv = [['Masuk bln ini', fmtShort(masuk, 'Rp')], ['Kupon /bln', perBulan ? fmtShort(perBulan, 'Rp') : '-'], ['Investasi', `${linked.length} seri`]];
    meta = `<i class="bi bi-arrow-return-right"></i> ${linked.length ? `${linked.length} investasi mengirim kupon ke sini · ±${fmtShort(perBulan, 'Rp')}/bln` : 'Belum ada kupon yang diarahkan ke sini'}`;
  } else {   // rekening biasa
    kv = [['Masuk bln ini', fmtShort(masuk, 'Rp')], ['Keluar bln ini', fmtShort(keluar, 'Rp')], ['Transaksi', `${logs.length}×`]];
    meta = `<i class="bi bi-clock-history"></i> ${logs.length ? `Transaksi terakhir ${fmtDate(logs[0].tanggal)}` : 'Belum ada transaksi'}`;
  }
  const all = S.ui.rekAll === g.goal_id, shown = all ? logs : logs.slice(0, 8);
  const rows = shown.map(l => { const v = Number(l.nilai_tambah), up = v >= 0;
    return `<div class="ln-row"><span class="ln-no ${up ? 'in' : 'out'}"><i class="bi ${up ? 'bi-arrow-down-left' : 'bi-arrow-up-right'}"></i></span><span class="ln-d">${esc(l.catatan || (up ? 'Setoran' : 'Penarikan'))}<small>${fmtDate(l.tanggal)} · ${esc((userById(l.user_id) || {}).nama || '')}</small></span><b style="color:${up ? '#1DB45A' : '#E5484D'}">${up ? '+' : '−'}${fmtShort(Math.abs(v), 'Rp')}</b></div>`; }).join('');
  const menu = `<button data-action="${usd ? 'usdTx' : 'logProgress'}" data-id="${g.goal_id}"><i class="bi bi-arrow-left-right"></i> Setor / tarik</button>${canEdit(g) ? `<button data-action="rekEdit" data-id="${g.goal_id}"><i class="bi bi-pencil"></i> Edit</button>` : ''}${canDelRek(g) ? `<button class="danger" data-action="rekHapus" data-id="${g.goal_id}"><i class="bi bi-trash3"></i> Hapus</button>` : ''}`;
  return `<section class="nkd ln-detail" style="--ln:#1DB45A;--hc:${esc(goalColor(g))};--hv:${vividColor(goalColor(g))}" aria-label="Rincian rekening">
    <div class="nkd-top"><button class="nkd-ib" data-action="rekClose" aria-label="Kembali"><i class="bi bi-arrow-left"></i></button>
      <div class="nkd-tt"><b>Rincian rekening</b><span>${esc(rekLabel(rekJenis(g)))}${main ? ' · penerima kupon' : ''}</span></div>
      ${cardMenuBtn(menu, g.judul)}</div>
    <div class="nkd-ringwrap"><div class="nkd-ring" style="--p:${Math.min(100, share)}%"><div><b>${Math.round(share)}<span class="ln-of">%</span></b><small>dari total saldo</small></div></div>
      <div class="nkd-side">${rekIc(rekJenis(g), 44)}</div></div>
    <div class="nkd-card">
      <div class="nkd-chips"><span class="nkd-chip"><i class="bi ${r.ic}"></i>${esc(rekLabel(rekJenis(g)))}</span>${main ? '<span class="badge-s s-done"><i class="bi bi-star-fill"></i> Penerima kupon</span>' : ''}</div>
      <h1>${esc(g.judul)}</h1>
      <div class="nkd-kv">${kv.map(([k, v, c]) => `<div><small>${k}</small><b${c ? ` style="color:${c}"` : ''}>${v}</b></div>`).join('')}</div>
      <div class="nkd-val"><div><small>Saldo</small>${(() => { const t = usd ? fmtUsd(rekUsd(g)) : fmtVal(g.nilai_saat_ini, 'Rp'), fs = t.length > 15 ? 20 : t.length > 12 ? 23 : ''; return `<b class="rk-full"${fs ? ` style="font-size:${fs}px"` : ''}>${t}${usd ? `<span class="d-block">≈ ${fmtVal(rekRp(g), 'Rp')}</span>` : ''}</b>`; })()}</div>
        <div class="nkd-step"><button data-action="${usd ? 'usdTx' : 'logProgress'}" data-id="${g.goal_id}" data-arah="-1" aria-label="Tarik"><i class="bi bi-dash-lg"></i></button><span>Tarik</span><button class="d" data-action="${usd ? 'usdTx' : 'logProgress'}" data-id="${g.goal_id}" aria-label="Setor"><i class="bi bi-plus-lg"></i></button></div></div>
      <div class="ln-meta">${meta}</div>
    </div>
    <div class="card mt-3 ln-sched"><h3>Riwayat transaksi <span class="muted tiny">${logs.length} transaksi</span></h3>${rows || '<p class="tiny muted mb-0">Belum ada transaksi.</p>'}
      ${logs.length > 8 ? `<button class="ln-more" data-action="rekAll" data-id="${g.goal_id}">${all ? 'Ringkas riwayat' : `Lihat semua ${logs.length} transaksi`}</button>` : ''}</div>
  </section>`;
}
Object.assign(Actions, {
  rekOpen: d => { closeCardMenu(); Hist.onSub(); S.ui.rekOpen = d.id; renderFinance(); window.scrollTo(0, 0); },
  rekClose: () => { if (Hist.backSub()) return; S.ui.rekOpen = null; renderFinance(); window.scrollTo(0, 0); },
  rekAll: d => { S.ui.rekAll = S.ui.rekAll === d.id ? null : d.id; const y = window.scrollY; renderFinance(); window.scrollTo(0, y); }
});
/** Rincian investasi (gaya rincian pinjaman) */
function assetDetailHtml(a) {
  const i = assetInfo(a), g = goalById(a.goal_tujuan_id), [afg, abg] = ASSET_BADGE[a.jenis] || ASSET_BADGE.Lainnya;
  const all = S.ui.assetAll === a.aset_id, from = all ? 0 : Math.max(0, i.k - 2), to = all ? i.n : Math.min(i.n, i.k + 6);
  const rows = Array.from({ length: i.n }, (_, x) => ({ no: x + 1, tgl: addMonthsDay(a.tgl_mulai, x + 1, a.tgl_kupon) })).slice(from, to).map(r => { const paid = r.no <= i.k;
    const isNext = !paid && r.no === i.k + 1 && a.status === 'Aktif';
    let ring = '';
    if (isNext) { const prev = r.no === 1 ? a.tgl_mulai : addMonthsDay(a.tgl_mulai, r.no - 1, a.tgl_kupon), tot = Math.max(1, dayDiff(prev, r.tgl)), jalan = Math.min(tot, Math.max(0, dayDiff(prev, today()))); ring = ` style="--rp:${Math.round(jalan / tot * 100)}%"`; }
    return `<div class="ln-row ${paid ? 'paid' : ''}${isNext ? ' next' : ''}"><span class="ln-no${isNext ? ' ln-prog' : ''}"${ring}${isNext ? ` title="${dayDiff(today(), r.tgl)} hari lagi"` : ''}>${paid ? '<i class="bi bi-check-lg"></i>' : r.no}</span><span class="ln-d">Kupon ke-${r.no}<small>${fmtDate(r.tgl)}${isNext ? ` · ${dayDiff(today(), r.tgl)} hari lagi` : ''}</small></span><b>${fmtShort(i.net, 'Rp')}</b></div>`; }).join('');
  return `<section class="nkd ln-detail" style="--ln:${afg};--hc:${abg};--hv:${vividColor(abg)}" aria-label="Rincian investasi">
    <div class="nkd-top"><button class="nkd-ib" data-action="assetClose" aria-label="Kembali"><i class="bi bi-arrow-left"></i></button>
      <div class="nkd-tt"><b>Rincian investasi</b><span>${esc(a.jenis)} · ${esc(ownerName(a.pemilik_id))}</span></div>
      ${cardMenuBtn(`<button data-action="editAsset" data-id="${a.aset_id}"><i class="bi bi-pencil"></i> Edit</button><button class="danger" data-action="delAsset" data-id="${a.aset_id}"><i class="bi bi-trash3"></i> Hapus</button>`, a.nama)}</div>
    <div class="nkd-ringwrap"><div class="nkd-ring" style="--p:${Math.min(100, i.pct)}%"><div><b>${i.k}<span class="ln-of">/${i.n}</span></b><small>kupon diterima</small></div></div>
      <div class="nkd-side"><span class="asset-logo">${assetBadgeSvg(a, 44)}</span></div></div>
    <div class="nkd-card">
      <div class="nkd-chips"><span class="nkd-chip"><i class="bi bi-bank"></i>${esc(a.jenis)}</span><span class="nkd-chip"><i class="bi bi-percent"></i>kupon ${fmtN(a.kupon_persen)}% · pajak ${fmtN(a.pajak_persen)}%</span>${a.status !== 'Aktif' ? `<span class="badge-s s-lunas">${esc(a.status)}</span>` : '<span class="badge-s s-active">Aktif</span>'}</div>
      <h1>${esc(a.nama)}</h1>
      <div class="nkd-kv"><div><small>Kupon /bln</small><b>${fmtShort(i.net, "Rp")}</b></div><div><small>${i.next && a.status === 'Aktif' ? 'Berikutnya' : 'Status'}</small><b>${i.next && a.status === 'Aktif' ? fmtDay(i.next) : 'Selesai'}</b></div><div><small>Jatuh tempo</small><b>${MONTHS[+i.maturity.slice(5, 7) - 1]} ${i.maturity.slice(0, 4)}</b></div></div>
      <div class="nkd-val"><div><small>Nominal</small><b>${nomText(a)}</b></div>
        <div class="ln-side"><small>Kupon diterima</small><b>±${fmtShort(i.received, 'Rp')}</b></div></div>
      <div class="ln-meta"><i class="bi bi-arrow-return-right"></i> Kupon masuk ke <b style="color:var(--text)">${g ? esc(g.judul) : 'tidak diarahkan'}</b> · ${i.left} bulan lagi · mulai ${fmtDate(a.tgl_mulai)}${i.posted ? ' · tercatat otomatis ' + fmtShort(i.posted, 'Rp') : ''}</div>
    </div>
    <div class="card mt-3 ln-sched"><h3>Riwayat kupon <span class="muted tiny">${i.k} dari ${i.n} diterima</span></h3>${rows}
      ${i.n > 8 ? `<button class="ln-more" data-action="assetAll" data-id="${a.aset_id}">${all ? 'Ringkas riwayat' : `Lihat semua ${i.n} kupon`}</button>` : ''}</div>
  </section>`;
}
Object.assign(Actions, {
  assetOpen: d => { Hist.onSub(); S.ui.assetOpen = d.id; renderFinance(); window.scrollTo(0, 0); },
  assetClose: () => { if (Hist.backSub()) return; S.ui.assetOpen = null; renderFinance(); window.scrollTo(0, 0); },
  assetAll: d => { S.ui.assetAll = S.ui.assetAll === d.id ? null : d.id; const y = window.scrollY; renderFinance(); window.scrollTo(0, y); }
});
const LOAN_JENIS = {
  Utang: { c: '#E8D3F5', v: '#8E4FC7', fg: '#7E3FB3', ic: 'bi-credit-card', sub: 'Pinjaman perusahaan, bank, dll', who: 'Pemberi' },
  Piutang: { c: '#CFF2D6', v: '#1DB45A', fg: '#178A47', ic: 'bi-cash-coin', sub: 'Uang yang dipinjam orang lain', who: 'Peminjam' }
};
function finLoansHtml() {
  const jn = LOAN_JENIS[S.ui.loanJenis] ? S.ui.loanJenis : null;
  if (!jn) {
    const tile = j => { const L = j === 'Piutang' ? piutangList() : utangList(), J = LOAN_JENIS[j];
      const run = L.filter(l => l.status !== 'Lunas' && !loanInfo(l).done), sisa = run.reduce((s, l) => s + loanInfo(l).sisaBayar, 0), bln = run.reduce((s, l) => s + loanInfo(l).c, 0);
      return `<article class="nk-card hx-tile ln-tile" data-action="loanJenisPilih" data-jenis="${j}" style="--c:${J.c}" role="button" tabindex="0" aria-label="Buka ${j}">
        <div class="nk-thumb has-ph" style="--c:${J.c}"><img class="nk-ph-cover" src="img/ph/${j.toLowerCase()}.webp" alt="" decoding="async"><span class="nk-tag">${L.length}</span></div>
        <h4>${j}</h4><p>${run.length ? `${fmtShort(bln, 'Rp')}/bln · ${run.length} berjalan` : L.length ? 'Semua lunas' : J.sub}</p>
        <div class="nk-foot"><b>${run.length ? fmtShort(sisa, 'Rp') : '—'}</b><span class="nk-plus"><i class="bi bi-arrow-up-right"></i></span></div></article>`; };
    const ru = utangList().filter(l => l.status !== 'Lunas' && !loanInfo(l).done), rp = piutangList().filter(l => l.status !== 'Lunas' && !loanInfo(l).done);
    return `${finSumHead(`Sisa utang ${fmtVal(ru.reduce((s, l) => s + loanInfo(l).sisaBayar, 0), 'Rp')}`, rp.length ? `Sisa piutang ${fmtVal(rp.reduce((s, l) => s + loanInfo(l).sisaBayar, 0), 'Rp')}` : '', '',
        '<button class="btn btn-dark btn-sm" data-action="newLoan"><i class="bi bi-plus-lg"></i> Tambah</button>')}
      <div class="nk-grid hx-tiles mt-3">${tile('Utang')}${tile('Piutang')}</div>`;
  }
  const J = LOAN_JENIS[jn], pi = jn === 'Piutang';
  const list = (pi ? piutangList() : utangList()).sort((a, b) => (loanInfo(a).done ? 1 : 0) - (loanInfo(b).done ? 1 : 0));
  const cards = list.map(l => {
    const i = loanInfo(l);
    const aktif = !i.done && i.next, prev = i.k > 0 ? addMonthsDay(l.tgl_mulai, i.k - 1, l.tgl_potong) : l.tgl_mulai;
    const tot = aktif ? Math.max(1, dayDiff(prev, i.next)) : 1, sisaH = aktif ? Math.max(0, dayDiff(today(), i.next)) : 0, rp = aktif ? Math.round(Math.min(tot, Math.max(0, tot - sisaH)) / tot * 100) : 100;
    return `<div class="card tint fin-note iv-card loan-card tap-card" data-action="loanOpen" data-id="${l.pinjaman_id}" role="button" tabindex="0" style="--c:${J.c};--cv:${J.v};--fg:${J.fg}">
      <div class="iv-top">
        <span class="iv-logo ln-logo"><i class="bi ${J.ic}"></i></span>
        <div class="iv-id"><div class="iv-name">${esc(l.nama)}</div><div class="iv-pills"><span class="iv-pill">${esc(l.pemberi)}</span><span class="iv-pill"><i class="bi bi-person"></i> ${esc(ownerName(l.pemilik_id))}</span></div></div>
        <div class="iv-amt"><b>${fmtShort(l.pokok, 'Rp')}</b><small>pokok${Number(l.bunga_persen) ? ' · ' + fmtN(l.bunga_persen) + '%' : ''}</small></div>
      </div>
      ${i.bebas ? `<div class="iv-next${i.done ? ' done' : ''}">${i.done ? '<i class="bi bi-check2-circle"></i>' : `<span class="iv-ring" style="--rp:${Math.round(i.pct)}%"><span>${Math.round(i.pct)}</span></span>`}<div class="iv-nx"><small>${i.done ? 'Lunas' : 'Sudah diterima'}</small><b>${fmtShort(i.paid, 'Rp')} · sisa ${fmtShort(i.sisaBayar, 'Rp')}</b></div>${i.done ? '' : `<button class="btn btn-dark btn-sm ln-bayar" data-action="loanBayar" data-id="${l.pinjaman_id}"><i class="bi bi-plus-lg"></i> Bayar</button>`}</div>`
      : aktif ? `<div class="iv-next"><span class="iv-ring" style="--rp:${rp}%"><span>${i.k + 1}</span></span><div class="iv-nx"><small>${pi ? 'Cicilan masuk berikutnya' : 'Cicilan berikutnya'}</small><b>${fmtDay(i.next)} · ${sisaH ? sisaH + ' hari lagi' : 'hari ini'}</b></div><b class="iv-plus${pi ? '' : ' ln-minus'}">${pi ? '+' : '−'}${fmtShort(i.c, 'Rp')}</b></div>`
        : `<div class="iv-next done"><i class="bi bi-check2-circle"></i><div class="iv-nx"><b>Lunas</b><small>${i.n} cicilan ${pi ? 'diterima' : 'terbayar'}</small></div></div>`}
      <div class="iv-bar"><i style="width:${Math.min(100, i.pct)}%"></i></div>
      <div class="iv-foot">${i.bebas ? `<span>${i.n} pembayaran</span><span>${i.lunas ? 'terakhir ' + fmtDay(i.lunas) : 'dipinjam ' + fmtDay(l.tgl_mulai)}</span>` : `<span>${i.k} dari ${i.n} cicilan</span><span>lunas ${MONTHS[+i.lunas.slice(5, 7) - 1]} ${i.lunas.slice(0, 4)}</span>`}</div>
    </div>`;
  });
  const rowsL = `<div class="glist">${list.map(l => { const i = loanInfo(l); return finRow({ act: `data-action="loanOpen" data-id="${l.pinjaman_id}"`, ic: `<i class="bi ${J.ic}"></i>`, c: J.c, title: l.nama,
    badge: i.done ? '<span class="badge-s s-lunas" style="padding:2px 8px">Lunas</span>' : '<span class="badge-s s-active" style="padding:2px 8px">Berjalan</span>',
    sub: `${esc(l.pemberi)} · ${i.bebas ? 'tidak tentu' : fmtShort(i.c, 'Rp') + '/bln'} · sisa ${fmtShort(i.sisaBayar, 'Rp')}`, pct: i.pct, right: i.bebas ? Math.round(i.pct) + '%' : i.k + '/' + i.n }); }).join('')}</div>`;
  const runL = list.filter(l => l.status !== 'Lunas' && !loanInfo(l).done);
  const head = `<div class="ln-jhead"><button class="inv-back" data-action="loanJenisTutup" aria-label="Kembali ke Utang & Piutang"><i class="bi bi-arrow-left"></i></button>
    <div class="inv-ht"><b>${jn}</b><span>${pi ? 'Sisa diterima' : 'Sisa cicilan'} ${fmtShort(runL.reduce((s, l) => s + loanInfo(l).sisaBayar, 0), 'Rp')} · ${fmtShort(runL.reduce((s, l) => s + loanInfo(l).c, 0), 'Rp')}/bln</span></div>
    <button class="btn btn-dark btn-sm" data-action="newLoan" data-jenis="${jn}"><i class="bi bi-plus-lg"></i> Tambah</button></div>`;
  return `${head}
    ${list.length ? finLayout(cards, rowsL) : `<div class="card">${emptyHtml(J.ic, `Belum ada ${jn.toLowerCase()} tercatat.`, `<button class="btn btn-dark btn-sm" data-action="newLoan" data-jenis="${jn}">Tambah ${jn.toLowerCase()}</button>`)}</div>`}`;
}
Object.assign(Actions, {
  loanJenisPilih: d => { Hist.onSub(); S.ui.loanJenis = d.jenis; renderFinance(); window.scrollTo(0, 0); },
  loanJenisTutup: () => { if (Hist.backSub()) return; S.ui.loanJenis = null; renderFinance(); window.scrollTo(0, 0); }
});

// ============================================================
// FORM: INVESTASI, PINJAMAN, TANGGAL PELAKSANAAN
// ============================================================
function ownerOptions(cur) {
  return `<option value="">Bersama</option>` + S.users.map(u => `<option value="${u.user_id}" ${cur === u.user_id ? 'selected' : ''}>${esc(u.nama)}</option>`).join('');
}
function openAssetForm(id) {
  const a = S.assets.find(x => x.aset_id === id) || { aset_id: uid(), nama: '', jenis: 'SR', pemilik_id: '', nominal: '', kupon_persen: '', pajak_persen: 10, tenor_bulan: 36, tgl_mulai: today(), tgl_kupon: 10, goal_tujuan_id: (utamaGoal() || {}).goal_id || '', status: 'Aktif', catatan: '' };
  const goals = rekList().concat(S.goals.filter(g => g.tipe_target === 'Finansial' && g.status !== 'Arsip'));
  openSheet(id ? 'Edit Investasi' : 'Investasi Baru', `
  <form data-form="asset" novalidate>
    <input type="hidden" name="aset_id" value="${esc(a.aset_id)}">
    <div class="grid-2">
      <label class="field"><span>Jenis</span><select name="jenis" data-change="assetJenis">${ASSET_TYPES.filter(t => t !== 'USD' || a.jenis === 'USD').map(t => `<option value="${t}" ${a.jenis === t ? 'selected' : ''}>${ASSET_LABEL[t] || t}</option>`).join('')}</select></label>
      <label class="field"><span>Seri / nama</span><input name="nama" maxlength="60" required value="${esc(a.nama)}" placeholder="mis. SR019"><em class="field-err"></em></label>
      <label class="field"><span id="nomLbl">${isUsd(a) ? 'Saldo (USD)' : 'Nominal (Rp)'}</span><input name="nominal" inputmode="decimal" ${isUsd(a) ? '' : 'data-money'} data-input="assetCalc" value="${a.nominal ? (isUsd(a) ? Number(a.nominal).toLocaleString('id-ID', { maximumFractionDigits: 2 }) : fmtN(a.nominal)) : ''}" placeholder="${isUsd(a) ? '1.500' : '50.000.000'}"><em class="field-err"></em></label>
      <label class="field"><span>Kupon / bunga per tahun (%)</span><input name="kupon_persen" inputmode="decimal" data-input="assetCalc" value="${esc(a.kupon_persen)}" placeholder="5"><em class="field-err"></em></label>
      <label class="field"><span>Tenor (bulan)</span><input name="tenor_bulan" type="number" min="1" max="600" data-input="assetCalc" value="${esc(a.tenor_bulan)}"></label>
      <label class="field"><span>Pajak kupon (%)</span><input name="pajak_persen" inputmode="decimal" data-input="assetCalc" value="${esc(a.pajak_persen)}"></label>
      <label class="field"><span>Tanggal mulai (setelmen)</span><input type="date" name="tgl_mulai" data-change="assetCalc" value="${esc(a.tgl_mulai)}"></label>
      <label class="field"><span>Kupon dibayar tiap tanggal</span><input name="tgl_kupon" type="number" min="1" max="31" data-input="assetCalc" value="${esc(a.tgl_kupon)}"></label>
    </div>
    <div id="kursBox" class="mb-3" ${isUsd(a) ? '' : 'hidden'}>${kursInfoHtml()}<small class="d-block muted mt-1">Bunga dolar dikonversi ke Rupiah dengan kurs ini saat dicatat ke tabungan.</small></div>
    <label class="field"><span>Kupon bulanan masuk ke rekening / tabungan</span><select name="goal_tujuan_id"><option value="">— tidak diarahkan —</option>${goals.map(g => `<option value="${g.goal_id}" ${a.goal_tujuan_id === g.goal_id ? 'selected' : ''}>${isRek(g) ? esc(rekLabel(rekJenis(g))) + ' · ' : ''}${esc(g.judul)}${parseMeta(g.meta).utama ? ' ★' : ''}</option>`).join('')}</select>
      <small>Setiap tanggal kupon, kupon bersih otomatis dicatat sebagai setoran ke tabungan ini.</small></label>
    <div class="grid-2">
      <label class="field"><span>Pemilik</span><select name="pemilik_id">${ownerOptions(a.pemilik_id)}</select></label>
      ${id ? `<label class="field"><span>Status</span><select name="status">${['Aktif', 'Jatuh Tempo', 'Dicairkan'].map(s => `<option ${a.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></label>` : '<input type="hidden" name="status" value="Aktif">'}
    </div>
    <label class="field"><span>Catatan <small>(opsional)</small></span><input name="catatan" maxlength="300" value="${esc(a.catatan)}"></label>
    <div class="card" style="box-shadow:none;background:var(--soft)"><p class="mb-0 tiny fw-bold" id="assetPreview"></p></div>
    <div class="sheet-foot"><button type="button" class="btn btn-soft" data-action="closeSheet">Batal</button><button class="btn btn-dark" type="submit">Simpan</button></div>
  </form>`);
  assetPreview($('#sheet form'));
}
function assetFromForm(f) {
  return {
    aset_id: f.aset_id.value, nama: f.nama.value.trim(), jenis: f.jenis.value, pemilik_id: f.pemilik_id.value,
    nominal: f.jenis.value === 'USD' ? parseUsd(f.nominal.value) : parseNum(f.nominal.value, true), kupon_persen: parseNum(f.kupon_persen.value), pajak_persen: parseNum(f.pajak_persen.value),
    tenor_bulan: parseInt(f.tenor_bulan.value, 10) || 0, tgl_mulai: f.tgl_mulai.value, tgl_kupon: parseInt(f.tgl_kupon.value, 10) || 1,
    goal_tujuan_id: f.goal_tujuan_id.value, status: f.status.value, catatan: f.catatan.value.trim()
  };
}
const loanFormPi_ = f => !!(f.querySelector('[name=jenis]:checked') || {}).value && f.querySelector('[name=jenis]:checked').value === 'Piutang';
function assetPreview(f) {
  const el = $('#assetPreview');
  if (!el || !f) return;
  const a = assetFromForm(f);
  if (!(a.nominal > 0) || !(a.tenor_bulan > 0) || !a.tgl_mulai) { el.textContent = 'Isi nominal, kupon, tenor & tanggal untuk melihat perhitungan.'; return; }
  const i = assetInfo(a);
  el.textContent = `${isUsd(a) ? `Saldo ${fmtUsd(a.nominal)} ≈ ${fmtVal(nomRp(a), 'Rp')} · bunga bersih ±${fmtUsd(Math.round(i.net / kursUsd() * 100) / 100)} (≈ ${fmtVal(i.net, 'Rp')})/bln` : `Kupon bersih ±${fmtVal(i.net, 'Rp')}/bln`} · sudah berjalan ${i.k} dari ${i.n} bulan · dana pokok kembali ${fmtDate(i.maturity)}`;
}
function submitAsset(f) {
  const a = assetFromForm(f);
  const err = (name, msg) => { const fe = f[name].closest('.field'); fe.classList.add('invalid'); fe.querySelector('.field-err').textContent = msg; return false; };
  let ok = true;
  if (!a.nama) ok = err('nama', 'Isi seri/nama, mis. SR019.');
  if (!(a.nominal > 0)) ok = err('nominal', 'Isi nominal.');
  if (!(a.kupon_persen >= 0) || f.kupon_persen.value.trim() === '') ok = err('kupon_persen', 'Isi persen kupon.');
  if (!(a.tenor_bulan > 0) || !a.tgl_mulai) { toast('Tenor dan tanggal mulai wajib diisi.', 'error'); ok = false; }
  if (!ok) return;
  const ex = S.assets.find(x => x.aset_id === a.aset_id);
  if (ex) Object.assign(ex, a, { diubah_pada: nowIso() }); else S.assets.push(Object.assign({ dibuat_pada: nowIso(), diubah_pada: nowIso() }, a));
  saveSnapshot(); closeSheet(); S.ui.finTab = 'investasi'; navigateTo('finance', { noHistory: S.ui.page === 'finance' });
  toast('Investasi disimpan 🏦');
  Outbox.push('saveAsset', [a]);
}
function openLoanForm(id, jenis) {
  const pi0 = jenis === 'Piutang';
  const l = S.loans.find(x => x.pinjaman_id === id) || { pinjaman_id: uid(), nama: pi0 ? '' : 'Pinjaman Kantor', pemberi: pi0 ? '' : 'Perusahaan', catatan: pi0 ? '[piutang]' : '', pemilik_id: S.me.user_id, pokok: '', bunga_persen: 0, metode: 'Tanpa bunga', tenor_bulan: 24, cicilan: '', tgl_mulai: addMonthsDay(today(), 1, 25), tgl_potong: 25, status: 'Berjalan' };
  const pi = isPiutang(l);
  openSheet(id ? `Edit ${pi ? 'Piutang' : 'Utang'}` : `${pi ? 'Piutang' : 'Utang'} Baru`, `
  <form data-form="loan" novalidate>
    <input type="hidden" name="pinjaman_id" value="${esc(l.pinjaman_id)}">
    <div class="field"><span>Jenis</span><div class="seg ln-seg" role="radiogroup">${['Utang', 'Piutang'].map(j => `<label><input type="radio" name="jenis" value="${j}" data-change="loanJenisForm" ${(j === 'Piutang') === pi ? 'checked' : ''}><span><i class="bi ${LOAN_JENIS[j].ic}"></i> ${j}</span></label>`).join('')}</div>
      <small class="muted ln-seg-hint">${pi ? 'Uang kita yang dipinjam orang lain — cicilannya kita terima.' : 'Pinjaman yang kita bayar, mis. pinjaman perusahaan.'}</small></div>
    <div class="field ln-pola" ${pi ? '' : 'hidden'}><span>Cicilan</span><div class="seg ln-seg" role="radiogroup">${[['tetap', 'Tetap tiap bulan', 'bi-calendar-check'], ['bebas', 'Tidak tentu', 'bi-shuffle']].map(([v, t, ic]) => `<label><input type="radio" name="pola" value="${v}" data-change="loanPolaForm" ${(v === 'bebas') === isBebas(l) ? 'checked' : ''}><span><i class="bi ${ic}"></i> ${t}</span></label>`).join('')}</div>
      <small class="muted ln-pola-hint">${isBebas(l) ? 'Tanpa tenor — catat tiap pembayaran yang masuk; sisa piutang dihitung otomatis.' : 'Jumlah & tanggal cicilan sama tiap bulan.'}</small></div>
    <div class="grid-2">
      <label class="field"><span class="ln-l-nama">${pi ? 'Nama piutang' : 'Nama pinjaman'}</span><input name="nama" maxlength="60" required value="${esc(l.nama)}" placeholder="${pi ? 'Pinjaman ke Budi' : 'Pinjaman Kantor'}"><em class="field-err"></em></label>
      <label class="field"><span class="ln-l-who">${pi ? 'Peminjam' : 'Pemberi pinjaman'}</span><input name="pemberi" maxlength="60" value="${esc(l.pemberi)}"></label>
      <label class="field"><span>Pokok pinjaman (Rp)</span><input name="pokok" inputmode="numeric" data-money data-input="loanCalc" value="${l.pokok ? fmtN(l.pokok) : ''}" placeholder="30.000.000"><em class="field-err"></em></label>
      <label class="field ln-fix" ${isBebas(l) ? 'hidden' : ''}><span>Tenor (bulan)</span><input name="tenor_bulan" type="number" min="1" max="600" data-input="loanCalc" value="${esc(l.tenor_bulan)}"></label>
      <label class="field ln-fix" ${isBebas(l) ? 'hidden' : ''}><span>Metode bunga</span><select name="metode" data-change="loanCalc">${LOAN_METODE.map(m => `<option ${l.metode === m ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
      <label class="field ln-fix" ${isBebas(l) ? 'hidden' : ''}><span>Bunga per tahun (%)</span><input name="bunga_persen" inputmode="decimal" data-input="loanCalc" value="${esc(l.bunga_persen)}"></label>
      <label class="field"><span class="ln-l-mulai">${isBebas(l) ? 'Tanggal dipinjam' : 'Potongan pertama'}</span><input type="date" name="tgl_mulai" data-change="loanCalc" value="${esc(l.tgl_mulai)}"></label>
      <label class="field ln-fix" ${isBebas(l) ? 'hidden' : ''}><span>Dipotong tiap tanggal</span><input name="tgl_potong" type="number" min="1" max="31" data-input="loanCalc" value="${esc(l.tgl_potong)}"></label>
    </div>
    <label class="field ln-fix" ${isBebas(l) ? 'hidden' : ''}><span>Cicilan per bulan (Rp) <small>(kosongkan = dihitung otomatis)</small></span><input name="cicilan" inputmode="numeric" data-money data-input="loanCalc" value="${l.cicilan ? fmtN(l.cicilan) : ''}"></label>
    <div class="grid-2">
      <label class="field"><span>Atas nama</span><select name="pemilik_id">${ownerOptions(l.pemilik_id)}</select></label>
      ${id ? `<label class="field"><span>Status</span><select name="status">${['Berjalan', 'Lunas'].map(s => `<option ${l.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></label>` : '<input type="hidden" name="status" value="Berjalan">'}
    </div>
    <label class="field"><span>Catatan <small>(opsional)</small></span><input name="catatan" maxlength="290" value="${esc(loanNote(l))}"></label>
    <div class="card ln-fix" style="box-shadow:none;background:var(--soft)" ${isBebas(l) ? 'hidden' : ''}><p class="mb-0 tiny fw-bold" id="loanPreview"></p></div>
    <div class="sheet-foot"><button type="button" class="btn btn-soft" data-action="closeSheet">Batal</button><button class="btn btn-dark" type="submit">Simpan</button></div>
  </form>`);
  loanPreview($('#sheet form'));
}
function loanFromForm(f) {
  const bebas = loanFormPi_(f) && (f.querySelector('[name=pola]:checked') || {}).value === 'bebas';
  if (bebas) { const tm = f.tgl_mulai.value || today(); return { pinjaman_id: f.pinjaman_id.value, nama: f.nama.value.trim(), pemberi: f.pemberi.value.trim() || 'Perorangan', pemilik_id: f.pemilik_id.value,
    pokok: parseNum(f.pokok.value, true), bunga_persen: 0, metode: 'Tanpa bunga', tenor_bulan: 600, cicilan: 0, tgl_mulai: tm, tgl_potong: Number(tm.slice(8, 10)) || 1,
    status: f.status.value, catatan: ('[piutang:bebas] ' + plCatStr(plCatGet(S.loans.find(x => x.pinjaman_id === f.pinjaman_id.value))) + f.catatan.value.trim()).trim() }; }
  return {
    pinjaman_id: f.pinjaman_id.value, nama: f.nama.value.trim(), pemberi: f.pemberi.value.trim() || (loanFormPi_(f) ? 'Perorangan' : 'Perusahaan'), pemilik_id: f.pemilik_id.value,
    pokok: parseNum(f.pokok.value, true), bunga_persen: parseNum(f.bunga_persen.value), metode: f.metode.value,
    tenor_bulan: parseInt(f.tenor_bulan.value, 10) || 0, cicilan: parseNum(f.cicilan.value, true),
    tgl_mulai: f.tgl_mulai.value, tgl_potong: parseInt(f.tgl_potong.value, 10) || 1, status: f.status.value, catatan: ((loanFormPi_(f) ? '[piutang] ' : '') + f.catatan.value.trim()).trim()
  };
}
function loanPreview(f) {
  const el = $('#loanPreview');
  if (!el || !f) return;
  const l = loanFromForm(f);
  if (!(l.pokok > 0) || !(l.tenor_bulan > 0) || !l.tgl_mulai) { el.textContent = 'Isi pokok, tenor & potongan pertama untuk melihat perhitungan.'; return; }
  const i = loanInfo(l);
  el.textContent = `Cicilan ${fmtVal(i.c, 'Rp')}/bln · sudah terpotong ${i.k} dari ${i.n} kali · lunas ${fmtDate(i.lunas)} · total bayar ${fmtShort(i.c * i.n, 'Rp')}`;
}
function submitLoan(f) {
  const l = loanFromForm(f);
  const err = (name, msg) => { const fe = f[name].closest('.field'); fe.classList.add('invalid'); fe.querySelector('.field-err').textContent = msg; return false; };
  let ok = true;
  if (!l.nama) ok = err('nama', 'Isi nama pinjaman.');
  if (!(l.pokok > 0)) ok = err('pokok', 'Isi pokok pinjaman.');
  if (!(l.tenor_bulan > 0) || !l.tgl_mulai) { toast('Tenor dan potongan pertama wajib diisi.', 'error'); ok = false; }
  if (!ok) return;
  if (!l.cicilan && !isBebas(l)) l.cicilan = loanCalc(l.pokok, l.bunga_persen, l.tenor_bulan, l.metode);
  const ex = S.loans.find(x => x.pinjaman_id === l.pinjaman_id);
  if (ex) Object.assign(ex, l, { diubah_pada: nowIso() }); else S.loans.push(Object.assign({ dibuat_pada: nowIso(), diubah_pada: nowIso() }, l));
  saveSnapshot(); closeSheet(); S.ui.finTab = 'pinjaman'; S.ui.loanJenis = isPiutang(l) ? 'Piutang' : 'Utang'; navigateTo('finance', { noHistory: S.ui.page === 'finance' });
  toast(isPiutang(l) ? 'Piutang disimpan 💵' : 'Utang disimpan 💳');
  Outbox.push('saveLoan', [l]);
}
function goalPayload(g) {
  const keys = ['goal_id', 'judul', 'deskripsi', 'kategori_id', 'jenis', 'visibilitas', 'tipe_target', 'nilai_target', 'satuan', 'tgl_mulai', 'tenggat', 'prioritas', 'ikon', 'warna', 'tgl_pelaksanaan', 'template', 'meta'];
  const o = {};
  keys.forEach(k => { o[k] = g[k] === undefined ? '' : g[k]; });
  return o;
}
function openExecForm(id) {
  const g = goalById(id);
  if (!g) return;
  const m = parseMeta(g.meta);
  openSheet('Tanggal Pelaksanaan', `
  <form data-form="execDate"><input type="hidden" name="goal_id" value="${g.goal_id}">
    <p class="muted">${esc(g.judul)}${m.tujuan ? ' — ' + esc(m.tujuan) : ''}</p>
    <label class="field"><span>Tanggal berangkat / pelaksanaan</span><input type="date" name="tgl" required value="${esc(g.tgl_pelaksanaan || addDays(today(), 30))}"></label>
    <div class="sheet-foot">${g.tgl_pelaksanaan ? '<button type="button" class="btn btn-soft" data-action="execClear" data-id="' + g.goal_id + '">Hapus tanggal</button>' : '<button type="button" class="btn btn-soft" data-action="closeSheet">Batal</button>'}<button class="btn btn-dark" type="submit">Simpan</button></div>
  </form>`);
}
function setExecDate(id, val) {
  const g = goalById(id);
  if (!g) return;
  g.tgl_pelaksanaan = val;
  saveSnapshot(); closeSheet(); renderAll();
  toast(val ? 'Tanggal pelaksanaan: ' + fmtDate(val) + ' 🎉' : 'Tanggal pelaksanaan dihapus');
  Outbox.push('saveGoal', [goalPayload(g), msOf(g.goal_id).map(x => ({ milestone_id: x.milestone_id, judul: x.judul, nilai_target: x.nilai_target }))]);
}

// ── Ekspor ──
function assetRowsExport() {
  return S.assets.map(a => {
    const i = assetInfo(a);
    return { 'Jenis': a.jenis, 'Seri': a.nama, 'Pemilik': ownerName(a.pemilik_id), 'Nominal (Rp)': Math.round(nomRp(a)), 'Nominal asli': isUsd(a) ? fmtUsd(a.nominal) : '', 'Kupon (%/thn)': Number(a.kupon_persen), 'Pajak (%)': Number(a.pajak_persen),
      'Tenor (bln)': i.n, 'Sudah berjalan (bln)': i.k, 'Sisa (bln)': i.left, 'Kupon bersih/bln (Rp)': i.net, 'Mulai': a.tgl_mulai, 'Jatuh tempo': i.maturity,
      'Kupon ke tabungan': (goalById(a.goal_tujuan_id) || {}).judul || '-', 'Status': a.status };
  });
}
function loanRowsExport() {
  return S.loans.map(l => {
    const i = loanInfo(l);
    return { 'Pinjaman': l.nama, 'Pemberi': l.pemberi, 'Atas nama': ownerName(l.pemilik_id), 'Pokok (Rp)': Number(l.pokok), 'Metode': l.metode, 'Bunga (%/thn)': Number(l.bunga_persen),
      'Tenor (bln)': i.n, 'Sudah dibayar (bln)': i.k, 'Cicilan/bln (Rp)': i.c, 'Sisa pokok (Rp)': i.sisaPokok, 'Sisa bayar (Rp)': i.sisaBayar, 'Lunas': i.lunas, 'Status': i.done ? 'Lunas' : 'Berjalan' };
  });
}

// ── Daftarkan aksi, form & input modul keuangan ──
Object.assign(Actions, {
  finTab: d => { if (d.tab === 'tabungan') { navigateTo('goals'); return; } S.ui.finTab = d.tab; renderFinance(); },
  finStat: d => { S.ui.finTab = d.tab; renderFinance();
    const t = document.querySelector('#page-finance .fin-tabbar'); if (t && t.getBoundingClientRect().top > innerHeight * .6) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  finView: d => { const t = S.ui.finTab || 'rekening'; S.ui.finViews = S.ui.finViews || {}; S.ui.finViews[t] = d.view; lsSet('gt_finview_' + t, d.view); renderFinance(); },
  tplPick: d => tplPick(d.tpl || ''),
  newAsset: () => openAssetForm(),
  utamaBuat: () => {
    const ada = S.assets.some(a => a.status === 'Aktif');
    const go = arahkan => { createUtama(arahkan); renderAll(); toast('Tabungan Utama dibuat 🏦' + (arahkan ? ' — kupon investasi diarahkan ke sini' : '')); };
    if (!ada) return go(false);
    confirmBox({ title: 'Arahkan kupon ke Tabungan Utama?', text: 'Kupon semua investasi aktif akan masuk ke Tabungan Utama mulai kupon berikutnya. Setoran yang sudah tercatat di tabungan lain tidak berubah.', ok: 'Ya, arahkan' }, () => { closeSheet(); go(true); });
  },
  utamaArahkan: () => { const g = utamaGoal(); if (g) { arahkanKupon(g.goal_id); renderAll(); } },
  rekBaru: () => openRekForm(),
  rekHapus: d => { const g = goalById(d.id); if (!g) return;
    const linked = S.assets.filter(a => a.goal_tujuan_id === g.goal_id);
    const main = !!parseMeta(g.meta).utama;
    confirmBox({ title: `Hapus rekening "${g.judul}"?`, text: `Saldo dan seluruh riwayat setor/tarik rekening ini ikut terhapus permanen.${linked.length ? ` ${linked.length} investasi yang mengirim kupon ke sini akan dilepas (tidak diarahkan) — atur ulang tujuan kuponnya nanti.` : ''}`, ok: 'Hapus permanen', danger: true }, () => {
      const id = g.goal_id;
      closeSheet();
      S.rekening = (S.rekening || []).filter(x => x.goal_id !== id);
      ['logs', 'achievements', 'reactions', 'notifications'].forEach(k => { S[k] = S[k].filter(x => x.goal_id !== id); });
      linked.forEach(a => { a.goal_tujuan_id = ''; a.diubah_pada = nowIso(); Outbox.push('saveAsset', [Object.assign({}, a)]); });
      Outbox.push('deleteGoal', [id]);
      const next = main && rekList()[0];
      if (next) setUtama_(next.goal_id);
      saveSnapshot(); renderAll();
      toast(`Rekening dihapus${next ? ` — penerima kupon utama kini ${next.judul}` : ''}`);
    }); },
  rekLogDel: d => { const l = S.logs.find(x => x.log_id === d.id); if (!l) return; const r = goalById(l.goal_id);
    const pr = logPair_(l), pg = pr && pr.user_id === S.me.user_id && goalById(pr.goal_id);
    confirmBox({ title: 'Hapus transaksi ini?', text: `Saldo ${r ? r.judul : 'rekening'}${pg ? ' dan ' + pg.judul : ''} akan ${Number(l.nilai_tambah) >= 0 ? 'dikurangi' : 'ditambah'} ${fmtVal(Math.abs(Number(l.nilai_tambah)), 'Rp')}.`, ok: 'Hapus', danger: true }, () => {
      hapusLogBerpasangan_(l.log_id);
      if (r) Actions.rekHist({ id: r.goal_id });
    }); },
  rekHist: d => { const g = goalById(d.id); if (!g) return;
    const logs = S.logs.filter(l => l.goal_id === g.goal_id).sort((a, b) => String(b.tanggal + b.dibuat_pada).localeCompare(String(a.tanggal + a.dibuat_pada)));
    openSheet(`Riwayat — ${esc(g.judul)}`, `<div class="rek-hist">${logs.length ? logs.map(l => `<div class="rek-hist-row"><div><b>${fmtDate(l.tanggal)}</b><small class="d-block muted">${esc(l.catatan || (Number(l.nilai_tambah) >= 0 ? 'Setoran' : 'Penarikan'))} · ${esc(userById(l.user_id).nama || '')}</small></div>
      <span class="d-flex align-items-center gap-2"><b style="color:${Number(l.nilai_tambah) >= 0 ? 'var(--green-ink,#1B7F3A)' : 'var(--red-ink)'}">${Number(l.nilai_tambah) >= 0 ? '+' : '−'}${fmtVal(Math.abs(Number(l.nilai_tambah)), 'Rp')}</b>${l.user_id === S.me.user_id ? `<button class="icon-btn sm ghost" data-action="rekLogDel" data-id="${l.log_id}" title="Hapus transaksi" aria-label="Hapus transaksi"><i class="bi bi-trash3"></i></button>` : ''}</span></div>`).join('') : emptyHtml('bi-clock-history', 'Belum ada transaksi.')}</div>
      <div class="sheet-foot"><button type="button" class="btn btn-dark w-100" data-action="closeSheet">Tutup</button></div>`); },
  usdTx: d => { const g = goalById(d.id); if (!g) return;
    openSheet(`Setor / Tarik — ${esc(g.judul)}`, `<form data-form="usdTx" novalidate><input type="hidden" name="goal_id" value="${g.goal_id}">
      <div class="seg mb-3"><label><input type="radio" name="arah" value="1" checked><span><i class="bi bi-plus-lg"></i> Setor</span></label><label><input type="radio" name="arah" value="-1"><span><i class="bi bi-dash-lg"></i> Tarik</span></label></div>
      <label class="field"><span>Jumlah (USD)</span><input name="usd" inputmode="decimal" placeholder="100" data-input="usdTxCalc"><em class="field-err"></em><small id="usdTxRp">Saldo sekarang ${fmtUsd(rekUsd(g))}</small></label>
      <div class="mb-3">${kursInfoHtml()}</div>
      <label class="field"><span>Catatan <small>(opsional)</small></span><input name="catatan" maxlength="120" placeholder="mis. Beli dolar di teller"></label>
      <div class="sheet-foot"><button type="button" class="btn btn-soft" data-action="closeSheet">Batal</button><button class="btn btn-dark" type="submit">Simpan</button></div></form>`); },
  rekEdit: d => openRekForm(d.id),
  rekArsip: d => { const g = goalById(d.id); if (!g) return;
    confirmBox({ title: `Arsipkan "${g.judul}"?`, text: 'Rekening disembunyikan dari daftar. Riwayat saldonya tetap tersimpan dan bisa dibuka dari Goals (filter Diarsipkan).', ok: 'Arsipkan' }, () => {
      closeSheet(); g.status = 'Arsip'; saveSnapshot(); renderAll(); Outbox.push('setGoalArchived', [g.goal_id, true]); toast('Rekening diarsipkan'); }); },
  editAsset: d => openAssetForm(d.id),
  kursRefresh: (d, el) => {
    setBusy(el, true);
    api('saveKursUsd', S.token, 0).then(p => { applyPayload(p); const s = S.settings || {};
      toast(`Kurs dolar: ${fmtVal(Number(s.kurs_USD), 'Rp')}/USD${s.kurs_USD_sumber ? ' · ' + s.kurs_USD_sumber : ''}`); })
      .catch(e => { setBusy(el, false); toast(e.message || 'Gagal mengambil kurs dolar.', 'error'); });
  },
  kursEdit: () => {
    const s = S.settings || {};
    openSheet('Kurs Dolar (USD → Rp)', `<form data-form="kurs" novalidate>
      <p class="tiny muted">Saat ini ${fmtVal(kursUsd(), 'Rp')}/USD${s.kurs_USD_src === 'manual' ? ' (diatur manual)' : ' (otomatis' + (s.kurs_USD_sumber ? ' dari ' + esc(s.kurs_USD_sumber) : '') + ', diperbarui tiap jam saat aplikasi dibuka)'}.</p>
      <label class="field"><span>Kurs manual (Rp per 1 USD)</span><input name="kurs" inputmode="numeric" data-money placeholder="${fmtN(kursUsd())}"><small>Kosongkan lalu Simpan untuk kembali ke kurs otomatis.</small></label>
      <div class="sheet-foot"><button type="button" class="btn btn-soft" data-action="closeSheet">Batal</button><button class="btn btn-dark" type="submit">Simpan</button></div></form>`);
  },
  delAsset: d => confirmBox({ title: 'Hapus investasi ini?', text: 'Catatan investasi & riwayat kupon otomatisnya dihapus. Setoran yang sudah masuk ke tabungan tetap ada.', ok: 'Hapus', danger: true }, () => {
    S.assets = S.assets.filter(x => x.aset_id !== d.id); S.assetIncome = S.assetIncome.filter(x => x.aset_id !== d.id);
    saveSnapshot(); renderAll(); toast('Investasi dihapus'); Outbox.push('deleteAsset', [d.id]);
  }),
  newLoan: d => openLoanForm(null, (d && d.jenis) || S.ui.loanJenis || 'Utang'),
  editLoan: d => openLoanForm(d.id),
  delLoan: d => confirmBox({ title: 'Hapus pinjaman ini?', text: 'Data pinjaman akan dihapus permanen.', ok: 'Hapus', danger: true }, () => {
    S.loans = S.loans.filter(x => x.pinjaman_id !== d.id); if (S.loanPays) S.loanPays = S.loanPays.filter(x => x.pinjaman_id !== d.id); saveSnapshot(); renderAll(); toast('Pinjaman dihapus'); Outbox.push('deleteLoan', [d.id]);
  }),
  loanLunas: d => confirmBox({ title: 'Tandai pinjaman lunas?', text: 'Gunakan bila pinjaman dilunasi lebih cepat.', ok: 'Ya, lunas' }, () => {
    const l = S.loans.find(x => x.pinjaman_id === d.id);
    if (!l) return;
    l.status = 'Lunas'; saveSnapshot(); renderAll(); showCelebration({ emoji: '🎉', title: 'Pinjaman lunas!', text: l.nama + ' sudah lunas. Hebat!' });
    Outbox.push('saveLoan', [Object.assign({}, l)]);
  }),
  execDate: d => openExecForm(d.id),
  execClear: d => setExecDate(d.id, '')
});
const _navOrig = Actions.nav;
Actions.nav = (d, el, e) => { if (d.fintab === 'tabungan') { S.ui.goalTab = 'semua'; navigateTo('goals'); return; } if (d.fintab) S.ui.finTab = d.fintab; _navOrig(d, el, e); };
Object.assign(Changes, {
  loanPolaForm: el => {
    const f = el.form, b = el.value === 'bebas';
    f.querySelectorAll('.ln-fix').forEach(x => { x.hidden = b; });
    $('.ln-l-mulai', f).textContent = b ? 'Tanggal dipinjam' : 'Potongan pertama';
    $('.ln-pola-hint', f).textContent = b ? 'Tanpa tenor — catat tiap pembayaran yang masuk; sisa piutang dihitung otomatis.' : 'Jumlah & tanggal cicilan sama tiap bulan.';
    if (b && (!f.tgl_mulai.value || f.tgl_mulai.value > today())) f.tgl_mulai.value = today();
  },
  loanJenisForm: el => {
    const f = el.form, pi = el.value === 'Piutang';
    $('.ln-pola', f).hidden = !pi;
    if (!pi) { const t = f.querySelector('[name=pola][value=tetap]'); t.checked = true; Changes.loanPolaForm(t); }
    $('.ln-l-nama', f).textContent = pi ? 'Nama piutang' : 'Nama pinjaman';
    $('.ln-l-who', f).textContent = pi ? 'Peminjam' : 'Pemberi pinjaman';
    $('.ln-seg-hint', f).textContent = pi ? 'Uang kita yang dipinjam orang lain — cicilannya kita terima.' : 'Pinjaman yang kita bayar, mis. pinjaman perusahaan.';
    if (pi && f.pemberi.value === 'Perusahaan') f.pemberi.value = '';
    if (pi && f.nama.value === 'Pinjaman Kantor') { f.nama.value = ''; f.nama.placeholder = 'Pinjaman ke Budi'; }
    const t = $('#sheet .sheet-title, #sheet h2'); if (t && !/^Edit/.test(t.textContent)) t.textContent = (pi ? 'Piutang' : 'Utang') + ' Baru';
  },
  assetJenis: el => {
    const f = el.form, usd = el.value === 'USD';
    $('#nomLbl', f).textContent = usd ? 'Saldo (USD)' : 'Nominal (Rp)';
    const n = f.nominal; if (usd) n.removeAttribute('data-money'); else n.setAttribute('data-money', '');
    n.placeholder = usd ? '1.500' : '50.000.000'; n.value = '';
    $('#kursBox', f).hidden = !usd;
    if (usd) { f.pajak_persen.value = 20; if (Number(f.tenor_bulan.value) < 60) f.tenor_bulan.value = 120; if (!f.nama.value) f.nama.value = 'Tabungan Dolar'; }
    assetPreview(f);
  },
  rekJenis: el => { const f = el.form, usd = el.value === 'Dolar'; $$('input[name=jenis]', f).forEach(x => x.closest('label').classList.toggle('on', x.checked)); f.nama.placeholder = REK_JENIS[el.value].ph;
    $('#rekKurs', f).hidden = !usd;
    if (f.saldo) { $('#rekSaldoLbl', f).innerHTML = `Saldo saat ini (${usd ? 'USD' : 'Rp'}) <small>(opsional)</small>`; if (usd) f.saldo.removeAttribute('data-money'); else f.saldo.setAttribute('data-money', ''); f.saldo.value = ''; } },
  tplCalc: el => recalcTpl(el.form),
  assetCalc: el => assetPreview(el.form),
  loanCalc: el => loanPreview(el.form)
});
Object.assign(Inputs, {
  usdTxCalc: el => { const f = el.form, g = goalById(f.goal_id.value), v = parseUsd(el.value); if (!g) return;
    $('#usdTxRp', f).textContent = v > 0 ? `≈ ${fmtVal(Math.round(v * kursUsd()), 'Rp')} · saldo sekarang ${fmtUsd(rekUsd(g))}` : `Saldo sekarang ${fmtUsd(rekUsd(g))}`; },
  tplCalc: debounce(el => recalcTpl(el.form), 150),
  assetCalc: debounce(el => assetPreview(el.form), 150),
  loanCalc: debounce(el => loanPreview(el.form), 150)
});
Object.assign(Forms, {
  usdTx: f => {
    const g = goalById(f.goal_id.value); if (!g) return;
    const arah = Number((f.querySelector('input[name=arah]:checked') || {}).value || 1);
    const usd = parseUsd(f.usd.value);
    const bad = msg => { const fd = f.usd.closest('.field'); fd.classList.add('invalid'); fd.querySelector('.field-err').textContent = msg; };
    if (!(usd > 0)) return bad('Isi jumlah dolar.');
    if (arah < 0 && usd > rekUsd(g) + 1e-9) return bad(`Saldo hanya ${fmtUsd(rekUsd(g))}.`);
    const k = kursUsd(), rp = Math.round(usd * k) * arah, t = today();
    const m = parseMeta(g.meta); m.usd = Math.round((rekUsd(g) + usd * arah) * 100) / 100;
    g.meta = JSON.stringify(m); g.diubah_pada = nowIso();
    const cat = `${arah > 0 ? 'Setor' : 'Tarik'} ${fmtUsd(usd)} @ ${fmtVal(k, 'Rp')}${f.catatan.value.trim() ? ' · ' + f.catatan.value.trim() : ''}`;
    const log = { log_id: uid(), goal_id: g.goal_id, tanggal: t, user_id: S.me.user_id, nilai_tambah: rp, catatan: cat, foto_url: '', dibuat_pada: nowIso() };
    S.logs.push(log); g.nilai_saat_ini = Math.max(0, Number(g.nilai_saat_ini) + rp); syncStatusLocal(g);
    saveSnapshot(); closeSheet(); renderAll(); toast(`${arah > 0 ? '+' : '−'}${fmtUsd(usd)} tercatat`);
    Outbox.push('saveGoal', goalSaveArgs_(g));
    Outbox.push('addProgress', [{ log_id: log.log_id, goal_id: g.goal_id, nilai_tambah: rp, catatan: cat, tanggal: t }, null]);
  },
  kurs: f => {
    const n = parseNum(f.kurs.value, true);
    if (n && (n < 1000 || n > 100000)) { toast('Kurs tidak wajar.', 'error'); return; }
    if (n) Object.assign(S.settings, { kurs_USD: n, kurs_USD_src: 'manual', kurs_USD_tgl: today() }); else S.settings.kurs_USD_src = 'auto';
    saveSnapshot(); closeSheet(); renderAll(); toast(n ? 'Kurs disimpan' : 'Kurs kembali otomatis — diperbarui dari server');
    Outbox.push('saveKursUsd', [n || 0]);
  },
  rekening: f => submitRek(f),
  asset: f => submitAsset(f),
  loan: f => submitLoan(f),
  execDate: f => { if (f.tgl.value) setExecDate(f.goal_id.value, f.tgl.value); }
});

// ── Mulai aplikasi (setelah semua modul dimuat) ──
window.GT = { S, Outbox, navigateTo, renderAll };
window.__GT_PARTS = (window.__GT_PARTS || []).concat('JS5');
/* ---------- Slider kartu horizontal (Goal Bersama, dll) ---------- */
function sliderSync(sc) {
  const box = sc.closest('.slider'); if (!box) return;
  const max = sc.scrollWidth - sc.clientWidth;
  const pv = box.querySelector('.prev'), nx = box.querySelector('.next');
  if (pv) pv.hidden = sc.scrollLeft <= 4;
  if (nx) nx.hidden = sc.scrollLeft >= max - 4;
  let dots = box.nextElementSibling && box.nextElementSibling.classList.contains('slide-dots') ? box.nextElementSibling : null;
  const n = sc.children.length;
  if (max <= 4 || n < 2) { if (dots) dots.remove(); return; }
  if (!dots) { dots = document.createElement('div'); dots.className = 'slide-dots'; dots.setAttribute('aria-hidden', 'true'); box.after(dots); }
  if (dots.children.length !== n) dots.innerHTML = '<span></span>'.repeat(n);
  const step = sc.children[1].offsetLeft - sc.children[0].offsetLeft || 1;
  const idx = sc.scrollLeft >= max - 4 ? n - 1 : Math.round(sc.scrollLeft / step);
  [...dots.children].forEach((d, i) => d.classList.toggle('on', i === idx));
}
function slidersSyncAll() { document.querySelectorAll('.slider .hscroll').forEach(sliderSync); }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-slide]'); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  const sc = b.closest('.slider').querySelector('.hscroll');
  const card = sc.children[0]; const step = card ? card.getBoundingClientRect().width + 16 : sc.clientWidth * .8;
  sc.scrollBy({ left: Number(b.dataset.slide) * step, behavior: 'smooth' });
}, true);
document.addEventListener('scroll', e => { if (e.target.classList && e.target.classList.contains('hscroll')) sliderSync(e.target); }, true);
window.addEventListener('resize', slidersSyncAll);
new MutationObserver(() => requestAnimationFrame(slidersSyncAll)).observe(document.body, { childList: true, subtree: true });
/* Geser dengan mouse (drag) di laptop */
(function () {
  let sc = null, x0 = 0, s0 = 0, moved = false;
  document.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const t = e.target.closest('.slider .hscroll'); if (!t) return;
    sc = t; x0 = e.clientX; s0 = t.scrollLeft; moved = false;
  });
  document.addEventListener('pointermove', e => {
    if (!sc) return; const dx = e.clientX - x0;
    if (!moved && Math.abs(dx) > 6) { moved = true; sc.classList.add('dragging'); }
    if (moved) sc.scrollLeft = s0 - dx;
  });
  document.addEventListener('pointerup', () => {
    if (!sc) return; const t = sc; sc = null;
    if (moved) { t.classList.remove('dragging'); const blk = ev => { ev.stopPropagation(); ev.preventDefault(); }; document.addEventListener('click', blk, { capture: true, once: true }); setTimeout(() => document.removeEventListener('click', blk, true), 50); }
  });
})();

/* Angka besar di kartu ringkasan: kecilkan otomatis agar selalu muat di dalam kotak */
function fitStats(root) {
  (root || document).querySelectorAll('.stats').forEach(row => {
    const bs = [...row.querySelectorAll('.stat b')];
    let min = Infinity;
    bs.forEach(b => {
      b.style.fontSize = '';
      const max = b.parentElement.clientWidth - 20;
      if (max <= 0) return;
      let fs = parseFloat(getComputedStyle(b).fontSize);
      while (b.scrollWidth > max && fs > 14) { fs -= 1; b.style.fontSize = fs + 'px'; }
      min = Math.min(min, fs);
    });
    if (min < Infinity) bs.forEach(b => { b.style.fontSize = min + 'px'; });   // semua angka satu ukuran agar proporsional
  });
}
window.addEventListener('resize', () => fitStats());
/* Semua halaman: render ulang tidak mengembalikan baris geser (kartu ringkasan, tab, chip) ke posisi awal */
function withRows_(root, fn) {
  return function () {
    const sel = '.chips, .tabs, .hscroll, .stats, .jenis-scroll, .table-wrap';
    const r0 = document.querySelector(root);
    const pos = r0 ? [...r0.querySelectorAll(sel)].map(e => e.scrollLeft) : [];
    const out = fn.apply(this, arguments);
    const r1 = document.querySelector(root);
    if (r1 && pos.length) [...r1.querySelectorAll(sel)].forEach((e, i) => { if (pos[i]) e.scrollLeft = pos[i]; });
    if (r1) fitStats(r1);
    return out;
  };
}
renderFinance = withRows_('#page-finance', renderFinance);
renderDashboard = withRows_('#page-dashboard', renderDashboard);
renderGoals = withRows_('#page-goals', renderGoals);
renderDetail = withRows_('#page-detail', renderDetail);
renderReports = withRows_('#page-reports', renderReports);

// ============================================================
// PENGATURAN: TEMPLATE GOAL (tambah / edit / hapus)
// ============================================================
const TIPE_LBL = { Finansial: 'Tabungan (Rp)', Angka: 'Angka', Checklist: 'Checklist', Kebiasaan: 'Kebiasaan' };
function tplSettingsCard() {
  const list = Object.keys(TPL);
  const rows = list.map(k => { const t = TPL[k];
    const sub = t.base ? 'Bawaan · kalkulator otomatis' : `${TIPE_LBL[t.tipe] || t.tipe}${t.target && t.tipe !== 'Checklist' ? ' · ' + (t.tipe === 'Finansial' ? fmtShort(t.target, 'Rp') : fmtN(t.target) + ' ' + esc(t.satuan || '')) : ''}${t.tugas && t.tugas.length ? ' · ' + t.tugas.length + (t.tipe === 'Checklist' ? ' tugas' : ' tahapan') : ''}`;
    return `<div class="cat-item">${tplIc(k, 'ic tint')}<span class="flex-grow-1" style="min-width:0"><b class="d-block">${esc(t.label)}</b><small class="muted tiny">${sub}</small></span>
      <span class="d-flex gap-1"><button class="icon-btn sm" data-action="tplEdit" data-id="${esc(k)}" aria-label="Edit ${esc(t.label)}"><i class="bi bi-pencil"></i></button>
      <button class="icon-btn sm" data-action="tplDelete" data-id="${esc(k)}" aria-label="Hapus ${esc(t.label)}"><i class="bi bi-trash3"></i></button></span></div>`; }).join('');
  const missing = Object.keys(TPL_BASE).filter(k => !TPL[k]);
  return `<div class="card"><h3>Template Goal <button class="btn btn-soft btn-sm" data-action="tplEdit" data-id=""><i class="bi bi-plus-lg"></i> Baru</button></h3>
    <p class="tiny muted">Muncul di "Mulai dari template" saat membuat goal baru.</p>
    ${rows || '<p class="tiny muted mb-0">Belum ada template.</p>'}
    ${missing.length ? `<button class="btn btn-link btn-sm px-0 mt-2" data-action="tplRestore"><i class="bi bi-arrow-counterclockwise"></i> Pulihkan template bawaan (${missing.map(k => TPL_BASE[k].label).join(', ')})</button>` : ''}</div>`;
}
function openTplForm(id) {
  const ex = id && TPL[id];
  const t = ex || { label: '', judul: '', cat: (activeCats()[0] || {}).kategori_id, hint: '', tipe: 'Finansial', jenis: 'Bersama', target: 0, satuan: '', tugas: [] };
  const isBase = !!(ex && ex.base);
  const cc = (S.categories || []).find(x => x.kategori_id === t.cat) || {};
  const curIc = t.ikon || cc.ikon || 'bi-bookmark-star', curW = t.warna || cc.warna || PASTELS[0];
  const r = (name, v, l, cur) => `<label><input type="radio" name="${name}" value="${v}" ${cur === v ? 'checked' : ''} ${name === 'tipe' ? 'data-change="tplFormTipe"' : ''}><span>${l}</span></label>`;
  const tugas = (t.tugas || []).map(m => m.nilai ? `${m.judul} = ${fmtN(m.nilai)}` : m.judul).join('\n');
  openSheet(ex ? 'Edit Template' : 'Template Baru', `
  <form data-form="tplSave" novalidate>
    <input type="hidden" name="id" value="${esc(id || '')}">
    <label class="field"><span>Nama template</span><input name="label" maxlength="40" required value="${esc(t.label)}" placeholder="mis. Tabungan Qurban"><em class="field-err"></em></label>
    <div class="field"><span>Ikon</span><div class="icon-pick">${CAT_ICONS.concat(CAT_ICONS.includes(curIc) ? [] : [curIc]).map(i => `<label><input type="radio" name="ikon" value="${i}" ${curIc === i ? 'checked' : ''} aria-label="${ICON_LABEL[i] || i}"><span title="${ICON_LABEL[i] || ''}"><i class="bi ${i}"></i></span></label>`).join('')}</div></div>
    <div class="field"><span>Warna</span><div class="swatches">${PASTELS.map(x => `<label class="swatch" style="--c:${x}"><input type="radio" name="warna" value="${x}" ${curW === x ? 'checked' : ''} aria-label="Warna ${x}"></label>`).join('')}</div></div>
    <details class="tpl-more" ${ex && !ex.base && (ex.target || (ex.tugas || []).length || ex.tipe !== 'Finansial') ? 'open' : ''}><summary>Isian otomatis goal <small class="muted">(opsional — judul, kategori, target, daftar tugas)</small></summary>
    <label class="field mt-2"><span>Judul goal bawaan</span><input name="judul" maxlength="80" value="${esc(t.judul || '')}" placeholder="mis. Tabungan Qurban 2027"></label>
    <label class="field"><span>Kategori</span><select name="cat">${activeCats().map(c => `<option value="${c.kategori_id}" ${t.cat === c.kategori_id ? 'selected' : ''}>${esc(c.nama)}</option>`).join('')}</select></label>
    ${isBase ? `<p class="tiny muted">Template bawaan: tipe Tabungan dengan kalkulator otomatis, jadi tipe & target tidak bisa diubah di sini.</p>` : `
    <div class="field"><span>Jenis</span><div class="seg">${r('jenis', 'Bersama', '<i class="bi bi-people"></i> Bersama', t.jenis)}${r('jenis', 'Pribadi', '<i class="bi bi-person"></i> Pribadi', t.jenis)}</div></div>
    <div class="field"><span>Tipe target</span><div class="seg" style="flex-wrap:wrap">${['Finansial', 'Angka', 'Checklist', 'Kebiasaan'].map(x => r('tipe', x, TIPE_LBL[x], t.tipe)).join('')}</div></div>
    <div class="grid-2" id="tplTarget" ${t.tipe === 'Checklist' ? 'hidden' : ''}>
      <label class="field"><span id="tplTargetLbl">${t.tipe === 'Finansial' ? 'Target (Rp)' : 'Nilai target'} <small>(opsional)</small></span><input name="target" inputmode="decimal" ${t.tipe === 'Finansial' ? 'data-money' : ''} value="${t.target ? fmtN(t.target) : ''}"></label>
      <label class="field" id="tplUnit" ${t.tipe === 'Finansial' ? 'hidden' : ''}><span>Satuan</span><input name="satuan" maxlength="20" list="unitList" value="${esc(t.satuan || '')}" placeholder="kali"></label>
    </div>
    <label class="field"><span id="tplTugasLbl">${t.tipe === 'Checklist' ? 'Daftar tugas' : 'Tahapan'} <small>(opsional · satu per baris${t.tipe === 'Checklist' ? '' : ', nilai pakai "=" mis. Tiket = 5.000.000'})</small></span><textarea name="tugas" rows="4" placeholder="${t.tipe === 'Checklist' ? 'Bikin paspor\nPesan tiket' : 'Tiket pesawat = 5.000.000\nHotel = 3.000.000'}">${esc(tugas)}</textarea></label>`}
    <label class="field"><span>Petunjuk <small>(opsional)</small></span><textarea name="hint" rows="2" maxlength="240" placeholder="mis. Target = harga hewan qurban tahun depan.">${esc(t.hint || '')}</textarea></label>
    </details>
    <div class="sheet-foot"><button type="button" class="btn btn-soft" data-action="closeSheet">Batal</button><button class="btn btn-dark" type="submit">Simpan</button></div>
  </form>`);
}
function saveTplList(list, msg) {
  S.settings.goal_templates = JSON.stringify(list);
  saveSnapshot(); renderAll(); if (msg) toast(msg);
  Outbox.push('saveTemplates', [list]);
}
Object.assign(Actions, {
  tplEdit: d => openTplForm(d.id),
  tplDelete: d => {
    const t = TPL[d.id]; if (!t) return;
    confirmBox({ title: `Hapus template "${t.label}"?`, text: 'Goal yang sudah dibuat dari template ini tidak ikut terhapus.', ok: 'Hapus', danger: true }, () => {
      saveTplList(tplListRaw().filter(x => x.id !== d.id), 'Template dihapus');
    });
  },
  tplRestore: () => {
    const list = tplListRaw();
    Object.keys(TPL_BASE).forEach(k => { if (!list.some(x => x.id === k)) list.push({ id: k, base: k }); });
    saveTplList(list, 'Template bawaan dipulihkan');
  }
});
Object.assign(Changes, {
  tplFormTipe: el => {
    const f = el.form, tipe = el.value;
    $('#tplTarget', f).hidden = tipe === 'Checklist';
    $('#tplUnit', f).hidden = tipe === 'Finansial';
    $('#tplTargetLbl', f).innerHTML = (tipe === 'Finansial' ? 'Target (Rp)' : 'Nilai target') + ' <small>(opsional)</small>';
    if (tipe === 'Finansial') f.target.setAttribute('data-money', ''); else f.target.removeAttribute('data-money');
    $('#tplTugasLbl', f).innerHTML = (tipe === 'Checklist' ? 'Daftar tugas' : 'Tahapan') + ` <small>(opsional · satu per baris${tipe === 'Checklist' ? '' : ', nilai pakai "=" mis. Tiket = 5.000.000'})</small>`;
  }
});
Object.assign(Forms, {
  tplSave: f => {
    const label = f.label.value.trim();
    if (!label) { const fd = f.label.closest('.field'); fd.classList.add('invalid'); fd.querySelector('.field-err').textContent = 'Nama template wajib diisi.'; return; }
    const id = f.id.value || ('tp-' + Date.now().toString(36));
    const list = tplListRaw();
    const ex = list.find(x => x.id === id);
    const rec = { id, label, judul: f.judul.value.trim(), cat: f.cat.value, hint: f.hint.value.trim(),
      ikon: (f.querySelector('input[name=ikon]:checked') || {}).value || '', warna: (f.querySelector('input[name=warna]:checked') || {}).value || '' };
    if (ex && ex.base) rec.base = ex.base;
    else {
      const tipe = (f.querySelector('input[name=tipe]:checked') || {}).value || 'Finansial';
      Object.assign(rec, { tipe, jenis: (f.querySelector('input[name=jenis]:checked') || {}).value || 'Bersama',
        target: tipe === 'Checklist' ? 0 : parseNum(f.target.value, tipe === 'Finansial') || 0, satuan: f.satuan.value.trim(),
        tugas: f.tugas.value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 30).map(x => { const [j, v] = x.split('='); return { judul: j.trim().slice(0, 80), nilai: tipe === 'Checklist' ? 0 : parseNum(v || '', tipe === 'Finansial') || 0 }; }).filter(m => m.judul) });
    }
    if (ex) Object.keys(ex).forEach(k => delete ex[k]), Object.assign(ex, rec); else list.push(rec);
    closeSheet(); saveTplList(list, 'Template disimpan');
  }
});

/* Rekening disimpan sebagai baris goal (meta.rekening) di server, tetapi di aplikasi dipisah ke S.rekening
   sehingga TIDAK muncul sebagai goal (Goals, Beranda, laporan, perayaan). */
if (!DATA_KEYS.includes('rekening')) DATA_KEYS.push('rekening');
S.rekening = S.rekening || [];
function splitRek_() {
  if (!S.goals.some(isRek)) return;
  const rk = S.goals.filter(isRek), ids = new Set(rk.map(g => g.goal_id));
  S.goals = S.goals.filter(g => !isRek(g));
  S.rekening = (S.rekening || []).filter(g => !ids.has(g.goal_id)).concat(rk);
}
applyPayload = (f => function (p) {
  if (p && Array.isArray(p.goals)) p = Object.assign({}, p, { goals: p.goals.filter(g => !isRek(g)), rekening: p.goals.filter(isRek) });
  const out = f.call(this, p);
  try { migrateRekTarget_(); } catch (e) { }
  return out;
})(applyPayload);
renderAll = (f => function () { splitRek_(); return f.apply(this, arguments); })(renderAll);
renderPage = (f => function () { splitRek_(); return f.apply(this, arguments); })(renderPage);
/* Rekening tidak dirayakan seperti goal */
localCelebrate = (f => function (g) { return isRek(g) ? [] : f.apply(this, arguments); })(localCelebrate);
/* Rekening lama (target 100 jt) → target teknis tak terbatas, sekali saja */
function migrateRekTarget_() {
  (S.rekening || []).forEach(g => {
    if (Number(g.nilai_target) >= REK_TARGET || !canEdit(g) || g.status === 'Arsip') return;
    g.nilai_target = REK_TARGET; if (g.status === 'Selesai') g.status = 'Aktif';
    Outbox.push('saveGoal', goalSaveArgs_(g));
  });
}
const _openGoal = Actions.openGoal;
Actions.openGoal = d => { const g = goalById(d.id); if (g && isRek(g)) { S.ui.finTab = 'rekening'; navigateTo('finance'); setTimeout(() => Actions.rekHist(d), 60); return; } _openGoal(d); };

/* ── Menu dropdown Finansial di navbar: Rekening · Tabungan & Rencana · Investasi · Pinjaman · Harta ── */
function finMenuItems() {
  const f = finSummary();
  return [['rekening', 'Rekening', rekList().length, 'bi-bank', '#E2F4E8'],
    ['investasi', 'Investasi', S.assets.length, 'bi-graph-up-arrow', '#D5F0F7'], ['pinjaman', 'Pinjaman', S.loans.length, 'bi-credit-card', '#E8D3F5'],
    ['harta', 'Harta', hartaOwned().length, 'bi-gem', '#FBEBB5']];
}
function closeFinMenu() { const m = document.getElementById('finMenu'); if (m) m.remove(); document.querySelectorAll('[data-action=finMenu]').forEach(b => b.setAttribute('aria-expanded', 'false')); }
function openFinMenu(btn) {
  if (document.getElementById('finMenu')) { closeFinMenu(); return; }
  const cur = S.ui.page === 'finance' ? (S.ui.finTab || 'rekening') : '';
  const m = document.createElement('div');
  m.id = 'finMenu'; m.className = 'fin-menu'; m.setAttribute('role', 'menu');
  m.innerHTML = finMenuItems().map(([k, l, n, ic, c]) => `<button role="menuitem" class="${cur === k ? 'on' : ''}" data-action="finGo" data-tab="${k}"><span class="tab-ic" style="--tc:${c}"><i class="bi ${ic}"></i></span><span class="flex-grow-1 text-start">${l}</span><span class="n">${n}</span></button>`).join('');
  document.body.appendChild(m);
  const r = btn.getBoundingClientRect(), up = r.top > innerHeight / 2, w = m.offsetWidth;
  m.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
  if (up) m.style.bottom = (innerHeight - r.top + 8) + 'px'; else m.style.top = (r.bottom + 8) + 'px';
  btn.setAttribute('aria-expanded', 'true');
  const first = m.querySelector('button.on') || m.querySelector('button'); if (first) first.focus({ preventScroll: true });
}
Object.assign(Actions, {
  finMenu: (d, el) => openFinMenu(el),
  finGo: d => { closeFinMenu(); if (d.tab === 'tabungan') { S.ui.goalTab = 'semua'; navigateTo('goals'); return; } S.ui.finTab = d.tab; if (S.ui.page === 'finance') renderFinance(); else navigateTo('finance');
    const on = document.querySelector('#page-finance .fin-secs .on'), row = on && on.parentElement; if (row) { const r = on.getBoundingClientRect(), rr = row.getBoundingClientRect(); if (r.left < rr.left || r.right > rr.right) row.scrollLeft += r.left - rr.left - 16; } }
});
document.addEventListener('click', e => { if (!e.target.closest('#finMenu, [data-action=finMenu]')) closeFinMenu(); }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeFinMenu(); });
window.addEventListener('resize', closeFinMenu);
window.addEventListener('scroll', closeFinMenu, { passive: true });

try {
  boot();
  window.__GT_BOOTED = true;
} catch (e) {
  window.__gtFail && window.__gtFail(e);
}

/* ═════════ Menu ⋯ di pojok kartu (popover menempel pada tombol) ═════════ */
function cardMenuBtn(itemsHtml, label) {
  return `<button type="button" class="card-more" data-action="cardMenu" aria-haspopup="menu" aria-label="Opsi ${esc(label || '')}" title="Opsi"><i class="bi bi-three-dots"></i></button><template class="cm-items">${itemsHtml}</template>`;
}
function closeCardMenu() { const m = document.getElementById('cardMenu'); if (m) { if (m._btn) m._btn.setAttribute('aria-expanded', 'false'); m.remove(); } }
Actions.cardMenu = (d, el) => {
  const was = document.getElementById('cardMenu'); const same = was && was._btn === el; closeCardMenu(); if (same) return;
  const tpl = el.parentElement.querySelector(':scope > template.cm-items'); if (!tpl) return;
  const m = document.createElement('div'); m.id = 'cardMenu'; m.className = 'fin-menu card-menu'; m.setAttribute('role', 'menu'); m._btn = el;
  m.innerHTML = tpl.innerHTML;
  m.querySelectorAll('button').forEach(b => { b.className = (b.className.includes('rek-del') || b.className.includes('danger') ? 'danger ' : '') + 'cm-item'; b.setAttribute('role', 'menuitem'); });
  document.body.appendChild(m); m._y = scrollY; closeCardMenu._w = window.innerWidth; el.setAttribute('aria-expanded', 'true');
  const r = el.getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight;
  let left = r.right - w; if (left < 8) left = 8;
  let top = r.bottom + 8; if (top + h > innerHeight - 8) top = Math.max(8, r.top - h - 8);
  m.style.left = left + 'px'; m.style.top = top + 'px';
};
document.addEventListener('click', e => { if (!document.getElementById('cardMenu') || e.target.closest('[data-action=cardMenu]')) return; setTimeout(closeCardMenu, 0); }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCardMenu(); });
window.addEventListener('scroll', () => { const m = document.getElementById('cardMenu'); if (!m) return; if (m._y === undefined) m._y = scrollY; if (Math.abs(scrollY - m._y) > 40) closeCardMenu(); }, true);
window.addEventListener('resize', () => { if (window.innerWidth !== (closeCardMenu._w || 0)) { closeCardMenu._w = window.innerWidth; closeCardMenu(); } });

Forms.addTask = form => {
  const g = goalById(form.goal_id.value); if (!g) return;
  const names = String(form.judul.value || '').split(/\n+/).map(x => x.trim()).filter(Boolean).slice(0, 20);
  if (!names.length) { const e = form.querySelector('.field-err'); if (e) e.textContent = 'Tulis nama tugas dulu.'; form.judul.focus(); return; }
  const cur = msOf(g.goal_id), start = cur.length;
  names.forEach((t, i) => S.milestones.push({ milestone_id: uid(), goal_id: g.goal_id, judul: t.slice(0, 120), nilai_target: 0, urutan: start + i + 1, status: 'Belum', tgl_selesai: '' }));
  g.diubah_pada = nowIso();
  syncStatusLocal(g); saveSnapshot(); closeSheet(); renderAll();
  toast(names.length > 1 ? `${names.length} tugas ditambahkan ✅` : 'Tugas ditambahkan ✅');
  Outbox.push('saveGoal', goalSaveArgs_(g));
};

/* ═════════ Travel itinerary (Hari 1, 2, 3 …) untuk goal liburan — disimpan di meta.itin ═════════ */
const ITIN_JENIS = [['wisata', 'Wisata', 'bi-camera'], ['makan', 'Makan', 'bi-cup-hot'], ['transport', 'Pesawat', 'bi-airplane'], ['mobil', 'Mobil', 'bi-car-front'], ['inap', 'Menginap', 'bi-building'], ['belanja', 'Belanja', 'bi-bag'], ['lain', 'Lainnya', 'bi-geo-alt']];
const ITIN_C = ['#FBEBB5', '#D5F0F7', '#F8CFE0', '#CFF2D6', '#E8D3F5', '#FFE1C7'];
const itinOf = g => { const a = parseMeta(g.meta).itin; return Array.isArray(a) ? a : []; };
function itinSave_(g, days) {
  const m = parseMeta(g.meta); if (days.length) m.itin = days; else delete m.itin;
  g.meta = Object.keys(m).length ? JSON.stringify(m) : ''; g.diubah_pada = nowIso();
  saveSnapshot(); renderAll(); Outbox.push('saveGoal', goalSaveArgs_(g));
}
function itinDate_(g, i) { if (!g.tgl_pelaksanaan) return ''; const d = new Date(g.tgl_pelaksanaan + 'T00:00:00'); d.setDate(d.getDate() + i); return d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' }); }
/** Itinerary hanya untuk goal berkategori Liburan */
function isLiburan_(g) { const c = catById(g.kategori_id) || {}; return g.kategori_id === 'cat-liburan' || /liburan|wisata|travel/i.test(c.nama || '') || g.template === 'liburan'; }
function itinCardHtml(g) {
  const days = itinOf(g), ed = canEdit(g);
  // Tanpa pilihan manual: otomatis ke hari yang sedang berjalan (bila hari ini dalam rentang itinerary)
  const run = g.tgl_pelaksanaan ? dayDiff(g.tgl_pelaksanaan, today()) : -1;
  let sel = S.ui.itinSel && S.ui.itinSel.g === g.goal_id ? S.ui.itinSel.i : (run >= 0 && run < days.length ? run : 0); if (sel >= days.length) sel = Math.max(0, days.length - 1);
  setTimeout(() => { const t = document.querySelector('.itin-tab.on'), r = t && t.parentElement; if (r && r.scrollWidth > r.clientWidth) r.scrollLeft = Math.max(0, t.offsetLeft - r.offsetLeft - 48); }, 0);
  const d = days[sel], c = ITIN_C[sel % ITIN_C.length];
  const tabs = days.map((x, i) => `<button class="itin-tab ${i === sel ? 'on' : ''}" style="--c:${ITIN_C[i % ITIN_C.length]}" data-action="itinSel" data-id="${g.goal_id}" data-i="${i}"><b>Hari ${i + 1}</b>${itinDate_(g, i) ? `<small>${esc(itinDate_(g, i))}</small>` : ''}</button>`).join('')
    + (ed ? `<button class="itin-tab add" data-action="itinAddDay" data-id="${g.goal_id}" title="Tambah hari" aria-label="Tambah hari"><i class="bi bi-plus-lg"></i></button>` : '');
  const panel = d ? (() => {
    const acts = (d.a || []).map((a, idx) => ({ a, idx })).sort((x, y) => String(x.a.j || '99').localeCompare(String(y.a.j || '99')));
    return `<div class="itin-panel" style="--c:${c}">
      <div class="itin-ph"><div class="itin-pt"><b>${d.t ? esc(d.t) : 'Hari ' + (sel + 1)}</b>${itinDate_(g, sel) ? `<span>${esc(itinDate_(g, sel))}</span>` : ''}</div>
        ${ed ? `<button class="card-more itin-more" data-action="cardMenu" aria-label="Opsi hari ${sel + 1}"><i class="bi bi-three-dots"></i></button><template class="cm-items"><button data-action="itinDay" data-id="${g.goal_id}" data-i="${sel}"><i class="bi bi-pencil"></i> Ubah judul hari</button><button class="danger" data-action="itinDelDay" data-id="${g.goal_id}" data-i="${sel}"><i class="bi bi-trash3"></i> Hapus hari</button></template>` : ''}</div>
      <ul class="itin-list">${acts.map(({ a, idx }) => { const k = ITIN_JENIS.find(x => x[0] === a.k) || ITIN_JENIS[ITIN_JENIS.length - 1];
        return `<li ${ed ? `data-action="itinAct" data-id="${g.goal_id}" data-i="${sel}" data-x="${idx}" title="Ubah"` : ''}><span class="itin-j">${esc(a.j || '–')}</span><span class="itin-ic"><i class="bi ${k[2]}" style="color:${ITIN_IC_C[k[0]] || '#6B6B6B'}"></i></span>
          <span class="itin-n"><b>${esc(a.n)}</b>${a.l ? `<small> · ${esc(a.l)}</small>` : ''}${a.c ? `<small class="d-block">${esc(a.c)}</small>` : ''}</span></li>`; }).join('') || '<li class="itin-empty">Belum ada kegiatan.</li>'}</ul>
      ${ed ? `<button class="itin-add" data-action="itinAct" data-id="${g.goal_id}" data-i="${sel}"><i class="bi bi-plus-lg"></i> Kegiatan</button>` : ''}</div>`;
  })() : '';
  return `<div class="card hc itin-card itin-tall" style="--hc:#FFE1C7"><h3 class="mb-1"><span class="hd-t"><i class="bi bi-suitcase2 hd-ic"></i>Itinerary</span></h3>
    <p class="tiny muted mb-2">${days.length ? `${days.length} hari${g.tgl_pelaksanaan ? ` · mulai ${fmtLong(g.tgl_pelaksanaan)}` : ''}` : 'Susun rencana harian: wisata, makan, perjalanan, penginapan.'}</p>
    ${days.length ? `<div class="itin-tabwrap"><button class="itin-nav prev" data-action="itinScroll" data-dir="-1" aria-label="Hari sebelumnya"><i class="bi bi-chevron-left"></i></button><div class="itin-tabs hscroll">${tabs}</div><button class="itin-nav next" data-action="itinScroll" data-dir="1" aria-label="Hari berikutnya"><i class="bi bi-chevron-right"></i></button></div>${panel}` : (ed ? `<button class="itin-start" data-action="itinAddDay" data-id="${g.goal_id}"><i class="bi bi-map"></i><b>Mulai susun itinerary</b><span class="tiny muted">Tambah Hari 1</span></button>` : '')}
  </div>`;
}
Object.assign(Actions, {
  itinSel: d => { S.ui.itinSel = { g: d.id, i: Number(d.i) }; renderAll(); },
  itinAddDay: d => { const g = goalById(d.id); if (!g) return; const days = itinOf(g).concat([{ t: '', a: [] }]); S.ui.itinSel = { g: g.goal_id, i: days.length - 1 }; itinSave_(g, days); toast(`Hari ${days.length} ditambahkan`); },
  itinDelDay: d => { const g = goalById(d.id); if (!g) return; const i = Number(d.i), days = itinOf(g);
    confirmBox({ title: `Hapus Hari ${i + 1}?`, text: `${(days[i].a || []).length} kegiatan di hari ini ikut terhapus. Hari setelahnya akan bergeser maju.`, ok: 'Hapus', danger: true }, () => { days.splice(i, 1); itinSave_(g, days); toast('Hari dihapus'); }); },
  itinDay: d => { const g = goalById(d.id); if (!g) return; const i = Number(d.i), day = itinOf(g)[i] || {};
    openSheet(`Hari ${i + 1}`, `<form data-form="itinDay" novalidate><input type="hidden" name="goal_id" value="${g.goal_id}"><input type="hidden" name="i" value="${i}">
      <label class="field"><span>Judul hari <small>(opsional)</small></span><input name="t" maxlength="60" value="${esc(day.t || '')}" placeholder="Contoh: Jelajah kota Batu"></label>
      <button class="btn btn-dark w-100 mt-2" type="submit">Simpan</button></form>`); },
  itinAct: d => { const g = goalById(d.id); if (!g) return; const i = Number(d.i), day = itinOf(g)[i] || { a: [] }, x = d.x !== undefined && d.x !== '' ? Number(d.x) : -1, a = x >= 0 ? day.a[x] : {};
    openSheet(`${x >= 0 ? 'Edit' : 'Tambah'} Kegiatan · Hari ${i + 1}`, `<form data-form="itinAct" novalidate><input type="hidden" name="goal_id" value="${g.goal_id}"><input type="hidden" name="i" value="${i}"><input type="hidden" name="x" value="${x}">
      <div class="field"><span>Jenis</span><div class="itin-kinds">${ITIN_JENIS.map(([v, l, ic]) => `<label><input type="radio" name="k" value="${v}" ${(a.k || 'wisata') === v ? 'checked' : ''}><span><i class="bi ${ic}"></i> ${l}</span></label>`).join('')}</div></div>
      <div class="d-flex gap-2"><label class="field" style="flex:0 0 120px"><span>Jam</span><input name="j" type="time" value="${esc(a.j || '')}"></label>
        <label class="field flex-grow-1"><span>Kegiatan</span><input name="n" maxlength="80" value="${esc(a.n || '')}" placeholder="Contoh: Jatim Park 2" required><em class="field-err"></em></label></div>
      <label class="field"><span>Lokasi <small>(opsional)</small></span><input name="l" maxlength="80" value="${esc(a.l || '')}" placeholder="Contoh: Kota Batu"></label>
      <label class="field"><span>Catatan <small>(opsional)</small></span><input name="c" maxlength="100" value="${esc(a.c || '')}" placeholder="Contoh: tiket Rp 150 rb/orang"></label>
      <div class="d-flex gap-2 mt-2">${x >= 0 ? `<button type="button" class="btn btn-soft" data-action="itinDelAct" data-id="${g.goal_id}" data-i="${i}" data-x="${x}"><i class="bi bi-trash3"></i> Hapus</button>` : ''}<button class="btn btn-dark flex-grow-1" type="submit">Simpan</button></div></form>`);
    if (mqWide.matches) setTimeout(() => { const n = $('#sheet [name=n]'); if (n && !n.value) n.focus(); }, 80); },
  itinDelAct: d => { const g = goalById(d.id); if (!g) return; const days = itinOf(g), i = Number(d.i), x = Number(d.x);
    if (days[i] && days[i].a) days[i].a.splice(x, 1); closeSheet(); itinSave_(g, days); toast('Kegiatan dihapus'); }
});
Object.assign(Forms, {
  itinDay: f => { const g = goalById(f.goal_id.value); if (!g) return; const days = itinOf(g), i = Number(f.i.value); if (!days[i]) return;
    days[i].t = f.t.value.trim().slice(0, 60); closeSheet(); itinSave_(g, days); toast('Judul hari disimpan'); },
  itinAct: f => { const g = goalById(f.goal_id.value); if (!g) return; const days = itinOf(g), i = Number(f.i.value), x = Number(f.x.value);
    const n = f.n.value.trim(); if (!n) { f.querySelector('.field-err').textContent = 'Isi nama kegiatan.'; f.n.focus(); return; }
    const a = { k: (f.querySelector('[name=k]:checked') || {}).value || 'lain', j: f.j.value, n: n.slice(0, 80), l: f.l.value.trim().slice(0, 80), c: f.c.value.trim().slice(0, 100) };
    Object.keys(a).forEach(k => { if (!a[k]) delete a[k]; });
    if (!days[i]) return; days[i].a = days[i].a || [];
    if (x >= 0) days[i].a[x] = a; else days[i].a.push(a);
    closeSheet(); itinSave_(g, days); toast(x >= 0 ? 'Kegiatan diperbarui' : 'Kegiatan ditambahkan ✈️'); }
});

Actions.itinScroll = (d, el) => { const row = el.parentElement.querySelector('.itin-tabs'); if (row) row.scrollBy({ left: Number(d.dir) * Math.max(160, row.clientWidth * .7), behavior: 'smooth' }); };
/* Tab hari: tampilkan panah hanya bila bisa digeser; hari aktif selalu terlihat */
function itinTabsSync_() {
  document.querySelectorAll('.itin-tabwrap').forEach(w => {
    const r = w.querySelector('.itin-tabs'); if (!r) return;
    const upd = () => { w.classList.toggle('can-l', r.scrollLeft > 4); w.classList.toggle('can-r', r.scrollLeft + r.clientWidth < r.scrollWidth - 4); };
    if (!r._b) { r._b = 1; r.addEventListener('scroll', upd, { passive: true });
      let sx = 0, sl = 0, drag = false;   // geser dengan seret mouse (desktop)
      r.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; drag = true; sx = e.clientX; sl = r.scrollLeft; r._moved = false; });
      window.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) r._moved = true; r.scrollLeft = sl - dx; });
      window.addEventListener('pointerup', () => { drag = false; });
      r.addEventListener('click', e => { if (r._moved) { e.stopPropagation(); e.preventDefault(); r._moved = false; } }, true); }
    const on = r.querySelector('.itin-tab.on'), key = on ? on.dataset.id + ':' + on.dataset.i : '';
    if (on && key !== itinTabsSync_.last) {             // hanya saat hari terpilih berubah
      const sameGoal = itinTabsSync_.last && itinTabsSync_.last.split(':')[0] === on.dataset.id;
      itinTabsSync_.last = key;
      const a = on.offsetLeft, b = a + on.offsetWidth;
      if (a < r.scrollLeft || b > r.scrollLeft + r.clientWidth) {
        const to = Math.max(0, a - (r.clientWidth - on.offsetWidth) / 2);
        if (sameGoal) r.scrollTo({ left: to, behavior: 'smooth' }); else r.scrollLeft = to;
      }
    }
    upd();
  });
}
new MutationObserver(() => itinTabsSync_()).observe(document.body, { childList: true, subtree: true });

/* ═════════ Persiapan perjalanan (tiket, hotel, rental) — tugas bercentang, disimpan di meta.prep ═════════ */
const PREP_JENIS = [['pesawat', 'Tiket pesawat', 'bi-airplane', 'Sudah dibeli'], ['kereta', 'Tiket kereta/bus', 'bi-train-front', 'Sudah dibeli'], ['travel', 'Mobil travel', 'bi-car-front-fill', 'Sudah dibooking'], ['hotel', 'Hotel', 'bi-building', 'Sudah dibooking'], ['mobil', 'Rental mobil', 'bi-car-front', 'Sudah dibooking'], ['lain', 'Lainnya', 'bi-check2-square', 'Sudah beres']];
const prepOf = g => { const a = parseMeta(g.meta).prep; return Array.isArray(a) ? a : []; };
// Warna ikon mengikuti kategori Catatan Pengeluaran (Transportasi biru, Penginapan ungu, Makan oranye, Tiket & wisata hijau, Belanja emas, Lainnya abu)
const PREP_C = { pesawat: '#2B8FD6', kereta: '#2B8FD6', travel: '#2B8FD6', hotel: '#8E4FC7', mobil: '#2B8FD6', lain: '#6B6B6B' };
const ITIN_IC_C = { wisata: '#1DB45A', makan: '#E5793B', transport: '#2B8FD6', mobil: '#2B8FD6', inap: '#8E4FC7', belanja: '#D9A21B', lain: '#6B6B6B' };
const prepKind = k => PREP_JENIS.find(x => x[0] === k) || PREP_JENIS[PREP_JENIS.length - 1];
function prepSave_(g, list) {
  const m = parseMeta(g.meta); if (list.length) m.prep = list; else delete m.prep;
  g.meta = JSON.stringify(m); g.diubah_pada = nowIso();
  saveSnapshot(); keepScroll(renderAll); Outbox.push('saveGoal', goalSaveArgs_(g));
}
function prepWhen_(p) {
  const f = (s, y) => { const d = new Date(s + 'T00:00:00'); return isNaN(d) ? '' : d.toLocaleDateString('id-ID', y ? { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' } : { weekday: 'short', day: 'numeric', month: 'short' }); };
  if (!p.d1) return '';
  if (!p.d2 || p.d2 === p.d1) return f(p.d1, true) + (p.j ? ' · ' + p.j.replace(':', '.') : '');
  const n = Math.round((new Date(p.d2 + 'T00:00:00') - new Date(p.d1 + 'T00:00:00')) / 864e5);
  // Hotel dihitung per malam; rental/travel/lainnya dihitung per hari, termasuk hari mulai & selesai
  return `${f(p.d1)} – ${f(p.d2, true)}${n > 0 ? ` · ${p.k === 'hotel' ? n + ' malam' : (n + 1) + ' hari'}` : ''}`;
}
function prepCardHtml(g) {
  const list = prepOf(g), ed = canEdit(g) && g.status !== 'Arsip';
  const rows = list.map((p, i) => ({ p, i })).sort((a, b) => String(a.p.d1 || '9').localeCompare(String(b.p.d1 || '9')) || String(a.p.j || '').localeCompare(String(b.p.j || '')));
  const done = list.filter(p => p.ok).length;
  return `<div class="card hc prep-card" style="--hc:#CFF2D6">
    <div class="d-flex justify-content-between align-items-center gap-2 mb-1"><h3 class="mb-0"><span class="hd-t"><i class="bi bi-ticket-perforated hd-ic"></i>Persiapan</span></h3><span class="muted tiny fw-bold">${done}/${list.length}</span></div>
    <p class="tiny muted mb-2">Tiket, hotel, dan rental yang perlu dibeli atau dibooking.</p>
    ${list.length ? `<div class="exp-bar mb-2" role="img" aria-label="${done} dari ${list.length} beres"><span style="width:${Math.round(done / list.length * 100)}%;background:var(--green)"></span></div>` : ''}
    <ul class="prep-list">${rows.map(({ p, i }) => { const k = prepKind(p.k);
      return `<li class="${p.ok ? 'done' : ''}">
        <button class="prep-chk" ${ed ? `data-action="prepToggle" data-id="${g.goal_id}" data-i="${i}"` : 'disabled'} aria-pressed="${!!p.ok}" aria-label="${p.ok ? 'Tandai belum' : 'Tandai sudah'}"><i class="bi bi-check-lg"></i></button>
        <div class="prep-body" ${ed ? `data-action="prepEdit" data-id="${g.goal_id}" data-i="${i}" role="button" tabindex="0"` : ''}>
          <div class="prep-t"><i class="bi ${k[2]}" style="color:${PREP_C[k[0]] || '#6B6B6B'}"></i><b>${esc(p.n || k[1])}</b>${p.r ? `<span class="muted"> · ${esc(p.r)}</span>` : ''}</div>
          ${prepWhen_(p) ? `<div class="tiny muted">${esc(prepWhen_(p))}</div>` : ''}
        </div>
        <span class="prep-st ${p.ok ? 'ok' : ''}">${p.ok ? k[3] : 'Belum'}</span>
      </li>`; }).join('') || '<li class="prep-empty tiny muted">Belum ada. Contoh: tiket pesawat Bpp → Sby, hotel, rental mobil.</li>'}</ul>
    ${ed ? `<button class="itin-add mt-2" data-action="prepEdit" data-id="${g.goal_id}"><i class="bi bi-plus-lg"></i> Tambah persiapan</button>` : ''}
  </div>`;
}
Object.assign(Actions, {
  prepToggle: d => { const g = goalById(d.id); if (!g) return; const list = prepOf(g), p = list[Number(d.i)]; if (!p) return;
    p.ok = !p.ok; if (p.ok) p.at = today(); else delete p.at; prepSave_(g, list); toast(p.ok ? `${prepKind(p.k)[3]} ✅` : 'Ditandai belum'); },
  prepEdit: d => { const g = goalById(d.id); if (!g) return; const i = d.i !== undefined && d.i !== '' ? Number(d.i) : -1, p = i >= 0 ? prepOf(g)[i] || {} : { d1: g.tgl_pelaksanaan || '' };
    openSheet(`${i >= 0 ? 'Edit' : 'Tambah'} Persiapan`, `<form data-form="prepSave" novalidate><input type="hidden" name="goal_id" value="${g.goal_id}"><input type="hidden" name="i" value="${i}">
      <div class="field"><span>Jenis</span><div class="itin-kinds">${PREP_JENIS.map(([v, l, ic]) => `<label><input type="radio" name="k" value="${v}" ${(p.k || 'pesawat') === v ? 'checked' : ''}><span><i class="bi ${ic}"></i> ${l}</span></label>`).join('')}</div></div>
      <label class="field"><span>Nama / keterangan</span><input name="n" maxlength="80" value="${esc(p.n || '')}" placeholder="Contoh: Pelita Air, Hotel 1979, Rental Avanza"></label>
      <label class="field"><span>Tujuan / rute <small>(opsional)</small></span><input name="r" maxlength="60" value="${esc(p.r || '')}" placeholder="Contoh: Bpp → Sby, Kota Batu"></label>
      <div class="d-flex gap-2"><label class="field flex-grow-1"><span>Tanggal</span><input name="d1" type="date" value="${esc(p.d1 || '')}"></label>
        <label class="field flex-grow-1"><span>s/d <small>(opsional)</small></span><input name="d2" type="date" value="${esc(p.d2 || '')}"></label></div>
      <label class="field" style="max-width:160px"><span>Jam <small>(opsional)</small></span><input name="j" type="time" value="${esc(p.j || '')}"></label>
      <label class="check-row mt-1"><input type="checkbox" name="ok" ${p.ok ? 'checked' : ''}> <span>Sudah dibeli / dibooking</span></label>
      <em class="field-err"></em>
      <div class="d-flex gap-2 mt-2">${i >= 0 ? `<button type="button" class="btn btn-soft" data-action="prepDel" data-id="${g.goal_id}" data-i="${i}"><i class="bi bi-trash3"></i> Hapus</button>` : ''}<button class="btn btn-dark flex-grow-1" type="submit">Simpan</button></div></form>`); },
  prepDel: d => { const g = goalById(d.id); if (!g) return; const list = prepOf(g); list.splice(Number(d.i), 1); closeSheet(); prepSave_(g, list); toast('Persiapan dihapus'); }
});
Object.assign(Forms, {
  prepSave: f => { const g = goalById(f.goal_id.value); if (!g) return; const list = prepOf(g), i = Number(f.i.value);
    const k = (f.querySelector('[name=k]:checked') || {}).value || 'lain';
    const p = { k, n: f.n.value.trim().slice(0, 80), r: f.r.value.trim().slice(0, 60), d1: f.d1.value, d2: f.d2.value, j: f.j.value, ok: f.ok.checked };
    if (!p.n && !p.d1) { f.querySelector('.field-err').textContent = 'Isi nama atau tanggalnya.'; f.n.focus(); return; }
    if (p.d1 && p.d2 && p.d2 < p.d1) { f.querySelector('.field-err').textContent = 'Tanggal s/d tidak boleh sebelum tanggal mulai.'; return; }
    const old = i >= 0 ? list[i] || {} : {};
    if (p.ok) p.at = old.at || today();
    Object.keys(p).forEach(x => { if (!p[x]) delete p[x]; });
    if (i >= 0) list[i] = p; else list.push(p);
    closeSheet(); prepSave_(g, list); toast(i >= 0 ? 'Persiapan diperbarui' : 'Persiapan ditambahkan 🎫'); }
});

/* Baris alat mobile ikut diterapkan saat halaman dirender langsung (bukan lewat renderPage) */
(() => {
  const _rf = renderFinance; renderFinance = function () { const r = _rf.apply(this, arguments); mobileTools('finance'); return r; };
  const _rg = renderGoals; renderGoals = function () { const r = _rg.apply(this, arguments); mobileTools('goals'); return r; };
})();

/** Info Finansial: penjelasan tiap bagian (dipindah dari halaman Finansial ke menu Lainnya) */
const FIN_INFO = [
  ['bi-bank', '#E2F4E8', 'Rekening', 'Rekening bank, RDPU, RDPT, e-wallet, deposito & tabungan dolar. Bukan target — saldo terus bertambah. Satu rekening bisa dipilih sebagai penerima kupon investasi otomatis.'],
  ['bi-wallet2', '#FFE1C7', 'Tabungan & Rencana', 'Target tabungan & rencana keluarga — liburan, sekolah anak, dana darurat, dll. Masing-masing punya target dan tenggat.'],
  ['bi-graph-up-arrow', '#D5F0F7', 'Investasi', 'Catat SBN, Sukuk Ritel, ORI, ST, deposito, dll. Kupon bersih tiap bulan otomatis masuk ke rekening pilihan (diproses pukul 07.00 WITA pada tanggal kupon).'],
  ['bi-credit-card', '#E8D3F5', 'Pinjaman', 'Cicilan yang dipotong otomatis dari gaji dihitung berdasarkan tanggal potong. Notifikasi muncul setiap kali cicilan terpotong.'],
  ['bi-gem', '#FBEBB5', 'Harta', 'Emas, perak, dinar, tanah, rumah, kendaraan & lainnya — ditaksir dengan harga buyback Antam, harga lokasi, atau penyusutan.']
];
function renderFinInfo() {
  $('#page-info').innerHTML = `
    <div class="page-head"><div><p class="eyebrow">Penjelasan tiap bagian</p><h1>Info Finansial <span class="h-ic" style="--c:#DCE8F6" aria-hidden="true"><i class="bi bi-info-circle"></i></span></h1></div></div>
    <div class="fin-info" style="max-width:760px">${FIN_INFO.map(([ic, c, t, d]) => `<div class="fi-row card"><span class="qa-ic" style="--c:${c}"><i class="bi ${ic}"></i></span><div><b>${t}</b><p>${d}</p></div></div>`).join('')}</div>`;
}

/** Pindahkan pembayaran piutang lama (tersimpan ringkas di catatan "[b:...]") ke sheet Loan_Pay
 *  begitu backend sudah mendukungnya (payload memuat loanPays). ID tetap → aman diulang. */
function plMigrate_() {
  if (!Array.isArray(S.loanPays) || !S.me) return;
  let any = false;
  S.loans.forEach(l => {
    const arr = plCatGet(l); if (!arr.length) return;
    arr.forEach((x, i) => {
      const id = 'plm-' + l.pinjaman_id + '-' + i;
      if (!S.loanPays.some(p => p.bayar_id === id)) {
        const rec = { bayar_id: id, pinjaman_id: l.pinjaman_id, tanggal: x.tanggal, jumlah: x.nilai_tambah, catatan: '', dibuat_oleh: S.me.user_id, dibuat_pada: nowIso(), diubah_pada: nowIso() };
        S.loanPays.push(rec);
        Outbox.push('saveLoanPay', [{ bayar_id: id, pinjaman_id: l.pinjaman_id, tanggal: x.tanggal, jumlah: x.nilai_tambah, catatan: '' }]);
      }
    });
    l.catatan = ('[piutang:bebas] ' + loanNote(l)).trim(); l.diubah_pada = nowIso();
    Outbox.push('saveLoan', [l]); any = true;
  });
  if (any) saveSnapshot();
}
(function () {
  const ap = applyPayload;
  applyPayload = function (p) { if (p && p.loanPays !== undefined) { S.loanPays = p.loanPays; S.loans = p.loans || S.loans; plMigrate_(); } return ap(p); };
})();
