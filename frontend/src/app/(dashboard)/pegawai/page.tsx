'use client';

import { useState } from 'react';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

const pegawaiDummy = [
  { id: '1', nama: 'Budi Santoso', email: 'budi@ruangkasir.com', peran: 'owner', aktif: true },
  { id: '2', nama: 'Siti Rahayu', email: 'siti@ruangkasir.com', peran: 'manager', aktif: true },
  { id: '3', nama: 'Ahmad Wijaya', email: 'ahmad@ruangkasir.com', peran: 'cashier', aktif: true },
  { id: '4', nama: 'Dewi Lestari', email: 'dewi@ruangkasir.com', peran: 'cashier', aktif: true },
  { id: '5', nama: 'Joko Prasetyo', email: 'joko@ruangkasir.com', peran: 'inventory_staff', aktif: false },
];

const peranLabel: Record<string, string> = {
  owner: 'Pemilik',
  manager: 'Manajer',
  cashier: 'Kasir',
  inventory_staff: 'Staff Inventori',
  accountant: 'Akuntan',
};

const peranWarna: Record<string, string> = {
  owner: 'bg-primary text-primary-foreground',
  manager: 'bg-accent text-accent-foreground',
  cashier: 'bg-warning text-warning-foreground',
  inventory_staff: 'bg-secondary text-secondary-foreground',
  accountant: 'bg-secondary text-secondary-foreground',
};

export default function PegawaiPage() {
  const [cari, setCari] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  const filtered = pegawaiDummy.filter(
    (p) => p.nama.toLowerCase().includes(cari.toLowerCase()) || p.email.toLowerCase().includes(cari.toLowerCase()),
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Pegawai</h1>
          <p className="text-sm text-muted">Kelola pengguna dan hak akses</p>
        </div>
        <Button className="gap-1" onClick={() => setDialogOpen(true)}>
          <Plus className="h-4 w-4" />
          Tambah Pegawai
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              placeholder="Cari nama atau email..."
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
                <TableHead>Email</TableHead>
                <TableHead>Peran</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((pegawai) => (
                <TableRow key={pegawai.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">
                          {pegawai.nama.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{pegawai.nama}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted">{pegawai.email}</TableCell>
                  <TableCell>
                    <Badge className={peranWarna[pegawai.peran]}>
                      {peranLabel[pegawai.peran]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={pegawai.aktif ? 'default' : 'secondary'}>
                      {pegawai.aktif ? 'Aktif' : 'Nonaktif'}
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

      {/* Dialog Tambah Pegawai */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Tambah Pegawai</DialogTitle>
            <DialogDescription>
              Buat akun baru untuk pegawai
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="nama">Nama Lengkap *</Label>
              <Input id="nama" placeholder="Nama pegawai" className="mt-1" />
            </div>
            <div>
              <Label htmlFor="email">Email *</Label>
              <Input id="email" type="email" placeholder="email@perusahaan.com" className="mt-1" />
            </div>
            <div>
              <Label htmlFor="password">Password *</Label>
              <Input id="password" type="password" placeholder="Password awal" className="mt-1" />
            </div>
            <div>
              <Label>Peran *</Label>
              <Select>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Pilih peran" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cashier">Kasir</SelectItem>
                  <SelectItem value="manager">Manajer</SelectItem>
                  <SelectItem value="inventory_staff">Staff Inventori</SelectItem>
                  <SelectItem value="accountant">Akuntan</SelectItem>
                </SelectContent>
              </Select>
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
