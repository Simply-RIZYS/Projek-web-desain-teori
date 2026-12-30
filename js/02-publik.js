const HALAMAN = {
  home: 'beranda.html',
  about: 'tentang.html',
  services: 'layanan.html',
  gallery: 'gallery.html',
  schedule: 'jadwal.html',
  login: 'login.html',
  register: 'daftar.html',
  dashboard: 'dasbor.html',
  booking: 'pemesanan.html',
  notifications: 'notifikasi.html'
};
function showPage(nama) {
  const file = HALAMAN[nama];
  if (!file) return;
  if (location.pathname.endsWith('/' + file)) return;
  location.href = file;
}
function photoCard(src) {
  return `<div class="photo-card"><img src="${encodeURI(src)}" alt="Hasil cukur ALS Brother" loading="lazy"></div>`;
}
function renderHome() {
  const todayName = HARI[new Date().getDay()];
  $('todayLabel').textContent = todayName;
  $('todayHours').innerHTML = daftarPencukur.map((b) => {
    const s = b.schedule[todayName];
    const jam = s ? `${pad(s[0])}.00–${pad(s[1])}.00` : '<span style="color:#e07a5f">LIBUR</span>';
    return `<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #3d332a">
      <span>${b.emoji} <b>${esc(b.name)}</b> <small class="muted">${b.online ? 'Online' : 'Offline'}</small></span><b>${jam}</b>
    </div>`;
  }).join('');
  $('homeServices').innerHTML = daftarLayanan.slice(0, 3).map(serviceCard).join('');
  const homeGal = $('homeGallery');
  if (homeGal) {
    const models = modelCukuranAktif().slice(0, 4);
    homeGal.innerHTML = models.length
      ? models.map((m) => `<a class="photo-card" href="gallery.html?model=${encodeURIComponent(m.id)}" title="${esc(m.nama)}"><img src="${encodeURI(m.fotoUrl)}" alt="${esc(m.nama)}" loading="lazy"></a>`).join('')
      : daftarFoto.slice(0, 4).map(photoCard).join('');
  }
}
function serviceCard(s) {
  return `<div class="card">
    <span class="tag">${s.category}</span>
    <h3 style="margin-top:8px">${s.name}</h3>
    <p class="muted small">${s.desc}</p>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px">
      <span class="price">${priceLabel(s)}</span><span class="muted small">30 menit</span>
    </div>
  </div>`;
}
function renderServices() {
  $('serviceList').innerHTML = KATEGORI_LAYANAN.map((cat) => {
    const items = daftarLayanan.filter((s) => s.category === cat);
    if (!items.length) return '';
    return `<div class="section-head" style="margin-top:22px"><h2 style="font-size:26px">${cat}</h2></div>
      <div class="grid g3">${items.map((s) => `
        <div class="card ${s.active ? '' : 'opacity-50'}">
          <span class="tag">${s.category}</span>
          <h3 style="margin-top:8px">${s.name}</h3>
          <p class="muted small">${s.desc}</p>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px">
            <span class="price">${priceLabel(s)}</span><span class="muted small">30 mnt</span>
          </div>
        </div>`).join('')}
      </div>`;
  }).join('');
}
function barberCard(b) {
  const rows = HARI.map((d) => {
    const s = b.schedule[d];
    return `<div style="display:flex;justify-content:space-between" class="small"><span>${d}</span><b>${s ? `${pad(s[0])}.00–${pad(s[1])}.00` : '<span class="tag red">Libur</span>'}</b></div>`;
  }).join('');
  return `<div class="card">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">
      <h3>${b.emoji} ${esc(b.name)}</h3>
      <span class="tag ${b.online ? 'green' : 'red'}">${b.online ? 'Online' : 'Offline'}</span>
    </div>
    <p class="muted small" style="margin-bottom:12px">${esc(b.desc)}</p>
    ${rows}
  </div>`;
}
let filterGalleri = 'Laki-laki';
let galleryKeyBound = false;

function modelCard(m) {
  const dipilih = ambilModelTerpilih() === m.id;
  return `<div class="model-card${dipilih ? ' terpilih' : ''}" data-kategori="${esc(m.kategori)}" onclick="bukaDetailModel('${esc(m.id)}')">
    <div class="model-card-img">
      <img src="${encodeURI(m.fotoUrl)}" alt="${esc(m.nama)}" loading="lazy">
      ${dipilih ? '<span class="model-card-picked">✓ Dipilih</span>' : ''}
    </div>
    <div class="model-card-info">
      <div class="model-card-top">
        <span class="tag ${m.kategori === 'Perempuan' ? 'pink' : 'blue'}">${esc(m.kategori)}</span>
      </div>
      <h4 class="model-card-nama">${esc(m.nama)}</h4>
      <p class="model-card-desc">${esc(m.deskripsi)}</p>
    </div>
  </div>`;
}

function renderGallery() {
  const gGrid = $('galleryGrid');
  if (!gGrid) return;
  if (!galleryKeyBound) {
    galleryKeyBound = true;
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && $('galleryDetail')?.classList.contains('aktif')) {
        tutupDetailModel();
      }
    });
  }
  const params = new URLSearchParams(location.search);
  const urlModel = params.get('model');
  const urlKat = params.get('kategori');
  if (urlKat && ['Laki-laki', 'Perempuan'].includes(urlKat)) {
    filterGalleri = urlKat;
  } else if (urlModel) {
    const target = getModelCukuran(urlModel);
    if (target && target.aktif) filterGalleri = target.kategori;
  }

  const aktif = modelCukuranAktif();
  const tampil = aktif.filter((m) => m.kategori === filterGalleri);
  document.querySelectorAll('.gallery-filter-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.filter === filterGalleri);
  });
  if (!tampil.length) {
    gGrid.innerHTML = '<div class="empty" style="grid-column:1/-1">Belum ada model untuk kategori ini.</div>';
    return;
  }
  gGrid.innerHTML = tampil.map((m) => modelCard(m)).join('');

  if (urlModel && getModelCukuran(urlModel)?.aktif) {
    history.replaceState(null, '', 'gallery.html');
    bukaDetailModel(urlModel);
  }
}

function setFilterGalleri(f) {
  filterGalleri = f;
  renderGallery();
}

function bukaDetailModel(id) {
  const m = getModelCukuran(id);
  if (!m) return;

  const overlay = $('galleryDetail');
  if (overlay) {
    const daftarKategori = modelCukuranAktif().filter((item) => item.kategori === m.kategori);
    const idx = Math.max(0, daftarKategori.findIndex((item) => item.id === m.id));
    const prev = daftarKategori.length > 2 ? daftarKategori[(idx - 1 + daftarKategori.length) % daftarKategori.length] : null;
    const next = daftarKategori.length > 1 ? daftarKategori[(idx + 1) % daftarKategori.length] : null;
    const sudahDipilih = ambilModelTerpilih() === m.id;

    overlay.innerHTML = `
      <div class="gd-topbar">
        <div class="wrap gd-topbar-in">
          <button type="button" class="gd-back-btn" onclick="tutupDetailModel()">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>
            Kembali ke Gallery
          </button>
          <span class="gd-counter">${idx + 1} / ${daftarKategori.length} • ${esc(m.kategori)}</span>
        </div>
      </div>

      <div class="wrap gd-main">
        <div class="gd-card">
          <div class="gd-photo-stage">
            <img class="gd-photo-bg" src="${encodeURI(m.fotoUrl)}" alt="" aria-hidden="true">
            <img class="gd-photo-img" src="${encodeURI(m.fotoUrl)}" alt="${esc(m.nama)}">
          </div>

          <div class="gd-content">
            <div class="gd-header">
              <div class="gd-meta-row">
                <span class="tag ${m.kategori === 'Perempuan' ? 'pink' : 'blue'}">${esc(m.kategori)}</span>
                <span class="gd-code">Model ${esc(m.id)}</span>
                ${sudahDipilih ? '<span class="tag green">✓ Sedang Dipilih</span>' : ''}
              </div>
              <h2 class="gd-title">${esc(m.nama)}</h2>
              <div class="gd-gold-line"></div>
            </div>

            <div class="gd-desc-card">
              <div class="gd-label">Deskripsi Model Rambut</div>
              <p class="gd-desc">${esc(m.deskripsi)}</p>
            </div>

            <div class="gd-highlights">
              <div class="gd-hl-item">
                <span class="gd-hl-icon">✂️</span>
                <div>
                  <small>Referensi Barber</small>
                  <b>Foto &amp; nama model langsung dikirim ke barber saat booking</b>
                </div>
              </div>
              <div class="gd-hl-item">
                <span class="gd-hl-icon">⏱️</span>
                <div>
                  <small>Estimasi Pengerjaan</small>
                  <b>± 30 Menit per sesi (bisa ditambah layanan lain)</b>
                </div>
              </div>
              <div class="gd-hl-item">
                <span class="gd-hl-icon">📝</span>
                <div>
                  <small>Kustomisasi Bebas</small>
                  <b>Dapat menambahkan catatan panjang / ketipisan di form booking</b>
                </div>
              </div>
            </div>

            <div class="gd-actions">
              <button type="button" class="btn gd-btn-book" onclick="bookingModelIni('${esc(m.id)}')">
                📅 Booking Model Ini
              </button>
              <button type="button" class="btn dark gd-btn-pick" onclick="pilihModelDariGallery('${esc(m.id)}');tutupDetailModel()">
                ${sudahDipilih ? '✓ Model Terpilih' : '✅ Pilih Model Ini'}
              </button>
            </div>
            <p class="gd-hint">Klik <b>Booking Model Ini</b> untuk langsung menuju form booking dengan model ini otomatis terpilih.</p>
          </div>
        </div>

        ${(prev || next) ? `<div class="gd-nav-footer${!prev ? ' single' : ''}">
          ${prev ? `<button type="button" class="gd-nav-btn" onclick="bukaDetailModel('${esc(prev.id)}')">
            <span>← Sebelumnya</span>
            <b>${esc(prev.nama)}</b>
          </button>` : ''}
          ${next ? `<button type="button" class="gd-nav-btn gd-nav-next" onclick="bukaDetailModel('${esc(next.id)}')">
            <span>${prev ? 'Berikutnya →' : 'Model Lainnya →'}</span>
            <b>${esc(next.nama)}</b>
          </button>` : ''}
        </div>` : ''}
      </div>`;

    overlay.classList.add('aktif');
    overlay.scrollTop = 0;
    document.body.style.overflow = 'hidden';
  } else {
    openModal(`<div class="detail-model">
      <div class="detail-model-stage"><img src="${encodeURI(m.fotoUrl)}" alt="${esc(m.nama)}" class="detail-model-img"></div>
      <div class="detail-model-body">
        <span class="tag ${m.kategori === 'Perempuan' ? 'pink' : 'blue'}" style="margin-bottom:6px;display:inline-block">${esc(m.kategori)}</span>
        <h2 class="detail-model-nama">${esc(m.nama)}</h2>
        <p class="detail-model-desc">${esc(m.deskripsi)}</p>
        <div class="detail-model-actions">
          <button class="btn" onclick="pilihModelDariGallery('${esc(m.id)}');closeModal()">✅ Pilih Model Ini</button>
          <button class="btn dark" onclick="bookingModelIni('${esc(m.id)}')">📅 Booking Model Ini</button>
          <button class="btn ghost" onclick="closeModal()">Tutup</button>
        </div>
      </div>
    </div>`);
  }
}
function tutupDetailModel() {
  const overlay = $('galleryDetail');
  if (overlay) {
    overlay.classList.remove('aktif');
    overlay.innerHTML = '';
  }
  document.body.style.overflow = '';
}

function pilihModelDariGallery(id) {
  simpanModelTerpilih(id);
  const m = getModelCukuran(id);
  renderGallery();
  toast('Model ' + (m ? m.nama : id) + ' dipilih. Anda dapat langsung menuju menu Booking.');
}

function bookingModelIni(id) {
  simpanModelTerpilih(id);
  tutupDetailModel();
  closeModal();
  if (!penggunaAktif) {
    try { sessionStorage.setItem(KEY_REDIRECT_BOOKING, '1'); } catch (e) {}
    toast('Silakan login terlebih dahulu untuk melanjutkan booking model ini.');
    return showPage('login');
  }
  if (penggunaAktif.role !== 'customer') return toast('Hanya akun pelanggan yang dapat memesan slot.');
  if (!daftarPencukur.some((b) => b.online)) return toast('Belum ada pencukur yang online saat ini.');
  location.href = 'pemesanan.html?model=' + encodeURIComponent(id);
}
function renderSchedule() {
  $('scheduleTables').innerHTML = daftarPencukur.map(barberCard).join('');
}
function renderNotifications() {
  if (!penggunaAktif) {
    $('notifList').innerHTML = '<div class="empty">Silakan login terlebih dahulu.</div>';
    return;
  }
  const mine = daftarNotifikasi.filter((n) => n.userId === penggunaAktif.id);
  $('notifList').innerHTML = mine.length
    ? mine.map((n) => `<div class="card ${n.read ? 'opacity-70' : ''}">
        <b>${n.read ? '' : '🔔 '}Notifikasi</b>
        <p style="margin:4px 0">${esc(n.text)}</p>
        <small class="muted">${new Date(n.time).toLocaleTimeString('id-ID')}</small>
      </div>`).join('')
    : '<div class="empty">Belum ada notifikasi baru.</div>';
}
function markAllRead() {
  daftarNotifikasi.forEach((n) => {
    if (penggunaAktif && n.userId === penggunaAktif.id) n.read = true;
  });
  simpanData();
  renderNotifications();
  siapkanNav();
  toast('Semua notifikasi telah dibaca.');
}

function pasangKerangka() {
  const footer = $('appFooter');
  if (footer) {
    footer.innerHTML = `
      <div class="wrap footer-grid">
        <div class="footer-brand">
          <b>ALS BROTHER</b>
          <p>Barbershop Management &amp; Online Booking System</p>
          <p class="footer-note">Pembayaran di tempat • Durasi 30 menit/booking</p>
          <p class="footer-note">Ari: Selasa–Minggu 10.00–17.00 (Senin libur)<br>Nawawi: Senin &amp; Rabu–Minggu 10.00–22.00 (Selasa libur)</p>
        </div>
        <div class="footer-col">
          <h4>ALAMAT KAMI</h4>
          <div class="footer-item">
            <span class="footer-icon">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 10c0 7-9 12-9 12S3 17 3 10a9 9 0 1 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
            </span>
            <p>Desa Kadugede, Kec. Kadugede,<br>Kab. Kuningan, Jawa Barat</p>
          </div>
        </div>
        <div class="footer-col">
          <h4>HUBUNGI KAMI</h4>
          <div class="footer-item">
            <span class="footer-icon">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.7a2 2 0 0 1-.5 2.1L8 9.7a16 16 0 0 0 6.3 6.3l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.5 2.7.6a2 2 0 0 1 1.7 2z"></path>
              </svg>
            </span>
            <div>
              <span class="footer-label">WHATSAPP</span>
              <a class="footer-link" href="https://wa.me/6283160817854" target="_blank" rel="noopener" aria-label="WhatsApp ALS Brother">+62 831-6081-7854</a>
            </div>
          </div>
        </div>
        <div class="footer-col">
          <h4>SOSIAL MEDIA</h4>
          <div class="footer-item">
            <span class="footer-icon">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="5"></rect>
                <circle cx="12" cy="12" r="4"></circle>
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"></circle>
              </svg>
            </span>
            <div>
              <span class="footer-label">INSTAGRAM</span>
              <a class="footer-link" href="https://instagram.com/alsthe_barber" target="_blank" rel="noopener" aria-label="Instagram ALS Brother">@alsthe_barber</a>
            </div>
          </div>
          <div class="footer-item">
            <span class="footer-icon">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                <path d="M16.5 3c.3 1.7 1.4 3.1 3 3.7v2.6c-1.1 0-2.1-.3-3-.9v6.2c0 3.4-2.8 6.2-6.2 6.2S4.1 18 4.1 14.6c0-3.3 2.6-6 5.9-6.2v2.7c-1.8.2-3.2 1.7-3.2 3.5 0 1.9 1.6 3.5 3.5 3.5s3.5-1.6 3.5-3.5V3h2.7z"></path>
              </svg>
            </span>
            <div>
              <span class="footer-label">TIKTOK</span>
              <a class="footer-link" href="https://www.tiktok.com/@alsthe_barber" target="_blank" rel="noopener" aria-label="TikTok ALS Brother">@alsthe_barber</a>
            </div>
          </div>
        </div>
      </div>
    `;
  }
  siapkanNav();
}
function siapkanNav() {
  const peran = penggunaAktif ? (penggunaAktif.role === 'customer' ? 'pelanggan' : 'staf') : 'tamu';
  document.body.classList.remove('peran-tamu', 'peran-pelanggan', 'peran-staf');
  document.body.classList.add('peran-' + peran);
  const nama = penggunaAktif ? penggunaAktif.name : '';
  document.querySelectorAll('.nav-nama').forEach((el) => { el.textContent = nama.split(' ')[0]; });
  document.querySelectorAll('.nav-awal').forEach((el) => { el.textContent = nama ? nama[0] : ''; });
  const belum = penggunaAktif ? daftarNotifikasi.filter((n) => n.userId === penggunaAktif.id && !n.read).length : 0;
  document.querySelectorAll('.nav-notif').forEach((el) => { el.textContent = belum || ''; });
}
