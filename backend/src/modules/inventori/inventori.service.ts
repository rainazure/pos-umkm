import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { StokMasukDto } from './dto/stok-masuk.dto';
import { StokKeluarDto } from './dto/stok-keluar.dto';
import { PenyesuaianDto } from './dto/penyesuaian.dto';

@Injectable()
export class InventoriService {
  constructor(private readonly prisma: PrismaService) {}

  async stokMasuk(tenantId: string, userId: string, dto: StokMasukDto) {
    const product = await this.prisma.product.findFirst({
      where: { id: dto.produkId, tenant_id: tenantId, deleted_at: null },
    });

    if (!product) {
      throw new NotFoundException('Produk tidak ditemukan');
    }

    await this.prisma.$transaction([
      this.prisma.product.update({
        where: { id: dto.produkId },
        data: { stock: { increment: dto.jumlah } },
      }),
      this.prisma.inventoryMovement.create({
        data: {
          tenant_id: tenantId,
          product_id: dto.produkId,
          outlet_id: dto.outletId,
          type: 'in',
          quantity: dto.jumlah,
          reference_id: dto.referensi,
          notes: dto.catatan,
        },
      }),
    ]);

    return { message: 'Stok masuk berhasil dicatat' };
  }

  async stokKeluar(tenantId: string, userId: string, dto: StokKeluarDto) {
    const product = await this.prisma.product.findFirst({
      where: { id: dto.produkId, tenant_id: tenantId, deleted_at: null },
    });

    if (!product) {
      throw new NotFoundException('Produk tidak ditemukan');
    }

    if (product.stock < dto.jumlah) {
      throw new BadRequestException(
        `Stok tidak cukup. Tersedia: ${product.stock}`,
      );
    }

    await this.prisma.$transaction([
      this.prisma.product.update({
        where: { id: dto.produkId },
        data: { stock: { decrement: dto.jumlah } },
      }),
      this.prisma.inventoryMovement.create({
        data: {
          tenant_id: tenantId,
          product_id: dto.produkId,
          outlet_id: dto.outletId,
          type: 'out',
          quantity: dto.jumlah,
          reference_id: dto.referensi,
          notes: dto.catatan,
        },
      }),
    ]);

    return { message: 'Stok keluar berhasil dicatat' };
  }

  async penyesuaian(tenantId: string, userId: string, dto: PenyesuaianDto) {
    const product = await this.prisma.product.findFirst({
      where: { id: dto.produkId, tenant_id: tenantId, deleted_at: null },
    });

    if (!product) {
      throw new NotFoundException('Produk tidak ditemukan');
    }

    const selisih = dto.stokBaru - product.stock;

    await this.prisma.$transaction([
      this.prisma.product.update({
        where: { id: dto.produkId },
        data: { stock: dto.stokBaru },
      }),
      this.prisma.inventoryMovement.create({
        data: {
          tenant_id: tenantId,
          product_id: dto.produkId,
          outlet_id: dto.outletId,
          type: 'adjustment',
          quantity: selisih,
          notes: dto.catatan ?? `Penyesuaian stok oleh ${userId}`,
        },
      }),
      this.prisma.stockAdjustment.create({
        data: {
          tenant_id: tenantId,
          outlet_id: dto.outletId,
          reason: dto.alasan,
          notes: dto.catatan,
          adjusted_by: userId,
        },
      }),
    ]);

    return { message: 'Penyesuaian stok berhasil' };
  }

  async pergerakan(tenantId: string, produkId?: string, outletId?: string) {
    const where: Record<string, unknown> = { tenant_id: tenantId };
    if (produkId) where.product_id = produkId;
    if (outletId) where.outlet_id = outletId;

    return this.prisma.inventoryMovement.findMany({
      where,
      include: { product: { select: { id: true, name: true, sku: true } } },
      orderBy: { created_at: 'desc' },
      take: 100,
    });
  }

  async getStokRendah(tenantId: string) {
    const products = await this.prisma.product.findMany({
      where: {
        tenant_id: tenantId,
        deleted_at: null,
        is_active: true,
        track_stock: true,
      },
    });

    return products.filter((p) => p.stock <= p.min_stock);
  }
}
