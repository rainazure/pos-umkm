'use client';

import { Minus, Plus, Trash2, User, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { formatRupiah } from '@/lib/format';
import type { ItemKeranjang } from '@/stores/cart-store';

interface CartPanelProps {
  items: ItemKeranjang[];
  pelangganNama: string | null;
  subtotal: number;
  diskon: number;
  pajak: number;
  total: number;
  onUpdateJumlah: (produkId: string, jumlah: number) => void;
  onHapusItem: (produkId: string) => void;
  onSetDiskonItem: (produkId: string, diskon: number) => void;
  onBayar: () => void;
  onTahanPesanan: () => void;
  onPilihPelanggan: () => void;
}

export function CartPanel({
  items,
  pelangganNama,
  subtotal,
  diskon,
  pajak,
  total,
  onUpdateJumlah,
  onHapusItem,
  onSetDiskonItem,
  onBayar,
  onTahanPesanan,
  onPilihPelanggan,
}: CartPanelProps) {
  return (
    <div className="flex h-full flex-col border-l bg-card">
      {/* Header */}
      <div className="flex items-center justify-between border-b p-3">
        <h2 className="text-lg font-bold">Keranjang</h2>
        <Button
          variant="outline"
          size="sm"
          onClick={onPilihPelanggan}
          className="gap-1"
        >
          <User className="h-3 w-3" />
          {pelangganNama || 'Pelanggan'}
        </Button>
      </div>

      {/* Cart Items */}
      <ScrollArea className="flex-1 p-3">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-muted">
            <p className="text-sm">Keranjang kosong</p>
            <p className="text-xs">Pilih produk untuk menambahkan</p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.produkId} className="rounded-lg border p-2">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium">{item.nama}</p>
                    <p className="text-xs text-muted">
                      {formatRupiah(item.harga)} /item
                    </p>
                  </div>
                  <button
                    onClick={() => onHapusItem(item.produkId)}
                    className="text-danger hover:text-danger/80"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => onUpdateJumlah(item.produkId, item.jumlah - 1)}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-8 text-center text-sm font-medium">
                      {item.jumlah}
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => onUpdateJumlah(item.produkId, item.jumlah + 1)}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                  <p className="text-sm font-bold">
                    {formatRupiah((item.harga - item.diskon) * item.jumlah)}
                  </p>
                </div>

                {/* Per-item discount */}
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-[10px] text-muted">Diskon:</span>
                  <Input
                    type="number"
                    className="h-6 w-20 text-xs"
                    placeholder="0"
                    value={item.diskon || ''}
                    onChange={(e) =>
                      onSetDiskonItem(item.produkId, Number(e.target.value) || 0)
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Totals */}
      <div className="border-t p-3 space-y-2">
        <div className="flex justify-between text-sm">
          <span>Subtotal</span>
          <span>{formatRupiah(subtotal)}</span>
        </div>
        {diskon > 0 && (
          <div className="flex justify-between text-sm text-danger">
            <span>Diskon</span>
            <span>-{formatRupiah(diskon)}</span>
          </div>
        )}
        <div className="flex justify-between text-sm">
          <span>Pajak (PPN)</span>
          <span>{formatRupiah(pajak)}</span>
        </div>
        <Separator />
        <div className="flex justify-between text-lg font-bold">
          <span>Total</span>
          <span className="text-primary">{formatRupiah(total)}</span>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          <Button
            variant="outline"
            className="flex-1 gap-1"
            onClick={onTahanPesanan}
            disabled={items.length === 0}
          >
            <Pause className="h-4 w-4" />
            Tahan
          </Button>
          <Button
            className="flex-[2] gap-1 text-base font-bold"
            size="lg"
            onClick={onBayar}
            disabled={items.length === 0}
          >
            Bayar
          </Button>
        </div>
      </div>
    </div>
  );
}
