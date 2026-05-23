'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Printer, MessageCircle, Download, Check } from 'lucide-react';
import { formatRupiah, formatTanggal, formatWaktu } from '@/lib/format';
import type { ItemKeranjang } from '@/stores/cart-store';

interface ReceiptPreviewProps {
  open: boolean;
  onClose: () => void;
  items: ItemKeranjang[];
  subtotal: number;
  diskon: number;
  pajak: number;
  total: number;
  metodePembayaran: string;
  jumlahBayar: number;
  kembalian: number;
}

export function ReceiptPreview({
  open,
  onClose,
  items,
  subtotal,
  diskon,
  pajak,
  total,
  metodePembayaran,
  jumlahBayar,
  kembalian,
}: ReceiptPreviewProps) {
  const sekarang = new Date();

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-center">Pembayaran Berhasil</DialogTitle>
          <DialogDescription className="text-center">
            Transaksi telah selesai
          </DialogDescription>
        </DialogHeader>

        <div className="flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent/20">
            <Check className="h-8 w-8 text-accent" />
          </div>
        </div>

        {/* Receipt */}
        <div className="rounded-lg border p-4 font-mono text-xs space-y-2">
          <div className="text-center">
            <p className="text-sm font-bold">RuangKasir</p>
            <p className="text-[10px]">Jl. Contoh No. 123, Jakarta</p>
            <p className="text-[10px]">Telp: 021-1234567</p>
          </div>

          <Separator />

          <div className="flex justify-between text-[10px]">
            <span>{formatTanggal(sekarang)}</span>
            <span>{formatWaktu(sekarang)}</span>
          </div>
          <p className="text-[10px]">No: TRX-{Date.now().toString().slice(-8)}</p>

          <Separator />

          {items.map((item) => (
            <div key={item.produkId} className="space-y-0.5">
              <p>{item.nama}</p>
              <div className="flex justify-between">
                <span>{item.jumlah} x {formatRupiah(item.harga)}</span>
                <span>{formatRupiah(item.harga * item.jumlah)}</span>
              </div>
            </div>
          ))}

          <Separator />

          <div className="space-y-1">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatRupiah(subtotal)}</span>
            </div>
            {diskon > 0 && (
              <div className="flex justify-between">
                <span>Diskon</span>
                <span>-{formatRupiah(diskon)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Pajak</span>
              <span>{formatRupiah(pajak)}</span>
            </div>
            <div className="flex justify-between font-bold">
              <span>TOTAL</span>
              <span>{formatRupiah(total)}</span>
            </div>
          </div>

          <Separator />

          <div className="space-y-1">
            <div className="flex justify-between">
              <span>Metode</span>
              <span className="capitalize">{metodePembayaran}</span>
            </div>
            <div className="flex justify-between">
              <span>Bayar</span>
              <span>{formatRupiah(jumlahBayar)}</span>
            </div>
            {kembalian > 0 && (
              <div className="flex justify-between font-bold">
                <span>Kembali</span>
                <span>{formatRupiah(kembalian)}</span>
              </div>
            )}
          </div>

          <Separator />
          <p className="text-center text-[10px]">Terima kasih atas kunjungan Anda!</p>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" className="gap-1" size="sm">
            <Printer className="h-3 w-3" />
            Cetak Struk
          </Button>
          <Button variant="outline" className="gap-1" size="sm">
            <MessageCircle className="h-3 w-3" />
            Kirim WhatsApp
          </Button>
          <Button variant="outline" className="gap-1" size="sm">
            <Download className="h-3 w-3" />
            Unduh PDF
          </Button>
          <Button className="gap-1" size="sm" onClick={onClose}>
            Selesai
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
