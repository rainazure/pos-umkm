'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function EditProdukPage({ params }: { params: { id: string } }) {
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: API call to update product
    router.push('/produk');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Link href="/produk">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Edit Produk</h1>
          <p className="text-sm text-muted">Edit produk ID: {params.id}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Informasi Dasar</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="nama">Nama Produk *</Label>
                <Input
                  id="nama"
                  defaultValue="Nasi Goreng Spesial"
                  className="mt-1"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="sku">SKU *</Label>
                  <Input id="sku" defaultValue="SKU-001" className="mt-1" required />
                </div>
                <div>
                  <Label htmlFor="barcode">Barcode</Label>
                  <Input id="barcode" defaultValue="8991234567001" className="mt-1" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="kategori">Kategori</Label>
                  <Select defaultValue="makanan">
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Pilih kategori" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="makanan">Makanan</SelectItem>
                      <SelectItem value="minuman">Minuman</SelectItem>
                      <SelectItem value="snack">Snack</SelectItem>
                      <SelectItem value="lainnya">Lainnya</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="satuan">Satuan</Label>
                  <Select defaultValue="porsi">
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Pilih satuan" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pcs">Pcs</SelectItem>
                      <SelectItem value="porsi">Porsi</SelectItem>
                      <SelectItem value="gelas">Gelas</SelectItem>
                      <SelectItem value="kg">Kg</SelectItem>
                      <SelectItem value="liter">Liter</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="deskripsi">Deskripsi</Label>
                <Textarea
                  id="deskripsi"
                  defaultValue="Nasi goreng spesial dengan telur dan ayam"
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Harga & Stok</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="hargaBeli">Harga Beli (Rp) *</Label>
                  <Input id="hargaBeli" type="number" defaultValue="15000" className="mt-1" required />
                </div>
                <div>
                  <Label htmlFor="hargaJual">Harga Jual (Rp) *</Label>
                  <Input id="hargaJual" type="number" defaultValue="25000" className="mt-1" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="stok">Stok Saat Ini</Label>
                  <Input id="stok" type="number" defaultValue="50" className="mt-1" readOnly />
                </div>
                <div>
                  <Label htmlFor="stokMinimum">Stok Minimum</Label>
                  <Input id="stokMinimum" type="number" defaultValue="10" className="mt-1" />
                </div>
              </div>
              <div>
                <Label>Gambar Produk</Label>
                <div className="mt-1 flex items-center justify-center rounded-lg border-2 border-dashed p-8">
                  <div className="text-center">
                    <p className="text-sm text-muted">Klik atau seret gambar ke sini</p>
                    <p className="text-xs text-muted">PNG, JPG (maks. 2MB)</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex gap-2 justify-end">
          <Link href="/produk">
            <Button variant="outline">Batal</Button>
          </Link>
          <Button type="submit">Simpan Perubahan</Button>
        </div>
      </form>
    </div>
  );
}
