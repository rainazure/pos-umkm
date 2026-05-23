'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { Transaction } from '@/types';

interface DaftarTransaksiParams {
  halaman?: number;
  perHalaman?: number;
  status?: string;
  dariTanggal?: string;
  sampaiTanggal?: string;
}

interface DaftarTransaksiResponse {
  data: Transaction[];
  total: number;
  halaman: number;
  totalHalaman: number;
}

export function useDaftarTransaksi(params: DaftarTransaksiParams = {}) {
  return useQuery<DaftarTransaksiResponse>({
    queryKey: ['transaksi', params],
    queryFn: async () => {
      const { data } = await api.get('/v1/transaksi', {
        params: {
          halaman: params.halaman || 1,
          perHalaman: params.perHalaman || 20,
          status: params.status,
          dariTanggal: params.dariTanggal,
          sampaiTanggal: params.sampaiTanggal,
        },
      });
      return data;
    },
  });
}

export function useDetailTransaksi(id: string) {
  return useQuery<Transaction>({
    queryKey: ['transaksi', id],
    queryFn: async () => {
      const { data } = await api.get(`/v1/transaksi/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

interface BuatTransaksiData {
  items: Array<{
    produkId: string;
    jumlah: number;
    diskon?: number;
  }>;
  pelangganId?: string | null;
  metodePembayaran: string;
  jumlahBayar: number;
  diskon?: number;
  catatan?: string;
}

export function useBuatTransaksi() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (transaksi: BuatTransaksiData) => {
      const { data } = await api.post('/v1/transaksi', transaksi);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transaksi'] });
      queryClient.invalidateQueries({ queryKey: ['produk'] });
    },
  });
}

export function useRefundTransaksi() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post(`/v1/transaksi/${id}/refund`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transaksi'] });
      queryClient.invalidateQueries({ queryKey: ['produk'] });
    },
  });
}
