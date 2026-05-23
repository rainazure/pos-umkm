import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  WhatsAppProviderInterface,
  WHATSAPP_PROVIDER,
} from './providers/whatsapp-provider.interface';
import { KirimStrukDto } from './dto/kirim-struk.dto';
import { KirimInvoiceDto } from './dto/kirim-invoice.dto';

@Injectable()
export class WhatsappService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(WHATSAPP_PROVIDER) private readonly provider: WhatsAppProviderInterface,
  ) {}

  async kirimStruk(tenantId: string, dto: KirimStrukDto) {
    const transaksi = await this.prisma.transaction.findFirst({
      where: { id: dto.transaksiId, tenant_id: tenantId },
      include: { outlet: true, customer: true, items: true },
    });

    if (!transaksi) {
      throw new NotFoundException('Transaksi tidak ditemukan');
    }

    const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });

    const message = this.buildStrukMessage({
      namaPelanggan: transaksi.customer?.name ?? dto.nomorTujuan,
      nomorStruk: transaksi.transaction_number,
      total: Number(transaksi.total_amount),
      metodePembayaran: transaksi.payment_method,
      namaOutlet: transaksi.outlet.name,
      urlStruk: `/api/v1/struk/${transaksi.id}`,
      namaBisnis: tenant?.name ?? 'RuangKasir',
    });

    const result = await this.provider.kirimPesan(dto.nomorTujuan, message);

    // Store message
    const saved = await this.prisma.whatsappMessage.create({
      data: {
        tenant_id: tenantId,
        to_number: dto.nomorTujuan,
        message,
        status: result.status,
        external_id: result.externalId,
      },
    });

    return saved;
  }

  async kirimInvoice(tenantId: string, dto: KirimInvoiceDto) {
    const message = `Halo ${dto.namaPelanggan},\n\nBerikut invoice dari kami:\nNomor: ${dto.nomorInvoice}\nTotal: Rp ${dto.total.toLocaleString('id-ID')}\nJatuh Tempo: ${dto.jatuhTempo}\n\nSilakan lakukan pembayaran sebelum tanggal jatuh tempo.\n\nTerima kasih.`;

    const result = await this.provider.kirimPesan(dto.nomorTujuan, message);

    const saved = await this.prisma.whatsappMessage.create({
      data: {
        tenant_id: tenantId,
        to_number: dto.nomorTujuan,
        message,
        status: result.status,
        external_id: result.externalId,
      },
    });

    return saved;
  }

  async riwayatPesan(tenantId: string) {
    return this.prisma.whatsappMessage.findMany({
      where: { tenant_id: tenantId },
      orderBy: { created_at: 'desc' },
      take: 100,
    });
  }

  private buildStrukMessage(vars: {
    namaPelanggan: string;
    nomorStruk: string;
    total: number;
    metodePembayaran: string;
    namaOutlet: string;
    urlStruk: string;
    namaBisnis: string;
  }): string {
    return [
      `Halo ${vars.namaPelanggan},`,
      '',
      `Terima kasih telah berbelanja di ${vars.namaBisnis} - ${vars.namaOutlet}.`,
      '',
      `Nomor Struk: ${vars.nomorStruk}`,
      `Total: Rp ${vars.total.toLocaleString('id-ID')}`,
      `Pembayaran: ${vars.metodePembayaran}`,
      '',
      `Lihat struk lengkap: ${vars.urlStruk}`,
      '',
      'Terima kasih!',
    ].join('\n');
  }
}
