'use client';

import { useCartStore } from '@/stores/cart-store';

export function useCart() {
  const store = useCartStore();

  return {
    items: store.items,
    pelangganId: store.pelangganId,
    pelangganNama: store.pelangganNama,
    catatan: store.catatan,
    diskonGlobal: store.diskonGlobal,
    pajakPersen: store.pajakPersen,
    pesananTertahan: store.pesananTertahan,

    tambahItem: store.tambahItem,
    hapusItem: store.hapusItem,
    updateJumlah: store.updateJumlah,
    setDiskonItem: store.setDiskonItem,
    setDiskonGlobal: store.setDiskonGlobal,
    setPajak: store.setPajak,
    setPelanggan: store.setPelanggan,
    setCatatan: store.setCatatan,
    bersihkanKeranjang: store.bersihkanKeranjang,
    tahanPesanan: store.tahanPesanan,
    panggilPesanan: store.panggilPesanan,
    hapusPesananTertahan: store.hapusPesananTertahan,

    subtotal: store.hitungSubtotal(),
    diskon: store.hitungDiskon(),
    pajak: store.hitungPajak(),
    total: store.hitungTotal(),
    jumlahItem: store.items.reduce((sum, i) => sum + i.jumlah, 0),
  };
}
