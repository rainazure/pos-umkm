import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async listTenants() {
    return this.prisma.tenant.findMany({
      include: {
        subscription: { include: { plan: true } },
        _count: { select: { users: true, outlets: true } },
      },
      orderBy: { created_at: 'desc' },
    });
  }

  async suspendTenant(id: string) {
    const tenant = await this.prisma.tenant.findUnique({ where: { id } });
    if (!tenant) {
      throw new NotFoundException('Tenant tidak ditemukan');
    }

    return this.prisma.tenant.update({
      where: { id },
      data: { is_active: !tenant.is_active },
    });
  }

  async updatePlan(tenantId: string, planId: string) {
    const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) {
      throw new NotFoundException('Tenant tidak ditemukan');
    }

    return this.prisma.tenantSubscription.upsert({
      where: { tenant_id: tenantId },
      update: { plan_id: planId },
      create: {
        tenant_id: tenantId,
        plan_id: planId,
        status: 'active',
      },
    });
  }

  async analytics() {
    const [totalTenants, activeTenants, subscriptions] = await Promise.all([
      this.prisma.tenant.count(),
      this.prisma.tenant.count({ where: { is_active: true } }),
      this.prisma.tenantSubscription.findMany({
        where: { status: 'active' },
        include: { plan: true },
      }),
    ]);

    const mrr = subscriptions.reduce(
      (sum, s) => sum + Number(s.plan.price_monthly),
      0,
    );
    const arr = mrr * 12;

    return {
      totalTenants,
      tenantAktif: activeTenants,
      tenantNonAktif: totalTenants - activeTenants,
      mrr,
      arr,
      jumlahLangganan: subscriptions.length,
    };
  }
}
