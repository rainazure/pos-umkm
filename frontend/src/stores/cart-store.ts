import { create } from 'zustand';

export interface ItemKeranjang {
  produkId: string;
  nama: string;
  harga: number;
  jumlah: number;
  diskon: number;
  gambarUrl?: string | null;
}

export interface PesananTertahan {
  id: string;
  items: ItemKeranjang[];
  pelangganId: string | null;
  pelangganNama: string | null;
  catatan: string;
  waktu: string;
}

interface CartState {
  items: ItemKeranjang[];
  pelangganId: string | null;
  pelangganNama: string | null;
  catatan: string;
  diskonGlobal: number;
  pajakPersen: number;
  pesananTertahan: PesananTertahan[];

  // Actions
  tambahItem: (produk: { id: string; nama: string; harga: number; gambarUrl?: string | null }) => void;
  hapusItem: (produkId: string) => void;
  updateJumlah: (produkId: string, jumlah: number) => void;
  setDiskonItem: (produkId: string, diskon: number) => void;
  setDiskonGlobal: (diskon: number) => void;
  setPajak: (persen: number) => void;
  setPelanggan: (id: string | null, nama: string | null) => void;
  setCatatan: (catatan: string) => void;
  bersihkanKeranjang: () => void;
  tahanPesanan: () => void;
  panggilPesanan: (id: string) => void;
  hapusPesananTertahan: (id: string) => void;

  // Computed
  hitungSubtotal: () => number;
  hitungDiskon: () => number;
  hitungPajak: () => number;
  hitungTotal: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  pelangganId: null,
  pelangganNama: null,
  catatan: '',
  diskonGlobal: 0,
  pajakPersen: 11, // PPN 11%
  pesananTertahan: [],

  tambahItem: (produk) => {
    set((state) => {
      const existing = state.items.find((i) => i.produkId === produk.id);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.produkId === produk.id ? { ...i, jumlah: i.jumlah + 1 } : i,
          ),
        };
      }
      return {
        items: [
          ...state.items,
          {
            produkId: produk.id,
            nama: produk.nama,
            harga: produk.harga,
            jumlah: 1,
            diskon: 0,
            gambarUrl: produk.gambarUrl,
          },
        ],
      };
    });
  },

  hapusItem: (produkId) => {
    set((state) => ({
      items: state.items.filter((i) => i.produkId !== produkId),
    }));
  },

  updateJumlah: (produkId, jumlah) => {
    if (jumlah <= 0) {
      get().hapusItem(produkId);
      return;
    }
    set((state) => ({
      items: state.items.map((i) =>
        i.produkId === produkId ? { ...i, jumlah } : i,
      ),
    }));
  },

  setDiskonItem: (produkId, diskon) => {
    set((state) => ({
      items: state.items.map((i) =>
        i.produkId === produkId ? { ...i, diskon } : i,
      ),
    }));
  },

  setDiskonGlobal: (diskon) => set({ diskonGlobal: diskon }),
  setPajak: (persen) => set({ pajakPersen: persen }),
  setPelanggan: (id, nama) => set({ pelangganId: id, pelangganNama: nama }),
  setCatatan: (catatan) => set({ catatan }),

  bersihkanKeranjang: () =>
    set({
      items: [],
      pelangganId: null,
      pelangganNama: null,
      catatan: '',
      diskonGlobal: 0,
    }),

  tahanPesanan: () => {
    const state = get();
    if (state.items.length === 0) return;

    const pesanan: PesananTertahan = {
      id: Date.now().toString(),
      items: [...state.items],
      pelangganId: state.pelangganId,
      pelangganNama: state.pelangganNama,
      catatan: state.catatan,
      waktu: new Date().toISOString(),
    };

    set((s) => ({
      pesananTertahan: [...s.pesananTertahan, pesanan],
      items: [],
      pelangganId: null,
      pelangganNama: null,
      catatan: '',
      diskonGlobal: 0,
    }));
  },

  panggilPesanan: (id) => {
    const state = get();
    const pesanan = state.pesananTertahan.find((p) => p.id === id);
    if (!pesanan) return;

    // Tahan pesanan saat ini jika ada
    if (state.items.length > 0) {
      state.tahanPesanan();
    }

    set((s) => ({
      items: pesanan.items,
      pelangganId: pesanan.pelangganId,
      pelangganNama: pesanan.pelangganNama,
      catatan: pesanan.catatan,
      pesananTertahan: s.pesananTertahan.filter((p) => p.id !== id),
    }));
  },

  hapusPesananTertahan: (id) => {
    set((s) => ({
      pesananTertahan: s.pesananTertahan.filter((p) => p.id !== id),
    }));
  },

  hitungSubtotal: () => {
    return get().items.reduce((total, item) => {
      const hargaSetelahDiskon = item.harga - item.diskon;
      return total + hargaSetelahDiskon * item.jumlah;
    }, 0);
  },

  hitungDiskon: () => {
    return get().diskonGlobal;
  },

  hitungPajak: () => {
    const state = get();
    const subtotal = state.hitungSubtotal();
    const setelahDiskon = subtotal - state.diskonGlobal;
    return Math.round((setelahDiskon * state.pajakPersen) / 100);
  },

  hitungTotal: () => {
    const state = get();
    const subtotal = state.hitungSubtotal();
    const pajak = state.hitungPajak();
    return subtotal - state.diskonGlobal + pajak;
  },
}));
