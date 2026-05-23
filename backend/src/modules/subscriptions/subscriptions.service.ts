import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class SubscriptionsService {
  constructor(private prisma: PrismaService) {}

  async getPlans() {
    return this.prisma.subscriptionPlan.findMany({
      where: { is_active: true },
      include: {
        feature_flags: true,
      },
    });
  }

  async getTenantSubscription(tenantId: string) {
    const subscription = await this.prisma.tenantSubscription.findUnique({
      where: { tenant_id: tenantId },
      include: {
        plan: {
          include: {
            feature_flags: true,
          },
        },
      },
    });

    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    return subscription;
  }

  async getTenantFeatures(tenantId: string) {
    const subscription = await this.prisma.tenantSubscription.findUnique({
      where: { tenant_id: tenantId },
      include: {
        plan: {
          include: {
            feature_flags: true,
          },
        },
      },
    });

    const tenantFeatures = await this.prisma.tenantFeature.findMany({
      where: { tenant_id: tenantId },
    });

    const planFeatures = subscription?.plan.feature_flags
      .filter((f) => f.is_enabled)
      .map((f) => f.feature_key) || [];

    const additionalFeatures = tenantFeatures
      .filter((f) => f.is_enabled)
      .map((f) => f.feature_key);

    return [...new Set([...planFeatures, ...additionalFeatures])];
  }

  async hasFeature(tenantId: string, featureKey: string): Promise<boolean> {
    const features = await this.getTenantFeatures(tenantId);
    return features.includes(featureKey);
  }
}
