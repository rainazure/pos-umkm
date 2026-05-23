import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        avatar_url: true,
        tenant_id: true,
        is_active: true,
        created_at: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async findByTenant(tenantId: string) {
    return this.prisma.user.findMany({
      where: { tenant_id: tenantId, deleted_at: null },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        avatar_url: true,
        is_active: true,
        created_at: true,
      },
    });
  }

  async create(tenantId: string, dto: CreateUserDto) {
    const hashedPassword = await bcrypt.hash(dto.password, 12);

    return this.prisma.user.create({
      data: {
        tenant_id: tenantId,
        email: dto.email,
        password: hashedPassword,
        name: dto.name,
        phone: dto.phone,
        role: dto.role,
        outlet_id: dto.outlet_id,
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        is_active: true,
        created_at: true,
      },
    });
  }

  async update(id: string, tenantId: string, data: Partial<CreateUserDto>) {
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 12);
    }

    return this.prisma.user.update({
      where: { id, tenant_id: tenantId },
      data,
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        is_active: true,
      },
    });
  }

  async softDelete(id: string, tenantId: string) {
    return this.prisma.user.update({
      where: { id, tenant_id: tenantId },
      data: { deleted_at: new Date(), is_active: false },
    });
  }
}
