'use client';

import { useState } from 'react';
import { Plus, Edit, Trash2, Store } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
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
import { Card, CardContent } from '@/components/ui/card';

const outletDummy = [
  { id: '1', nama: 'Cabang Pusat', alamat: 'Jl. Sudirman No. 123, Jakarta', telepon: '021-5551234', aktif: true },
  { id: '2', nama: 'Cabang Bandung', alamat: 'Jl. Asia Afrika No. 45, Bandung', telepon: '022-5552345', aktif: true },
  { id: '3', nama: 'Cabang Surabaya', alamat: 'Jl. Basuki Rahmat No. 67, Surabaya', telepon: '031-5553456', aktif: false },
];

export default function OutletPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Outlet</h1>
          <p className="text-sm text-muted">Kelola cabang/outlet bisnis Anda</p>
        </div>
        <Button className="gap-1" onClick={() => { setEditId(null); setDialogOpen(true); }}>
          <Plus className="h-4 w-4" />
          Tambah Outlet
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama</TableHead>
                <TableHead>Alamat</TableHead>
                <TableHead>Telepon</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {outletDummy.map((outlet) => (
                <TableRow key={outlet.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                        <Store className="h-4 w-4 text-primary" />
                      </div>
                      <span className="font-medium">{outlet.nama}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted">{outlet.alamat}</TableCell>
                  <TableCell>{outlet.telepon}</TableCell>
                  <TableCell>
                    <Badge variant={outlet.aktif ? 'default' : 'secondary'}>
                      {outlet.aktif ? 'Aktif' : 'Nonaktif'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => { setEditId(outlet.id); setDialogOpen(true); }}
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{editId ? 'Edit Outlet' : 'Tambah Outlet'}</DialogTitle>
            <DialogDescription>
              {editId ? 'Ubah data outlet' : 'Buat outlet/cabang baru'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="nama">Nama Outlet *</Label>
              <Input id="nama" placeholder="Cabang..." className="mt-1" />
            </div>
            <div>
              <Label htmlFor="alamat">Alamat *</Label>
              <Input id="alamat" placeholder="Jl. ..." className="mt-1" />
            </div>
            <div>
              <Label htmlFor="telepon">Telepon</Label>
              <Input id="telepon" placeholder="021-xxxxxxx" className="mt-1" />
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
