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

export default function PenyesuaianPage() {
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
          <h1 className="text-2xl font-bold">Penyesuaian Stok</h1>
          <p className="text-sm text-muted">Sesuaikan jumlah stok produk</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Form Penyesuaian</CardTitle>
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
                  <SelectItem value="1">Nasi Goreng Spesial (Stok: 50)</SelectItem>
                  <SelectItem value="2">Es Teh Manis (Stok: 100)</SelectItem>
                  <SelectItem value="3">Kopi Susu (Stok: 80)</SelectItem>
                  <SelectItem value="4">Keripik Singkong (Stok: 5)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="stokBaru">Stok Baru (Aktual) *</Label>
              <Input id="stokBaru" type="number" placeholder="0" className="mt-1" required />
            </div>
            <div>
              <Label htmlFor="catatan">Catatan / Alasan *</Label>
              <Textarea
                id="catatan"
                placeholder="Jelaskan alasan penyesuaian stok..."
                className="mt-1"
                required
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Link href="/inventori">
                <Button variant="outline">Batal</Button>
              </Link>
              <Button type="submit">Simpan Penyesuaian</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
