import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';

@Injectable()
export class SupplierService {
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
      ];
    }

    return this.prisma.supplier.findMany({
      where,
      orderBy: { created_at: 'desc' },
    });
  }

  async findById(tenantId: string, id: string) {
    const supplier = await this.prisma.supplier.findFirst({
      where: { id, tenant_id: tenantId, deleted_at: null },
    });

    if (!supplier) {
      throw new NotFoundException('Supplier tidak ditemukan');
    }

    return supplier;
  }

  async create(tenantId: string, dto: CreateSupplierDto) {
    return this.prisma.supplier.create({
      data: {
        tenant_id: tenantId,
        name: dto.nama,
        contact_name: dto.namaKontak,
        phone: dto.nomorTelepon,
        email: dto.email,
        address: dto.alamat,
        notes: dto.catatan,
      },
    });
  }

  async update(tenantId: string, id: string, dto: UpdateSupplierDto) {
    await this.findById(tenantId, id);

    return this.prisma.supplier.update({
      where: { id },
      data: {
        ...(dto.nama !== undefined && { name: dto.nama }),
        ...(dto.namaKontak !== undefined && { contact_name: dto.namaKontak }),
        ...(dto.nomorTelepon !== undefined && { phone: dto.nomorTelepon }),
        ...(dto.email !== undefined && { email: dto.email }),
        ...(dto.alamat !== undefined && { address: dto.alamat }),
        ...(dto.catatan !== undefined && { notes: dto.catatan }),
      },
    });
  }

  async delete(tenantId: string, id: string) {
    await this.findById(tenantId, id);

    await this.prisma.supplier.update({
      where: { id },
      data: { deleted_at: new Date() },
    });

    return { message: 'Supplier berhasil dihapus' };
  }
}
