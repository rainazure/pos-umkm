import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateOutletDto } from './dto/create-outlet.dto';
import { UpdateOutletDto } from './dto/update-outlet.dto';

@Injectable()
export class OutletService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(tenantId: string) {
    return this.prisma.outlet.findMany({
      where: { tenant_id: tenantId, deleted_at: null },
      orderBy: { created_at: 'asc' },
    });
  }

  async findById(tenantId: string, id: string) {
    const outlet = await this.prisma.outlet.findFirst({
      where: { id, tenant_id: tenantId, deleted_at: null },
    });

    if (!outlet) {
      throw new NotFoundException('Outlet tidak ditemukan');
    }

    return outlet;
  }

  async create(tenantId: string, dto: CreateOutletDto) {
    return this.prisma.outlet.create({
      data: {
        tenant_id: tenantId,
        name: dto.nama,
        address: dto.alamat,
        phone: dto.nomorTelepon,
      },
    });
  }

  async update(tenantId: string, id: string, dto: UpdateOutletDto) {
    await this.findById(tenantId, id);

    return this.prisma.outlet.update({
      where: { id },
      data: {
        ...(dto.nama !== undefined && { name: dto.nama }),
        ...(dto.alamat !== undefined && { address: dto.alamat }),
        ...(dto.nomorTelepon !== undefined && { phone: dto.nomorTelepon }),
      },
    });
  }

  async delete(tenantId: string, id: string) {
    await this.findById(tenantId, id);

    await this.prisma.outlet.update({
      where: { id },
      data: { deleted_at: new Date() },
    });

    return { message: 'Outlet berhasil dihapus' };
  }
}
