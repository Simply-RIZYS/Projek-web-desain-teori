function tabGalleryModel(el) {
  const list = [...daftarModelCukuran].sort((a, b) => (a.urutan || 99) - (b.urutan || 99));
  const rows = list.map((m, idx) => `
    <tr class="${m.aktif ? '' : 'opacity-50'}">
      <td><img src="${encodeURI(m.fotoUrl)}" alt="${esc(m.nama)}" style="width:48px;height:60px;object-fit:cover;object-position:top center;border-radius:8px;border:1px solid var(--line)"></td>
      <td><b>${esc(m.nama)}</b><br><small class="muted">${esc(m.deskripsi)}</small></td>
      <td><span class="tag ${m.kategori === 'Perempuan' ? 'pink' : 'blue'}">${esc(m.kategori)}</span></td>
      <td>
        <div style="display:flex;align-items:center;gap:4px">
          <b>${m.urutan || idx + 1}</b>
          <button class="btn ghost sm" style="padding:2px 6px;font-size:11px" onclick="moveModelOrder('${esc(m.id)}', -1)" ${idx === 0 ? 'disabled' : ''} title="Naikkan urutan">▲</button>
          <button class="btn ghost sm" style="padding:2px 6px;font-size:11px" onclick="moveModelOrder('${esc(m.id)}', 1)" ${idx === list.length - 1 ? 'disabled' : ''} title="Turunkan urutan">▼</button>
        </div>
      </td>
      <td><span class="tag ${m.aktif ? 'green' : 'red'}">${m.aktif ? 'Aktif' : 'Nonaktif'}</span></td>
      <td>
        <div style="display:flex;gap:4px;flex-wrap:wrap;min-width:170px">
          <button class="btn dark sm" onclick="openModelForm('${esc(m.id)}')">Edit</button>
          <button class="btn sm ${m.aktif ? 'ghost' : 'green'}" onclick="toggleModelAktif('${esc(m.id)}')">${m.aktif ? 'Nonaktifkan' : 'Aktifkan'}</button>
          <button class="btn red sm" onclick="deleteModel('${esc(m.id)}')">Hapus</button>
        </div>
      </td>
    </tr>
  `).join('');
  el.innerHTML = `<div class="card">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px">
      <h3>Katalog Model Cukuran</h3>
      <button class="btn sm" onclick="openModelForm()">+ Tambah Model</button>
    </div>
    <div class="table-wrap"><table>
      <tr><th>Foto</th><th>Model</th><th>Kategori</th><th>Urutan</th><th>Status</th><th>Aksi</th></tr>
      ${rows || '<tr><td colspan="6" class="muted" style="text-align:center;padding:20px">Belum ada model.</td></tr>'}
    </table></div>
  </div>`;
}

function moveModelOrder(id, dir) {
  const sorted = [...daftarModelCukuran].sort((a, b) => (a.urutan || 99) - (b.urutan || 99));
  sorted.forEach((m, i) => { m.urutan = i + 1; });
  const idx = sorted.findIndex((m) => m.id === id);
  const swapIdx = idx + dir;
  if (idx < 0 || swapIdx < 0 || swapIdx >= sorted.length) return;
  const tmp = sorted[idx].urutan;
  sorted[idx].urutan = sorted[swapIdx].urutan;
  sorted[swapIdx].urutan = tmp;
  simpanData();
  renderDashboard();
}

function toggleModelAktif(id) {
  const m = getModelCukuran(id);
  if (!m) return;
  m.aktif = !m.aktif;
  simpanData();
  toast(`${m.nama} sekarang ${m.aktif ? 'Aktif' : 'Nonaktif'}.`);
  renderDashboard();
}

let uploadedModelFotoData = '';

function openModelForm(id) {
  const m = id ? getModelCukuran(id) : null;
  const fotoOptions = [
    '01-quiff-fade.png',
    '02-curly-top-high-fade.png',
    '03-pixie-cut.png',
    '04-comma-hair.png',
    '05-french-crop.png',
    '06-pixie-bob-wanita.png',
    '07-two-block.png',
    '08-perm-curly-fringe.png',
    '09-two-block.png',
    '10-taper-fade.png',
    '11-spiky-textured-crop.png',
    '12-side-part.png'
  ];
  const isCustomFoto = m && m.foto && !fotoOptions.includes(m.foto);
  uploadedModelFotoData = isCustomFoto ? m.foto : '';
  const initialPreview = m ? m.fotoUrl : resolveFotoUrl(fotoOptions[0]);
  openModal(`<h3>${m ? 'Edit' : 'Tambah'} Model Cukuran</h3>
    <div class="field"><label>Nama Model</label><input id="mfNama" value="${m ? esc(m.nama) : ''}" placeholder="Contoh: Two Block / Pixie Cut"></div>
    <div class="field"><label>Kategori</label>
      <select id="mfKategori">
        <option ${!m || m.kategori === 'Laki-laki' ? 'selected' : ''}>Laki-laki</option>
        <option ${m && m.kategori === 'Perempuan' ? 'selected' : ''}>Perempuan</option>
      </select>
    </div>
    <div class="field">
      <label>Pilih Foto dari Folder</label>
      <select id="mfFoto" onchange="previewModelFoto()">
        ${isCustomFoto ? '<option value="__custom__" selected>Foto Unggahan Saat Ini</option>' : ''}
        ${fotoOptions.map((f) => `<option value="${f}" ${m && m.foto === f ? 'selected' : ''}>${f}</option>`).join('')}
      </select>
      <div style="margin-top:8px">
        <label class="small muted" style="font-weight:600">Atau unggah foto baru dari perangkat (opsional):</label>
        <input type="file" id="mfFotoFile" accept="image/*" onchange="handleModelFileUpload(this)" style="padding:6px;font-size:12px">
      </div>
      <div style="margin-top:10px;text-align:center;background:#181411;padding:10px;border-radius:10px">
        <img id="mfFotoPreview" src="${encodeURI(initialPreview)}" alt="Preview" style="max-width:160px;max-height:180px;object-fit:contain;border-radius:8px">
      </div>
    </div>
    <div class="field"><label>Deskripsi Model</label><textarea id="mfDesc" rows="3" placeholder="Jelaskan karakteristik potongan rambut...">${m ? esc(m.deskripsi) : ''}</textarea></div>
    <div class="grid g2">
      <div class="field"><label>Urutan Tampil</label><input id="mfUrutan" type="number" min="1" value="${m ? m.urutan : daftarModelCukuran.length + 1}"></div>
      <div class="field"><label style="display:flex;align-items:center;gap:6px;margin-top:24px"><input type="checkbox" id="mfAktif" style="width:auto" ${!m || m.aktif ? 'checked' : ''}> Aktif (tampil di Gallery &amp; Booking)</label></div>
    </div>
    <div style="display:flex;gap:8px;margin-top:8px">
      <button class="btn" onclick="saveModel(${m ? '\'' + m.id + '\'' : 'null'})">Simpan</button>
      <button class="btn ghost" onclick="closeModal()">Batal</button>
    </div>`);
}

function previewModelFoto() {
  const sel = $('mfFoto');
  const img = $('mfFotoPreview');
  if (!sel || !img) return;
  if (sel.value === '__custom__' && uploadedModelFotoData) {
    img.src = resolveFotoUrl(uploadedModelFotoData);
    return;
  }
  uploadedModelFotoData = '';
  const fileInp = $('mfFotoFile');
  if (fileInp) fileInp.value = '';
  img.src = resolveFotoUrl(sel.value);
}

function handleModelFileUpload(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function (ev) {
    const imgObj = new Image();
    imgObj.onload = function () {
      const maxDim = 560;
      let w = imgObj.width;
      let h = imgObj.height;
      if (w > maxDim || h > maxDim) {
        const scale = maxDim / Math.max(w, h);
        w = Math.round(w * scale);
        h = Math.round(h * scale);
      }
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(imgObj, 0, 0, w, h);
      uploadedModelFotoData = canvas.toDataURL('image/jpeg', 0.85);
      const preview = $('mfFotoPreview');
      if (preview) preview.src = uploadedModelFotoData;
      const sel = $('mfFoto');
      if (sel) {
        let opt = sel.querySelector('option[value="__custom__"]');
        if (!opt) {
          opt = document.createElement('option');
          opt.value = '__custom__';
          opt.textContent = 'Foto Baru (' + file.name + ')';
          sel.insertBefore(opt, sel.firstChild);
        } else {
          opt.textContent = 'Foto Baru (' + file.name + ')';
        }
        sel.value = '__custom__';
      }
    };
    imgObj.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

function saveModel(id) {
  const nama = $('mfNama').value.trim();
  if (!nama) return toast('Nama model wajib diisi.');
  const kategori = $('mfKategori').value;
  const selFoto = $('mfFoto').value;
  const foto = (selFoto === '__custom__' && uploadedModelFotoData) ? uploadedModelFotoData : selFoto;
  const fotoUrl = resolveFotoUrl(foto);
  const deskripsi = $('mfDesc').value.trim();
  const urutan = parseInt($('mfUrutan').value, 10) || daftarModelCukuran.length + 1;
  const aktif = $('mfAktif').checked;
  if (id) {
    const m = getModelCukuran(id);
    if (!m) return;
    Object.assign(m, { nama, kategori, foto, fotoUrl, deskripsi, urutan, aktif });
    toast('Model berhasil diperbarui.');
  } else {
    const maxNum = Math.max(...daftarModelCukuran.map((x) => parseInt(x.id.replace(/\D/g, ''), 10) || 0), 0);
    const idBaru = 'M' + String(maxNum + 1).padStart(2, '0');
    daftarModelCukuran.push({ id: idBaru, nama, kategori, foto, fotoUrl, deskripsi, urutan, aktif });
    toast('Model baru ditambahkan.');
  }
  simpanData();
  closeModal();
  renderDashboard();
}

function deleteModel(id) {
  const m = getModelCukuran(id);
  if (!m) return;
  if (daftarPemesanan.some((b) => b.modelId === id)) {
    openModal(`<h3>Nonaktifkan ${esc(m.nama)}?</h3>
      <p class="muted small">Model ini sudah dipakai pada booking sehingga tidak dapat dihapus. Nonaktifkan agar tidak muncul di Gallery dan Booking baru?</p>
      <div style="display:flex;gap:8px">
        <button class="btn dark" onclick="doNonaktifkanModel('${id}')">Nonaktifkan</button>
        <button class="btn ghost" onclick="closeModal()">Batal</button>
      </div>`);
    return;
  }
  openModal(`<h3>Hapus Model ${esc(m.nama)}?</h3>
    <p class="muted small">Model akan dihapus dari katalog Gallery.</p>
    <div style="display:flex;gap:8px">
      <button class="btn red" onclick="doDeleteModel('${id}')">Hapus</button>
      <button class="btn ghost" onclick="closeModal()">Batal</button>
    </div>`);
}

function doNonaktifkanModel(id) {
  const m = getModelCukuran(id);
  if (!m) return;
  m.aktif = false;
  simpanData();
  closeModal();
  toast(`${m.nama} dinonaktifkan.`);
  renderDashboard();
}

function doDeleteModel(id) {
  const idx = daftarModelCukuran.findIndex((m) => m.id === id);
  if (idx === -1) return;
  const nama = daftarModelCukuran[idx].nama;
  daftarModelCukuran.splice(idx, 1);
  simpanData();
  closeModal();
  toast(`${nama} berhasil dihapus.`);
  renderDashboard();
}

function tabLayanan(el) {
  const rows = daftarLayanan.map((s) => `
    <tr>
      <td><b>${s.id}</b></td>
      <td>${esc(s.name)}<br><small class="muted">${esc(s.desc)}</small></td>
      <td><span class="small muted">${s.category}</span></td>
      <td>${priceLabel(s)}</td>
      <td><span class="tag ${s.active ? 'green' : 'red'}">${s.active ? 'Aktif' : 'Nonaktif'}</span></td>
      <td>
        <button class="btn dark sm" onclick="openServiceForm('${s.id}')">Edit</button>
        <button class="btn red sm" onclick="deleteService('${s.id}')">Hapus</button>
      </td>
    </tr>
  `).join('');
  el.innerHTML = `<div class="card">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px">
      <h3>Katalog Layanan & Tarif Resmi</h3>
      <button class="btn sm" onclick="openServiceForm()">+ Tambah Layanan</button>
    </div>
    <div class="table-wrap"><table>
      <tr><th>ID</th><th>Layanan</th><th>Kategori</th><th>Tarif</th><th>Status</th><th>Aksi</th></tr>
      ${rows}
    </table></div>
  </div>`;
}
function openServiceForm(id) {
  const s = id ? getService(id) : null;
  openModal(`<h3>${s ? 'Edit' : 'Tambah'} Layanan</h3>
    <div class="field"><label>Nama Layanan</label><input id="sfName" value="${s ? esc(s.name) : ''}"></div>
    <div class="field"><label>Kategori</label><select id="sfCategory">
      ${KATEGORI_LAYANAN.map((c) => `<option ${s && s.category === c ? 'selected' : ''}>${c}</option>`).join('')}
    </select></div>
    <div class="field"><label>Deskripsi</label><textarea id="sfDesc" rows="2">${s ? esc(s.desc) : ''}</textarea></div>
    <div class="grid g2">
      <div class="field"><label>Harga (angka)</label><input id="sfPrice" type="number" min="0" value="${s ? s.price : ''}"></div>
      <div class="field"><label>Label Harga (opsional)</label><input id="sfLabel" placeholder="Contoh: 25K" value="${s ? esc(s.priceLabel || '') : ''}"></div>
    </div>
    <div class="field"><label style="display:flex;align-items:center;gap:6px"><input type="checkbox" id="sfActive" style="width:auto" ${!s || s.active ? 'checked' : ''}> Aktif (bisa dipilih saat booking)</label></div>
    <div style="display:flex;gap:8px">
      <button class="btn" onclick="saveService(${s ? `'${s.id}'` : 'null'})">Simpan</button>
      <button class="btn ghost" onclick="closeModal()">Batal</button>
    </div>`);
}
function saveService(id) {
  const name = $('sfName').value.trim();
  if (!name) return toast('Nama layanan wajib diisi.');
  const price = parseInt($('sfPrice').value, 10) || 0;
  const priceLabelBaru = $('sfLabel').value.trim();
  const desc = $('sfDesc').value.trim();
  const category = $('sfCategory').value;
  const active = $('sfActive').checked;
  if (id) {
    const s = getService(id);
    if (!s) return;
    Object.assign(s, { name, desc, price, priceLabel: priceLabelBaru, category, active });
    toast('Layanan berhasil diperbarui.');
  } else {
    const maxId = Math.max(...daftarLayanan.map((x) => parseInt(x.id.replace(/\D/g, ''), 10) || 0), 0);
    const idBaru = 'L' + String(maxId + 1).padStart(2, '0');
    daftarLayanan.push({ id: idBaru, name, desc, price, priceLabel: priceLabelBaru, category, active });
    toast('Layanan baru ditambahkan.');
  }
  simpanData();
  closeModal();
  renderDashboard();
}
function deleteService(id) {
  const s = getService(id);
  if (!s) return;
  if (daftarPemesanan.some((b) => bookingServiceIds(b).includes(id))) return toast('Layanan sudah dipakai pada booking sehingga tidak dapat dihapus.');
  openModal(`<h3>Hapus Layanan ${esc(s.name)}?</h3>
    <p class="muted small">Layanan akan dihapus dari katalog.</p>
    <div style="display:flex;gap:8px">
      <button class="btn red" onclick="doDeleteService('${id}')">Hapus</button>
      <button class="btn ghost" onclick="closeModal()">Batal</button>
    </div>`);
}
function doDeleteService(id) {
  const idx = daftarLayanan.findIndex((s) => s.id === id);
  if (idx === -1) return;
  const nama = daftarLayanan[idx].name;
  daftarLayanan.splice(idx, 1);
  simpanData();
  closeModal();
  toast(`${nama} berhasil dihapus.`);
  renderDashboard();
}

function tabPencukur(el) {
  el.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px">
      <h3>Data Pencukur</h3>
      <button class="btn sm" onclick="openBarberForm()">+ Tambah Pencukur</button>
    </div>
    <div class="grid g2">${daftarPencukur.map((b) => `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <h3>${b.emoji} ${esc(b.name)}</h3>
        <span class="tag ${b.online ? 'green' : 'red'}">${b.online ? 'Online' : 'Offline'}</span>
      </div>
      <p class="muted small" style="margin-top:8px">${esc(b.desc)}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        <button class="btn sm ${b.online ? 'red' : 'green'}" onclick="toggleBarber(${b.id})">${b.online ? 'Set Offline' : 'Set Online'}</button>
        <button class="btn dark sm" onclick="openBarberForm(${b.id})">Edit</button>
        <button class="btn red sm" onclick="deleteBarber(${b.id})">Hapus</button>
      </div>
    </div>
  `).join('')}</div>`;
}
function toggleBarber(id) {
  const b = getBarber(id);
  if (!b) return;
  if (!confirm(b.online ? 'Ubah pencukur ini menjadi offline?' : 'Ubah pencukur ini menjadi online?')) return;
  b.online = !b.online;
  simpanData();
  toast(`${b.name} sekarang ${b.online ? 'Online' : 'Offline'}.`);
  renderDashboard();
}
function openBarberForm(id) {
  const b = id ? getBarber(id) : null;
  const defaultSchedule = { Minggu: [10, 22], Senin: [10, 22], Selasa: [10, 22], Rabu: [10, 22], Kamis: [10, 22], Jumat: [10, 22], Sabtu: [10, 22] };
  const data = b || { name: '', desc: '', online: true, schedule: defaultSchedule };
  openModal(`<h3>${b ? 'Edit' : 'Tambah'} Pencukur</h3>
    <div class="field"><label>Nama Pencukur</label><input id="bfName" value="${esc(data.name)}"></div>
    <div class="field"><label>Deskripsi</label><textarea id="bfDesc" rows="2">${esc(data.desc)}</textarea></div>
    <div class="field"><label style="display:flex;align-items:center;gap:6px"><input type="checkbox" id="bfOnline" style="width:auto" ${data.online ? 'checked' : ''}> Online (menerima booking)</label></div>
    <h4 style="margin:10px 0 8px">Jadwal Mingguan</h4>
    ${HARI.map((d) => {
      const s = data.schedule[d];
      return `<div class="field" style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;align-items:end">
        <label style="display:flex;align-items:center;gap:6px;margin:0"><input type="checkbox" id="bfOpen${d}" style="width:auto" ${s ? 'checked' : ''}> ${d}</label>
        <input type="time" id="bfStart${d}" value="${s ? `${pad(s[0])}:00` : ''}">
        <input type="time" id="bfEnd${d}" value="${s ? `${pad(s[1])}:00` : ''}">
      </div>`;
    }).join('')}
    <div style="display:flex;gap:8px;margin-top:12px">
      <button class="btn" onclick="saveBarber(${b ? b.id : 'null'})">Simpan</button>
      <button class="btn ghost" onclick="closeModal()">Batal</button>
    </div>`);
}
function saveBarber(id) {
  const name = $('bfName').value.trim();
  if (!name) return toast('Nama pencukur wajib diisi.');
  const schedule = {};
  for (const d of HARI) {
    if (!$('bfOpen' + d).checked) {
      schedule[d] = null;
      continue;
    }
    const start = $('bfStart' + d).value;
    const end = $('bfEnd' + d).value;
    if (!start || !end) return toast(`Lengkapi jam buka dan tutup hari ${d}.`);
    const sh = parseInt(start.split(':')[0], 10);
    const eh = parseInt(end.split(':')[0], 10);
    if (eh <= sh) return toast(`Jam tutup hari ${d} harus lebih besar dari jam buka.`);
    schedule[d] = [sh, eh];
  }
  const online = $('bfOnline').checked;
  const desc = $('bfDesc').value.trim();
  if (id) {
    const b = getBarber(id);
    if (!b) return;
    b.name = name;
    b.desc = desc;
    b.online = online;
    b.schedule = schedule;
    if (b.userId) {
      const u = getUser(b.userId);
      if (u) u.name = name;
    }
    toast('Data pencukur diperbarui.');
  } else {
    const newId = Math.max(...daftarPencukur.map((x) => x.id), 0) + 1;
    daftarPencukur.push({ id: newId, name, desc, online, userId: null, color: '#5b4a36', emoji: '✂️', schedule });
    toast('Pencukur baru ditambahkan.');
  }
  simpanData();
  closeModal();
  renderDashboard();
}
function deleteBarber(id) {
  const b = getBarber(id);
  if (!b) return;
  if (!confirm('Yakin ingin menghapus data pencukur ini?')) return;
  if (b.userId === penggunaAktif.id) return toast('Tidak dapat menghapus data pencukur yang sedang Anda gunakan.');
  if (daftarPemesanan.some((x) => x.barberId === id)) return toast('Pencukur masih memiliki riwayat booking.');
  doDeleteBarber(id);
}
function doDeleteBarber(id) {
  const idx = daftarPencukur.findIndex((b) => b.id === id);
  if (idx === -1) return;
  const b = daftarPencukur[idx];
  if (b.userId) {
    const uIdx = daftarPengguna.findIndex((u) => u.id === b.userId);
    if (uIdx >= 0) daftarPengguna.splice(uIdx, 1);
    daftarNotifikasi = daftarNotifikasi.filter((n) => n.userId !== b.userId);
  }
  daftarPencukur.splice(idx, 1);
  simpanData();
  closeModal();
  toast(`${b.name} berhasil dihapus.`);
  renderDashboard();
}

const halamanAktif = document.body.dataset.halaman || 'home';
function mulaiHalaman() {
  pasangKerangka(halamanAktif);
  tampilkanFlash();
  if (halamanAktif === 'dashboard') {
    if (!penggunaAktif) {
      location.replace('login.html');
    } else {
      renderDashboard();
    }
  } else if (halamanAktif === 'booking') {
    if (!penggunaAktif) {
      location.replace('login.html');
    } else if (penggunaAktif.role !== 'customer') {
      toast('Hanya akun pelanggan yang dapat memesan slot.');
      setTimeout(() => showPage('dashboard'), 1200);
    } else {
      initBookingForm();
    }
  } else if (halamanAktif === 'home') {
    renderHome();
  } else if (halamanAktif === 'services') {
    renderServices();
  } else if (halamanAktif === 'gallery') {
    renderGallery();
  } else if (halamanAktif === 'schedule') {
    renderSchedule();
  } else if (halamanAktif === 'notifications') {
    renderNotifications();
  }
}
muatDataJSON().then(function () {
  if (!dataSiap) {
    document.body.innerHTML = '<div style="max-width:680px;margin:80px auto;padding:24px;font-family:sans-serif;line-height:1.6"><b>Data gagal dimuat.</b><br>Pastikan file <code>data/als-data.js</code> ada. Jika JSON baru diubah, jalankan <code>node data/buat-bundle.js</code>.</div>';
    return;
  }
  mulaiHalaman();
});
