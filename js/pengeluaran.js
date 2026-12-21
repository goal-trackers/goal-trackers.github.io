/* GOAL TRACKERS — js/pengeluaran.js: Catatan pengeluaran rencana (mis. liburan)
   Anggaran = dana yang sudah terkumpul di goal. Setiap pengeluaran dicatat,
   sehingga setelah selesai terlihat sisa (hemat) atau kekurangan (lebih). */
/* Kategori pengeluaran menyesuaikan jenis rencana */
const PKAT_SET = {
  liburan: {
    'Transportasi': { e: '<i class="bi bi-airplane"></i>', c: '#D5F0F7' }, 'Penginapan': { e: '<i class="bi bi-building"></i>', c: '#E8D3F5' }, 'Makan & minum': { e: '<i class="bi bi-cup-hot"></i>', c: '#FFE1C7' },
    'Tiket & wisata': { e: '<i class="bi bi-ticket-perforated"></i>', c: '#CFF2D6' }, 'Oleh-oleh': { e: '<i class="bi bi-gift"></i>', c: '#F8D3E3' }, 'Belanja': { e: '<i class="bi bi-bag"></i>', c: '#FBEBB5' }, 'Laundry': { e: '<i class="bi bi-basket"></i>', c: '#DCE8F6' }, 'Permainan': { e: '<i class="bi bi-controller"></i>', c: '#F8CFE0' }, 'Lainnya': { e: '<i class="bi bi-pin-angle"></i>', c: '#E6E8EE' }
  },
  pendidikan: {
    'Uang semester / SPP': { e: '<i class="bi bi-buildings"></i>', c: '#D5F0F7' }, 'Uang pangkal': { e: '<i class="bi bi-mortarboard"></i>', c: '#E8D3F5' }, 'Les / bimbel': { e: '<i class="bi bi-book"></i>', c: '#CFF2D6' },
    'Ngaji / TPQ': { e: '<i class="bi bi-moon-stars"></i>', c: '#FBEBB5' }, 'Buku & seragam': { e: '<i class="bi bi-backpack"></i>', c: '#FFE1C7' }, 'Kegiatan & ujian': { e: '<i class="bi bi-pencil-square"></i>', c: '#F8D3E3' }, 'Lainnya': { e: '<i class="bi bi-pin-angle"></i>', c: '#E6E8EE' }
  },
  darurat: {
    'Kesehatan': { e: '<i class="bi bi-hospital"></i>', c: '#F8D3E3' }, 'Perbaikan rumah': { e: '<i class="bi bi-tools"></i>', c: '#FFE1C7' }, 'Kendaraan': { e: '<i class="bi bi-car-front"></i>', c: '#D5F0F7' },
    'Kebutuhan mendesak': { e: '<i class="bi bi-lightning-charge"></i>', c: '#FBEBB5' }, 'Keluarga': { e: '<i class="bi bi-people"></i>', c: '#E8D3F5' }, 'Lainnya': { e: '<i class="bi bi-pin-angle"></i>', c: '#E6E8EE' }
  },
  umum: {
    'Pembayaran': { e: '<i class="bi bi-credit-card"></i>', c: '#D5F0F7' }, 'Pembelian': { e: '<i class="bi bi-cart"></i>', c: '#CFF2D6' }, 'Biaya layanan': { e: '<i class="bi bi-receipt"></i>', c: '#E8D3F5' },
    'Transportasi': { e: '<i class="bi bi-bus-front"></i>', c: '#FFE1C7' }, 'Lainnya': { e: '<i class="bi bi-pin-angle"></i>', c: '#E6E8EE' }
  }
};
const PKAT_INFO = {
  liburan:    { title: 'Catat Pengeluaran', btn: 'Catat pengeluaran', def: 'Makan & minum', ph: 'mis. Tiket pesawat PP, Hotel 3 malam, Bakso Malang', card: 'Catatan Pengeluaran', who: 'Dibayar oleh' },
  pendidikan: { title: 'Catat Pembayaran', btn: 'Catat pembayaran', def: 'Uang semester / SPP', ph: 'mis. SPP semester ganjil, Les matematika Nov, Infaq ngaji', card: 'Catatan Pembayaran Pendidikan', who: 'Dibayar oleh' },
  darurat:    { title: 'Catat Pemakaian Dana', btn: 'Catat pemakaian', def: 'Kesehatan', ph: 'mis. Rawat inap, Ganti ban, Perbaikan atap', card: 'Catatan Pemakaian Dana', who: 'Dibayar oleh' },
  umum:       { title: 'Catat Pengeluaran', btn: 'Catat pengeluaran', def: 'Pembayaran', ph: 'mis. Pelunasan, DP, biaya admin', card: 'Catatan Pengeluaran', who: 'Dibayar oleh' }
};
/** Jenis rencana: dari template, kategori, atau judul goal. */
function pkProfile(g) {
  if (!g) return 'umum';
  const t = String(g.judul || '') + ' ' + String(g.deskripsi || '');
  if (g.template === 'sekolah' || g.kategori_id === 'cat-pendidikan' || /sekolah|semester|kuliah|spp|pendidikan|les\b|ngaji|tpq|pesantren|madrasah/i.test(t)) return 'pendidikan';
  if (g.template === 'liburan' || g.kategori_id === 'cat-liburan' || /liburan|wisata|jalan-jalan|mudik|umroh|umrah|haji/i.test(t)) return 'liburan';
  if (g.template === 'darurat' || g.kategori_id === 'cat-darurat' || /darurat/i.test(t)) return 'darurat';
  return 'umum';
}
const pkSet = g => PKAT_SET[pkProfile(g)];
/** Ikon & warna untuk nama kategori apa pun (termasuk catatan lama). */
const pkLook = k => { for (const n in PKAT_SET) if (PKAT_SET[n][k]) return PKAT_SET[n][k]; return PKAT_SET.umum.Lainnya; };
const pakaiOf = gid => (S.pengeluaran || []).filter(x => x.goal_id === gid);
/** Semua rencana finansial bisa punya catatan pengeluaran (kecuali Tabungan Utama). */
const bisaPengeluaran = g => g && g.tipe_target === 'Finansial' && !parseMeta(g.meta).utama && !parseMeta(g.meta).rekening;
const punyaPengeluaran = g => bisaPengeluaran(g) && (g.template === 'liburan' || pakaiOf(g.goal_id).length > 0);
function anggaranInfo(g) {
  const list = pakaiOf(g.goal_id);
  const anggaran = Number(g.nilai_saat_ini) || 0;
  const pakai = list.reduce((s, x) => s + Number(x.jumlah), 0);
  const selesai = g.tgl_pelaksanaan && g.tgl_pelaksanaan < today();
  return { list, anggaran, pakai, sisa: anggaran - pakai, pct: anggaran ? pakai / anggaran * 100 : 0, selesai };
}

/** Kartu di detail goal: ringkasan anggaran vs terpakai + daftar pengeluaran */
/** Bar "x% anggaran terpakai" — ditampilkan di kotak atas (hero) rincian goal */
function anggaranBarHtml(g) {
  if (typeof punyaPengeluaran !== 'function' || !punyaPengeluaran(g)) return '';
  const a = anggaranInfo(g), lebih = a.sisa < 0;
  return `<div class="hero-budget"><div class="exp-bar" role="img" aria-label="Terpakai ${Math.round(a.pct)}% dari anggaran"><span style="width:${Math.min(100, a.pct)}%;background:${lebih ? 'var(--red-ink)' : a.pct > 85 ? '#E8A33B' : 'var(--green)'}"></span></div><div class="hb-lbl"><b>${fmtN(Math.round(a.pct))}% anggaran terpakai</b><span>${fmtShort(a.pakai, 'Rp')} dari ${fmtShort(a.anggaran, 'Rp')} · ${lebih ? 'lebih' : 'sisa'} <b style="color:${lebih ? 'var(--red-ink)' : 'var(--green-ink,#1B7F3A)'}">${fmtShort(Math.abs(a.sisa), 'Rp')}</b></span></div></div>`;
}
/** Donat komposisi pengeluaran per kategori + keterangan (warna tegas kategori) */
function expDonutHtml(kats, byKat, total) {
  let acc = 0;
  const seg = kats.map(k => { const c = vividColor(pkLook(k).c), a0 = acc; acc += total ? byKat[k] / total * 100 : 0; return `${c} ${a0.toFixed(2)}% ${acc.toFixed(2)}%`; }).join(', ');
  return `<div class="exp-donut-wrap">
    <div class="exp-donut" style="background:conic-gradient(${seg})" role="img" aria-label="Komposisi pengeluaran per kategori"><div><b>${fmtShort(total, 'Rp').replace(/^Rp\s*/, '')}</b><span>terpakai</span></div></div>
    <ul class="exp-legend">${kats.map(k => `<li><i style="background:${vividColor(pkLook(k).c)}"></i><span>${esc(k)}</span><b>${fmtShort(byKat[k], 'Rp').replace(/^Rp\s*/, '')}</b><small>${total ? Math.round(byKat[k] / total * 100) : 0}%</small></li>`).join('')}</ul>
  </div>`;
}
function pengeluaranCardHtml(g) {
  if (!punyaPengeluaran(g)) return '';
  const a = anggaranInfo(g), lebih = a.sisa < 0;
  const byKat = {};
  a.list.forEach(x => { byKat[x.kategori] = (byKat[x.kategori] || 0) + Number(x.jumlah); });
  const kats = Object.keys(byKat).sort((x, y) => byKat[y] - byKat[x]);
  const verdict = !a.pakai ? '' : lebih
    ? `<div class="verdict bad"><i class="bi bi-exclamation-triangle"></i><span>Pengeluaran <b>lebih ${fmtVal(-a.sisa, 'Rp')}</b> dari anggaran.</span></div>`
    : `<div class="verdict good"><i class="bi bi-emoji-smile"></i><span>${a.selesai && pkProfile(g) === 'liburan' ? '' : 'Masih '}${a.selesai && pkProfile(g) === 'liburan' ? '<b>Hemat ' + fmtVal(a.sisa, 'Rp') + '</b> dari anggaran 🎉' : 'tersisa <b>' + fmtVal(a.sisa, 'Rp') + '</b> dari anggaran.'}</span></div>`;
  const rows = a.list.slice().sort((x, y) => String(y.tanggal).localeCompare(String(x.tanggal)) || String(y.dibuat_pada).localeCompare(String(x.dibuat_pada))).map(x => {
    const k = pkLook(x.kategori);
    return `<div class="exp-row">
      <span class="exp-ic tint" style="--c:${k.c}" aria-hidden="true">${k.e}</span>
      <div class="flex-grow-1" style="min-width:0"><div class="fw-bold text-truncate">${esc(x.keterangan || x.kategori)}</div>
        <div class="tiny muted">${fmtDate(x.tanggal)} · ${esc(x.kategori)} · dibayar ${esc(userById(x.dibayar_oleh).nama || '-')}</div></div>
      <b class="exp-amt">${fmtShort(x.jumlah, 'Rp')}</b>
      ${canEdit(g) ? `<button class="icon-btn sm" data-action="editPengeluaran" data-id="${x.pengeluaran_id}" aria-label="Edit"><i class="bi bi-pencil"></i></button>` : ''}
    </div>`;
  }).join('');
  return `<div class="card hc" style="--hc:#FBEBB5">
    <div class="d-flex justify-content-between align-items-center gap-2 flex-wrap mb-2">
      <h3 class="mb-0"><span class="hd-t"><i class="bi ${pkProfile(g) === 'pendidikan' ? 'bi-mortarboard' : pkProfile(g) === 'darurat' ? 'bi-life-preserver' : 'bi-receipt'} hd-ic"></i>${PKAT_INFO[pkProfile(g)].card}</span></h3>

    </div>
    <div class="mt-3"></div>
    ${kats.length ? expDonutHtml(kats, byKat, a.pakai) : ''}

    ${rows ? `<button class="exp-toggle mt-3 ${(S.ui.expOpen || {})[g.goal_id] ? 'open' : ''}" data-action="expToggle" data-id="${g.goal_id}" aria-expanded="${(S.ui.expOpen || {})[g.goal_id] ? 'true' : 'false'}"><span>${(S.ui.expOpen || {})[g.goal_id] ? 'Sembunyikan rincian' : 'Lihat rincian'} <span class="muted">(${a.list.length} catatan)</span></span><i class="bi bi-chevron-down"></i></button>
    <div class="exp-list mt-2" ${(S.ui.expOpen || {})[g.goal_id] ? '' : 'hidden'}>${rows}</div>` : `<p class="tiny muted mt-3 mb-0">${pkProfile(g) === 'pendidikan' ? 'Belum ada pembayaran. Catat uang semester, les, ngaji, buku, dll. supaya terlihat sisa dananya.' : pkProfile(g) === 'liburan' ? 'Belum ada pengeluaran. Catat tiket, hotel, makan, oleh-oleh, dll. supaya setelah liburan terlihat hemat atau lebih.' : 'Belum ada catatan. Catat setiap pemakaian dana supaya terlihat sisanya.'}</p>`}
  </div>`;
}

function openPengeluaranForm(goalId, id) {
  const g0 = goalById(goalId) || goalById(((S.pengeluaran || []).find(r => r.pengeluaran_id === id) || {}).goal_id);
  const info = PKAT_INFO[pkProfile(g0)], set = pkSet(g0);
  const x = (S.pengeluaran || []).find(r => r.pengeluaran_id === id) || { pengeluaran_id: uid(), goal_id: goalId, tanggal: today(), kategori: info.def, keterangan: '', jumlah: '', dibayar_oleh: S.me.user_id };
  const g = goalById(x.goal_id);
  const kats = Object.keys(set).concat(set[x.kategori] ? [] : [x.kategori]);
  openSheet(id ? 'Edit Catatan' : info.title, `
  <form data-form="pengeluaran" novalidate>
    <input type="hidden" name="pengeluaran_id" value="${esc(x.pengeluaran_id)}"><input type="hidden" name="goal_id" value="${esc(x.goal_id)}">
    <p class="tiny muted mb-2">${esc(g ? g.judul : '')}</p>
    <div class="field"><span>Kategori</span><div class="chips chips-wrap">
      ${kats.map(k => `<label class="chip-btn ${x.kategori === k ? 'on' : ''}"><input type="radio" name="kategori" value="${esc(k)}" class="visually-hidden" data-change="pkKat" ${x.kategori === k ? 'checked' : ''}>${pkLook(k).e} ${esc(k)}</label>`).join('')}
    </div></div>
    <div class="grid-2">
      <label class="field"><span>Jumlah (Rp)</span><input name="jumlah" inputmode="numeric" data-money value="${x.jumlah ? fmtN(x.jumlah) : ''}" placeholder="0"><em class="field-err"></em></label>
      <label class="field"><span>Tanggal</span><input type="date" name="tanggal" value="${esc(x.tanggal)}"></label>
    </div>
    <label class="field"><span>Keterangan <small>(opsional)</small></span><input name="keterangan" maxlength="120" value="${esc(x.keterangan)}" placeholder="${esc(info.ph)}"></label>
    <label class="field"><span>Dibayar oleh</span><select name="dibayar_oleh">${S.users.map(u => `<option value="${u.user_id}" ${x.dibayar_oleh === u.user_id ? 'selected' : ''}>${esc(u.nama)}</option>`).join('')}</select></label>
    <div class="sheet-foot">
      ${id ? `<button type="button" class="btn btn-soft text-danger me-auto" data-action="delPengeluaran" data-id="${esc(x.pengeluaran_id)}"><i class="bi bi-trash3"></i> Hapus</button>` : ''}
      <button type="button" class="btn btn-soft" data-action="closeSheet">Batal</button><button class="btn btn-dark" type="submit">Simpan</button>
    </div>
  </form>`);
}
function submitPengeluaran(f) {
  const x = {
    pengeluaran_id: f.pengeluaran_id.value, goal_id: f.goal_id.value, tanggal: f.tanggal.value || today(),
    kategori: (f.querySelector('input[name=kategori]:checked') || {}).value || 'Lainnya', keterangan: f.keterangan.value.trim(),
    jumlah: parseNum(f.jumlah.value, true), dibayar_oleh: f.dibayar_oleh.value
  };
  if (!(x.jumlah > 0)) { const fe = f.jumlah.closest('.field'); fe.classList.add('invalid'); fe.querySelector('.field-err').textContent = 'Isi jumlah pengeluaran.'; return; }
  S.pengeluaran = S.pengeluaran || [];
  const ex = S.pengeluaran.find(r => r.pengeluaran_id === x.pengeluaran_id);
  if (ex) Object.assign(ex, x, { diubah_pada: nowIso() });
  else S.pengeluaran.push(Object.assign({ dibuat_oleh: S.me.user_id, dibuat_pada: nowIso(), diubah_pada: nowIso() }, x));
  saveSnapshot(); closeSheet(); keepScroll(renderAll);
  const a = anggaranInfo(goalById(x.goal_id));
  toast(ex ? 'Catatan diperbarui' : `🧾 Tercatat. ${a.sisa >= 0 ? 'Sisa anggaran ' + fmtShort(a.sisa, 'Rp') : 'Lebih ' + fmtShort(-a.sisa, 'Rp') + ' dari anggaran'}`);
  Outbox.push('savePengeluaran', [x]);
}

Object.assign(Actions, {
  expToggle: (d, el) => {
    const o = S.ui.expOpen = S.ui.expOpen || {}; o[d.id] = !o[d.id];
    const list = el.nextElementSibling; if (list) list.hidden = !o[d.id];
    el.classList.toggle('open', o[d.id]); el.setAttribute('aria-expanded', o[d.id] ? 'true' : 'false');
    el.firstElementChild.firstChild.textContent = (o[d.id] ? 'Sembunyikan rincian' : 'Lihat rincian') + ' ';
  },
  newPengeluaran: d => openPengeluaranForm(d.id),
  editPengeluaran: d => openPengeluaranForm(null, d.id),
  delPengeluaran: d => confirmBox({ title: 'Hapus catatan ini?', text: 'Catatan akan dihapus permanen.', ok: 'Hapus', danger: true }, () => {
    S.pengeluaran = (S.pengeluaran || []).filter(r => r.pengeluaran_id !== d.id); saveSnapshot(); keepScroll(renderAll); toast('Pengeluaran dihapus'); Outbox.push('deletePengeluaran', [d.id]);
  })
});
Object.assign(Changes, { pkKat: el => el.form.querySelectorAll('input[name=kategori]').forEach(r => r.closest('.chip-btn').classList.toggle('on', r.checked)) });
Object.assign(Forms, { pengeluaran: f => submitPengeluaran(f) });
window.__GT_PARTS = (window.__GT_PARTS || []).concat('JS7');
