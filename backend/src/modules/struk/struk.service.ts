import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class StrukService {
  constructor(private readonly prisma: PrismaService) {}

  async getStruk(tenantId: string, transaksiId: string) {
    const transaksi = await this.prisma.transaction.findFirst({
      where: { id: transaksiId, tenant_id: tenantId },
      include: {
        items: true,
        customer: true,
        outlet: true,
        shift: {
          include: { user: { select: { id: true, name: true } } },
        },
      },
    });

    if (!transaksi) {
      throw new NotFoundException('Transaksi tidak ditemukan');
    }

    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
    });

    return {
      bisnis: {
        nama: tenant?.name,
        alamat: tenant?.address,
        telepon: tenant?.phone,
        logo: tenant?.logo_url,
      },
      outlet: {
        nama: transaksi.outlet.name,
        alamat: transaksi.outlet.address,
        telepon: transaksi.outlet.phone,
      },
      kasir: transaksi.shift?.user?.name ?? 'N/A',
      transaksi: {
        nomor: transaksi.transaction_number,
        tanggal: transaksi.created_at,
        status: transaksi.status,
        metodePembayaran: transaksi.payment_method,
      },
      pelanggan: transaksi.customer
        ? { nama: transaksi.customer.name, telepon: transaksi.customer.phone }
        : null,
      items: transaksi.items.map((item) => ({
        namaProduk: item.product_name,
        jumlah: item.quantity,
        hargaSatuan: Number(item.unit_price),
        diskon: Number(item.discount_amount),
        subtotal: Number(item.subtotal),
      })),
      subtotal: Number(transaksi.subtotal),
      diskon: Number(transaksi.discount_amount),
      pajak: Number(transaksi.tax_amount),
      total: Number(transaksi.total_amount),
      dibayar: Number(transaksi.paid_amount),
      kembalian: Number(transaksi.change_amount),
      qrUrl: `/api/v1/struk/${transaksiId}`,
    };
  }

  async getStrukCetak(tenantId: string, transaksiId: string) {
    const strukData = await this.getStruk(tenantId, transaksiId);

    // Text-based receipt format for thermal printer rendering
    const lines: string[] = [];
    lines.push('================================');
    lines.push(`  ${strukData.bisnis.nama ?? 'RuangKasir'}`);
    if (strukData.outlet.alamat) lines.push(`  ${strukData.outlet.alamat}`);
    if (strukData.outlet.telepon) lines.push(`  ${strukData.outlet.telepon}`);
    lines.push('================================');
    lines.push(`No: ${strukData.transaksi.nomor}`);
    lines.push(`Tgl: ${new Date(strukData.transaksi.tanggal).toLocaleString('id-ID')}`);
    lines.push(`Kasir: ${strukData.kasir}`);
    if (strukData.pelanggan) {
      lines.push(`Pelanggan: ${strukData.pelanggan.nama}`);
    }
    lines.push('--------------------------------');

    for (const item of strukData.items) {
      lines.push(`${item.namaProduk}`);
      lines.push(`  ${item.jumlah} x ${item.hargaSatuan.toLocaleString('id-ID')} = ${item.subtotal.toLocaleString('id-ID')}`);
      if (item.diskon > 0) {
        lines.push(`  Diskon: -${item.diskon.toLocaleString('id-ID')}`);
      }
    }

    lines.push('--------------------------------');
    lines.push(`Subtotal: Rp ${strukData.subtotal.toLocaleString('id-ID')}`);
    if (strukData.diskon > 0) {
      lines.push(`Diskon: -Rp ${strukData.diskon.toLocaleString('id-ID')}`);
    }
    if (strukData.pajak > 0) {
      lines.push(`Pajak: Rp ${strukData.pajak.toLocaleString('id-ID')}`);
    }
    lines.push(`TOTAL: Rp ${strukData.total.toLocaleString('id-ID')}`);
    lines.push(`Bayar: Rp ${strukData.dibayar.toLocaleString('id-ID')}`);
    if (strukData.kembalian > 0) {
      lines.push(`Kembali: Rp ${strukData.kembalian.toLocaleString('id-ID')}`);
    }
    lines.push('================================');
    lines.push('      Terima kasih!');
    lines.push('================================');

    return {
      ...strukData,
      cetakTeks: lines.join('\n'),
    };
  }
}
