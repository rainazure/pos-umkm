'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';

export default function PengaturanPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Pengaturan</h1>
        <p className="text-sm text-muted">Konfigurasi bisnis dan integrasi</p>
      </div>

      <Tabs defaultValue="profil">
        <TabsList>
          <TabsTrigger value="profil">Profil Bisnis</TabsTrigger>
          <TabsTrigger value="pajak">Pajak</TabsTrigger>
          <TabsTrigger value="struk">Struk</TabsTrigger>
          <TabsTrigger value="whatsapp">WhatsApp</TabsTrigger>
          <TabsTrigger value="pembayaran">Pembayaran</TabsTrigger>
        </TabsList>

        <TabsContent value="profil">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Profil Bisnis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="namaToko">Nama Toko *</Label>
                <Input id="namaToko" defaultValue="Warung Makan Sejahtera" className="mt-1" />
              </div>
              <div>
                <Label htmlFor="alamat">Alamat</Label>
                <Textarea id="alamat" defaultValue="Jl. Sudirman No. 123, Jakarta Pusat" className="mt-1" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="telepon">Telepon</Label>
                  <Input id="telepon" defaultValue="021-5551234" className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" defaultValue="info@warungsejahtera.com" className="mt-1" />
                </div>
              </div>
              <div>
                <Label>Logo Toko</Label>
                <div className="mt-1 flex items-center justify-center rounded-lg border-2 border-dashed p-6">
                  <p className="text-sm text-muted">Klik untuk upload logo</p>
                </div>
              </div>
              <div className="flex justify-end">
                <Button>Simpan Perubahan</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pajak">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Pengaturan Pajak</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="ppn">Tarif PPN (%)</Label>
                <Input id="ppn" type="number" defaultValue="11" className="mt-1 w-32" />
                <p className="text-xs text-muted mt-1">
                  Persentase PPN yang diterapkan pada setiap transaksi
                </p>
              </div>
              <Separator />
              <div>
                <Label htmlFor="npwp">NPWP</Label>
                <Input id="npwp" placeholder="XX.XXX.XXX.X-XXX.XXX" className="mt-1" />
              </div>
              <div className="flex justify-end">
                <Button>Simpan</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="struk">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Template Struk</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="headerStruk">Header Struk</Label>
                <Textarea
                  id="headerStruk"
                  defaultValue="Warung Makan Sejahtera\nJl. Sudirman No. 123\nTelp: 021-5551234"
                  className="mt-1 font-mono text-xs"
                />
              </div>
              <div>
                <Label htmlFor="footerStruk">Footer Struk</Label>
                <Textarea
                  id="footerStruk"
                  defaultValue="Terima kasih atas kunjungan Anda!\nSilakan datang kembali."
                  className="mt-1 font-mono text-xs"
                />
              </div>
              <Separator />
              <div className="rounded-lg border p-4 font-mono text-xs">
                <p className="text-center font-bold">Warung Makan Sejahtera</p>
                <p className="text-center">Jl. Sudirman No. 123</p>
                <p className="text-center">Telp: 021-5551234</p>
                <p className="text-center mt-2">- - - - - - - -</p>
                <p className="mt-1">Nasi Goreng x2    Rp 50.000</p>
                <p>Es Teh x1         Rp  5.000</p>
                <p className="mt-1">- - - - - - - -</p>
                <p className="font-bold">TOTAL          Rp 55.000</p>
                <p className="text-center mt-2">Terima kasih!</p>
              </div>
              <div className="flex justify-end">
                <Button>Simpan</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="whatsapp">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Integrasi WhatsApp</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted">
                Kirim struk dan notifikasi ke pelanggan via WhatsApp menggunakan kirim.ruangide.org
              </p>
              <div>
                <Label htmlFor="waApiKey">API Key</Label>
                <Input id="waApiKey" type="password" placeholder="Masukkan API key" className="mt-1" />
              </div>
              <div>
                <Label htmlFor="waDevice">Device ID</Label>
                <Input id="waDevice" placeholder="ID device WhatsApp Gateway" className="mt-1" />
              </div>
              <div>
                <Label htmlFor="waSender">Nomor Pengirim</Label>
                <Input id="waSender" placeholder="628xxxxxxxxxx" className="mt-1" />
              </div>
              <div className="flex gap-2">
                <Button variant="outline">Tes Kirim Pesan</Button>
                <Button>Simpan</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pembayaran">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Payment Gateway</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-sm font-medium mb-2">Midtrans</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="mtServerKey">Server Key</Label>
                    <Input id="mtServerKey" type="password" placeholder="SB-Mid-server-..." className="mt-1" />
                  </div>
                  <div>
                    <Label htmlFor="mtClientKey">Client Key</Label>
                    <Input id="mtClientKey" type="password" placeholder="SB-Mid-client-..." className="mt-1" />
                  </div>
                </div>
              </div>
              <Separator />
              <div>
                <h3 className="text-sm font-medium mb-2">Xendit</h3>
                <div>
                  <Label htmlFor="xenditKey">Secret API Key</Label>
                  <Input id="xenditKey" type="password" placeholder="xnd_..." className="mt-1" />
                </div>
              </div>
              <div className="flex justify-end">
                <Button>Simpan</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
