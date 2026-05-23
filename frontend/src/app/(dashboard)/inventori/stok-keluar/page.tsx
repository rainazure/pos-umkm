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

export default function StokKeluarPage() {
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push('/inventori');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Link href="/inventori">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Stok Keluar</h1>
          <p className="text-sm text-muted">Catat pengurangan stok produk</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Form Stok Keluar</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Produk *</Label>
              <Select>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Pilih produk" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Nasi Goreng Spesial</SelectItem>
                  <SelectItem value="2">Es Teh Manis</SelectItem>
                  <SelectItem value="3">Kopi Susu</SelectItem>
                  <SelectItem value="4">Keripik Singkong</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="jumlah">Jumlah *</Label>
              <Input id="jumlah" type="number" placeholder="0" className="mt-1" required />
            </div>
            <div>
              <Label htmlFor="catatan">Catatan</Label>
              <Textarea id="catatan" placeholder="Alasan pengurangan stok..." className="mt-1" />
            </div>
            <div className="flex gap-2 justify-end">
              <Link href="/inventori">
                <Button variant="outline">Batal</Button>
              </Link>
              <Button type="submit">Simpan</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
