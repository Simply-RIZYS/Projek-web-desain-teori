function goBooking() {
  if (!penggunaAktif) {
    toast('Silakan login terlebih dahulu untuk booking.');
    return showPage('login');
  }
  if (penggunaAktif.role !== 'customer') return toast('Hanya akun pelanggan yang dapat memesan slot.');
  if (!daftarPencukur.some((b) => b.online)) return toast('Belum ada pencukur yang online saat ini.');
  location.href = 'pemesanan.html';
}
function initBookingForm() {
  const preModelId = ambilModelTerpilih();
  pilihanBooking = { barberId: null, serviceIds: [], date: '', time: '', modelId: preModelId, modelLain: '', catatanBarber: '' };
  const barberOnline = daftarPencukur.filter((b) => b.online);
  $('bookBarberPick').innerHTML = barberOnline.length
    ? barberOnline.map((b) => `
      <button type="button" class="card" style="text-align:left;cursor:pointer;padding:20px 16px" id="pick-b${b.id}" onclick="pickBarber(${b.id})">
        <b style="font-size:17px">${esc(b.name)}</b><br>
        <small class="muted">${b.online ? 'Online — menerima booking' : 'Offline'}</small>
      </button>
    `).join('')
    : '<div class="empty" style="grid-column:1/-1">Belum ada pencukur yang online.</div>';
  $('bookService').innerHTML = KATEGORI_LAYANAN.map((cat) => {
    const list = daftarLayanan.filter((s) => s.active && s.category === cat);
    if (!list.length) return '';
    return `<div class="svc-group" data-kategori="${cat}">
      <div class="svc-cat">${cat}</div>
      ${list.map((s) => `<label class="svc-item" title="${esc(s.desc)}"><input type="checkbox" value="${esc(s.id)}" data-category="${esc(s.category)}" onchange="toggleService('${esc(s.id)}', this)"> <span class="svc-name">${esc(s.name)}</span> <span class="svc-price">${priceLabel(s)}</span><span class="svc-reason"></span></label>`).join('')}
    </div>`;
  }).join('');
  syncServiceChecks();
  const d = $('bookDate');
  d.min = todayISO();
  d.value = todayISO();
  pilihanBooking.date = d.value;
  const rdGallery = $('radioModelGallery');
  const fmLain = $('formModelLain');
  if (rdGallery) rdGallery.checked = true;
  if (fmLain) fmLain.style.display = 'none';
  renderBookModelPick();
  if (preModelId) {
    const listBox = document.querySelector('#bookModelPick .book-model-list');
    const listEl = listBox?.querySelector('.book-model-item.sel');
    if (listBox && listEl) {
      listBox.scrollTop = Math.max(0, listEl.offsetTop - listBox.offsetTop - 40);
    }
  }
}
function selectedServices() {
  return pilihanBooking.serviceIds.map(getService).filter(Boolean);
}
function syncServiceChecks() {
  const list = selectedServices();
  const adaPaket = list.some((s) => s.category === 'Paket');
  const adaCukurPerawatan = list.some((s) => s.category === 'Cukur & Perawatan');
  const adaStyling = list.some((s) => s.category === 'Warna & Styling Rambut');
  const adaPermingSmoothing = list.some((s) => ['L05', 'L08'].includes(s.id));
  const adaCukurSaja = pilihanBooking.serviceIds.includes('L01');
  const adaKeramas = pilihanBooking.serviceIds.includes('L13');
  const adaKeramasStyling = pilihanBooking.serviceIds.includes('L14');
  const penuh = list.length >= 3;
  document.querySelectorAll('#bookService input[type=checkbox]').forEach((el) => {
    const dipilih = pilihanBooking.serviceIds.includes(el.value);
    el.checked = dipilih;
    let alasan = '';
    if (!dipilih) {
      if (el.dataset.category === 'Paket' && adaPaket) alasan = 'Hanya boleh memilih satu paket.';
      else if (el.dataset.category === 'Paket' && adaCukurPerawatan) alasan = 'Paket tidak dapat digabung dengan Cukur & Perawatan.';
      else if (el.dataset.category === 'Cukur & Perawatan' && adaPaket) alasan = 'Cukur & Perawatan tidak dapat digabung dengan paket.';
      else if (el.dataset.category === 'Warna & Styling Rambut' && adaStyling) alasan = 'Hanya boleh memilih satu layanan dari kategori ini.';
      else if (el.value === 'L01' && adaPermingSmoothing) alasan = 'Perming atau Smoothing sudah termasuk cukur gratis.';
      else if (['L05', 'L08'].includes(el.value) && adaCukurSaja) alasan = 'Perming atau Smoothing sudah termasuk cukur gratis.';
      else if (el.value === 'L13' && adaKeramasStyling) alasan = 'Keramas sudah termasuk dalam Keramas + Styling Produk.';
      else if (el.value === 'L14' && adaKeramas) alasan = 'Pilih Keramas atau Keramas + Styling Produk, bukan keduanya.';
      else if (penuh) alasan = 'Maksimal 3 layanan dalam satu booking.';
    }
    el.disabled = alasan !== '';
    const label = el.closest('label');
    if (label) {
      label.classList.toggle('sel', dipilih);
      label.classList.toggle('locked', el.disabled);
      const alasanEl = label.querySelector('.svc-reason');
      if (alasanEl) alasanEl.textContent = alasan;
    }
  });
  const info = $('svcInfo');
  if (!info) return;
  info.textContent = 'Pilih maksimal 3 layanan. Maksimal satu paket; paket tidak bisa digabung dengan Cukur & Perawatan. Dari kategori Warna & Styling Rambut hanya satu layanan yang dapat dipilih. Perming dan Smoothing sudah termasuk cukur gratis. Keramas dan Keramas + Styling Produk tidak dapat dipilih bersamaan.';
}
function toggleService(id, el) {
  const s = getService(id);
  if (!s) return;
  if (!el.checked) {
    pilihanBooking.serviceIds = pilihanBooking.serviceIds.filter((x) => x !== id);
    syncServiceChecks();
    updateSummary();
    return;
  }
  const list = [...selectedServices(), s];
  const error = validateBookingServices(list);
  if (error) {
    toast(error);
    syncServiceChecks();
    return;
  }
  pilihanBooking.serviceIds = list.map((x) => x.id);
  syncServiceChecks();
  updateSummary();
}
function renderBookModelPick() {
  const box = $('bookModelPick');
  if (!box) return;

  const semua = modelCukuranAktif();
  const terpilihId = pilihanBooking.modelId || '';
  const model = terpilihId ? getModelCukuran(terpilihId) : null;

  const kelompok = {};
  semua.forEach((m) => {
    if (!kelompok[m.kategori]) kelompok[m.kategori] = [];
    kelompok[m.kategori].push(m);
  });

  let listHtml = '';
  Object.entries(kelompok).forEach(([kat, list]) => {
    listHtml += `<div class="book-model-kat-label">${esc(kat)}</div>`;
    list.forEach((m) => {
      const checked = m.id === terpilihId ? 'checked' : '';
      listHtml += `<label class="book-model-item${m.id === terpilihId ? ' sel' : ''}">
        <input type="radio" name="bookModelRadio" value="${esc(m.id)}" ${checked}
          onchange="piliModelBooking('${esc(m.id)}')">
        <span class="book-model-nama">${esc(m.nama)}</span>
        ${m.id === terpilihId ? '<span class="tag green" style="font-size:10px;padding:2px 7px">Dipilih</span>' : ''}
      </label>`;
    });
  });

  const headerHtml = model
    ? `<div class="booking-model-thumb">
        <img src="${encodeURI(model.fotoUrl)}" alt="${esc(model.nama)}" class="booking-model-thumb-img">
        <div class="booking-model-thumb-info">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
            <span class="tag ${model.kategori === 'Perempuan' ? 'pink' : 'blue'}" style="font-size:11px">${esc(model.kategori)}</span>
            <span class="small muted">Model terpilih</span>
          </div>
          <b>${esc(model.nama)}</b>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">
            <button type="button" class="btn sm ghost" onclick="lihatPreviewModel('${esc(model.id)}')">👁️ Lihat Preview</button>
            <button type="button" class="btn sm red" onclick="gantiModel()">Ganti / Hapus</button>
          </div>
        </div>
      </div>`
    : `<div class="book-model-kosong">
        <span>Belum memilih model cukuran. Anda dapat memilih model dari Gallery atau berkonsultasi langsung dengan barber.</span>
        <a class="btn sm" style="display:inline-flex;vertical-align:middle;padding:5px 12px;font-size:12px;text-decoration:none"
          href="gallery.html">Lihat Gallery →</a>
       </div>`;

  box.innerHTML = headerHtml + `<div class="book-model-list">${listHtml}</div>`;
  updateSummary();
}

function piliModelBooking(id) {
  simpanModelTerpilih(id);
  if (id) {
    const rdGallery = $('radioModelGallery');
    const fmLain = $('formModelLain');
    const inp = $('inputModelLain');
    if (rdGallery) rdGallery.checked = true;
    if (fmLain) fmLain.style.display = 'none';
    pilihanBooking.modelLain = '';
    if (inp) inp.value = '';
  }
  renderBookModelPick();
}

function lihatPreviewModel(id) {
  const m = getModelCukuran(id);
  if (!m) return;
  openModal(`<div class="detail-model">
    <div class="detail-model-stage">
      <img src="${encodeURI(m.fotoUrl)}" alt="${esc(m.nama)}" class="detail-model-img">
    </div>
    <div class="detail-model-body">
      <span class="tag ${m.kategori === 'Perempuan' ? 'pink' : 'blue'}" style="margin-bottom:6px;display:inline-block">${esc(m.kategori)}</span>
      <h2 class="detail-model-nama">${esc(m.nama)}</h2>
      <p class="detail-model-desc">${esc(m.deskripsi)}</p>
      <div class="detail-model-actions">
        <a class="btn dark" href="gallery.html?model=${encodeURIComponent(m.id)}">Buka di Gallery</a>
        <button type="button" class="btn ghost" onclick="closeModal()">Tutup</button>
      </div>
    </div>
  </div>`);
}

function gantiModel() {
  simpanModelTerpilih(null);
  renderBookModelPick();
  toast('Pilihan model dihapus. Silakan pilih dari daftar atau buka Gallery.');
}

function syncPilihanModelRadio() {
  const rdLain = $('radioModelLain');
  const fmLain = $('formModelLain');
  if (!rdLain || !fmLain) return;
  const pakaiLain = rdLain.checked;
  fmLain.style.display = pakaiLain ? '' : 'none';
  if (pakaiLain) {
    if (pilihanBooking.modelId) {
      simpanModelTerpilih(null);
      renderBookModelPick();
    }
  } else {
    pilihanBooking.modelLain = '';
    const inp = $('inputModelLain');
    if (inp) inp.value = '';
  }
  updateSummary();
}

function updateModelLain() {
  const v = $('inputModelLain');
  pilihanBooking.modelLain = v ? v.value : '';
  updateSummary();
}

function updateCatatanBarber() {
  const v = $('inputCatatanBarber');
  pilihanBooking.catatanBarber = v ? v.value : '';
  updateSummary();
}

function pickBarber(id) {
  pilihanBooking.barberId = id;
  pilihanBooking.time = '';
  daftarPencukur.forEach((b) => {
    const el = $('pick-b' + b.id);
    if (el) el.style.outline = b.id === id ? '3px solid var(--gold)' : 'none';
  });
  renderSlots();
}
function takenSlots(barberId, iso) {
  return daftarPemesanan
    .filter((b) => b.barberId === barberId && b.date === iso && ['Diterima', 'Hadir', 'Sedang Dilayani'].includes(b.status))
    .map((b) => b.time);
}
function renderSlots() {
  pilihanBooking.date = $('bookDate').value;
  pilihanBooking.time = '';
  const box = $('slotBox');
  if (!pilihanBooking.barberId) {
    box.innerHTML = '<span class="muted small">Pilih pencukur dulu.</span>';
    return updateSummary();
  }
  if (!pilihanBooking.date) {
    box.innerHTML = '<span class="muted small">Pilih tanggal dulu.</span>';
    return updateSummary();
  }
  const b = getBarber(pilihanBooking.barberId);
  const d = new Date(pilihanBooking.date + 'T00:00:00');
  const sched = b.schedule[HARI[d.getDay()]];
  if (!b.online) {
    box.innerHTML = `<span class="tag red">${esc(b.name)} sedang offline</span>`;
    return updateSummary();
  }
  if (!sched) {
    box.innerHTML = `<span class="tag red">${b.name} libur setiap hari ${HARI[d.getDay()]}</span>`;
    return updateSummary();
  }
  const taken = takenSlots(b.id, pilihanBooking.date);
  const now = new Date();
  const isToday = pilihanBooking.date === todayISO();
  let html = '';
  for (let h = sched[0]; h < sched[1]; h++) {
    for (let m = 0; m < 60; m += 30) {
      const t = `${pad(h)}:${pad(m)}`;
      const slotTime = new Date(`${pilihanBooking.date}T${t}:00`);
      const lewat = isToday && slotTime.getTime() <= now.getTime();
      const penuh = taken.includes(t);
      html += `<button type="button" class="slot" ${penuh || lewat ? 'disabled' : ''} onclick="pickSlot(this, '${t}')">
        ${t.replace(':', '.')} ${penuh ? '• Penuh' : lewat ? '• Lewat' : ''}
      </button>`;
    }
  }
  box.innerHTML = html || '<span class="muted small">Tidak ada slot.</span>';
  updateSummary();
}
function pickSlot(el, t) {
  pilihanBooking.time = t;
  document.querySelectorAll('.slot').forEach((s) => s.classList.remove('sel'));
  el.classList.add('sel');
  updateSummary();
}
function updateSummary() {
  const ok = pilihanBooking.barberId && pilihanBooking.serviceIds.length && pilihanBooking.date && pilihanBooking.time;
  $('btnConfirmBooking').disabled = !ok;
  if (!ok) {
    $('bookSummary').innerHTML = '<span class="muted">Belum lengkap — silakan tentukan pencukur, layanan, tanggal, dan jam.</span>';
    return;
  }
  const b = getBarber(pilihanBooking.barberId);
  const list = pilihanBooking.serviceIds.map(getService).filter(Boolean);
  const model = pilihanBooking.modelId ? getModelCukuran(pilihanBooking.modelId) : null;
  const modelLain = (pilihanBooking.modelLain || '').trim();
  const catatan = (pilihanBooking.catatanBarber || '').trim();
  let modelRow = '';
  if (model) {
    modelRow = `<tr><td class="muted">Model Cukuran</td><td><div style="display:flex;align-items:center;gap:8px"><img src="${encodeURI(model.fotoUrl)}" alt="${esc(model.nama)}" style="width:42px;height:50px;object-fit:cover;object-position:top center;border-radius:6px;border:1px solid var(--line)"><div><b>${esc(model.nama)}</b><br><span class="small muted">${esc(model.kategori)}</span></div></div></td></tr>`;
  } else {
    modelRow = `<tr><td class="muted">Model Cukuran</td><td class="small muted">Tidak memilih model Gallery</td></tr>`;
  }
  const modelLainRow = modelLain ? `<tr><td class="muted">Model Lain</td><td><b>${esc(modelLain)}</b></td></tr>` : '';
  const catatanRow = catatan ? `<tr><td class="muted">Catatan Barber</td><td class="small"><b>${esc(catatan)}</b></td></tr>` : '';
  $('bookSummary').innerHTML = `<table>
    <tr><td class="muted">Pencukur</td><td><b>${b.name}</b></td></tr>
    ${modelRow}
    ${modelLainRow}
    <tr><td class="muted">Layanan</td><td><b>${list.map((s) => esc(s.name) + ' — ' + priceLabel(s)).join('<br>')}</b></td></tr>
    ${list.some((s) => s.category === 'Paket') ? `<tr><td class="muted">Termasuk</td><td class="small">${esc(list.find((s) => s.category === 'Paket').desc)}</td></tr>` : ''}
    <tr><td class="muted">Tanggal</td><td><b>${fmtDate(pilihanBooking.date)}</b></td></tr>
    <tr><td class="muted">Waktu</td><td><b>${pilihanBooking.time.replace(':', '.')} (30 menit)</b></td></tr>
    ${catatanRow}
    <tr><td class="muted">Total</td><td><b>${bookingTotalLabel(list)}</b> (Bayar di tempat)</td></tr>
    <tr><td class="muted">Status</td><td>${statusTag('Diterima')} (Otomatis)</td></tr>
  </table>`;
}
function confirmBooking() {
  const barber = getBarber(pilihanBooking.barberId);
  if (!barber || !barber.online) {
    toast('Pencukur sedang offline, silakan pilih pencukur lain.');
    return initBookingForm();
  }
  if (takenSlots(pilihanBooking.barberId, pilihanBooking.date).includes(pilihanBooking.time)) {
    toast('Slot waktu ini sudah terisi, silakan pilih jam lain.');
    return renderSlots();
  }
  const list = pilihanBooking.serviceIds.map(getService).filter(Boolean);
  const serviceError = validateBookingServices(list);
  if (serviceError) {
    toast(serviceError);
    return;
  }
  const tanggal = new Date(pilihanBooking.date + 'T00:00:00');
  if (Number.isNaN(tanggal.getTime()) || toISO(tanggal) !== pilihanBooking.date || pilihanBooking.date < todayISO()) {
    toast('Tanggal booking tidak valid.');
    return;
  }
  const jadwal = barber.schedule[HARI[tanggal.getDay()]];
  if (!jadwal) {
    toast(`${barber.name} libur setiap hari ${HARI[tanggal.getDay()]}.`);
    return;
  }
  const cocokJam = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(pilihanBooking.time);
  const jam = cocokJam ? Number(cocokJam[1]) : -1;
  const menit = cocokJam ? Number(cocokJam[2]) : -1;
  if (!cocokJam || menit % 30 !== 0 || jam < jadwal[0] || jam >= jadwal[1]) {
    toast('Jam yang dipilih tidak sesuai jadwal pencukur.');
    return;
  }
  const waktuSlot = new Date(`${pilihanBooking.date}T${pilihanBooking.time}:00`);
  if (pilihanBooking.date === todayISO() && waktuSlot <= new Date()) {
    toast('Slot waktu ini sudah lewat, silakan pilih jam lain.');
    return renderSlots();
  }
  const b = {
    id: ++penghitungId,
    code: 'ALS-' + (1000 + daftarPemesanan.length + 1),
    customerId: penggunaAktif.id,
    barberId: pilihanBooking.barberId,
    serviceId: list[0].id,
    serviceIds: list.map((s) => s.id),
    modelId: pilihanBooking.modelId || null,
    modelLain: (pilihanBooking.modelLain || '').trim(),
    catatanBarber: (pilihanBooking.catatanBarber || '').trim(),
    date: pilihanBooking.date,
    time: pilihanBooking.time,
    status: 'Diterima',
    price: list.reduce((a, s) => a + (s.price || 0), 0),
    priceLabel: bookingTotalLabel(list),
    history: []
  };
  addHistory(b, 'Diterima', 'Sistem', 'Pemesanan terkonfirmasi otomatis');
  daftarPemesanan.push(b);
  notify(penggunaAktif.id, `Booking ${b.code} berhasil: ${barber.name}, ${fmtDate(b.date)} jam ${b.time}.`);
  notify(2, `Booking baru: ${b.code} dari ${penggunaAktif.name} untuk ${barber.name}.`);
  if (barber.userId && barber.userId !== 2 && barber.userId !== penggunaAktif.id) {
    notify(barber.userId, `Booking baru untuk Anda: ${b.code}, ${fmtDate(b.date)} jam ${b.time}.`);
  }
  simpanModelTerpilih(null);
  tabAktif = 'booking-saya';
  simpanData();
  flash(`Booking sukses! Kode: ${b.code}`);
  location.href = 'dasbor.html';
}

function detailBooking(id) {
  const b = daftarPemesanan.find((x) => x.id === Number(id));
  if (!b) return;
  const c = getUser(b.customerId);
  const model = b.modelId ? getModelCukuran(b.modelId) : null;
  const hist = b.history.map((h) => `
    <div><b>${labelStatus(h.status)}</b> — oleh ${esc(h.by)}<br>
    <small class="muted">${new Date(h.time).toLocaleTimeString('id-ID')} ${h.reason ? '(' + esc(h.reason) + ')' : ''}</small></div>
  `).join('');
  const modelRow = model
    ? `<tr><td class="muted">Model Cukuran</td><td>
      <div style="display:flex;align-items:flex-start;gap:10px">
        <img src="${encodeURI(model.fotoUrl)}" alt="${esc(model.nama)}" style="width:64px;height:78px;flex-shrink:0;object-fit:cover;object-position:top center;border-radius:8px;border:1px solid var(--line)">
        <div>
          <b>${esc(model.nama)}</b> <span class="tag ${model.kategori === 'Perempuan' ? 'pink' : 'blue'}" style="font-size:11px">${esc(model.kategori)}</span>
          ${model.aktif === false ? '<span class="tag gray" style="font-size:10px">Nonaktif</span>' : ''}
          <br><span class="small muted">${esc(model.deskripsi)}</span>
        </div>
      </div>
    </td></tr>`
    : `<tr><td class="muted">Model Cukuran</td><td class="small muted">Tidak memilih model Gallery</td></tr>`;
  const modelLainRow = b.modelLain ? `<tr><td class="muted">Model Lain</td><td><b>${esc(b.modelLain)}</b></td></tr>` : '';
  const catatanBox = b.catatanBarber
    ? `<div class="booking-catatan-box">
        <div class="booking-catatan-title">📝 Catatan Khusus untuk Barber</div>
        <p>${esc(b.catatanBarber)}</p>
      </div>`
    : '';
  openModal(`<h3>Detail Pemesanan ${b.code}</h3>
    <table>
      <tr><td class="muted">Pelanggan</td><td><b>${c ? esc(c.name) : '-'}</b> (${c ? esc(c.phone) : '-'})</td></tr>
      <tr><td class="muted">Pencukur</td><td><b>${getBarber(b.barberId)?.name || '-'}</b></td></tr>
      ${modelRow}
      ${modelLainRow}
      <tr><td class="muted">Layanan</td><td><b>${bookingServiceNames(b)}</b></td></tr>
      <tr><td class="muted">Total</td><td>${bookingPrice(b)}</td></tr>
      <tr><td class="muted">Waktu</td><td>${fmtDate(b.date)}, ${b.time.replace(':', '.')}</td></tr>
      <tr><td class="muted">Status</td><td>${statusTag(b.status)}</td></tr>
    </table>
    ${catatanBox}
    <h4 style="margin:14px 0 8px">Riwayat Status</h4>
    <div class="timeline">${hist}</div>
    <button class="btn ghost" style="width:100%;margin-top:10px" onclick="closeModal()">Tutup</button>`);
}
function canCancelBooking(b) {
  if (penggunaAktif.role === 'customer') {
    return b.customerId === penggunaAktif.id && b.status === 'Diterima' && canCustomerCancel(b);
  }
  if (penggunaAktif.role === 'barber') {
    const barber = daftarPencukur.find((x) => x.userId === penggunaAktif.id);
    return barber?.id === b.barberId && ['Diterima', 'Hadir'].includes(b.status);
  }
  return penggunaAktif.role === 'admin' && ['Diterima', 'Hadir'].includes(b.status);
}
function cancelBooking(id) {
  const b = daftarPemesanan.find((x) => x.id === Number(id));
  if (!penggunaAktif) return toast('Silakan login terlebih dahulu.');
  if (!b || !canCancelBooking(b)) {
    return toast('Booking ini tidak dapat dibatalkan.');
  }
  if (penggunaAktif.role === 'customer' && !canCustomerCancel(b)) {
    return toast('Kurang dari 20 menit sebelum jadwal, pembatalan mandiri tidak dapat dilakukan.');
  }
  if (!confirm(`Batal pemesanan ${b.code}? Slot akan tersedia kembali untuk pelanggan lain.`)) return;
  changeStatus(b, 'Dibatalkan', penggunaAktif.name, 'Dibatalkan');
  simpanData();
  toast(`Pemesanan ${b.code} berhasil dibatalkan.`);
  renderDashboard();
}
function barberSet(id, status) {
  const b = daftarPemesanan.find((x) => x.id === Number(id));
  const transisi = { Diterima: 'Hadir', Hadir: 'Sedang Dilayani', 'Sedang Dilayani': 'Selesai' };
  const barber = daftarPencukur.find((x) => x.userId === penggunaAktif?.id);
  if (penggunaAktif?.role !== 'barber' || !barber || !b || b.barberId !== barber.id || transisi[b.status] !== status) {
    return toast('Perubahan status tidak valid.');
  }
  changeStatus(b, status, penggunaAktif.name, 'Pembaruan pencukur');
  simpanData();
  toast(`Status ${b.code} -> ${labelStatus(status)}`);
  renderDashboard();
}
function adminChangeStatus(id) {
  const b = daftarPemesanan.find((x) => x.id === Number(id));
  if (penggunaAktif?.role !== 'admin' || !b) return toast('Anda tidak berhak mengubah status booking ini.');
  const opts = ['Hadir', 'Sedang Dilayani', 'Selesai', 'Dibatalkan', 'Diterima'].filter((s) => s !== b.status);
  const pilihan = prompt(`Koreksi status ${b.code}. Ketik salah satu:\n${opts.join(', ')}`);
  if (pilihan === null) return;
  const status = opts.find((o) => o.toLowerCase() === pilihan.trim().toLowerCase());
  if (!status) return toast('Status tidak dikenali.');
  const reason = prompt('Alasan koreksi (wajib):');
  if (reason === null) return;
  if (!reason.trim()) return toast('Harap isi alasan koreksi status.');
  changeStatus(b, status, penggunaAktif.name, reason.trim());
  simpanData();
  toast(`Status ${b.code} berhasil dikoreksi.`);
  renderDashboard();
}
