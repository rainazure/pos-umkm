import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTransaksiDto } from './dto/create-transaksi.dto';
import { QueryTransaksiDto } from './dto/query-transaksi.dto';

@Injectable()
export class TransaksiService {
  constructor(private readonly prisma: PrismaService) {}

  private generateNomorTransaksi(): string {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `TRX-${dateStr}-${random}`;
  }

  async findAll(tenantId: string, query: QueryTransaksiDto) {
    const { halaman = 1, limit = 20, outletId, shiftId, status, dari, sampai } = query;
    const skip = (halaman - 1) * limit;

    const where: Record<string, unknown> = { tenant_id: tenantId };

    if (outletId) where.outlet_id = outletId;
    if (shiftId) where.shift_id = shiftId;
    if (status) where.status = status;
    if (dari || sampai) {
      where.created_at = {
        ...(dari && { gte: new Date(dari) }),
        ...(sampai && { lte: new Date(sampai) }),
      };
    }

    const [data, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        skip,
        take: limit,
        include: { items: true, customer: true },
        orderBy: { created_at: 'desc' },
      }),
      this.prisma.transaction.count({ where }),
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
    const transaksi = await this.prisma.transaction.findFirst({
      where: { id, tenant_id: tenantId },
      include: { items: true, customer: true, outlet: true, shift: true },
    });

    if (!transaksi) {
      throw new NotFoundException('Transaksi tidak ditemukan');
    }

    return transaksi;
  }

  async create(tenantId: string, dto: CreateTransaksiDto) {
    // Validate stock availability
    const products = await this.prisma.product.findMany({
      where: {
        id: { in: dto.items.map((i) => i.produkId) },
        tenant_id: tenantId,
      },
    });

    const productMap = new Map(products.map((p) => [p.id, p]));

    for (const item of dto.items) {
      const product = productMap.get(item.produkId);
      if (!product) {
        throw new BadRequestException(`Produk ${item.produkId} tidak ditemukan`);
      }
      if (product.track_stock && product.stock < item.jumlah) {
        throw new BadRequestException(
          `Stok ${product.name} tidak cukup. Tersedia: ${product.stock}`,
        );
      }
    }

    // Calculate amounts
    let subtotal = 0;
    const transactionItems = dto.items.map((item) => {
      const product = productMap.get(item.produkId)!;
      const unitPrice = Number(product.sell_price);
      const itemDiscount = item.diskon ?? 0;
      const itemSubtotal = unitPrice * item.jumlah - itemDiscount;
      subtotal += itemSubtotal;

      return {
        product_id: item.produkId,
        product_name: product.name,
        quantity: item.jumlah,
        unit_price: unitPrice,
        discount_amount: itemDiscount,
        subtotal: itemSubtotal,
      };
    });

    const discountAmount = dto.diskon ?? 0;
    const taxRate = dto.pajak ?? 0;
    const taxAmount = (subtotal - discountAmount) * (taxRate / 100);
    const totalAmount = subtotal - discountAmount + taxAmount;
    const changeAmount = dto.jumlahBayar - totalAmount;

    if (dto.jumlahBayar < totalAmount && dto.metodePembayaran === 'cash') {
      throw new BadRequestException('Jumlah bayar kurang dari total');
    }

    // Generate transaction number
    const transactionNumber = this.generateNomorTransaksi();

    // Create transaction and deduct stock in a transaction
    const result = await this.prisma.$transaction(async (tx) => {
      const transaction = await tx.transaction.create({
        data: {
          tenant_id: tenantId,
          outlet_id: dto.outletId,
          customer_id: dto.pelangganId,
          shift_id: dto.shiftId,
          transaction_number: transactionNumber,
          status: 'completed',
          payment_method: dto.metodePembayaran as string as 'cash' | 'qris' | 'bank_transfer' | 'e_wallet' | 'credit_card' | 'debit_card',
          subtotal,
          discount_amount: discountAmount,
          tax_amount: taxAmount,
          total_amount: totalAmount,
          paid_amount: dto.jumlahBayar,
          change_amount: changeAmount > 0 ? changeAmount : 0,
          notes: dto.catatan,
          items: {
            create: transactionItems,
          },
        },
        include: { items: true },
      });

      // Deduct stock
      for (const item of dto.items) {
        const product = productMap.get(item.produkId)!;
        if (product.track_stock) {
          await tx.product.update({
            where: { id: item.produkId },
            data: { stock: { decrement: item.jumlah } },
          });

          await tx.inventoryMovement.create({
            data: {
              tenant_id: tenantId,
              product_id: item.produkId,
              outlet_id: dto.outletId,
              type: 'out',
              quantity: item.jumlah,
              reference_id: transaction.id,
              notes: `Penjualan ${transactionNumber}`,
            },
          });
        }
      }

      return transaction;
    });

    return result;
  }

  async tahan(tenantId: string, dto: CreateTransaksiDto) {
    // Hold bill (same as create but with pending status)
    const products = await this.prisma.product.findMany({
      where: {
        id: { in: dto.items.map((i) => i.produkId) },
        tenant_id: tenantId,
      },
    });

    const productMap = new Map(products.map((p) => [p.id, p]));

    let subtotal = 0;
    const transactionItems = dto.items.map((item) => {
      const product = productMap.get(item.produkId)!;
      const unitPrice = Number(product.sell_price);
      const itemDiscount = item.diskon ?? 0;
      const itemSubtotal = unitPrice * item.jumlah - itemDiscount;
      subtotal += itemSubtotal;

      return {
        product_id: item.produkId,
        product_name: product.name,
        quantity: item.jumlah,
        unit_price: unitPrice,
        discount_amount: itemDiscount,
        subtotal: itemSubtotal,
      };
    });

    const discountAmount = dto.diskon ?? 0;
    const taxRate = dto.pajak ?? 0;
    const taxAmount = (subtotal - discountAmount) * (taxRate / 100);
    const totalAmount = subtotal - discountAmount + taxAmount;

    const transactionNumber = this.generateNomorTransaksi();

    return this.prisma.transaction.create({
      data: {
        tenant_id: tenantId,
        outlet_id: dto.outletId,
        customer_id: dto.pelangganId,
        shift_id: dto.shiftId,
        transaction_number: transactionNumber,
        status: 'pending',
        payment_method: dto.metodePembayaran as string as 'cash' | 'qris' | 'bank_transfer' | 'e_wallet' | 'credit_card' | 'debit_card',
        subtotal,
        discount_amount: discountAmount,
        tax_amount: taxAmount,
        total_amount: totalAmount,
        paid_amount: 0,
        change_amount: 0,
        notes: dto.catatan,
        items: { create: transactionItems },
      },
      include: { items: true },
    });
  }

  async getTertahan(tenantId: string) {
    return this.prisma.transaction.findMany({
      where: { tenant_id: tenantId, status: 'pending' },
      include: { items: true, customer: true },
      orderBy: { created_at: 'desc' },
    });
  }

  async refund(tenantId: string, id: string) {
    const transaksi = await this.findById(tenantId, id);

    if (transaksi.status !== 'completed') {
      throw new BadRequestException('Hanya transaksi selesai yang bisa di-refund');
    }

    // Restore stock and mark as refunded
    await this.prisma.$transaction(async (tx) => {
      await tx.transaction.update({
        where: { id },
        data: { status: 'refunded' },
      });

      for (const item of transaksi.items) {
        const product = await tx.product.findUnique({ where: { id: item.product_id } });
        if (product && product.track_stock) {
          await tx.product.update({
            where: { id: item.product_id },
            data: { stock: { increment: item.quantity } },
          });

          await tx.inventoryMovement.create({
            data: {
              tenant_id: tenantId,
              product_id: item.product_id,
              outlet_id: transaksi.outlet_id,
              type: 'in',
              quantity: item.quantity,
              reference_id: id,
              notes: `Refund ${transaksi.transaction_number}`,
            },
          });
        }
      }
    });

    return { message: 'Transaksi berhasil di-refund' };
  }

  async void(tenantId: string, id: string) {
    const transaksi = await this.findById(tenantId, id);

    if (transaksi.status !== 'pending') {
      throw new BadRequestException('Hanya transaksi pending yang bisa di-void');
    }

    await this.prisma.transaction.update({
      where: { id },
      data: { status: 'voided' },
    });

    return { message: 'Transaksi berhasil di-void' };
  }
}
