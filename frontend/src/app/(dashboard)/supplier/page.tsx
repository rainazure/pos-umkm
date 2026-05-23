'use client';

import { useState } from 'react';
import { Plus, Search, Edit, Trash2, Building2 } from 'lucide-react';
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

const supplierDummy = [
  { id: '1', nama: 'PT Sumber Makmur', kontak: 'Pak Hadi', telepon: '021-5551234', email: 'hadi@sumbermakmur.com' },
  { id: '2', nama: 'CV Jaya Abadi', kontak: 'Bu Ani', telepon: '021-5552345', email: 'ani@jayaabadi.com' },
  { id: '3', nama: 'UD Berkah Sentosa', kontak: 'Pak Rudi', telepon: '021-5553456', email: 'rudi@berkah.com' },
  { id: '4', nama: 'PT Nusantara Foods', kontak: 'Bu Maya', telepon: '021-5554567', email: 'maya@nusafoods.com' },
];

export default function SupplierPage() {
  const [cari, setCari] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const filtered = supplierDummy.filter(
    (s) => s.nama.toLowerCase().includes(cari.toLowerCase()) || s.kontak.toLowerCase().includes(cari.toLowerCase()),
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Supplier</h1>
          <p className="text-sm text-muted">Kelola data supplier</p>
        </div>
        <Button className="gap-1" onClick={() => { setEditId(null); setDialogOpen(true); }}>
          <Plus className="h-4 w-4" />
          Tambah Supplier
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              placeholder="Cari nama atau kontak..."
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
                <TableHead>Kontak</TableHead>
                <TableHead>Telepon</TableHead>
                <TableHead>Email</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((supplier) => (
                <TableRow key={supplier.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/10">
                        <Building2 className="h-4 w-4 text-accent" />
                      </div>
                      <span className="font-medium">{supplier.nama}</span>
                    </div>
                  </TableCell>
                  <TableCell>{supplier.kontak}</TableCell>
                  <TableCell>{supplier.telepon}</TableCell>
                  <TableCell className="text-muted">{supplier.email}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => { setEditId(supplier.id); setDialogOpen(true); }}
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

      {/* Dialog Tambah/Edit */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{editId ? 'Edit Supplier' : 'Tambah Supplier'}</DialogTitle>
            <DialogDescription>
              {editId ? 'Ubah data supplier' : 'Masukkan data supplier baru'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="nama">Nama Perusahaan *</Label>
              <Input id="nama" placeholder="PT/CV/UD..." className="mt-1" />
            </div>
            <div>
              <Label htmlFor="kontak">Nama Kontak</Label>
              <Input id="kontak" placeholder="Nama kontak person" className="mt-1" />
            </div>
            <div>
              <Label htmlFor="telepon">Telepon *</Label>
              <Input id="telepon" placeholder="021-xxxxxxx" className="mt-1" />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="email@perusahaan.com" className="mt-1" />
            </div>
            <div>
              <Label htmlFor="alamat">Alamat</Label>
              <Input id="alamat" placeholder="Alamat supplier" className="mt-1" />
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
