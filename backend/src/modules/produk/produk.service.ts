import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateProdukDto } from './dto/create-produk.dto';
import { UpdateProdukDto } from './dto/update-produk.dto';
import { QueryProdukDto } from './dto/query-produk.dto';

@Injectable()
export class ProdukService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(tenantId: string, query: QueryProdukDto) {
    const { halaman = 1, limit = 20, cari, kategoriId, barcode, sku } = query;
    const skip = (halaman - 1) * limit;

    const where: Record<string, unknown> = {
      tenant_id: tenantId,
      deleted_at: null,
    };

    if (cari) {
      where.name = { contains: cari, mode: 'insensitive' };
    }
    if (kategoriId) {
      where.category_id = kategoriId;
    }
    if (barcode) {
      where.barcode = barcode;
    }
    if (sku) {
      where.sku = sku;
    }

    const [data, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        include: { category: true, unit: true },
        orderBy: { created_at: 'desc' },
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        halaman,
        limit,
        totalHalaman: Math.ceil(total / limit),
      },
    };
  }

  async findById(tenantId: string, id: string) {
    const produk = await this.prisma.product.findFirst({
      where: { id, tenant_id: tenantId, deleted_at: null },
      include: { category: true, unit: true, variants: true },
    });

    if (!produk) {
      throw new NotFoundException('Produk tidak ditemukan');
    }

    return produk;
  }

  async create(tenantId: string, dto: CreateProdukDto) {
    return this.prisma.product.create({
      data: {
        tenant_id: tenantId,
        name: dto.nama,
        description: dto.deskripsi,
        sku: dto.sku,
        barcode: dto.barcode,
        category_id: dto.kategoriId,
        unit_id: dto.satuanId,
        cost_price: dto.hargaBeli,
        sell_price: dto.hargaJual,
        stock: dto.stok ?? 0,
        min_stock: dto.stokMinimum ?? 0,
        max_stock: dto.stokMaksimum,
        image_url: dto.gambarUrl,
        is_active: dto.aktif ?? true,
        track_stock: dto.lacakStok ?? true,
      },
      include: { category: true, unit: true },
    });
  }

  async update(tenantId: string, id: string, dto: UpdateProdukDto) {
    await this.findById(tenantId, id);

    return this.prisma.product.update({
      where: { id },
      data: {
        ...(dto.nama !== undefined && { name: dto.nama }),
        ...(dto.deskripsi !== undefined && { description: dto.deskripsi }),
        ...(dto.sku !== undefined && { sku: dto.sku }),
        ...(dto.barcode !== undefined && { barcode: dto.barcode }),
        ...(dto.kategoriId !== undefined && { category_id: dto.kategoriId }),
        ...(dto.satuanId !== undefined && { unit_id: dto.satuanId }),
        ...(dto.hargaBeli !== undefined && { cost_price: dto.hargaBeli }),
        ...(dto.hargaJual !== undefined && { sell_price: dto.hargaJual }),
        ...(dto.stok !== undefined && { stock: dto.stok }),
        ...(dto.stokMinimum !== undefined && { min_stock: dto.stokMinimum }),
        ...(dto.stokMaksimum !== undefined && { max_stock: dto.stokMaksimum }),
        ...(dto.gambarUrl !== undefined && { image_url: dto.gambarUrl }),
        ...(dto.aktif !== undefined && { is_active: dto.aktif }),
        ...(dto.lacakStok !== undefined && { track_stock: dto.lacakStok }),
      },
      include: { category: true, unit: true },
    });
  }

  async delete(tenantId: string, id: string) {
    await this.findById(tenantId, id);

    await this.prisma.product.update({
      where: { id },
      data: { deleted_at: new Date() },
    });

    return { message: 'Produk berhasil dihapus' };
  }
}
