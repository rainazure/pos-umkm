'use client';

import { useState } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatRupiah } from '@/lib/format';

const paketDummy = [
  { id: '1', nama: 'Free', hargaBulanan: 0, hargaTahunan: 0, maxOutlet: 1, maxUser: 1, maxProduk: 50, aktif: true },
  { id: '2', nama: 'Basic', hargaBulanan: 99000, hargaTahunan: 999000, maxOutlet: 1, maxUser: 3, maxProduk: 500, aktif: true },
  { id: '3', nama: 'Pro', hargaBulanan: 249000, hargaTahunan: 2499000, maxOutlet: 3, maxUser: 10, maxProduk: -1, aktif: true },
  { id: '4', nama: 'Business', hargaBulanan: 499000, hargaTahunan: 4999000, maxOutlet: 10, maxUser: 25, maxProduk: -1, aktif: true },
  { id: '5', nama: 'Enterprise', hargaBulanan: 0, hargaTahunan: 0, maxOutlet: -1, maxUser: -1, maxProduk: -1, aktif: true },
];

export default function AdminPlansPage() {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Paket Langganan</h1>
          <p className="text-sm text-muted">Kelola paket dan fitur</p>
        </div>
        <Button className="gap-1" onClick={() => setDialogOpen(true)}>
          <Plus className="h-4 w-4" />
          Tambah Paket
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama Paket</TableHead>
                <TableHead className="text-right">Harga/Bulan</TableHead>
                <TableHead className="text-right">Harga/Tahun</TableHead>
                <TableHead className="text-right">Max Outlet</TableHead>
                <TableHead className="text-right">Max User</TableHead>
                <TableHead className="text-right">Max Produk</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paketDummy.map((paket) => (
                <TableRow key={paket.id}>
                  <TableCell className="font-medium">{paket.nama}</TableCell>
                  <TableCell className="text-right">
                    {paket.hargaBulanan > 0 ? formatRupiah(paket.hargaBulanan) : 'Custom'}
                  </TableCell>
                  <TableCell className="text-right">
                    {paket.hargaTahunan > 0 ? formatRupiah(paket.hargaTahunan) : 'Custom'}
                  </TableCell>
                  <TableCell className="text-right">
                    {paket.maxOutlet === -1 ? 'Unlimited' : paket.maxOutlet}
                  </TableCell>
                  <TableCell className="text-right">
                    {paket.maxUser === -1 ? 'Unlimited' : paket.maxUser}
                  </TableCell>
                  <TableCell className="text-right">
                    {paket.maxProduk === -1 ? 'Unlimited' : paket.maxProduk}
                  </TableCell>
                  <TableCell>
                    <Badge variant={paket.aktif ? 'default' : 'secondary'}>
                      {paket.aktif ? 'Aktif' : 'Nonaktif'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-danger">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Feature Flags */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Feature Flags</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { nama: 'multi_outlet', label: 'Multi Outlet', paket: 'Pro+' },
              { nama: 'whatsapp', label: 'WhatsApp Notifikasi', paket: 'Basic+' },
              { nama: 'qris', label: 'Pembayaran QRIS', paket: 'Pro+' },
              { nama: 'api_access', label: 'API Access', paket: 'Business+' },
              { nama: 'custom_domain', label: 'Custom Domain', paket: 'Enterprise' },
              { nama: 'laporan_lanjut', label: 'Laporan Lanjutan', paket: 'Basic+' },
            ].map((flag) => (
              <div key={flag.nama} className="flex items-center justify-between rounded-lg border p-3">
                <div>
                  <p className="text-sm font-medium">{flag.label}</p>
                  <p className="text-xs text-muted">Tersedia di: {flag.paket}</p>
                </div>
                <Switch defaultChecked />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Dialog Tambah */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Tambah Paket</DialogTitle>
            <DialogDescription>Buat paket langganan baru</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="nama">Nama Paket *</Label>
              <Input id="nama" placeholder="Nama paket" className="mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="hargaBulanan">Harga/Bulan (Rp)</Label>
                <Input id="hargaBulanan" type="number" placeholder="0" className="mt-1" />
              </div>
              <div>
                <Label htmlFor="hargaTahunan">Harga/Tahun (Rp)</Label>
                <Input id="hargaTahunan" type="number" placeholder="0" className="mt-1" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label htmlFor="maxOutlet">Max Outlet</Label>
                <Input id="maxOutlet" type="number" placeholder="1" className="mt-1" />
              </div>
              <div>
                <Label htmlFor="maxUser">Max User</Label>
                <Input id="maxUser" type="number" placeholder="1" className="mt-1" />
              </div>
              <div>
                <Label htmlFor="maxProduk">Max Produk</Label>
                <Input id="maxProduk" type="number" placeholder="50" className="mt-1" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
            <Button onClick={() => setDialogOpen(false)}>Simpan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
