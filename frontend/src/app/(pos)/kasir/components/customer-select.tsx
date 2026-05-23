'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, User, X } from 'lucide-react';

interface Pelanggan {
  id: string;
  nama: string;
  telepon: string | null;
}

const pelangganDummy: Pelanggan[] = [
  { id: '1', nama: 'Budi Santoso', telepon: '081234567890' },
  { id: '2', nama: 'Siti Rahayu', telepon: '081234567891' },
  { id: '3', nama: 'Ahmad Wijaya', telepon: '081234567892' },
  { id: '4', nama: 'Dewi Lestari', telepon: '081234567893' },
  { id: '5', nama: 'Joko Prasetyo', telepon: '081234567894' },
];

interface CustomerSelectProps {
  open: boolean;
  onClose: () => void;
  onPilih: (id: string | null, nama: string | null) => void;
}

export function CustomerSelect({ open, onClose, onPilih }: CustomerSelectProps) {
  const [cari, setCari] = useState('');

  const pelangganFiltered = pelangganDummy.filter((p) =>
    p.nama.toLowerCase().includes(cari.toLowerCase()) ||
    (p.telepon && p.telepon.includes(cari)),
  );

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Pilih Pelanggan</DialogTitle>
          <DialogDescription>
            Cari dan pilih pelanggan untuk transaksi ini
          </DialogDescription>
        </DialogHeader>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input
            placeholder="Cari nama atau telepon..."
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            className="pl-9"
          />
        </div>

        <Button
          variant="outline"
          className="w-full gap-1 justify-start"
          onClick={() => {
            onPilih(null, null);
            onClose();
          }}
        >
          <X className="h-4 w-4" />
          Tanpa Pelanggan
        </Button>

        <div className="max-h-64 overflow-y-auto space-y-1">
          {pelangganFiltered.map((p) => (
            <button
              key={p.id}
              className="flex w-full items-center gap-3 rounded-md p-2 text-left hover:bg-secondary transition-colors"
              onClick={() => {
                onPilih(p.id, p.nama);
                onClose();
              }}
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                <User className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">{p.nama}</p>
                <p className="text-xs text-muted">{p.telepon}</p>
              </div>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
