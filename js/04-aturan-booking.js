function validateBookingServices(list) {
  if (!list.length) return 'Pilih minimal satu layanan.';
  if (list.length > 3) return 'Maksimal 3 layanan dalam satu booking.';
  if (new Set(list.map((s) => s.id)).size !== list.length) return 'Layanan yang sama tidak boleh dipilih lebih dari sekali.';
  if (list.some((s) => !s.active)) return 'Ada layanan yang sedang tidak aktif.';

  const packages = list.filter((s) => s.category === 'Paket');
  if (packages.length > 1) return 'Hanya satu paket yang boleh dipilih dalam satu booking.';
  if (packages.length && list.some((s) => s.category === 'Cukur & Perawatan')) {
    return 'Paket tidak bisa digabung dengan layanan Cukur & Perawatan.';
  }
  if (list.filter((s) => s.category === 'Warna & Styling Rambut').length > 1) {
    return 'Hanya satu layanan dari kategori Warna & Styling Rambut yang boleh dipilih.';
  }
  const ids = list.map((s) => s.id);
  if (ids.includes('L01') && (ids.includes('L05') || ids.includes('L08'))) {
    return 'Perming atau Smoothing sudah termasuk cukur gratis, jadi Cukur Saja tidak perlu dipilih.';
  }
  if (ids.includes('L13') && ids.includes('L14')) {
    return 'Keramas + Styling sudah termasuk keramas, jadi Keramas tidak perlu dipilih.';
  }
  return null;
}
