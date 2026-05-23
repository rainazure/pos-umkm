'use client';

import { useState, useEffect, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, User, X, Loader2 } from 'lucide-react';
import api from '@/lib/api';

interface Pelanggan {
  id: string;
  nama: string;
  telepon: string | null;
}

interface CustomerSelectProps {
  open: boolean;
  onClose: () => void;
  onPilih: (id: string | null, nama: string | null) => void;
}

function useDebounce(value: string, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

export function CustomerSelect({ open, onClose, onPilih }: CustomerSelectProps) {
  const [cari, setCari] = useState('');
  const debouncedCari = useDebounce(cari, 300);

  const { data, isLoading } = useQuery<{ data: Pelanggan[] }>({
    queryKey: ['pelanggan', debouncedCari],
    queryFn: async () => {
      const params: Record<string, string> = {};
      if (debouncedCari) params.cari = debouncedCari;
      const response = await api.get('/v1/pelanggan', { params });
      return response.data;
    },
    enabled: open,
  });

  const pelangganList = data?.data ?? [];

  const handleClose = useCallback(() => {
    setCari('');
    onClose();
  }, [onClose]);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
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
            handleClose();
          }}
        >
          <X className="h-4 w-4" />
          Tanpa Pelanggan
        </Button>

        <div className="max-h-64 overflow-y-auto space-y-1">
          {isLoading ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-5 w-5 animate-spin text-muted" />
              <span className="ml-2 text-sm text-muted">Memuat...</span>
            </div>
          ) : pelangganList.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted">
              {cari ? 'Pelanggan tidak ditemukan' : 'Belum ada pelanggan'}
            </p>
          ) : (
            pelangganList.map((p) => (
              <button
                key={p.id}
                className="flex w-full items-center gap-3 rounded-md p-2 text-left hover:bg-secondary transition-colors"
                onClick={() => {
                  onPilih(p.id, p.nama);
                  handleClose();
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
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
