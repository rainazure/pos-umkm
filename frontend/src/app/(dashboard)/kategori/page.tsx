'use client';

import { useState } from 'react';
import { Plus, Edit, Trash2, FolderTree } from 'lucide-react';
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const kategoriDummy = [
  { id: '1', nama: 'Makanan', parentId: null, jumlahProduk: 12 },
  { id: '2', nama: 'Makanan Berat', parentId: '1', jumlahProduk: 8 },
  { id: '3', nama: 'Makanan Ringan', parentId: '1', jumlahProduk: 4 },
  { id: '4', nama: 'Minuman', parentId: null, jumlahProduk: 15 },
  { id: '5', nama: 'Minuman Dingin', parentId: '4', jumlahProduk: 10 },
  { id: '6', nama: 'Minuman Panas', parentId: '4', jumlahProduk: 5 },
  { id: '7', nama: 'Snack', parentId: null, jumlahProduk: 8 },
];

export default function KategoriPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const handleBukaEdit = (id: string) => {
    setEditId(id);
    setDialogOpen(true);
  };

  const handleBukaTambah = () => {
    setEditId(null);
    setDialogOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Kategori</h1>
          <p className="text-sm text-muted">Kelola kategori produk</p>
        </div>
        <Button className="gap-1" onClick={handleBukaTambah}>
          <Plus className="h-4 w-4" />
          Tambah Kategori
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama Kategori</TableHead>
                <TableHead>Induk</TableHead>
                <TableHead className="text-right">Jumlah Produk</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {kategoriDummy.map((kat) => {
                const parent = kategoriDummy.find((k) => k.id === kat.parentId);
                return (
                  <TableRow key={kat.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {kat.parentId && <span className="ml-4 text-muted">└</span>}
                        <FolderTree className="h-4 w-4 text-muted" />
                        <span className="font-medium">{kat.nama}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted">
                      {parent?.nama || '-'}
                    </TableCell>
                    <TableCell className="text-right">{kat.jumlahProduk}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleBukaEdit(kat.id)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-danger">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dialog Tambah/Edit */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{editId ? 'Edit Kategori' : 'Tambah Kategori'}</DialogTitle>
            <DialogDescription>
              {editId ? 'Ubah informasi kategori' : 'Masukkan data kategori baru'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="namaKategori">Nama Kategori *</Label>
              <Input id="namaKategori" placeholder="Nama kategori" className="mt-1" />
            </div>
            <div>
              <Label htmlFor="induk">Kategori Induk</Label>
              <Select>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Tidak ada (root)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Tidak ada (root)</SelectItem>
                  <SelectItem value="1">Makanan</SelectItem>
                  <SelectItem value="4">Minuman</SelectItem>
                  <SelectItem value="7">Snack</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Batal
            </Button>
            <Button onClick={() => setDialogOpen(false)}>Simpan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
