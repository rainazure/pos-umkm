import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePelangganDto } from './dto/create-pelanggan.dto';
import { UpdatePelangganDto } from './dto/update-pelanggan.dto';

@Injectable()
export class PelangganService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(tenantId: string, cari?: string) {
    const where: Record<string, unknown> = {
      tenant_id: tenantId,
      deleted_at: null,
    };

    if (cari) {
      where.OR = [
        { name: { contains: cari, mode: 'insensitive' } },
        { phone: { contains: cari } },
        { email: { contains: cari, mode: 'insensitive' } },
      ];
    }

    return this.prisma.customer.findMany({
      where,
      orderBy: { created_at: 'desc' },
    });
  }

  async findById(tenantId: string, id: string) {
    const pelanggan = await this.prisma.customer.findFirst({
      where: { id, tenant_id: tenantId, deleted_at: null },
    });

    if (!pelanggan) {
      throw new NotFoundException('Pelanggan tidak ditemukan');
    }

    return pelanggan;
  }

  async riwayatPembelian(tenantId: string, id: string) {
    await this.findById(tenantId, id);

    return this.prisma.transaction.findMany({
      where: { tenant_id: tenantId, customer_id: id },
      include: { items: true },
      orderBy: { created_at: 'desc' },
    });
  }

  async create(tenantId: string, dto: CreatePelangganDto) {
    return this.prisma.customer.create({
      data: {
        tenant_id: tenantId,
        name: dto.nama,
        phone: dto.nomorTelepon,
        email: dto.email,
        address: dto.alamat,
        notes: dto.catatan,
      },
    });
  }

  async update(tenantId: string, id: string, dto: UpdatePelangganDto) {
    await this.findById(tenantId, id);

    return this.prisma.customer.update({
      where: { id },
      data: {
        ...(dto.nama !== undefined && { name: dto.nama }),
        ...(dto.nomorTelepon !== undefined && { phone: dto.nomorTelepon }),
        ...(dto.email !== undefined && { email: dto.email }),
        ...(dto.alamat !== undefined && { address: dto.alamat }),
        ...(dto.catatan !== undefined && { notes: dto.catatan }),
      },
    });
  }

  async delete(tenantId: string, id: string) {
    await this.findById(tenantId, id);

    await this.prisma.customer.update({
      where: { id },
      data: { deleted_at: new Date() },
    });

    return { message: 'Pelanggan berhasil dihapus' };
  }
}
