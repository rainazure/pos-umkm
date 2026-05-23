import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryLaporanDto } from './dto/query-laporan.dto';

@Injectable()
export class LaporanService {
  constructor(private readonly prisma: PrismaService) {}

  private buildDateFilter(dari?: string, sampai?: string) {
    if (!dari && !sampai) return undefined;
    return {
      ...(dari && { gte: new Date(dari) }),
      ...(sampai && { lte: new Date(sampai) }),
    };
  }

  async ringkasanPenjualan(tenantId: string, query: QueryLaporanDto) {
    const dateFilter = this.buildDateFilter(query.dari, query.sampai);
    const where: Record<string, unknown> = {
      tenant_id: tenantId,
      status: 'completed',
    };
    if (dateFilter) where.created_at = dateFilter;
    if (query.outletId) where.outlet_id = query.outletId;

    const transactions = await this.prisma.transaction.findMany({ where });

    const totalPenjualan = transactions.reduce((sum, t) => sum + Number(t.total_amount), 0);
    const totalDiskon = transactions.reduce((sum, t) => sum + Number(t.discount_amount), 0);
    const totalPajak = transactions.reduce((sum, t) => sum + Number(t.tax_amount), 0);
    const jumlahTransaksi = transactions.length;

    return {
      totalPenjualan,
      totalDiskon,
      totalPajak,
      jumlahTransaksi,
      rataRata: jumlahTransaksi > 0 ? totalPenjualan / jumlahTransaksi : 0,
    };
  }

  async penjualanPerProduk(tenantId: string, query: QueryLaporanDto) {
    const dateFilter = this.buildDateFilter(query.dari, query.sampai);
    const where: Record<string, unknown> = {
      transaction: { tenant_id: tenantId, status: 'completed' },
    };
    if (dateFilter) {
      (where.transaction as Record<string, unknown>).created_at = dateFilter;
    }
    if (query.outletId) {
      (where.transaction as Record<string, unknown>).outlet_id = query.outletId;
    }

    const items = await this.prisma.transactionItem.findMany({
      where,
      include: { product: { select: { id: true, name: true, sku: true } } },
    });

    // Group by product
    const grouped = new Map<string, { namaProduk: string; sku: string; jumlahTerjual: number; totalPendapatan: number }>();
    for (const item of items) {
      const existing = grouped.get(item.product_id);
      if (existing) {
        existing.jumlahTerjual += item.quantity;
        existing.totalPendapatan += Number(item.subtotal);
      } else {
        grouped.set(item.product_id, {
          namaProduk: item.product_name,
          sku: item.product.sku,
          jumlahTerjual: item.quantity,
          totalPendapatan: Number(item.subtotal),
        });
      }
    }

    return Array.from(grouped.values()).sort((a, b) => b.totalPendapatan - a.totalPendapatan);
  }

  async penjualanPerKategori(tenantId: string, query: QueryLaporanDto) {
    const dateFilter = this.buildDateFilter(query.dari, query.sampai);
    const where: Record<string, unknown> = {
      transaction: { tenant_id: tenantId, status: 'completed' },
    };
    if (dateFilter) {
      (where.transaction as Record<string, unknown>).created_at = dateFilter;
    }

    const items = await this.prisma.transactionItem.findMany({
      where,
      include: { product: { include: { category: true } } },
    });

    const grouped = new Map<string, { namaKategori: string; jumlahTerjual: number; totalPendapatan: number }>();
    for (const item of items) {
      const kategoriId = item.product.category_id ?? 'tanpa-kategori';
      const namaKategori = item.product.category?.name ?? 'Tanpa Kategori';
      const existing = grouped.get(kategoriId);
      if (existing) {
        existing.jumlahTerjual += item.quantity;
        existing.totalPendapatan += Number(item.subtotal);
      } else {
        grouped.set(kategoriId, {
          namaKategori,
          jumlahTerjual: item.quantity,
          totalPendapatan: Number(item.subtotal),
        });
      }
    }

    return Array.from(grouped.values()).sort((a, b) => b.totalPendapatan - a.totalPendapatan);
  }

  async penjualanPerKasir(tenantId: string, query: QueryLaporanDto) {
    const dateFilter = this.buildDateFilter(query.dari, query.sampai);
    const where: Record<string, unknown> = {
      tenant_id: tenantId,
      status: 'completed',
    };
    if (dateFilter) where.created_at = dateFilter;
    if (query.outletId) where.outlet_id = query.outletId;

    const transactions = await this.prisma.transaction.findMany({
      where,
      include: { shift: { include: { user: { select: { id: true, name: true } } } } },
    });

    const grouped = new Map<string, { namaKasir: string; jumlahTransaksi: number; totalPenjualan: number }>();
    for (const t of transactions) {
      const kasirId = t.shift?.user?.id ?? 'unknown';
      const namaKasir = t.shift?.user?.name ?? 'Tidak Diketahui';
      const existing = grouped.get(kasirId);
      if (existing) {
        existing.jumlahTransaksi += 1;
        existing.totalPenjualan += Number(t.total_amount);
      } else {
        grouped.set(kasirId, {
          namaKasir,
          jumlahTransaksi: 1,
          totalPenjualan: Number(t.total_amount),
        });
      }
    }

    return Array.from(grouped.values()).sort((a, b) => b.totalPenjualan - a.totalPenjualan);
  }

  async metodePembayaran(tenantId: string, query: QueryLaporanDto) {
    const dateFilter = this.buildDateFilter(query.dari, query.sampai);
    const where: Record<string, unknown> = {
      tenant_id: tenantId,
      status: 'completed',
    };
    if (dateFilter) where.created_at = dateFilter;
    if (query.outletId) where.outlet_id = query.outletId;

    const transactions = await this.prisma.transaction.findMany({ where });

    const grouped = new Map<string, { metode: string; jumlahTransaksi: number; totalPembayaran: number }>();
    for (const t of transactions) {
      const existing = grouped.get(t.payment_method);
      if (existing) {
        existing.jumlahTransaksi += 1;
        existing.totalPembayaran += Number(t.total_amount);
      } else {
        grouped.set(t.payment_method, {
          metode: t.payment_method,
          jumlahTransaksi: 1,
          totalPembayaran: Number(t.total_amount),
        });
      }
    }

    return Array.from(grouped.values());
  }

  async stokRendah(tenantId: string) {
    const products = await this.prisma.product.findMany({
      where: {
        tenant_id: tenantId,
        deleted_at: null,
        is_active: true,
        track_stock: true,
      },
      include: { category: true },
    });

    return products
      .filter((p) => p.stock <= p.min_stock)
      .map((p) => ({
        id: p.id,
        nama: p.name,
        sku: p.sku,
        stok: p.stock,
        stokMinimum: p.min_stock,
        kategori: p.category?.name ?? null,
      }));
  }

  async inventori(tenantId: string, query: QueryLaporanDto) {
    const products = await this.prisma.product.findMany({
      where: {
        tenant_id: tenantId,
        deleted_at: null,
        is_active: true,
      },
      include: { category: true },
    });

    return products.map((p) => ({
      id: p.id,
      nama: p.name,
      sku: p.sku,
      kategori: p.category?.name ?? null,
      stok: p.stock,
      hargaBeli: Number(p.cost_price),
      hargaJual: Number(p.sell_price),
      nilaiStok: p.stock * Number(p.cost_price),
    }));
  }
}
