'use client';

import { useState } from 'react';
import { Search, Package } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { formatRupiah } from '@/lib/format';

interface Produk {
  id: string;
  nama: string;
  harga: number;
  stok: number;
  gambarUrl?: string | null;
  kategoriId?: string | null;
}

interface Kategori {
  id: string;
  nama: string;
}

// Data dummy untuk tampilan
const kategoriDummy: Kategori[] = [
  { id: 'semua', nama: 'Semua' },
  { id: 'makanan', nama: 'Makanan' },
  { id: 'minuman', nama: 'Minuman' },
  { id: 'snack', nama: 'Snack' },
  { id: 'lainnya', nama: 'Lainnya' },
];

const produkDummy: Produk[] = [
  { id: '1', nama: 'Nasi Goreng Spesial', harga: 25000, stok: 50, kategoriId: 'makanan' },
  { id: '2', nama: 'Es Teh Manis', harga: 5000, stok: 100, kategoriId: 'minuman' },
  { id: '3', nama: 'Mie Ayam Bakso', harga: 20000, stok: 30, kategoriId: 'makanan' },
  { id: '4', nama: 'Kopi Susu', harga: 15000, stok: 80, kategoriId: 'minuman' },
  { id: '5', nama: 'Keripik Singkong', harga: 10000, stok: 45, kategoriId: 'snack' },
  { id: '6', nama: 'Ayam Geprek', harga: 18000, stok: 25, kategoriId: 'makanan' },
  { id: '7', nama: 'Jus Jeruk', harga: 12000, stok: 60, kategoriId: 'minuman' },
  { id: '8', nama: 'Roti Bakar Coklat', harga: 15000, stok: 20, kategoriId: 'snack' },
];

interface ProductGridProps {
  onTambahKeKeranjang: (produk: { id: string; nama: string; harga: number; gambarUrl?: string | null }) => void;
  isLoading?: boolean;
}

export function ProductGrid({ onTambahKeKeranjang, isLoading }: ProductGridProps) {
  const [cari, setCari] = useState('');
  const [kategoriAktif, setKategoriAktif] = useState('semua');

  const produkFiltered = produkDummy.filter((p) => {
    const cocokCari = p.nama.toLowerCase().includes(cari.toLowerCase());
    const cocokKategori = kategoriAktif === 'semua' || p.kategoriId === kategoriAktif;
    return cocokCari && cocokKategori;
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-36 w-full rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col space-y-3">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <Input
          placeholder="Cari produk atau scan barcode..."
          value={cari}
          onChange={(e) => setCari(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Category Tabs */}
      <Tabs value={kategoriAktif} onValueChange={setKategoriAktif}>
        <TabsList className="w-full justify-start overflow-x-auto">
          {kategoriDummy.map((kat) => (
            <TabsTrigger key={kat.id} value={kat.id} className="text-xs">
              {kat.nama}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Product Grid */}
      <div className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {produkFiltered.map((produk) => (
            <button
              key={produk.id}
              onClick={() => onTambahKeKeranjang(produk)}
              className="flex flex-col items-center rounded-lg border bg-card p-3 text-center shadow-sm transition-all hover:border-primary hover:shadow-md active:scale-95"
            >
              <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-lg bg-secondary">
                <Package className="h-8 w-8 text-muted" />
              </div>
              <p className="line-clamp-2 text-xs font-medium">{produk.nama}</p>
              <p className="mt-1 text-sm font-bold text-primary">
                {formatRupiah(produk.harga)}
              </p>
              <p className="text-[10px] text-muted">Stok: {produk.stok}</p>
            </button>
          ))}
        </div>

        {produkFiltered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-muted">
            <Package className="h-12 w-12 mb-2" />
            <p className="text-sm">Produk tidak ditemukan</p>
          </div>
        )}
      </div>
    </div>
  );
}
