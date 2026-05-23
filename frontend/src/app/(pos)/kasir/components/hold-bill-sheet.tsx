'use client';

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { formatRupiah, formatWaktu } from '@/lib/format';
import { Clock, Trash2, RotateCcw } from 'lucide-react';
import type { PesananTertahan } from '@/stores/cart-store';

interface HoldBillSheetProps {
  open: boolean;
  onClose: () => void;
  pesananTertahan: PesananTertahan[];
  onPanggil: (id: string) => void;
  onHapus: (id: string) => void;
}

export function HoldBillSheet({
  open,
  onClose,
  pesananTertahan,
  onPanggil,
  onHapus,
}: HoldBillSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Pesanan Tertahan</SheetTitle>
          <SheetDescription>
            {pesananTertahan.length} pesanan ditahan
          </SheetDescription>
        </SheetHeader>

        <div className="mt-4 space-y-3">
          {pesananTertahan.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted">
              <Clock className="h-12 w-12 mb-2" />
              <p className="text-sm">Tidak ada pesanan tertahan</p>
            </div>
          ) : (
            pesananTertahan.map((pesanan) => {
              const totalItem = pesanan.items.reduce(
                (sum, i) => sum + i.harga * i.jumlah,
                0,
              );
              return (
                <div key={pesanan.id} className="rounded-lg border p-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium">
                        {pesanan.pelangganNama || 'Tanpa Pelanggan'}
                      </p>
                      <p className="text-xs text-muted">
                        {formatWaktu(pesanan.waktu)} - {pesanan.items.length} item
                      </p>
                    </div>
                    <p className="text-sm font-bold">{formatRupiah(totalItem)}</p>
                  </div>

                  <div className="mt-2 text-xs text-muted">
                    {pesanan.items.slice(0, 3).map((item) => (
                      <span key={item.produkId} className="mr-1">
                        {item.nama} ({item.jumlah}),
                      </span>
                    ))}
                    {pesanan.items.length > 3 && <span>...</span>}
                  </div>

                  <div className="mt-2 flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 gap-1"
                      onClick={() => {
                        onPanggil(pesanan.id);
                        onClose();
                      }}
                    >
                      <RotateCcw className="h-3 w-3" />
                      Panggil
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1 text-danger"
                      onClick={() => onHapus(pesanan.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
