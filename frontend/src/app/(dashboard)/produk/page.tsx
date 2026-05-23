'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatRupiah } from '@/lib/format';

const produkDummy = [
  { id: '1', nama: 'Nasi Goreng Spesial', sku: 'SKU-001', kategori: 'Makanan', hargaJual: 25000, stok: 50, aktif: true },
  { id: '2', nama: 'Es Teh Manis', sku: 'SKU-002', kategori: 'Minuman', hargaJual: 5000, stok: 100, aktif: true },
  { id: '3', nama: 'Mie Ayam Bakso', sku: 'SKU-003', kategori: 'Makanan', hargaJual: 20000, stok: 30, aktif: true },
  { id: '4', nama: 'Kopi Susu', sku: 'SKU-004', kategori: 'Minuman', hargaJual: 15000, stok: 80, aktif: true },
  { id: '5', nama: 'Keripik Singkong', sku: 'SKU-005', kategori: 'Snack', hargaJual: 10000, stok: 5, aktif: false },
  { id: '6', nama: 'Ayam Geprek', sku: 'SKU-006', kategori: 'Makanan', hargaJual: 18000, stok: 25, aktif: true },
  { id: '7', nama: 'Jus Jeruk', sku: 'SKU-007', kategori: 'Minuman', hargaJual: 12000, stok: 60, aktif: true },
  { id: '8', nama: 'Roti Bakar Coklat', sku: 'SKU-008', kategori: 'Snack', hargaJual: 15000, stok: 2, aktif: true },
];

export default function ProdukPage() {
  const [cari, setCari] = useState('');
  const [filterKategori, setFilterKategori] = useState('semua');

  const produkFiltered = produkDummy.filter((p) => {
    const cocokCari = p.nama.toLowerCase().includes(cari.toLowerCase()) || p.sku.toLowerCase().includes(cari.toLowerCase());
    const cocokKategori = filterKategori === 'semua' || p.kategori.toLowerCase() === filterKategori;
    return cocokCari && cocokKategori;
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Produk</h1>
          <p className="text-sm text-muted">Kelola daftar produk toko Anda</p>
        </div>
        <Link href="/produk/tambah">
          <Button className="gap-1">
            <Plus className="h-4 w-4" />
            Tambah Produk
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <Input
                placeholder="Cari nama atau SKU..."
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={filterKategori} onValueChange={setFilterKategori}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="semua">Semua Kategori</SelectItem>
                <SelectItem value="makanan">Makanan</SelectItem>
                <SelectItem value="minuman">Minuman</SelectItem>
                <SelectItem value="snack">Snack</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead className="text-right">Harga Jual</TableHead>
                <TableHead className="text-right">Stok</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {produkFiltered.map((produk) => (
                <TableRow key={produk.id}>
                  <TableCell className="font-medium">{produk.nama}</TableCell>
                  <TableCell className="text-xs text-muted">{produk.sku}</TableCell>
                  <TableCell>{produk.kategori}</TableCell>
                  <TableCell className="text-right">{formatRupiah(produk.hargaJual)}</TableCell>
                  <TableCell className="text-right">
                    <span className={produk.stok <= 5 ? 'text-danger font-medium' : ''}>
                      {produk.stok}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={produk.aktif ? 'default' : 'secondary'}>
                      {produk.aktif ? 'Aktif' : 'Nonaktif'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Link href={`/produk/${produk.id}`}>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-danger">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Pagination */}
          <div className="mt-4 flex items-center justify-between">
            <p className="text-xs text-muted">
              Menampilkan {produkFiltered.length} dari {produkDummy.length} produk
            </p>
            <div className="flex gap-1">
              <Button variant="outline" size="sm" disabled>Sebelumnya</Button>
              <Button variant="outline" size="sm" disabled>Selanjutnya</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
