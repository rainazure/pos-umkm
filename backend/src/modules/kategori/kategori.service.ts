import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateKategoriDto } from './dto/create-kategori.dto';
import { UpdateKategoriDto } from './dto/update-kategori.dto';

@Injectable()
export class KategoriService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(tenantId: string) {
    return this.prisma.category.findMany({
      where: { tenant_id: tenantId, deleted_at: null },
      include: { children: true, parent: true },
      orderBy: { name: 'asc' },
    });
  }

  async findById(tenantId: string, id: string) {
    const kategori = await this.prisma.category.findFirst({
      where: { id, tenant_id: tenantId, deleted_at: null },
      include: { children: true, parent: true, products: true },
    });

    if (!kategori) {
      throw new NotFoundException('Kategori tidak ditemukan');
    }

    return kategori;
  }

  async create(tenantId: string, dto: CreateKategoriDto) {
    return this.prisma.category.create({
      data: {
        tenant_id: tenantId,
        name: dto.nama,
        description: dto.deskripsi,
        parent_id: dto.parentId,
      },
      include: { parent: true },
    });
  }

  async update(tenantId: string, id: string, dto: UpdateKategoriDto) {
    await this.findById(tenantId, id);

    return this.prisma.category.update({
      where: { id },
      data: {
        ...(dto.nama !== undefined && { name: dto.nama }),
        ...(dto.deskripsi !== undefined && { description: dto.deskripsi }),
        ...(dto.parentId !== undefined && { parent_id: dto.parentId }),
      },
      include: { parent: true, children: true },
    });
  }

  async delete(tenantId: string, id: string) {
    await this.findById(tenantId, id);

    await this.prisma.category.update({
      where: { id },
      data: { deleted_at: new Date() },
    });

    return { message: 'Kategori berhasil dihapus' };
  }
}
