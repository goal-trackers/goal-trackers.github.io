/** Kalimat penyemangat — berganti setiap hari, sama sepanjang hari itu */
const MOTTO = {
  dash: [
    'Semangat yah! Langkah kecil hari ini, hasil besar nanti 💪',
    'Bismillah, mulai hari ini dengan niat baik dan langkah nyata.',
    'Sedikit demi sedikit, lama-lama jadi bukit. Terus melangkah ya!',
    'Yang penting konsisten, bukan sempurna. Semangat yah!',
    'Allah tidak membebani melainkan sesuai kesanggupan. Kita pasti bisa.',
    'Mimpi besar dimulai dari satu setoran kecil. Ayo lanjutkan!',
    'Bersama lebih kuat — saling menyemangati sampai tujuan.',
    'Hari ini kesempatan baru untuk lebih dekat ke tujuan kita.',
    'Usaha yang istiqamah tidak akan mengkhianati hasil.',
    'Syukuri yang sudah tercapai, kejar yang belum. Semangat!',
    'Jangan bandingkan prosesmu dengan orang lain. Fokus ke langkah kita.',
    'Lelah boleh, menyerah jangan. Sedikit lagi, insyaAllah.'
  ],
  goals: [
    'Bismillah, semoga bisa tercapai ya Allah 🤲',
    'Satu per satu, insyaAllah semua terwujud pada waktunya.',
    'Niatkan karena Allah, ikhtiarkan sepenuh hati, tawakkal pada hasilnya.',
    'Setiap goal yang tercapai adalah bukti doa yang dikabulkan. Alhamdulillah.',
    'Rencanakan dengan baik, jalani dengan sabar, rayakan dengan syukur.',
    'Tidak ada yang terlalu jauh jika dijalani bersama, langkah demi langkah.',
    'Sesungguhnya bersama kesulitan ada kemudahan. Terus ikhtiar ya!',
    'Goal kecil yang selesai lebih baik dari goal besar yang tak dimulai.',
    'Ya Allah, mudahkanlah urusan kami dan berkahilah setiap usaha kami.',
    'Fokus pada yang paling dekat tenggatnya, satu tuntas baru lanjut.',
    'Doa tanpa usaha itu kosong, usaha tanpa doa itu sombong. Lakukan keduanya.',
    'Bismillah, hari ini satu langkah lagi menuju mimpi keluarga kita.'
  ]
};
/** Ayat penyemangat: [teks Arab, terjemahan (ringkas, Kemenag), surat & ayat] */
const AYAT = {
  dash: [
    ['فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ﴿٥﴾ إِنَّ مَعَ الْعُسْرِ يُسْرًا ﴿٦﴾', 'Maka sesungguhnya beserta kesulitan ada kemudahan. Sesungguhnya beserta kesulitan itu ada kemudahan.', 'QS Al-Insyirah: 5–6'],
    ['لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا', 'Allah tidak membebani seseorang melainkan sesuai dengan kesanggupannya.', 'QS Al-Baqarah: 286'],
    ['وَأَنْ لَيْسَ لِلْإِنْسَانِ إِلَّا مَا سَعَىٰ', 'Dan bahwa manusia hanya memperoleh apa yang telah diusahakannya.', 'QS An-Najm: 39'],
    ['إِنَّ اللَّهَ لَا يُغَيِّرُ مَا بِقَوْمٍ حَتَّىٰ يُغَيِّرُوا مَا بِأَنْفُسِهِمْ', 'Sesungguhnya Allah tidak akan mengubah keadaan suatu kaum sebelum mereka mengubah keadaan diri mereka sendiri.', 'QS Ar-Ra\'d: 11'],
    ['وَلَا تَهِنُوا وَلَا تَحْزَنُوا وَأَنْتُمُ الْأَعْلَوْنَ إِنْ كُنْتُمْ مُؤْمِنِينَ', 'Janganlah kamu merasa lemah dan jangan pula bersedih hati, sebab kamu paling tinggi derajatnya jika kamu orang beriman.', 'QS Ali \'Imran: 139'],
    ['وَلَا تَيْأَسُوا مِنْ رَوْحِ اللَّهِ', 'Dan janganlah kamu berputus asa dari rahmat Allah.', 'QS Yusuf: 87']
  ],
  goals: [
    ['فَإِذَا فَرَغْتَ فَانْصَبْ ﴿٧﴾ وَإِلَىٰ رَبِّكَ فَارْغَبْ ﴿٨﴾', 'Maka apabila engkau telah selesai (dari suatu urusan), tetaplah bekerja keras (untuk urusan yang lain), dan hanya kepada Tuhanmulah engkau berharap.', 'QS Al-Insyirah: 7–8'],
    ['فَإِذَا عَزَمْتَ فَتَوَكَّلْ عَلَى اللَّهِ', 'Kemudian, apabila engkau telah membulatkan tekad, maka bertawakallah kepada Allah.', 'QS Ali \'Imran: 159'],
    ['وَمَنْ يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ', 'Dan barang siapa bertawakal kepada Allah, niscaya Allah akan mencukupkan (keperluan)nya.', 'QS At-Talaq: 3'],
    ['يَا أَيُّهَا الَّذِينَ آمَنُوا اسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ ۚ إِنَّ اللَّهَ مَعَ الصَّابِرِينَ', 'Wahai orang-orang yang beriman! Mohonlah pertolongan (kepada Allah) dengan sabar dan salat. Sungguh, Allah beserta orang-orang yang sabar.', 'QS Al-Baqarah: 153'],
    ['ادْعُونِي أَسْتَجِبْ لَكُمْ', 'Berdoalah kepada-Ku, niscaya akan Aku perkenankan bagimu.', 'QS Gafir: 60'],
    ['رَبِّ اشْرَحْ لِي صَدْرِي ﴿٢٥﴾ وَيَسِّرْ لِي أَمْرِي ﴿٢٦﴾', 'Ya Tuhanku, lapangkanlah dadaku, dan mudahkanlah untukku urusanku.', 'QS Taha: 25–26'],
    ['رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ', 'Ya Tuhan kami, berilah kami kebaikan di dunia dan kebaikan di akhirat, dan lindungilah kami dari azab neraka.', 'QS Al-Baqarah: 201'],
    ['رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ', 'Ya Tuhan kami, anugerahkanlah kepada kami pasangan kami dan keturunan kami sebagai penyenang hati (kami).', 'QS Al-Furqan: 74']
  ],
  celebrate: [
    ['لَئِنْ شَكَرْتُمْ لَأَزِيدَنَّكُمْ', 'Sesungguhnya jika kamu bersyukur, niscaya Aku akan menambah (nikmat) kepadamu.', 'QS Ibrahim: 7']
  ]
};
MOTTO.celebrate = ['Alhamdulillah, setiap langkah yang tercapai layak disyukuri bersama.', 'Rayakan dengan syukur, lanjutkan dengan semangat baru.'];
/** Berganti setiap hari: ayat dan kalimat penyemangat bergiliran (hari genap ayat, hari ganjil kalimat) */
function motto(k) {
  const d = Math.floor((Date.now() + 8 * 36e5) / 864e5), ay = AYAT[k] || [], mt = MOTTO[k] || [];
  if (ay.length && (d % 2 === 0 || !mt.length)) {
    const [ar, id, ref] = ay[Math.floor(d / 2) % ay.length];
    return `<figure class="ayat"><p class="ayat-ar" lang="ar" dir="rtl">${ar.replace(/﴿([^﴾]*)﴾/g, '<span class="ayat-no">﴿$1﴾</span>')}</p><figcaption><span class="ayat-id">“${esc(id)}”</span><span class="ayat-ref">${esc(ref)}</span></figcaption></figure>`;
  }
  return mt.length ? `<p class="motto">${esc(mt[Math.floor(d / 2) % mt.length])}</p>` : '';
}
/* GOAL TRACKERS — js/pages.js (2/4): Halaman: dashboard, goals, detail, finansial, perayaan */
// ============================================================
// HALAMAN: DASHBOARD
// ============================================================
function finSummary() {
  const fg = S.goals.filter(g => g.tipe_target === 'Finansial' && g.status !== 'Arsip');
  const ids = new Set(fg.map(g => g.goal_id));
  const ym = today().slice(0, 7);
  const lastYm = addDays(ym + '-01', -1).slice(0, 7);
  const sumMonth = m => S.logs.filter(l => ids.has(l.goal_id) && l.tanggal.slice(0, 7) === m).reduce((s, l) => s + (Number(l.nilai_tambah) || 0), 0);
  return {
    count: fg.length, goals: fg,
    target: fg.reduce((s, g) => s + Number(g.nilai_target), 0),
    saved: fg.reduce((s, g) => s + Number(g.nilai_saat_ini), 0),
    month: sumMonth(ym), last: sumMonth(lastYm)
  };
}
function insights() {
  const out = [];
  const ym = today().slice(0, 7);
  const live = S.goals.filter(g => g.status !== 'Arsip');
  // 1. Progres tercepat bulan ini
  let best = null, bestGain = 0;
  live.forEach(g => {
    if (g.tipe_target === 'Checklist' || !(g.nilai_target > 0)) return;
    const gain = S.logs.filter(l => l.goal_id === g.goal_id && l.tanggal.slice(0, 7) === ym).reduce((s, l) => s + Number(l.nilai_tambah), 0) / g.nilai_target * 100;
    if (gain > bestGain) { bestGain = gain; best = g; }
  });
  if (best) out.push({ c: '#CFF2D6', t: `"${best.judul}" naik ${fmtN(Math.round(bestGain))}% bulan ini — progres tercepat! 🚀` });
  // 2. Tabungan bulan ini vs bulan lalu
  const f = finSummary();
  if (f.count) {
    if (f.month > 0 && f.last > 0) {
      const d = Math.round((f.month - f.last) / f.last * 100);
      out.push({ c: '#FFE1C7', t: `Tabungan bulan ini ${fmtShort(f.month, 'Rp')}, ${d >= 0 ? 'naik' : 'turun'} ${Math.abs(d)}% dibanding bulan lalu.` });
    } else if (f.month > 0) out.push({ c: '#FFE1C7', t: `Sudah menabung ${fmtShort(f.month, 'Rp')} bulan ini. Pertahankan! 💰` });
    else out.push({ c: '#FFE1C7', t: `Belum ada setoran tabungan bulan ini. Sedikit pun berarti 🙂` });
  }
  // 3. Goal berisiko terlambat
  const risky = live.filter(g => goalState(g) === 'active' && g.tipe_target !== 'Checklist').map(g => ({ g, p: projection(g) }))
    .filter(x => !x.p.done && (!x.p.eta || x.p.eta > x.g.tenggat)).sort((a, b) => a.g.tenggat.localeCompare(b.g.tenggat))[0];
  if (risky) out.push({ c: '#FBEBB5', t: `"${risky.g.judul}" berisiko terlambat. Butuh ±${fmtShort(Math.ceil(monthlyNeed(risky.g)), risky.g.satuan)} per bulan agar tepat waktu.` });
  // 4. Pencapaian bulan ini
  const achMonth = liveAch().filter(a => String(a.tanggal).slice(0, 7) === ym).length;
  if (achMonth) out.push({ c: '#E8D3F5', t: `Kalian meraih ${achMonth} pencapaian bulan ini. Rayakan! 🎉` });
  if (!out.length) out.push({ c: '#D5F0F7', t: 'Mulai dengan satu goal kecil hari ini — langkah kecil tetap langkah maju. 💪' });
  return out.slice(0, 4);
}
function agendaHtml() {
  const list = S.goals.filter(g => ['active', 'overdue', 'upcoming'].includes(goalState(g))).sort((a, b) => a.tenggat.localeCompare(b.tenggat)).slice(0, 5);
  const cards = list.map(g => {
    const left = dayDiff(today(), g.tenggat);
    const lbl = left > 1 ? `Sisa ${left} hari` : left === 1 ? 'Besok' : left === 0 ? 'Hari ini' : `Terlambat ${-left} hari`;
    const ph = goalPhoto(g);
    return `<div class="ev tint sl-card" style="--c:${esc(goalColor(g))}">
      ${ph ? `<img class="sl-ph" src="${ph}" alt="" loading="lazy" decoding="async">` : ''}
      <div class="ev-head">${ownerAvatars(g)}<span>${g.jenis === 'Bersama' ? 'Goal Bersama' : 'Goal Pribadi'}</span><span class="date">${fmtDay(g.tenggat)}</span></div>
      <div class="ev-body"><b>${esc(g.judul)}</b><br><span class="tiny">${valueText(g)}${targetText(g) ? ' dari ' + targetText(g) : ''} · ${pctInt(g)}%</span></div>
      <button class="ev-foot w-100" data-action="openGoal" data-id="${g.goal_id}"><i class="bi bi-clock"></i> ${lbl}</button>
    </div>`;
  }).join('');
  const fin = financeAgendaHtml(), n = (cards + fin).split('class="ev tint').length - 1;
  return `<h2 class="side-title">Agenda & Tenggat <span class="h-ic" style="--c:#D5F0F7" aria-hidden="true"><i class="bi bi-calendar3"></i></span><button class="sl-all" data-action="nav" data-page="goals">Lihat semua</button></h2>
    ${n ? `<div class="sl-row" data-sl="4000">${cards}${fin}</div>${slDots(n)}` : '<p class="muted">Tidak ada tenggat dekat.</p>'}
    <button class="ev dashed w-100 sl-hide" data-action="newGoal"><i class="bi bi-plus-circle"></i> Tambah goal baru</button>`;
}
/** Slide otomatis tiap 4 detik; berhenti sebentar saat disentuh/digeser pengguna */
(() => {
  ['pointerdown', 'touchstart', 'wheel'].forEach(ev => document.addEventListener(ev, e => { { const r = e.target.closest && e.target.closest('[data-sl]'); if (r) r._slNext = Date.now() + 8000; } }, { passive: true, capture: true }));
  setInterval(() => {
    if (document.hidden) return;
    const now = Date.now();
    document.querySelectorAll('.page.active [data-sl]').forEach(r => {
      const kids = r.children; if (kids.length < 2 || r.offsetParent === null) return;
      const ms = Number(r.dataset.sl) || 4000;
      if (!r._slNext) { r._slNext = now + ms + (Number(r.dataset.slDelay) || 0); return; }
      if (now < r._slNext) return;
      r._slNext = now + ms;
      const w = kids[0].getBoundingClientRect().width + 12, i = Math.round(r.scrollLeft / w);
      const atEnd = r.scrollLeft + r.clientWidth >= r.scrollWidth - 4 || i >= kids.length - 1;
      if (!atEnd) { r.scrollTo({ left: (i + 1) * w, behavior: 'smooth' }); return; }
      // Kembali ke awal tanpa menggulir melewati semua kartu: pudar, lompat, muncul lagi
      r.style.transition = 'opacity .25s'; r.style.opacity = '0';
      setTimeout(() => { r.scrollTo({ left: 0, behavior: 'instant' }); r.style.opacity = '1'; r.dispatchEvent(new Event('scroll')); }, 260);
    });
  }, 250);
})();
/** Titik penanda posisi slide (aktif diperbarui saat digeser) */
function slDots(n) { return n > 1 ? `<div class="sl-dots" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>` : ''; }
document.addEventListener('scroll', e => {
  const r = e.target; if (!r.matches || !r.matches('[data-sl]')) return;
  const kids = r.children; if (!kids.length) return;
  const w = kids[0].getBoundingClientRect().width + 12, i = Math.min(kids.length - 1, Math.round(r.scrollLeft / w));
  const dots = r.nextElementSibling; if (dots && dots.classList.contains('sl-dots')) [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i));
}, true);
function recentAchHtml() {
  const list = liveAch().sort((a, b) => String(b.tanggal).localeCompare(String(a.tanggal))).slice(0, 6);
  if (!list.length) return '';
  return `<h2 class="side-title">Pencapaian Terbaru <span class="h-ic" style="--c:#FBEBB5" aria-hidden="true"><i class="bi bi-stars"></i></span><button class="sl-all" data-action="nav" data-page="celebrate">Lihat semua</button></h2><div class="sl-row" data-sl="6000" data-sl-delay="2000">` + list.map(a => {
    const g = goalById(a.goal_id) || {}, ph = g.goal_id ? goalPhoto(g) : '';
    return `<div class="ev tint sl-card" style="--c:${esc(g.kategori_id ? goalColor(g) : '#CFF2D6')}">
      ${ph ? `<img class="sl-ph" src="${ph}" alt="" loading="lazy" decoding="async">` : ''}
      <div class="ev-head">${avatarHtml(userById(a.user_id), 'sm')}<span>${esc(a.jenis)}</span><span class="date">${fmtDay(a.tanggal)}</span></div>
      <div class="ev-body">${esc(a.pesan)}</div></div>`;
  }).join('') + `</div>${slDots(list.length)}<button class="link-btn sl-hide" data-action="nav" data-page="celebrate">Lihat galeri perayaan →</button>`;
}
/** Beranda mobile gaya "nook": cari, chip, goal unggulan, grid goal berjalan (disembunyikan di desktop) */
function nookGoals(live) {
  const me = S.me.user_id, c = S.ui.dashChip || 'semua';
  let l = live.filter(g => !['done', 'archived'].includes(goalState(g)));
  if (c === 'bersama') l = l.filter(g => g.jenis === 'Bersama');
  else if (c === 'saya') l = l.filter(g => g.jenis === 'Pribadi' && g.pemilik_id === me);
  else if (c === 'pasangan') l = l.filter(g => g.jenis === 'Pribadi' && g.pemilik_id !== me);
  return sortGoals(l, 'tenggat');
}
function nookGridHtml(live) {
  const l = nookGoals(live);
  if (!l.length) return `<div class="nk-empty">Belum ada goal berjalan di sini.</div>`;
  return l.slice(0, 8).map(nookCard).join('');
}
function nookCard(g) {
  {
    const st = goalState(g), left = dayDiff(today(), g.tenggat);
    const sub = `${valueText(g)}${targetText(g) ? ' dari ' + targetText(g) : ''}`;
    const plus = canLog(g) && st !== 'done' ? `<button class="nk-plus" data-action="${g.tipe_target === 'Checklist' ? 'addTask' : 'logProgress'}" data-id="${g.goal_id}" aria-label="Catat progres ${esc(g.judul)}"><i class="bi bi-plus-lg"></i></button>` : '';
    const chk = g.tipe_target === 'Checklist', ed = canEdit(g) && g.status !== 'Arsip';
    const menu = cardMenuBtn(`<button data-action="openGoal" data-id="${g.goal_id}"><i class="bi bi-list-ul"></i> Rincian</button>${canLog(g) && !chk && st !== 'done' ? `<button data-action="logProgress" data-id="${g.goal_id}"><i class="bi bi-plus-circle"></i> Catat progres</button>` : ''}${chk && ed ? `<button data-action="addTask" data-id="${g.goal_id}"><i class="bi bi-list-check"></i> Tambah tugas</button>` : ''}${ed ? pinBtnHtml(g) : ''}${canEdit(g) ? `<button data-action="editGoal" data-id="${g.goal_id}"><i class="bi bi-pencil"></i> Edit</button>` : ''}`, g.judul);
    return `<article class="nk-card tap-card" data-action="openGoal" data-id="${g.goal_id}" role="button" tabindex="0" style="--c:${esc(goalColor(g))}" aria-label="Rincian ${esc(g.judul)}">
      <div class="nk-thumb${goalPhoto(g) ? ' has-ph' : ''}" style="--c:${esc(goalColor(g))}">${goalPhoto(g) ? `<img class="nk-ph-cover" src="${goalPhoto(g)}" alt="" decoding="async">` : `<i class="bi ${esc(goalIcon(g))}"></i>`}${g.jenis === 'Bersama' ? '<span class="nk-tag"><i class="bi bi-people"></i></span>' : ''}</div>
      <h4>${esc(g.judul)}</h4><p>${sub}</p><p class="${st === 'overdue' ? 'nk-late' : ''}">${st === 'done' ? 'Selesai' : left >= 0 ? `Sisa ${left} hari` : `Lewat ${-left} hari`}</p>
      <div class="nk-foot"><b>${pctInt(g)}%</b><i class="nk-bar" style="--p:${Math.min(100, goalPct(g))}%"></i></div></article>`;
  }
}
function nookGoalHtml(live) {
  const act = nookGoals(live);
  const fav = act.find(g => parseMeta(g.meta).unggulan) || sortGoals(act.filter(g => g.jenis === 'Bersama'), 'prioritas')[0] || act.slice().sort((a, b) => goalPct(b) - goalPct(a))[0];
  const c = S.ui.dashChip || 'semua';
  const chip = (k, ic, t) => `<button class="nk-chip${c === k ? ' on' : ''}" data-action="dashChip" data-k="${k}">${ic ? `<i class="bi ${ic}"></i>` : ''}${t}</button>`;
  const fp = fav ? Math.min(100, goalPct(fav)) : 0;
  return `    <div class="nk-chips">${chip('semua', '', 'Semua')}${chip('bersama', 'bi-people', 'Bersama')}${chip('saya', 'bi-person', 'Saya')}${chip('pasangan', 'bi-heart', esc((partner() || {}).nama || 'Pasangan'))}</div>
    ${fav ? `<div class="nk-hero" data-action="openGoal" data-id="${fav.goal_id}">
      <div class="nk-hero-tx"><span class="nk-eyebrow">Goal unggulan</span><h3>${esc(fav.judul)}</h3><p>Sudah ${pctInt(fav)}% · ${dayDiff(today(), fav.tenggat) >= 0 ? `sisa ${dayDiff(today(), fav.tenggat)} hari` : 'lewat tenggat'}</p>
      ${canLog(fav) ? `<button class="nk-cta" data-action="${fav.tipe_target === 'Checklist' ? 'addTask' : 'logProgress'}" data-id="${fav.goal_id}">${fav.tipe_target === 'Finansial' ? 'Setor sekarang' : 'Catat progres'} <span><i class="bi bi-arrow-up-right"></i></span></button>` : ''}</div>
      <div class="nk-ring" style="--p:${fp}%"><span style="--c:${esc(goalColor(fav))}">${goalPhoto(fav) ? `<img class="nk-ph-cover" src="${goalPhoto(fav)}" alt="">` : `<i class="bi ${esc(goalIcon(fav))}"></i>`}</span></div></div>` : ''}
    ${nookPinHtml()}`;
}
/** Kotak "Disematkan" di bawah goal unggulan — goal dengan meta.pin */
function nookPinHtml() {
  const pins = S.goals.filter(g => g.status !== 'Arsip' && isPinned(g));
  const row = g => { const st = goalState(g), left = dayDiff(today(), g.tenggat);
    return `<div class="pn-row" data-action="openGoal" data-id="${g.goal_id}" role="button" tabindex="0">
      <span class="pn-th" style="--c:${esc(goalColor(g))}">${goalPhoto(g) ? `<img src="${goalPhoto(g)}" alt="" decoding="async">` : `<i class="bi ${esc(goalIcon(g))}"></i>`}</span>
      <span class="pn-tx"><b>${esc(g.judul)}</b><small>${st === 'done' ? 'Selesai' : left >= 0 ? `Sisa ${left} hari` : `Lewat ${-left} hari`} · ${pctInt(g)}%</small><i class="pn-bar" style="--p:${Math.min(100, goalPct(g))}%"></i></span>
      ${canEdit(g) ? `<button class="pn-un" data-action="togglePinGoal" data-id="${g.goal_id}" aria-label="Lepas sematan ${esc(g.judul)}" title="Lepas sematan"><i class="bi bi-pin-angle-fill"></i></button>` : ''}</div>`; };
  return `<section class="nk-pin" aria-label="Goal disematkan"><h3><i class="bi bi-pin-angle"></i>Disematkan</h3>
    ${pins.length ? pins.map(row).join('') : '<p class="pn-empty">Belum ada goal yang disematkan. Pilih <b>⋯ → Sematkan di Beranda</b> pada kartu goal.</p>'}</section>`;
}
function nookHtml(live) {
  const act = nookGoals(live);
  const fav = act.find(g => parseMeta(g.meta).unggulan) || sortGoals(act.filter(g => g.jenis === 'Bersama'), 'prioritas')[0] || act.slice().sort((a, b) => goalPct(b) - goalPct(a))[0];
  const c = S.ui.dashChip || 'semua';
  const chip = (k, ic, t) => `<button class="nk-chip${c === k ? ' on' : ''}" data-action="dashChip" data-k="${k}">${ic ? `<i class="bi ${ic}"></i>` : ''}${t}</button>`;
  const fp = fav ? Math.min(100, goalPct(fav)) : 0;
  const me = S.me;
  return `<section class="nook" aria-label="Ringkasan goal">
    <div class="nk-ph"><div class="nk-ph-img" aria-hidden="true"></div>
      <div class="nk-ph-top"><span>${fmtLong(today())}</span></div>
      <div class="nk-ph-tx"><span>Assalamu'alaikum,</span><b>${esc(S.me.nama)}</b><em class="nk-ph-date">${fmtLong(today())}</em></div></div>
    <form class="nk-search" data-form="dashSearch" role="search"><i class="bi bi-search"></i><input name="q" type="search" placeholder="Cari goal, tabungan, harta…" aria-label="Cari goal"></form>
    <nav class="nk-menu" aria-label="Menu cepat">${[['goals', '', 'bi-bullseye', '#1DB45A', 'Goals'], ['finance', 'rekening', 'bi-bank', '#2E9E6B', 'Rekening'], ['finance', 'investasi', 'bi-graph-up-arrow', '#2B8FD6', 'Investasi'], ['finance', 'pinjaman', 'bi-credit-card', '#8E4FC7', 'Pinjaman'], ['finance', 'harta', 'bi-gem', '#D9A21B', 'Harta'],
      ['reports', '', 'bi-bar-chart-line', '#2C7FA8', 'Laporan'], ['celebrate', '', 'bi-stars', '#E3A21A', 'Perayaan'], ['notifications', '', 'bi-bell', '#E5793B', 'Notifikasi'], ['settings', '', 'bi-sliders', '#6B6B6B', 'Pengaturan']]
      .map(([pg, tb, ic, c, l]) => { const n = pg === 'notifications' ? S.notifications.filter(x => x.dibaca !== 'Ya').length : 0; return `<button class="nk-mi" data-action="nav" data-page="${pg}"${tb ? ` data-tab="${tb}"` : ''}${n ? ` aria-label="${l}, ${n} belum dibaca"` : ''}><span style="--mc:${c}"><i class="bi ${ic}"></i>${n ? `<em class="nk-mi-badge">${n > 99 ? '99+' : n}</em>` : ''}</span>${l}</button>`; }).join('')}</nav>
    ${nookGoalHtml(live)}
  </section>`;
}
function renderDashboard() {
  const me = S.me, p = partner();
  const live = S.goals.filter(g => g.status !== 'Arsip');
  const done = live.filter(g => goalState(g) === 'done').length;
  const running = live.filter(g => ['active', 'overdue'].includes(goalState(g))).length;
  const soon = live.filter(g => goalState(g) !== 'done' && dayDiff(today(), g.tenggat) >= 0 && dayDiff(today(), g.tenggat) <= 14).length;
  const shared = sortGoals(live.filter(g => g.jenis === 'Bersama' && goalState(g) !== 'done'), 'prioritas');
  const mine = live.filter(g => g.jenis === 'Pribadi' && g.pemilik_id === me.user_id && goalState(g) !== 'done');
  const theirs = live.filter(g => g.jenis === 'Pribadi' && g.pemilik_id !== me.user_id && goalState(g) !== 'done');
  const f = finSummary();
  const h = new Date().getHours();
  const greet = 'Assalamualaikum Warohmatullahi Wabarokatuh';
  $('#page-dashboard').innerHTML = `
  <div class="dash">
    <div class="dash-main">
      <div class="page-head dash-hero">
        <div class="dh-photo" aria-hidden="true"></div><div class="dh-shade" aria-hidden="true"></div>
        <svg class="dh-pattern" aria-hidden="true"><defs><pattern id="dhStar" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M22 2 L27 17 L42 22 L27 27 L22 42 L17 27 L2 22 L17 17 Z" fill="none" stroke="#fff" stroke-width="1.1"/><circle cx="22" cy="22" r="4" fill="none" stroke="#fff" stroke-width="1"/></pattern></defs><rect width="100%" height="100%" fill="url(#dhStar)"/></svg>
        <div class="dh-text"><p class="eyebrow dh-date">${fmtLong(today())}</p><p class="eyebrow">${greet}</p><h1>Halo, ${esc(me.nama)} <span class="h-ic" style="--c:#E8D3F5" aria-hidden="true"><i class="bi bi-house-heart"></i></span></h1>${motto('dash')}</div>
        <div class="dash-right">
        <form class="search-pill" data-form="dashSearch" role="search"><i class="bi bi-search"></i><input id="dashSearch" name="q" type="search" placeholder="Cari goal lalu tekan Enter…" aria-label="Cari goal"></form></div>
      </div>
      ${nookHtml(live)}
      <div class="stats kpi">
        <button class="stat tint" style="--c:#D5F0F7" data-action="dashGo" data-status="live" aria-label="Lihat semua goal"><i class="bi bi-bullseye k-ic"></i><b>${live.length}</b><span>Total Goal</span><small>Semua goal aktif</small><i class="bi bi-arrow-up-right k-go"></i></button>
        <button class="stat tint" style="--c:#CFF2D6" data-action="dashGo" data-status="selesai" aria-label="Lihat goal selesai"><i class="bi bi-check2-circle k-ic"></i><b>${done}</b><span>Selesai</span><small>${live.length ? Math.round(done / live.length * 100) : 0}% dari total</small><i class="bi bi-arrow-up-right k-go"></i><i class="k-bar" style="--p:${live.length ? Math.round(done / live.length * 100) : 0}%"></i></button>
        <button class="stat" data-action="dashGo" data-status="aktif" aria-label="Lihat goal berjalan"><i class="bi bi-graph-up-arrow k-ic"></i><b>${running}</b><span>Berjalan</span><small>Sedang dikejar</small><i class="bi bi-arrow-up-right k-go"></i></button>
        <div class="stat dashed"><i class="bi bi-hourglass-split k-ic"></i><b>${soon}</b><span>Segera tenggat</span><small>Dalam 14 hari</small></div>
      </div>
      <div class="dash-two mt-3">
        <div class="insight"><h3><i class="bi bi-stars"></i> Insight Pintar</h3><ul>${insights().map(i => `<li style="--c:${i.c}">${esc(i.t)}</li>`).join('')}</ul></div>
        ${f.count ? `<div class="card fin-card">
          <h3 class="mb-0">Tabungan &amp; Rencana <button class="link-btn" data-action="nav" data-page="goals">Lihat semua →</button></h3>
          <div class="fin-row"><b>${fmtShort(f.saved, 'Rp')}</b><span class="muted tiny">dari ${fmtShort(f.target, 'Rp')}</span></div>
          <div class="pbar"><span style="width:${f.target ? Math.min(100, f.saved / f.target * 100) : 0}%"></span></div>
          <div class="fin-row tiny"><span class="muted">Bulan ini</span><strong>+${fmtShort(f.month, 'Rp')}</strong></div>
          ${finExtraHtml()}
          <button class="btn btn-mint btn-sm" data-action="logProgress" data-tipe="Finansial"><i class="bi bi-wallet2"></i> Setor tabungan</button>
        </div>` : `<div class="card">${emptyHtml('bi-wallet2', 'Belum ada target finansial.', '<button class="btn btn-dark btn-sm" data-action="newGoal" data-tipe="Finansial">Buat target tabungan</button>')}</div>`}
      </div>
      <section class="web-nk" aria-label="Goal unggulan">${nookGoalHtml(live)}</section>
      <h2 class="sec-title">Goal Bersama <span class="h-ic" style="--c:#F8CFE0" aria-hidden="true"><i class="bi bi-people"></i></span> <button class="link-btn ms-auto" data-action="nav" data-page="goals" data-tab="bersama">Lihat semua</button></h2>
      ${shared.length ? `<div class="slider"><button type="button" class="slide-btn prev" data-slide="-1" aria-label="Geser ke kiri"><i class="bi bi-chevron-left"></i></button><div class="hscroll">${shared.map((g, i) => goalCard(g, { featured: i === 0 })).join('')}</div><button type="button" class="slide-btn next" data-slide="1" aria-label="Geser ke kanan"><i class="bi bi-chevron-right"></i></button></div>`
        : `<div class="card">${emptyHtml('bi-people', 'Belum ada goal bersama yang berjalan.', '<button class="btn btn-dark btn-sm" data-action="newGoal" data-jenis="Bersama">Buat goal bersama</button>')}</div>`}
      <div class="dash-two mt-2">
        <div class="card"><h3>Goal Saya ${avatarHtml(me, 'sm')}</h3>${miniList(mine)}</div>
        <div class="card"><h3>Goal ${esc(p ? p.nama : 'Pasangan')} ${p ? avatarHtml(p, 'sm') : ''}</h3>${miniList(theirs, true)}</div>
      </div>
    </div>
    <aside class="dash-side" aria-label="Agenda dan pencapaian">${agendaHtml()}${recentAchHtml()}</aside>
  </div>`;
}

// ============================================================
// HALAMAN: GOALS
// ============================================================
const mqWide = matchMedia('(min-width: 768px)');
function filteredGoals() {
  const u = S.ui, me = S.me.user_id;
  let list = S.goals.slice();
  if (u.goalTab === 'saya') list = list.filter(g => g.jenis === 'Pribadi' && g.pemilik_id === me);
  else if (u.goalTab === 'pasangan') list = list.filter(g => g.jenis === 'Pribadi' && g.pemilik_id !== me);
  else if (u.goalTab === 'bersama') list = list.filter(g => g.jenis === 'Bersama');
  if (u.goalCat) list = list.filter(g => g.kategori_id === u.goalCat);
  if (u.goalTab === 'selesai') list = list.filter(g => goalState(g) === 'done');
  else if (u.goalStatus === 'aktif') list = list.filter(g => ['active', 'upcoming', 'overdue'].includes(goalState(g)));
  else if (u.goalStatus === 'selesai') list = list.filter(g => goalState(g) === 'done');
  else if (u.goalStatus === 'arsip') list = list.filter(g => goalState(g) === 'archived');
  else if (u.goalStatus === 'live') list = list.filter(g => goalState(g) !== 'archived');
  const q = u.goalQuery.trim().toLowerCase();
  if (q) list = list.filter(g => (g.judul + ' ' + g.deskripsi).toLowerCase().includes(q));
  return sortGoals(list, u.goalSort);
}
function renderGoals() {
  const u = S.ui, me = S.me.user_id;
  const notArch = S.goals.filter(g => g.status !== 'Arsip');
  const count = {
    semua: notArch.length, saya: notArch.filter(g => g.jenis === 'Pribadi' && g.pemilik_id === me).length,
    pasangan: notArch.filter(g => g.jenis === 'Pribadi' && g.pemilik_id !== me).length, bersama: notArch.filter(g => g.jenis === 'Bersama').length, selesai: notArch.filter(g => goalState(g) === 'done').length
  };
  const p = partner();
  const tabs = [['semua', 'Semua'], ['saya', 'Milik Saya'], ['pasangan', p ? 'Milik ' + p.nama : 'Pasangan'], ['bersama', 'Bersama']]
    .map(([k, l]) => `<button role="tab" aria-selected="${u.goalTab === k}" class="${u.goalTab === k ? 'on' : ''}" data-action="goalTab" data-tab="${k}">${esc(l)}<span class="n">${count[k]}</span></button>`).join('');
  // Hitungan kategori mengikuti tab yang dipilih (Semua / Milik Saya / Pasangan / Bersama)
  const inTab = notArch.filter(g => u.goalTab === 'saya' ? (g.jenis === 'Pribadi' && g.pemilik_id === me)
    : u.goalTab === 'pasangan' ? (g.jenis === 'Pribadi' && g.pemilik_id !== me)
    : u.goalTab === 'bersama' ? g.jenis === 'Bersama' : true);
  const catN = {}; inTab.forEach(g => { catN[g.kategori_id] = (catN[g.kategori_id] || 0) + 1; });
  const cats = `<button class="chip-btn ${!u.goalCat ? 'on' : ''}" data-action="goalCat" data-id="">Semua kategori<span class="n">${inTab.length}</span></button>` +
    activeCats().filter(c => catN[c.kategori_id] || u.goalCat === c.kategori_id).map(c => { const n = catN[c.kategori_id] || 0; return `<button class="chip-btn cat-chip ${u.goalCat === c.kategori_id ? 'on' : ''} ${n ? '' : 'zero'}" data-action="goalCat" data-id="${c.kategori_id}"><span class="cat-ic" style="--c:${esc(c.warna || '#D5F0F7')}"><i class="bi ${esc(c.ikon)}"></i></span>${esc(c.nama)}<span class="n">${n}</span></button>`; }).join('');
  const opt = (v, l, cur) => `<option value="${v}" ${cur === v ? 'selected' : ''}>${l}</option>`;
  const views = [['list', 'bi-list-ul', 'Daftar'], ['grid', 'bi-grid', 'Kartu']]
    .map(([k, i, l]) => `<button class="${u.goalView === k ? 'on' : ''}" data-action="goalView" data-view="${k}" aria-label="${l}" title="${l}" aria-pressed="${u.goalView === k}"><i class="bi ${i}"></i></button>`).join('');
  // Pilihan filter di rail (ikon → menu di samping)
  const catList = activeCats().filter(c => catN[c.kategori_id] || u.goalCat === c.kategori_id);
  window._gfOpts = {
    gcat: [['', 'Semua kategori', inTab.length, !u.goalCat]].concat(catList.map(c => [c.kategori_id, c.nama, catN[c.kategori_id] || 0, u.goalCat === c.kategori_id])),
    gstat: [['aktif', 'Sedang berjalan'], ['selesai', 'Selesai'], ['arsip', 'Diarsipkan'], ['live', 'Semua (tanpa arsip)'], ['semua', 'Semua status']].map(([v, l]) => [v, l, null, u.goalStatus === v]),
    gsort: [['tenggat', 'Tenggat terdekat'], ['progres', 'Progres tertinggi'], ['prioritas', 'Prioritas'], ['terbaru', 'Terbaru dibuat']].map(([v, l]) => [v, l, null, u.goalSort === v])
  };
  const gBtn = (kind, ic, label, on) => `<button class="${on ? 'on-filter' : ''}" data-action="hfOpen" data-kind="${kind}" aria-label="${label}" title="${label}" aria-haspopup="menu"><i class="bi ${ic}"></i>${on ? '<span class="f-dot"></span>' : ''}</button>`;
  const ownTabs = [['semua', 'Semua'], ['saya', 'Milik Saya'], ['pasangan', p ? 'Milik ' + p.nama : 'Pasangan'], ['bersama', 'Bersama'], ['selesai', 'Selesai']]
    .map(([k, l]) => `<button role="tab" aria-selected="${u.goalTab === k}" class="${u.goalTab === k ? 'on' : ''}" style="--c:#D5F0F7" data-action="goalTab" data-tab="${k}">${esc(l)}<span class="bt-n">${count[k]}</span></button>`).join('');
  $('#page-goals').innerHTML = `
    <div class="page-head fin-head goals-head">
      <div><p class="eyebrow">${count.semua} goal berjalan & selesai</p><h1>Goal Kami <span class="h-ic" style="--c:#D5F0F7" aria-hidden="true"><i class="bi bi-bullseye"></i></span></h1>${motto('goals')}</div>
      <div class="dash-right goals-right">
        <nav class="fin-secs hscroll goal-secs" aria-label="Kelompok goal">${[['semua', 'Semua'], ['saya', 'Milik Saya'], ['pasangan', p ? 'Milik ' + p.nama : 'Pasangan'], ['bersama', 'Bersama'], ['selesai', 'Selesai']].map(([k, l]) => `<button class="fin-sec-t ${u.goalTab === k ? 'on' : ''}" data-action="goalTab" data-tab="${k}" aria-pressed="${u.goalTab === k}">${esc(l)} <span class="n">${count[k]}</span></button>`).join('')}</nav>
        <button class="btn btn-dark btn-sm" data-action="newGoal"><i class="bi bi-plus-lg"></i> Goal baru</button>
      </div>
    </div>
    <div class="goals-layout">
      <div class="rail-stack">
        
        <div class="view-rail rail-filter" role="group" aria-label="Filter & urutan">${gBtn('gcat', 'bi-tags', 'Kategori', !!u.goalCat)}${gBtn('gstat', 'bi-funnel', 'Status', u.goalStatus !== 'aktif')}${gBtn('gsort', 'bi-sort-down', 'Urutkan', u.goalSort !== 'tenggat')}</div>
      </div>
      <div>
        <div class="board-tabs-wrap"><div class="board-tabs"><nav class="text-tabs bt-row" role="tablist" aria-label="Pemilik goal">${ownTabs}</nav></div></div>
        <div id="goalList" class="bt-board"></div>
      </div>
    </div>`;
  renderGoalList();
}
function renderGoalList() {
  const box = $('#goalList');
  if (!box) return;
  const list = filteredGoals();
  if (!list.length) {
    box.innerHTML = `<div class="card">${emptyHtml('bi-search', S.ui.goalQuery ? 'Tidak ada goal yang cocok dengan pencarian.' : 'Belum ada goal di sini.', '<button class="btn btn-dark btn-sm" data-action="newGoal">Buat goal baru</button>')}</div>`;
    return;
  }
  // Goal tabungan memakai kartu Tabungan & Rencana; goal lain memakai kartu biasa
  const fin = list.filter(g => g.tipe_target === 'Finansial'), other = list.filter(g => g.tipe_target !== 'Finansial');
  const finHtml = fin.length ? `<div class="gl-sec"><h3>Tabungan & Rencana <span class="n">${fin.length}</span></h3><span class="tiny muted">Terkumpul ${fmtShort(fin.reduce((s, g) => s + Number(g.nilai_saat_ini || 0), 0), 'Rp')} dari ${fmtShort(fin.reduce((s, g) => s + Number(g.nilai_target || 0), 0), 'Rp')}</span></div>
    <div class="sv-grid">${fin.map(savingsCard).join('')}</div>` : '';
  const head2 = fin.length && other.length ? `<div class="gl-sec mt-4"><h3>Goal lainnya <span class="n">${other.length}</span></h3></div>` : '';
  const chart = '';
  const after = () => { if (chart && typeof withChart === 'function') withChart(() => drawTrend('chFin', savingsSeries(monthsBack(today().slice(0, 7), 12)))); };
  if (!other.length) { box.innerHTML = finHtml + chart; after(); return; }
  // Mobile & desktop: goal lainnya memakai kartu kotak (warna kategori, kotak ikon/foto putih)
  box.innerHTML = `${finHtml}${head2}<div class="nk-grid">${other.map(nookCard).join('')}</div>${chart}`; after(); return;
  const _list = list; list.length = 0; other.forEach(g => list.push(g));
  const _wrap = html => { box.innerHTML = finHtml + head2 + html + chart; after(); };
  const v = S.ui.goalView;
  if (v === 'list') { _wrap(`<div class="glist">${list.map(rowItem).join('')}</div>`); return; }
  if (v === 'grid') { _wrap(`<div class="ggrid">${list.map(g => `<div class="m-item">${goalCard(g)}</div>`).join('')}</div>`); return; }
  const featured = list.find(g => g.jenis === 'Bersama' && goalState(g) !== 'done');
  const item = g => `<div class="j-item">${goalCard(g, { featured: g === featured })}</div>`;
  if (mqWide.matches) {
    const left = list.filter((_, i) => i % 2 === 0), right = list.filter((_, i) => i % 2 === 1);
    _wrap(`<div class="journey"><div class="j-col">${left.map(item).join('')}</div><div class="j-col">${right.map(item).join('')}</div></div>`);
  } else {
    _wrap(`<div class="journey">${list.map(item).join('')}</div>`);
  }
}

// ============================================================
// HALAMAN: DETAIL GOAL
// ============================================================
function renderDetail() {
  const g = goalById(S.ui.detailId);
  const page = $('#page-detail');
  if (!g) {
    page.innerHTML = `<button class="back" data-action="back"><i class="bi bi-arrow-left"></i> Kembali</button><div class="card">${emptyHtml('bi-question-circle', 'Goal tidak ditemukan atau sudah dihapus.')}</div>`;
    return;
  }
  const cat = catById(g.kategori_id), color = goalColor(g), pct = goalPct(g), st = goalState(g);
  const [lbl, cls] = STATE_LABEL[st];
  const ms = msOf(g.goal_id), logs = logsOf(g.goal_id), proj = projection(g);
  const left = dayDiff(today(), g.tenggat), remain = Math.max(0, g.nilai_target - g.nilai_saat_ini);
  const priv = g.jenis === 'Pribadi' && g.visibilitas === 'Privat';
  const checklist = g.tipe_target === 'Checklist';
  const edit = canEdit(g);

  const kv = [
    ['Sisa', checklist ? `${fmtN(remain)} tugas` : fmtShort(remain, g.satuan)],
    ['Sisa waktu', st === 'done' ? 'Selesai' : left >= 0 ? `${left} hari` : `Lewat ${-left} hari`],
    ['Proyeksi tercapai', proj.done ? 'Sudah tercapai' : proj.eta ? fmtDate(proj.eta) + (proj.eta > g.tenggat ? ' <i class="bi bi-exclamation-triangle text-warn"></i>' : ' <i class="bi bi-check-circle text-ok"></i>') : 'Belum cukup data'],
    g.tipe_target === 'Finansial' && !proj.done ? ['Saran setoran', fmtShort(Math.ceil(monthlyNeed(g)), 'Rp') + '/bln'] : ['Rata-rata 30 hari', checklist ? `${fmtN(Math.round(proj.rate * 30))} tugas` : fmtShort(Math.round(proj.rate * 30 * 100) / 100, g.satuan)]
  ].map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('');

  const msHtml = ms.length ? ms.map(m => {
    const done = m.status === 'Selesai';
    const clickable = edit && g.status !== 'Arsip' && (checklist || !(Number(m.nilai_target) > 0));
    const tag = clickable ? 'button' : 'div';
    return `<${tag} class="ms-item ${done ? 'done' : ''} w-100 text-start" ${clickable ? `data-action="toggleMs" data-id="${m.milestone_id}" aria-pressed="${done}"` : ''}>
      <span class="ms-check"><i class="bi bi-check-lg"></i></span>
      <span class="ms-title">${esc(m.judul)}</span>
      ${!checklist && m.nilai_target ? `<span class="ms-val">${fmtShort(m.nilai_target, g.satuan)}</span>` : ''}
      ${done && m.tgl_selesai ? `<span class="ms-val">${fmtDay(m.tgl_selesai)}</span>` : ''}
    </${tag}>`;
  }).join('') : `<p class="muted tiny mb-0">Belum ada milestone. ${edit ? '<button class="link-btn" data-action="editGoal" data-id="' + g.goal_id + '">Tambah lewat Edit</button>' : ''}</p>`;

  const reacts = S.reactions.filter(r => r.goal_id === g.goal_id);
  const counts = REACTIONS.map(e => [e, reacts.filter(r => r.emoji === e).length]);
  const canReact = g.jenis === 'Bersama' || g.pemilik_id !== S.me.user_id;
  const lastReact = reacts.slice().sort((a, b) => String(b.dibuat_pada).localeCompare(String(a.dibuat_pada)))[0];
  const reactCard = `<div class="card hc" style="--hc:#F8CFE0"><h3>Semangat <i class="bi bi-envelope-heart hd-ic"></i></h3>
    <div class="react-bar">${counts.map(([e, n]) => canReact
      ? `<button class="react-btn" data-action="react" data-emoji="${e}" data-id="${g.goal_id}" aria-label="Kirim ${e}">${e}${n ? `<small>${n}</small>` : ''}</button>`
      : `<span class="react-btn">${e}${n ? `<small>${n}</small>` : '<small>0</small>'}</span>`).join('')}</div>
    <p class="tiny muted mt-3 mb-0">${lastReact ? `Terakhir: ${esc(userById(lastReact.user_id).nama)} ${lastReact.emoji} · ${timeAgo(lastReact.dibuat_pada)}` : canReact ? 'Kirim semangat untuk goal ini!' : 'Semangat dari pasangan akan muncul di sini.'}</p></div>`;

  const logHtml = logs.length ? logs.slice(0, 60).map(l => {
    const u = userById(l.user_id), n = Number(l.nilai_tambah);
    const up = n >= 0;
    return `<div class="log-item lg2"><span class="ln-no ${up ? 'in' : 'out'}"><i class="bi bi-arrow-${up ? 'down-left' : 'up-right'}"></i></span>
      <div class="lg2-d"><b>${esc(l.catatan || (up ? 'Setoran' : 'Penarikan'))}</b><small>${fmtDate(l.tanggal)} · ${esc(u.nama)}</small>
        ${l.foto_url ? `<img class="log-thumb" src="${esc(l.foto_url)}" alt="Foto progres" loading="lazy" data-action="previewPhoto" data-src="${esc(l.foto_url)}">` : ''}</div>
      <b class="lg2-v" style="color:${up ? '#1DB45A' : '#E5484D'}">${up ? '+' : '−'}${g.satuan === 'Rp' ? fmtShort(Math.abs(n), 'Rp') : fmtVal(Math.abs(n), g.satuan)}</b>
      ${l.user_id === S.me.user_id && g.status !== 'Arsip' ? `<button class="icon-btn sm ghost" data-action="deleteLog" data-id="${l.log_id}" aria-label="Hapus catatan"><i class="bi bi-trash3"></i></button>` : ''}
    </div>`;
  }).join('') : `<p class="muted tiny mb-0">${checklist ? 'Goal checklist dicatat lewat centang tugas di atas.' : 'Belum ada catatan progres.'}</p>`;

  const fin = g.tipe_target === 'Finansial';
  const third = fin && !proj.done ? ['Per bulan', fmtShort(Math.ceil(monthlyNeed(g)), 'Rp')] : ['Proyeksi', proj.done ? 'Tercapai' : proj.eta ? fmtDay(proj.eta) : 'Belum ada'];
  const live = canLog(g) && st !== 'done';
  const mainAct = checklist ? 'addTask' : 'logProgress';
  const nkd = `<section class="nkd" aria-label="Ringkasan goal">
    <div class="nkd-top"><button class="nkd-ib" data-action="back" aria-label="Kembali"><i class="bi bi-arrow-left"></i></button>
      <div class="nkd-tt"><b>Rincian goal</b><span>${g.jenis === 'Bersama' ? 'Goal bersama' : 'Goal ' + esc(userById(g.pemilik_id).nama)} · ${esc(cat.nama)}</span></div>
      ${edit || canLog(g) ? cardMenuBtn(goalMenuItems(g), g.judul) : '<span class="nkd-ib ghost"></span>'}</div>
    <div class="nkd-ringwrap"><div class="nkd-ring" style="--p:${Math.min(100, pct)}%"><div><b>${pctInt(g)}%</b><small>${checklist ? 'tercapai' : 'terkumpul'}</small></div></div>
      <div class="nkd-side">${g.jenis === 'Bersama' ? ownerAvatars(g) : avatarHtml(userById(g.pemilik_id), 'sm')}</div></div>
    <div class="nkd-card">
      <div class="nkd-chips"><span class="nkd-chip"><i class="bi ${esc(goalIcon(g))}"></i>${esc(cat.nama)}</span><span class="nkd-chip"><i class="bi bi-flag"></i>${esc(g.prioritas)}</span>${priv ? '<span class="nkd-chip"><i class="bi bi-lock"></i>Privat</span>' : ''}<span class="badge-s ${cls}">${lbl}</span></div>
      <h1>${esc(g.judul)}</h1>${g.deskripsi ? `<p class="nkd-desc">${esc(g.deskripsi)}</p>` : ''}
      <div class="nkd-kv"><div><small>Tenggat</small><b>${fmtDay(g.tenggat)}</b></div><div><small>Sisa</small><b>${st === 'done' ? 'Selesai' : left >= 0 ? left + ' hari' : 'Lewat ' + (-left) + ' hr'}</b></div><div><small>${third[0]}</small><b>${third[1]}</b></div></div>
      ${typeof anggaranBarHtml === 'function' ? `<div class="nkd-ang">${anggaranBarHtml(g)}</div>` : ''}
      <div class="nkd-val"><div><small>${checklist ? 'Tugas selesai' : 'Terkumpul'}</small><b>${valueText(g)}${targetText(g) ? ` <span>/ ${targetText(g)}</span>` : ''}</b>${fin && Number(g.nilai_target) > Number(g.nilai_saat_ini || 0) ? `<span class="nkd-sisa">Sisa <b>${fmtShort(Number(g.nilai_target) - Number(g.nilai_saat_ini || 0), 'Rp')}</b> lagi</span>` : ''}</div>
        ${live && !checklist ? `<div class="nkd-step"><button data-action="logProgress" data-id="${g.goal_id}" data-arah="-1" aria-label="${fin ? 'Tarik' : 'Kurangi'}"><i class="bi bi-dash-lg"></i></button><span>${fin ? 'Tarik' : 'Ubah'}</span><button class="d" data-action="logProgress" data-id="${g.goal_id}" aria-label="${fin ? 'Setor' : 'Tambah'}"><i class="bi bi-plus-lg"></i></button></div>` : ''}</div>
      ${live && checklist ? `<div class="nkd-acts"><button class="nkd-main" data-action="addTask" data-id="${g.goal_id}">Tambah tugas <i class="bi bi-arrow-up-right"></i></button></div>` : ''}
    </div>
  </section>`;

  page.style.setProperty('--gc', vividColor(color));
  page.innerHTML = `${nkd}
    <button class="back" data-action="back"><i class="bi bi-arrow-left"></i> Kembali</button>
    <div class="hero tint" style="--c:${esc(color)}">
      <div class="hero-top">
        <span class="chip"><i class="bi ${esc(cat.ikon)}"></i>${esc(cat.nama)}</span>
        <span class="chip">${g.jenis === 'Bersama' ? '<i class="bi bi-people"></i> Bersama' : `<i class="bi bi-person"></i> ${esc(userById(g.pemilik_id).nama)}`}</span>
        ${g.jenis === 'Pribadi' ? `<span class="chip"><i class="bi ${priv ? 'bi-lock' : 'bi-eye'}"></i>${esc(g.visibilitas)}</span>` : ''}
        <span class="chip"><i class="bi bi-flag"></i>${esc(g.prioritas)}</span>
        <span class="badge-s ${cls}">${lbl}</span>
        ${edit || canLog(g) ? `<span class="hero-more">${cardMenuBtn(goalMenuItems(g), g.judul)}</span>` : ''}
      </div>
      <div class="hero-title"><h1>${esc(g.judul)}</h1>${g.deskripsi ? `<p>${esc(g.deskripsi)}</p>` : ''}</div>
      <div class="hero-main">
        <div class="ring" style="--p:${pct}"><div><b>${pctInt(g)}%</b><small>tercapai</small></div></div>
        <div class="hero-numrow">
        <div class="hero-nums"><small class="muted">${checklist ? 'Tugas selesai' : 'Terkumpul'}</small><b>${valueText(g)}</b>
          <span class="muted tiny">${targetText(g) ? 'dari ' + fmtVal(g.nilai_target, g.satuan) + ' · ' : ''}${fmtDate(g.tgl_mulai)} – ${fmtDate(g.tenggat)}</span></div>
        <div class="hero-actions">
        ${typeof anggaranBarHtml === 'function' ? anggaranBarHtml(g) : ''}
      </div>
        </div>
      </div>
    </div>
    ${(() => {
      const ringkas = `<div class="card hc dg-ringkas" style="--hc:#D5F0F7"><h3>Ringkasan</h3><div class="kv">${kv}</div></div>`;
      const msCard = `<div class="card hc" style="--hc:#E8D3F5"><h3>${checklist ? 'Daftar Tugas' : 'Milestone'} <span class="muted tiny">${ms.filter(m => m.status === 'Selesai').length}/${ms.length}</span></h3>${msHtml}</div>`;
      const riwayat = `<div class="card hc span3 span2 dg-log" style="--hc:#CBD9FB"><h3>Riwayat Progres <span class="muted tiny">${logs.length} catatan</span></h3>${logHtml}</div>`;
      if (typeof isLiburan_ === 'function' && isLiburan_(g)) {
        // Itinerary di kolom sendiri: panjangnya tidak menarik tinggi kartu lain
        return `<div class="detail-grid dg-itin">
      <div class="dg-main">${ringkas}${msCard}<div class="dg-rest">${prepCardHtml(g)}${extraDetailCards(g)}${riwayat}</div></div>
      ${itinCardHtml(g)}
    </div>`;
      }
      return `<div class="detail-grid">${ringkas}${msCard}${extraDetailCards(g)}${riwayat}</div>`;
    })()}`;
}

// ============================================================
// HALAMAN: FINANSIAL
// ============================================================
function monthsBack(endYm, n) {
  const [y, m] = endYm.split('-').map(Number);
  const out = [];
  for (let i = n - 1; i >= 0; i--) { const d = new Date(y, m - 1 - i, 1); out.push(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`); }
  return out;
}
function savingsSeries(months) {
  const ids = new Set(S.goals.filter(g => g.tipe_target === 'Finansial').map(g => g.goal_id));
  const logs = S.logs.filter(l => ids.has(l.goal_id));
  let cum = logs.filter(l => l.tanggal.slice(0, 7) < months[0]).reduce((s, l) => s + Number(l.nilai_tambah), 0);
  const monthly = months.map(ym => logs.filter(l => l.tanggal.slice(0, 7) === ym).reduce((s, l) => s + Number(l.nilai_tambah), 0));
  const cumulative = monthly.map(v => (cum += v));
  return { months, labels: months.map(ym => MONTHS[+ym.slice(5) - 1] + ' ' + ym.slice(2, 4)), monthly, cumulative };
}
// renderFinance ada di JS5 (keuangan)

// ============================================================
// HALAMAN: PERAYAAN
// ============================================================
function renderCelebrate() {
  const u = S.ui;
  let list = liveAch().sort((a, b) => String(b.tanggal).localeCompare(String(a.tanggal)));
  if (u.celebUser) list = list.filter(a => a.user_id === u.celebUser);
  const groups = [['25%', 'bi-flag', '#D5F0F7', 'Goal mencapai 25%', 'Langkah awal'], ['50%', 'bi-bullseye', '#E8D3F5', 'Goal mencapai 50%', 'Setengah jalan'],
    ['75%', 'bi-rocket-takeoff', '#FBEBB5', 'Goal mencapai 75%', 'Hampir sampai'], ['100%', 'bi-trophy', '#CFF2D6', 'Goal tercapai 100%', 'Selesai'],
    ['Milestone', 'bi-check2-circle', '#FFE1C7', 'Tugas / tahapan selesai', 'Milestone'], ['Streak', 'bi-fire', '#F8CFE0', 'Mencatat progres 7 atau 30 hari berturut-turut', 'Hari beruntun']];
  const badges = groups.map(([j, i, c, ket, nama]) => `<div class="badge-card tint" style="--c:${c}" title="${ket}"><i class="bi ${i}"></i><b>${list.filter(a => j === 'Streak' ? /^Streak/.test(a.jenis) : a.jenis === j).length}</b><small>${j === nama ? j : j + ' · ' + nama}</small><span class="bk">${ket}</span></div>`).join('');
  const chips = `<button class="chip-btn ${!u.celebUser ? 'on' : ''}" data-action="celebUser" data-id="">Semua</button>` +
    S.users.map(x => `<button class="chip-btn ${u.celebUser === x.user_id ? 'on' : ''}" data-action="celebUser" data-id="${x.user_id}">${avatarHtml(x, 'xs')} ${esc(x.nama)}</button>`).join('');
  const icon = j => j === '100%' ? 'bi-trophy' : j === 'Milestone' ? 'bi-check2-circle' : /^Streak/.test(j) ? 'bi-fire' : 'bi-stars';
  $('#page-celebrate').innerHTML = `
    <div class="page-head"><div><p class="eyebrow">${liveAch().length} momen tercatat</p><h1>Galeri Perayaan <span class="h-ic" style="--c:#FBEBB5" aria-hidden="true"><i class="bi bi-stars"></i></span></h1>${motto('celebrate')}</div></div>
    <div class="badges">${badges}</div>
    <div class="chips mt-3">${chips}</div>
    ${list.length ? `<div class="timeline">${list.map(a => {
      const g = goalById(a.goal_id) || {};
      return `<button class="tl-item tint w-100 text-start" style="--c:${esc(g.kategori_id ? goalColor(g) : '#CFF2D6')}" data-action="openGoal" data-id="${a.goal_id}">
        <div class="tl-head"><i class="bi ${icon(a.jenis)}"></i>${esc(a.jenis)} ${avatarHtml(userById(a.user_id), 'sm')}<span class="date">${fmtDate(a.tanggal)}</span></div>
        <p>${esc(a.pesan)}</p></button>`;
    }).join('')}</div>` : `<div class="card mt-3">${emptyHtml('bi-stars', 'Belum ada pencapaian. Setiap 25% progres akan dirayakan di sini!')}</div>`}`;
}

window.__GT_PARTS = (window.__GT_PARTS || []).concat('JS2');

// ── Masonry ringan untuk kartu rincian goal: tiap kolom mengalir sendiri, tanpa celah ──
const MASONRY_UNIT = 4, MASONRY_GAP = 16;
const masonryRO = typeof ResizeObserver === 'function' ? new ResizeObserver(() => requestAnimationFrame(masonryAll_)) : null;
function masonryItems_(el) {
  const out = [];
  [...el.children].forEach(c => { if (getComputedStyle(c).display === 'contents') out.push(...masonryItems_(c)); else out.push(c); });
  return out;
}
function masonryReset_(box) {
  box.style.gridAutoRows = ''; box.style.rowGap = '';
  masonryItems_(box).forEach(it => { it.style.gridRowEnd = ''; });
}
function masonryLayout_(box) {
  const cs = getComputedStyle(box);
  if (cs.display !== 'grid') return;
  const cols = cs.gridTemplateColumns.split(' ').filter(Boolean).length;
  if (cols < 2) { masonryReset_(box); return; }
  box.style.gridAutoRows = MASONRY_UNIT + 'px'; box.style.rowGap = '0px';
  masonryItems_(box).forEach(it => {
    if (masonryRO && !it.__mObs) { masonryRO.observe(it); it.__mObs = 1; }
    const h = it.getBoundingClientRect().height;
    it.style.gridRowEnd = 'span ' + Math.max(1, Math.ceil((h + MASONRY_GAP) / MASONRY_UNIT));
  });
}
function masonryAll_() {
  document.querySelectorAll('.detail-grid').forEach(g => {
    const main = g.querySelector(':scope > .dg-main');
    if (main && getComputedStyle(main).display === 'grid') { masonryReset_(g); masonryLayout_(main); }
    else masonryLayout_(g);
  });
}
new MutationObserver(() => requestAnimationFrame(masonryAll_)).observe(document.body, { childList: true, subtree: true });
window.addEventListener('resize', () => requestAnimationFrame(masonryAll_));
