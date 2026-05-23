'use client';

import Link from 'next/link';
import {
  BarChart3,
  Package,
  FolderTree,
  Users,
  CreditCard,
  AlertTriangle,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatRupiah } from '@/lib/format';

const laporanItems = [
  { id: 'ringkasan-penjualan', label: 'Ringkasan Penjualan', ikon: BarChart3, warna: 'text-primary', bgWarna: 'bg-primary/10' },
  { id: 'penjualan-per-produk', label: 'Penjualan per Produk', ikon: Package, warna: 'text-accent', bgWarna: 'bg-accent/10' },
  { id: 'penjualan-per-kategori', label: 'Penjualan per Kategori', ikon: FolderTree, warna: 'text-warning', bgWarna: 'bg-warning/10' },
  { id: 'penjualan-per-kasir', label: 'Penjualan per Kasir', ikon: Users, warna: 'text-primary', bgWarna: 'bg-primary/10' },
  { id: 'metode-pembayaran', label: 'Metode Pembayaran', ikon: CreditCard, warna: 'text-accent', bgWarna: 'bg-accent/10' },
  { id: 'stok-rendah', label: 'Stok Rendah', ikon: AlertTriangle, warna: 'text-danger', bgWarna: 'bg-danger/10' },
];

const ringkasanPenjualan = {
  totalPenjualan: 15750000,
  totalTransaksi: 245,
  rataRata: 64285,
  produkTerjual: 580,
};

export default function LaporanPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Laporan</h1>
        <p className="text-sm text-muted">Analisis performa bisnis Anda</p>
      </div>

      {/* Date Range */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <Label>Dari Tanggal</Label>
              <Input type="date" className="mt-1" defaultValue="2024-05-01" />
            </div>
            <div className="flex-1">
              <Label>Sampai Tanggal</Label>
              <Input type="date" className="mt-1" defaultValue="2024-05-23" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted">Total Penjualan</p>
            <p className="text-lg font-bold text-primary">{formatRupiah(ringkasanPenjualan.totalPenjualan)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted">Total Transaksi</p>
            <p className="text-lg font-bold">{ringkasanPenjualan.totalTransaksi}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted">Rata-rata Transaksi</p>
            <p className="text-lg font-bold">{formatRupiah(ringkasanPenjualan.rataRata)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted">Produk Terjual</p>
            <p className="text-lg font-bold">{ringkasanPenjualan.produkTerjual}</p>
          </CardContent>
        </Card>
      </div>

      {/* Report Links */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {laporanItems.map((item) => {
          const Icon = item.ikon;
          return (
            <Link key={item.id} href={`/laporan/${item.id}`}>
              <Card className="cursor-pointer transition-all hover:border-primary hover:shadow-md">
                <CardContent className="flex items-center gap-3 p-4">
                  <div className={`rounded-lg p-2 ${item.bgWarna}`}>
                    <Icon className={`h-5 w-5 ${item.warna}`} />
                  </div>
                  <span className="text-sm font-medium">{item.label}</span>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
