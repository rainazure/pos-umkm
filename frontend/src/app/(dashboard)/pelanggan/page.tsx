'use client';

import { useState } from 'react';
import { Plus, Search, Edit, Trash2, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { formatRupiah } from '@/lib/format';

const pelangganDummy = [
  { id: '1', nama: 'Budi Santoso', telepon: '081234567890', email: 'budi@email.com', totalPembelian: 1250000 },
  { id: '2', nama: 'Siti Rahayu', telepon: '081234567891', email: 'siti@email.com', totalPembelian: 890000 },
  { id: '3', nama: 'Ahmad Wijaya', telepon: '081234567892', email: 'ahmad@email.com', totalPembelian: 2100000 },
  { id: '4', nama: 'Dewi Lestari', telepon: '081234567893', email: 'dewi@email.com', totalPembelian: 450000 },
  { id: '5', nama: 'Joko Prasetyo', telepon: '081234567894', email: 'joko@email.com', totalPembelian: 3200000 },
];

export default function PelangganPage() {
  const [cari, setCari] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const filtered = pelangganDummy.filter(
    (p) => p.nama.toLowerCase().includes(cari.toLowerCase()) || p.telepon.includes(cari),
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Pelanggan</h1>
          <p className="text-sm text-muted">Kelola data pelanggan</p>
        </div>
        <Button className="gap-1" onClick={() => { setEditId(null); setDialogOpen(true); }}>
          <Plus className="h-4 w-4" />
          Tambah Pelanggan
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              placeholder="Cari nama atau telepon..."
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama</TableHead>
                <TableHead>Telepon</TableHead>
                <TableHead>Email</TableHead>
                <TableHead className="text-right">Total Pembelian</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((pelanggan) => (
                <TableRow key={pelanggan.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                        <User className="h-4 w-4 text-primary" />
                      </div>
                      <span className="font-medium">{pelanggan.nama}</span>
                    </div>
                  </TableCell>
                  <TableCell>{pelanggan.telepon}</TableCell>
                  <TableCell className="text-muted">{pelanggan.email}</TableCell>
                  <TableCell className="text-right font-medium">
                    {formatRupiah(pelanggan.totalPembelian)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => { setEditId(pelanggan.id); setDialogOpen(true); }}
                      >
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

      {/* Dialog Tambah/Edit Pelanggan */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{editId ? 'Edit Pelanggan' : 'Tambah Pelanggan'}</DialogTitle>
            <DialogDescription>
              {editId ? 'Ubah data pelanggan' : 'Masukkan data pelanggan baru'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="nama">Nama *</Label>
              <Input id="nama" placeholder="Nama lengkap" className="mt-1" />
            </div>
            <div>
              <Label htmlFor="telepon">Telepon *</Label>
              <Input id="telepon" placeholder="08xxxxxxxxxx" className="mt-1" />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="email@contoh.com" className="mt-1" />
            </div>
            <div>
              <Label htmlFor="alamat">Alamat</Label>
              <Input id="alamat" placeholder="Alamat pelanggan" className="mt-1" />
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
