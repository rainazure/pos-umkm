'use client';

import Link from 'next/link';
import { Package, AlertTriangle, DollarSign, ArrowUpCircle, ArrowDownCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatRupiah, formatTanggal } from '@/lib/format';

const ringkasan = [
  { label: 'Total Produk', nilai: '45', ikon: Package, warna: 'text-primary', bgWarna: 'bg-primary/10' },
  { label: 'Stok Rendah', nilai: '5', ikon: AlertTriangle, warna: 'text-danger', bgWarna: 'bg-danger/10' },
  { label: 'Total Nilai Inventori', nilai: 'Rp 12.500.000', ikon: DollarSign, warna: 'text-accent', bgWarna: 'bg-accent/10' },
];

const pergerakanStok = [
  { id: '1', tanggal: '2024-05-23', produk: 'Nasi Goreng Spesial', tipe: 'Masuk', jumlah: 50, catatan: 'Pembelian supplier' },
  { id: '2', tanggal: '2024-05-23', produk: 'Es Teh Manis', tipe: 'Keluar', jumlah: 10, catatan: 'Penjualan' },
  { id: '3', tanggal: '2024-05-22', produk: 'Keripik Singkong', tipe: 'Penyesuaian', jumlah: -3, catatan: 'Kadaluarsa' },
  { id: '4', tanggal: '2024-05-22', produk: 'Kopi Susu', tipe: 'Masuk', jumlah: 30, catatan: 'Restok bulanan' },
  { id: '5', tanggal: '2024-05-21', produk: 'Ayam Geprek', tipe: 'Keluar', jumlah: 5, catatan: 'Penjualan' },
];

const stokRendah = [
  { id: '1', nama: 'Keripik Singkong', stokSaatIni: 5, stokMinimum: 10 },
  { id: '2', nama: 'Roti Bakar Coklat', stokSaatIni: 2, stokMinimum: 5 },
  { id: '3', nama: 'Es Krim Vanila', stokSaatIni: 3, stokMinimum: 10 },
  { id: '4', nama: 'Tahu Goreng', stokSaatIni: 4, stokMinimum: 15 },
  { id: '5', nama: 'Sate Ayam', stokSaatIni: 8, stokMinimum: 20 },
];

export default function InventoriPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Inventori</h1>
          <p className="text-sm text-muted">Kelola stok dan pergerakan barang</p>
        </div>
        <div className="flex gap-2">
          <Link href="/inventori/stok-masuk">
            <Button variant="outline" className="gap-1">
              <ArrowUpCircle className="h-4 w-4 text-accent" />
              Stok Masuk
            </Button>
          </Link>
          <Link href="/inventori/stok-keluar">
            <Button variant="outline" className="gap-1">
              <ArrowDownCircle className="h-4 w-4 text-danger" />
              Stok Keluar
            </Button>
          </Link>
          <Link href="/inventori/penyesuaian">
            <Button variant="outline" className="gap-1">
              <RefreshCw className="h-4 w-4 text-warning" />
              Penyesuaian
            </Button>
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {ringkasan.map((item) => {
          const Icon = item.ikon;
          return (
            <Card key={item.label}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`rounded-lg p-2 ${item.bgWarna}`}>
                    <Icon className={`h-5 w-5 ${item.warna}`} />
                  </div>
                  <div>
                    <p className="text-xs text-muted">{item.label}</p>
                    <p className="text-lg font-bold">{item.nilai}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Tabs */}
      <Card>
        <CardContent className="pt-6">
          <Tabs defaultValue="pergerakan">
            <TabsList>
              <TabsTrigger value="pergerakan">Pergerakan Stok</TabsTrigger>
              <TabsTrigger value="stok-rendah">Stok Rendah</TabsTrigger>
            </TabsList>

            <TabsContent value="pergerakan">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Produk</TableHead>
                    <TableHead>Tipe</TableHead>
                    <TableHead className="text-right">Jumlah</TableHead>
                    <TableHead>Catatan</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pergerakanStok.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="text-sm">{formatTanggal(item.tanggal)}</TableCell>
                      <TableCell className="font-medium">{item.produk}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            item.tipe === 'Masuk' ? 'default' :
                            item.tipe === 'Keluar' ? 'destructive' : 'secondary'
                          }
                        >
                          {item.tipe}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {item.jumlah > 0 ? `+${item.jumlah}` : item.jumlah}
                      </TableCell>
                      <TableCell className="text-sm text-muted">{item.catatan}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>

            <TabsContent value="stok-rendah">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produk</TableHead>
                    <TableHead className="text-right">Stok Saat Ini</TableHead>
                    <TableHead className="text-right">Stok Minimum</TableHead>
                    <TableHead className="text-right">Kekurangan</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stokRendah.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.nama}</TableCell>
                      <TableCell className="text-right text-danger font-medium">
                        {item.stokSaatIni}
                      </TableCell>
                      <TableCell className="text-right">{item.stokMinimum}</TableCell>
                      <TableCell className="text-right text-danger">
                        {item.stokSaatIni - item.stokMinimum}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
