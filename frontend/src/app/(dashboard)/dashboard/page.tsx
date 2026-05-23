'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { DollarSign, ShoppingCart, Package, TrendingUp } from 'lucide-react';
import { formatRupiah } from '@/lib/format';

const ringkasanData = [
  {
    label: 'Penjualan Hari Ini',
    nilai: 'Rp 2.450.000',
    ikon: DollarSign,
    warna: 'text-primary',
    bgWarna: 'bg-primary/10',
  },
  {
    label: 'Transaksi Hari Ini',
    nilai: '34',
    ikon: ShoppingCart,
    warna: 'text-accent',
    bgWarna: 'bg-accent/10',
  },
  {
    label: 'Produk Terjual',
    nilai: '87',
    ikon: Package,
    warna: 'text-warning',
    bgWarna: 'bg-warning/10',
  },
  {
    label: 'Rata-rata Transaksi',
    nilai: 'Rp 72.058',
    ikon: TrendingUp,
    warna: 'text-accent',
    bgWarna: 'bg-accent/10',
  },
];

const produkTerlaris = [
  { nama: 'Nasi Goreng Spesial', terjual: 24, pendapatan: 600000 },
  { nama: 'Es Teh Manis', terjual: 45, pendapatan: 225000 },
  { nama: 'Kopi Susu', terjual: 32, pendapatan: 480000 },
  { nama: 'Mie Ayam Bakso', terjual: 18, pendapatan: 360000 },
  { nama: 'Ayam Geprek', terjual: 15, pendapatan: 270000 },
];

const transaksiTerakhir = [
  { id: 'TRX-001', waktu: '14:30', pelanggan: 'Budi S.', total: 85000, status: 'completed' },
  { id: 'TRX-002', waktu: '14:15', pelanggan: 'Umum', total: 45000, status: 'completed' },
  { id: 'TRX-003', waktu: '13:45', pelanggan: 'Siti R.', total: 120000, status: 'completed' },
  { id: 'TRX-004', waktu: '13:20', pelanggan: 'Umum', total: 25000, status: 'completed' },
  { id: 'TRX-005', waktu: '12:50', pelanggan: 'Ahmad W.', total: 67000, status: 'refunded' },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted">Ringkasan bisnis hari ini</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ringkasanData.map((item) => {
          const Icon = item.ikon;
          return (
            <Card key={item.label}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`rounded-lg p-2 ${item.bgWarna}`}>
                    <Icon className={`h-5 w-5 ${item.warna}`} />
                  </div>
                  <div>
                    <p className="text-xs text-muted">{item.label}</p>
                    <p className="text-lg font-bold">{item.nilai}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Chart Placeholder */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Penjualan Minggu Ini</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-48 items-end gap-2">
            {[65, 40, 80, 55, 90, 70, 85].map((h, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1">
                <div
                  className="w-full rounded-t-md bg-gradient-to-t from-primary to-primary/60"
                  style={{ height: `${h}%` }}
                />
                <span className="text-[10px] text-muted">
                  {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'][i]}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Produk Terlaris */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Produk Terlaris</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {produkTerlaris.map((produk, i) => (
                <div key={produk.nama} className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary text-xs font-bold">
                    {i + 1}
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{produk.nama}</p>
                    <p className="text-xs text-muted">{produk.terjual} terjual</p>
                  </div>
                  <p className="text-sm font-medium">{formatRupiah(produk.pendapatan)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Transaksi Terakhir */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Transaksi Terakhir</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>No</TableHead>
                  <TableHead>Waktu</TableHead>
                  <TableHead>Pelanggan</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transaksiTerakhir.map((trx) => (
                  <TableRow key={trx.id}>
                    <TableCell className="text-xs">{trx.id}</TableCell>
                    <TableCell className="text-xs">{trx.waktu}</TableCell>
                    <TableCell className="text-xs">{trx.pelanggan}</TableCell>
                    <TableCell className="text-right text-xs">
                      <div className="flex items-center justify-end gap-1">
                        {formatRupiah(trx.total)}
                        {trx.status === 'refunded' && (
                          <Badge variant="destructive" className="text-[10px]">Refund</Badge>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
