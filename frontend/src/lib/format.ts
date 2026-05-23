/**
 * Format angka ke format Rupiah Indonesia
 * @example formatRupiah(15000) => "Rp 15.000"
 */
export function formatRupiah(jumlah: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(jumlah);
}

/**
 * Format tanggal ke format Indonesia
 * @example formatTanggal("2024-05-23") => "23 Mei 2024"
 */
export function formatTanggal(tanggal: string | Date): string {
  const date = typeof tanggal === 'string' ? new Date(tanggal) : tanggal;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/**
 * Format waktu ke format HH:mm
 * @example formatWaktu("2024-05-23T14:30:00") => "14:30"
 */
export function formatWaktu(tanggal: string | Date): string {
  const date = typeof tanggal === 'string' ? new Date(tanggal) : tanggal;
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

/**
 * Format angka biasa (bukan currency)
 * @example formatAngka(1500) => "1.500"
 */
export function formatAngka(angka: number): string {
  return new Intl.NumberFormat('id-ID').format(angka);
}
