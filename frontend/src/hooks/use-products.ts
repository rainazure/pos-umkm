'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { Product } from '@/types';

interface DaftarProdukParams {
  halaman?: number;
  perHalaman?: number;
  cari?: string;
  kategoriId?: string;
}

interface DaftarProdukResponse {
  data: Product[];
  total: number;
  halaman: number;
  totalHalaman: number;
}

export function useDaftarProduk(params: DaftarProdukParams = {}) {
  return useQuery<DaftarProdukResponse>({
    queryKey: ['produk', params],
    queryFn: async () => {
      const { data } = await api.get('/v1/produk', {
        params: {
          halaman: params.halaman || 1,
          perHalaman: params.perHalaman || 20,
          cari: params.cari,
          kategoriId: params.kategoriId,
        },
      });
      return data;
    },
  });
}

export function useDetailProduk(id: string) {
  return useQuery<Product>({
    queryKey: ['produk', id],
    queryFn: async () => {
      const { data } = await api.get(`/v1/produk/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

interface TambahProdukData {
  nama: string;
  sku: string;
  barcode?: string;
  kategoriId?: string;
  satuanId?: string;
  hargaBeli: number;
  hargaJual: number;
  stok: number;
  stokMinimum?: number;
  deskripsi?: string;
}

export function useTambahProduk() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (produk: TambahProdukData) => {
      const { data } = await api.post('/v1/produk', produk);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['produk'] });
    },
  });
}

export function useUpdateProduk() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...produk }: TambahProdukData & { id: string }) => {
      const { data } = await api.put(`/v1/produk/${id}`, produk);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['produk'] });
    },
  });
}

export function useHapusProduk() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/v1/produk/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['produk'] });
    },
  });
}
