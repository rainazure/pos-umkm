import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { BukaShiftDto } from './dto/buka-shift.dto';
import { TutupShiftDto } from './dto/tutup-shift.dto';

@Injectable()
export class ShiftService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(tenantId: string) {
    return this.prisma.shift.findMany({
      where: { tenant_id: tenantId },
      include: { user: { select: { id: true, name: true, email: true } }, outlet: true },
      orderBy: { created_at: 'desc' },
    });
  }

  async buka(tenantId: string, userId: string, dto: BukaShiftDto) {
    // Check if user already has an open shift
    const openShift = await this.prisma.shift.findFirst({
      where: { tenant_id: tenantId, user_id: userId, closed_at: null },
    });

    if (openShift) {
      throw new BadRequestException('Anda masih memiliki shift yang terbuka');
    }

    return this.prisma.shift.create({
      data: {
        tenant_id: tenantId,
        outlet_id: dto.outletId,
        user_id: userId,
        opening_cash: dto.kasAwal,
      },
      include: { user: { select: { id: true, name: true } }, outlet: true },
    });
  }

  async tutup(tenantId: string, dto: TutupShiftDto) {
    const shift = await this.prisma.shift.findFirst({
      where: { id: dto.shiftId, tenant_id: tenantId, closed_at: null },
    });

    if (!shift) {
      throw new NotFoundException('Shift tidak ditemukan atau sudah ditutup');
    }

    // Calculate expected cash from transactions
    const transactions = await this.prisma.transaction.findMany({
      where: { shift_id: shift.id, status: 'completed', payment_method: 'cash' },
    });

    const totalCashSales = transactions.reduce(
      (sum, t) => sum + Number(t.total_amount),
      0,
    );
    const expectedCash = Number(shift.opening_cash) + totalCashSales;
    const difference = dto.kasAkhir - expectedCash;

    // Calculate totals for cash drawer report
    const allTransactions = await this.prisma.transaction.findMany({
      where: { shift_id: shift.id, status: 'completed' },
    });

    const totalSales = allTransactions.reduce(
      (sum, t) => sum + Number(t.total_amount),
      0,
    );
    const totalNonCash = allTransactions
      .filter((t) => t.payment_method !== 'cash')
      .reduce((sum, t) => sum + Number(t.total_amount), 0);

    const refunds = await this.prisma.transaction.findMany({
      where: { shift_id: shift.id, status: 'refunded' },
    });
    const totalRefunds = refunds.reduce(
      (sum, t) => sum + Number(t.total_amount),
      0,
    );

    // Update shift and create report
    const [updatedShift] = await this.prisma.$transaction([
      this.prisma.shift.update({
        where: { id: shift.id },
        data: {
          closing_cash: dto.kasAkhir,
          expected_cash: expectedCash,
          difference,
          closed_at: new Date(),
          notes: dto.catatan,
        },
        include: { user: { select: { id: true, name: true } }, outlet: true },
      }),
      this.prisma.cashDrawerReport.create({
        data: {
          tenant_id: tenantId,
          shift_id: shift.id,
          total_sales: totalSales,
          total_cash: totalCashSales,
          total_non_cash: totalNonCash,
          total_refunds: totalRefunds,
          transaction_count: allTransactions.length,
        },
      }),
    ]);

    return updatedShift;
  }

  async laporan(tenantId: string, shiftId: string) {
    const shift = await this.prisma.shift.findFirst({
      where: { id: shiftId, tenant_id: tenantId },
      include: {
        user: { select: { id: true, name: true } },
        outlet: true,
        cash_drawer_report: true,
        transactions: { include: { items: true } },
      },
    });

    if (!shift) {
      throw new NotFoundException('Shift tidak ditemukan');
    }

    return shift;
  }
}
