'use client';

import { useState } from 'react';
import { Search, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import { formatTanggal } from '@/lib/format';

const tenantDummy = [
  { id: '1', nama: 'Warung Sejahtera', pemilik: 'Budi Santoso', paket: 'Pro', status: 'aktif', dibuat: '2024-01-15' },
  { id: '2', nama: 'Kopi Nusantara', pemilik: 'Siti Rahayu', paket: 'Basic', status: 'aktif', dibuat: '2024-02-20' },
  { id: '3', nama: 'Toko Makmur', pemilik: 'Ahmad Wijaya', paket: 'Business', status: 'aktif', dibuat: '2024-03-10' },
  { id: '4', nama: 'Restoran Padang Jaya', pemilik: 'Dewi Lestari', paket: 'Free', status: 'suspended', dibuat: '2024-01-05' },
  { id: '5', nama: 'Bakso Berkat', pemilik: 'Joko Prasetyo', paket: 'Basic', status: 'aktif', dibuat: '2024-04-01' },
];

export default function TenantsPage() {
  const [cari, setCari] = useState('');
  const [filterPaket, setFilterPaket] = useState('semua');

  const filtered = tenantDummy.filter((t) => {
    const cocokCari = t.nama.toLowerCase().includes(cari.toLowerCase()) || t.pemilik.toLowerCase().includes(cari.toLowerCase());
    const cocokPaket = filterPaket === 'semua' || t.paket.toLowerCase() === filterPaket;
    return cocokCari && cocokPaket;
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Manajemen Tenant</h1>
        <p className="text-sm text-muted">Kelola semua tenant/pelanggan platform</p>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <Input
                placeholder="Cari tenant atau pemilik..."
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={filterPaket} onValueChange={setFilterPaket}>
              <SelectTrigger className="w-full sm:w-36">
                <SelectValue placeholder="Filter Paket" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="semua">Semua Paket</SelectItem>
                <SelectItem value="free">Free</SelectItem>
                <SelectItem value="basic">Basic</SelectItem>
                <SelectItem value="pro">Pro</SelectItem>
                <SelectItem value="business">Business</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama Tenant</TableHead>
                <TableHead>Pemilik</TableHead>
                <TableHead>Paket</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Tanggal Daftar</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((tenant) => (
                <TableRow key={tenant.id}>
                  <TableCell className="font-medium">{tenant.nama}</TableCell>
                  <TableCell>{tenant.pemilik}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{tenant.paket}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={tenant.status === 'aktif' ? 'default' : 'destructive'}>
                      {tenant.status === 'aktif' ? 'Aktif' : 'Ditangguhkan'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">{formatTanggal(tenant.dibuat)}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>Lihat Detail</DropdownMenuItem>
                        <DropdownMenuItem>Ubah Paket</DropdownMenuItem>
                        <DropdownMenuItem className="text-danger">
                          {tenant.status === 'aktif' ? 'Tangguhkan' : 'Aktifkan'}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
