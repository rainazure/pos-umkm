'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { formatRupiah } from '@/lib/format';
import api from '@/lib/api';

interface PaymentDialogProps {
  open: boolean;
  onClose: () => void;
  total: number;
  onBerhasil: (metodePembayaran: string, jumlahBayar: number) => void;
}

export function PaymentDialog({ open, onClose, total, onBerhasil }: PaymentDialogProps) {
  const [metode, setMetode] = useState('tunai');
  const [jumlahBayar, setJumlahBayar] = useState<number>(0);
  const [referensi, setReferensi] = useState('');
  const [qrisStatisUrl, setQrisStatisUrl] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      api.get('/v1/pembayaran/qris-statis')
        .then((res) => {
          setQrisStatisUrl(res.data.qrisStaticUrl ?? null);
        })
        .catch(() => {
          setQrisStatisUrl(null);
        });
    }
  }, [open]);

  const kembalian = jumlahBayar - total;
  const bisaProses =
    metode === 'tunai' ? jumlahBayar >= total :
    metode === 'qris' ? true :
    metode === 'transfer' ? referensi.length > 0 :
    true;

  const handleProses = () => {
    onBerhasil(metode, jumlahBayar || total);
    setJumlahBayar(0);
    setReferensi('');
  };

  const presetNominal = [
    total,
    Math.ceil(total / 10000) * 10000,
    Math.ceil(total / 50000) * 50000,
    Math.ceil(total / 100000) * 100000,
  ].filter((v, i, a) => a.indexOf(v) === i);

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:3000';

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Pembayaran</DialogTitle>
          <DialogDescription>
            Total yang harus dibayar
          </DialogDescription>
        </DialogHeader>

        <div className="text-center">
          <p className="text-3xl font-bold text-primary">{formatRupiah(total)}</p>
        </div>

        <Separator />

        <Tabs value={metode} onValueChange={setMetode}>
          <TabsList className="w-full">
            <TabsTrigger value="tunai" className="flex-1">Tunai</TabsTrigger>
            <TabsTrigger value="qris" className="flex-1">QRIS</TabsTrigger>
            <TabsTrigger value="transfer" className="flex-1">Transfer</TabsTrigger>
            <TabsTrigger value="split" className="flex-1">Split</TabsTrigger>
          </TabsList>

          <TabsContent value="tunai" className="space-y-3 mt-4">
            <div>
              <Label>Jumlah Bayar</Label>
              <Input
                type="number"
                placeholder="Masukkan jumlah..."
                value={jumlahBayar || ''}
                onChange={(e) => setJumlahBayar(Number(e.target.value))}
                className="mt-1 text-lg"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {presetNominal.map((nominal) => (
                <Button
                  key={nominal}
                  variant="outline"
                  size="sm"
                  onClick={() => setJumlahBayar(nominal)}
                >
                  {formatRupiah(nominal)}
                </Button>
              ))}
            </div>
            {jumlahBayar >= total && (
              <div className="rounded-lg bg-accent/10 p-3 text-center">
                <p className="text-sm text-muted">Kembalian</p>
                <p className="text-xl font-bold text-accent">{formatRupiah(kembalian)}</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="qris" className="space-y-3 mt-4">
            {qrisStatisUrl ? (
              <div className="flex flex-col items-center rounded-lg border p-6">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`${apiBaseUrl}${qrisStatisUrl}`}
                  alt="QRIS Statis"
                  className="h-48 w-48 object-contain rounded-lg"
                />
                <p className="mt-3 text-sm font-medium">Scan QR di bawah ini untuk membayar</p>
                <p className="mt-1 text-sm text-muted">
                  Jumlah yang harus dibayar: {formatRupiah(total)}
                </p>
                <Button
                  className="mt-4 w-full"
                  onClick={handleProses}
                >
                  Konfirmasi Pembayaran Diterima
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center rounded-lg border p-6">
                <div className="h-48 w-48 rounded-lg bg-secondary flex items-center justify-center">
                  <p className="text-sm text-muted">QR Code</p>
                </div>
                <p className="mt-3 text-sm text-muted">Menunggu Pembayaran...</p>
                <p className="text-xs text-muted">Scan kode QR di atas untuk membayar</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="transfer" className="space-y-3 mt-4">
            <div>
              <Label>Bank Tujuan</Label>
              <Input value="BCA - 1234567890" readOnly className="mt-1" />
            </div>
            <div>
              <Label>Nomor Referensi</Label>
              <Input
                placeholder="Masukkan nomor referensi transfer..."
                value={referensi}
                onChange={(e) => setReferensi(e.target.value)}
                className="mt-1"
              />
            </div>
          </TabsContent>

          <TabsContent value="split" className="space-y-3 mt-4">
            <p className="text-sm text-muted text-center">
              Fitur split pembayaran memungkinkan pembayaran dengan kombinasi metode.
            </p>
            <div>
              <Label>Tunai</Label>
              <Input type="number" placeholder="0" className="mt-1" />
            </div>
            <div>
              <Label>QRIS / Transfer</Label>
              <Input type="number" placeholder="0" className="mt-1" />
            </div>
          </TabsContent>
        </Tabs>

        {metode !== 'qris' || !qrisStatisUrl ? (
          <Button
            className="w-full text-base font-bold"
            size="lg"
            disabled={!bisaProses}
            onClick={handleProses}
          >
            Proses Pembayaran
          </Button>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
