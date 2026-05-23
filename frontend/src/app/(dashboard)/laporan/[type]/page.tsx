'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatRupiah } from '@/lib/format';

const judulLaporan: Record<string, string> = {
  'ringkasan-penjualan': 'Ringkasan Penjualan',
  'penjualan-per-produk': 'Penjualan per Produk',
  'penjualan-per-kategori': 'Penjualan per Kategori',
  'penjualan-per-kasir': 'Penjualan per Kasir',
  'metode-pembayaran': 'Metode Pembayaran',
  'stok-rendah': 'Stok Rendah',
};

const dataDummy = [
  { nama: 'Nasi Goreng Spesial', jumlah: 120, pendapatan: 3000000 },
  { nama: 'Kopi Susu', jumlah: 95, pendapatan: 1425000 },
  { nama: 'Es Teh Manis', jumlah: 200, pendapatan: 1000000 },
  { nama: 'Mie Ayam Bakso', jumlah: 65, pendapatan: 1300000 },
  { nama: 'Ayam Geprek', jumlah: 80, pendapatan: 1440000 },
  { nama: 'Jus Jeruk', jumlah: 45, pendapatan: 540000 },
  { nama: 'Roti Bakar Coklat', jumlah: 55, pendapatan: 825000 },
];

export default function DetailLaporanPage({ params }: { params: { type: string } }) {
  const judul = judulLaporan[params.type] || 'Laporan';

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Link href="/laporan">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">{judul}</h1>
          <p className="text-sm text-muted">Periode: 1 Mei 2024 - 23 Mei 2024</p>
        </div>
      </div>

      {/* Chart Placeholder */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Grafik</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-48 items-end gap-2">
            {dataDummy.map((item, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1">
                <div
                  className="w-full rounded-t-md bg-gradient-to-t from-primary to-primary/60"
                  style={{ height: `${(item.pendapatan / 3000000) * 100}%` }}
                />
                <span className="text-[8px] text-muted text-center line-clamp-1">
                  {item.nama.split(' ')[0]}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Detail Data</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>No</TableHead>
                <TableHead>Nama</TableHead>
                <TableHead className="text-right">Jumlah</TableHead>
                <TableHead className="text-right">Pendapatan</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dataDummy.map((item, i) => (
                <TableRow key={i}>
                  <TableCell>{i + 1}</TableCell>
                  <TableCell className="font-medium">{item.nama}</TableCell>
                  <TableCell className="text-right">{item.jumlah}</TableCell>
                  <TableCell className="text-right">{formatRupiah(item.pendapatan)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button variant="outline">Ekspor Data</Button>
      </div>
    </div>
  );
}
