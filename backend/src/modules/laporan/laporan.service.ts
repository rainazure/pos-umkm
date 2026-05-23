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

    const result = await this.prisma.transaction.aggregate({
      where,
      _sum: { total_amount: true, discount_amount: true, tax_amount: true },
      _count: true,
    });

    const totalPenjualan = Number(result._sum.total_amount ?? 0);
    const totalDiskon = Number(result._sum.discount_amount ?? 0);
    const totalPajak = Number(result._sum.tax_amount ?? 0);
    const jumlahTransaksi = result._count;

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
    const transactionWhere: Record<string, unknown> = {
      tenant_id: tenantId,
      status: 'completed',
    };
    if (dateFilter) transactionWhere.created_at = dateFilter;
    if (query.outletId) transactionWhere.outlet_id = query.outletId;

    const grouped = await this.prisma.transactionItem.groupBy({
      by: ['product_id', 'product_name'],
      where: { transaction: transactionWhere },
      _sum: { subtotal: true, quantity: true },
      _count: true,
    });

    return grouped
      .map((g) => ({
        produkId: g.product_id,
        namaProduk: g.product_name,
        jumlahTerjual: g._sum.quantity ?? 0,
        totalPendapatan: Number(g._sum.subtotal ?? 0),
        jumlahTransaksi: g._count,
      }))
      .sort((a, b) => b.totalPendapatan - a.totalPendapatan);
  }

  async penjualanPerKategori(tenantId: string, query: QueryLaporanDto) {
    const dateFilter = this.buildDateFilter(query.dari, query.sampai);
    const transactionWhere: Record<string, unknown> = {
      tenant_id: tenantId,
      status: 'completed',
    };
    if (dateFilter) transactionWhere.created_at = dateFilter;
    if (query.outletId) transactionWhere.outlet_id = query.outletId;

    const items = await this.prisma.transactionItem.findMany({
      where: { transaction: transactionWhere },
      select: {
        quantity: true,
        subtotal: true,
        product: { select: { category_id: true, category: { select: { name: true } } } },
      },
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
      select: {
        total_amount: true,
        shift: { select: { user: { select: { id: true, name: true } } } },
      },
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

    const grouped = await this.prisma.transaction.groupBy({
      by: ['payment_method'],
      where,
      _sum: { total_amount: true },
      _count: true,
    });

    return grouped.map((g) => ({
      metode: g.payment_method,
      jumlahTransaksi: g._count,
      totalPembayaran: Number(g._sum.total_amount ?? 0),
    }));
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
