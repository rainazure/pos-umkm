'use client';

import { Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatRupiah, formatTanggal } from '@/lib/format';

const paketSaatIni = {
  nama: 'Basic',
  hargaBulanan: 99000,
  berakhir: '2024-06-23',
};

const daftarPaket = [
  {
    id: 'free',
    nama: 'Free',
    harga: 0,
    fitur: ['1 Outlet', '1 User', '50 Produk', 'Laporan Dasar', 'Support Email'],
    tidakTersedia: ['Multi Outlet', 'WhatsApp', 'QRIS', 'API Access'],
  },
  {
    id: 'basic',
    nama: 'Basic',
    harga: 99000,
    fitur: ['1 Outlet', '3 User', '500 Produk', 'Laporan Lengkap', 'WhatsApp Notif', 'Support Prioritas'],
    tidakTersedia: ['Multi Outlet', 'QRIS', 'API Access'],
    populer: true,
  },
  {
    id: 'pro',
    nama: 'Pro',
    harga: 249000,
    fitur: ['3 Outlet', '10 User', 'Produk Unlimited', 'Laporan Lengkap', 'WhatsApp Notif', 'QRIS', 'Support 24/7'],
    tidakTersedia: ['API Access'],
  },
  {
    id: 'business',
    nama: 'Business',
    harga: 499000,
    fitur: ['10 Outlet', '25 User', 'Produk Unlimited', 'Semua Fitur', 'QRIS', 'API Access', 'Dedicated Support'],
    tidakTersedia: [],
  },
  {
    id: 'enterprise',
    nama: 'Enterprise',
    harga: 0,
    fitur: ['Unlimited Outlet', 'Unlimited User', 'Produk Unlimited', 'Semua Fitur', 'Custom Integration', 'SLA 99.9%', 'Account Manager'],
    tidakTersedia: [],
    custom: true,
  },
];

const riwayatPembayaran = [
  { id: '1', tanggal: '2024-05-23', paket: 'Basic', jumlah: 99000, status: 'Berhasil' },
  { id: '2', tanggal: '2024-04-23', paket: 'Basic', jumlah: 99000, status: 'Berhasil' },
  { id: '3', tanggal: '2024-03-23', paket: 'Basic', jumlah: 99000, status: 'Berhasil' },
];

export default function LanggananPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Langganan</h1>
        <p className="text-sm text-muted">Kelola paket langganan Anda</p>
      </div>

      {/* Current Plan */}
      <Card className="border-primary">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted">Paket Saat Ini</p>
              <div className="flex items-center gap-2">
                <p className="text-xl font-bold">{paketSaatIni.nama}</p>
                <Badge>Aktif</Badge>
              </div>
              <p className="text-sm text-muted">
                Berakhir: {formatTanggal(paketSaatIni.berakhir)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-primary">
                {formatRupiah(paketSaatIni.hargaBulanan)}
              </p>
              <p className="text-xs text-muted">/bulan</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Plan Comparison */}
      <div>
        <h2 className="text-lg font-bold mb-3">Pilih Paket</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {daftarPaket.map((paket) => (
            <Card
              key={paket.id}
              className={`relative ${paket.populer ? 'border-primary shadow-md' : ''}`}
            >
              {paket.populer && (
                <div className="absolute -top-2.5 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary">Populer</Badge>
                </div>
              )}
              <CardHeader className="pb-2 pt-4">
                <CardTitle className="text-center text-base">{paket.nama}</CardTitle>
                <div className="text-center">
                  {paket.custom ? (
                    <p className="text-lg font-bold">Hubungi Kami</p>
                  ) : (
                    <>
                      <p className="text-2xl font-bold">
                        {paket.harga === 0 ? 'Gratis' : formatRupiah(paket.harga)}
                      </p>
                      {paket.harga > 0 && <p className="text-xs text-muted">/bulan</p>}
                    </>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                {paket.fitur.map((f) => (
                  <div key={f} className="flex items-center gap-1">
                    <Check className="h-3 w-3 text-accent" />
                    <span>{f}</span>
                  </div>
                ))}
                {paket.tidakTersedia.map((f) => (
                  <div key={f} className="flex items-center gap-1 text-muted">
                    <X className="h-3 w-3" />
                    <span>{f}</span>
                  </div>
                ))}
                <Button
                  className="w-full mt-3"
                  size="sm"
                  variant={paket.id === 'basic' ? 'outline' : 'default'}
                  disabled={paket.id === 'basic'}
                >
                  {paket.id === 'basic' ? 'Paket Anda' : paket.custom ? 'Hubungi' : 'Upgrade'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Billing History */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Riwayat Pembayaran</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tanggal</TableHead>
                <TableHead>Paket</TableHead>
                <TableHead className="text-right">Jumlah</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {riwayatPembayaran.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{formatTanggal(item.tanggal)}</TableCell>
                  <TableCell>{item.paket}</TableCell>
                  <TableCell className="text-right">{formatRupiah(item.jumlah)}</TableCell>
                  <TableCell>
                    <Badge variant="default">{item.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
