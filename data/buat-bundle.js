const fs = require('fs');
const path = require('path');

const folder = __dirname;
const baca = (nama) => JSON.parse(fs.readFileSync(path.join(folder, nama), 'utf8'));
const pengaturan = baca('pengaturan.json');

const gabungan = {
  versi: pengaturan.versi,
  penghitungId: pengaturan.penghitungId,
  kategoriLayanan: baca('kategori-layanan.json'),
  pengguna: baca('pengguna.json'),
  pencukur: baca('pencukur.json'),
  layanan: baca('layanan.json'),
  liburKhusus: baca('libur-khusus.json'),
  pemesanan: baca('pemesanan.json'),
  notifikasi: baca('notifikasi.json'),
  foto: baca('foto.json')
};

fs.writeFileSync(
  path.join(folder, 'als-data.js'),
  'window.DATA_ALS = ' + JSON.stringify(gabungan, null, 2) + ';\n',
  'utf8'
);

console.log('als-data.js diperbarui dari 9 file JSON');
