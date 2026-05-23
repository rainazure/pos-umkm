import { Injectable, Inject, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  PaymentProviderInterface,
  PAYMENT_PROVIDER_MIDTRANS,
  PAYMENT_PROVIDER_XENDIT,
  PAYMENT_PROVIDER_DUITKU,
} from './providers/payment-provider.interface';
import { BuatQrisDto } from './dto/buat-qris.dto';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class PembayaranService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(PAYMENT_PROVIDER_MIDTRANS) private readonly midtrans: PaymentProviderInterface,
    @Inject(PAYMENT_PROVIDER_XENDIT) private readonly xendit: PaymentProviderInterface,
    @Inject(PAYMENT_PROVIDER_DUITKU) private readonly duitku: PaymentProviderInterface,
  ) {}

  async buatQris(tenantId: string, dto: BuatQrisDto, provider: string = 'midtrans') {
    let paymentProvider: PaymentProviderInterface;
    if (provider === 'xendit') {
      paymentProvider = this.xendit;
    } else if (provider === 'duitku') {
      paymentProvider = this.duitku;
    } else {
      paymentProvider = this.midtrans;
    }

    const result = await paymentProvider.buatQris(dto.jumlah, dto.orderId);

    if (!result.qrString) {
      throw new BadRequestException('Gagal membuat QRIS. Silakan coba provider lain atau hubungi admin.');
    }
    // Log the request
    const log = await this.prisma.paymentGatewayLog.create({
      data: {
        tenant_id: tenantId,
        transaction_id: dto.orderId,
        provider,
        external_id: result.externalId,
        status: 'pending',
        amount: dto.jumlah,
        raw_request: JSON.stringify(dto),
        raw_response: JSON.stringify(result),
      },
    });

    return {
      id: log.id,
      qrString: result.qrString,
      externalId: result.externalId,
      status: 'pending',
    };
  }

  async cekStatus(tenantId: string, id: string) {
    const log = await this.prisma.paymentGatewayLog.findFirst({
      where: { id, tenant_id: tenantId },
    });

    if (!log) {
      throw new NotFoundException('Pembayaran tidak ditemukan');
    }

    let provider: PaymentProviderInterface;
    if (log.provider === 'xendit') {
      provider = this.xendit;
    } else if (log.provider === 'duitku') {
      provider = this.duitku;
    } else {
      provider = this.midtrans;
    }
    const status = await provider.cekStatus(log.external_id ?? '');

    // Update log
    await this.prisma.paymentGatewayLog.update({
      where: { id },
      data: { status: status.status },
    });

    return { id: log.id, status: status.status, paidAt: status.paidAt };
  }

  async webhookMidtrans(payload: Record<string, unknown>) {
    const signature = (payload.signature_key as string) ?? '';
    const isValid = this.midtrans.verifikasiWebhook(payload, signature);

    if (!isValid) {
      return { status: 'invalid_signature' };
    }

    const externalId = (payload.transaction_id as string) ?? '';
    const transactionStatus = (payload.transaction_status as string) ?? '';

    // Replay protection: skip if already processed as settlement
    if (transactionStatus === 'settlement') {
      const existing = await this.prisma.paymentGatewayLog.findFirst({
        where: { external_id: externalId, provider: 'midtrans', status: 'settlement' },
      });
      if (existing) {
        return { status: 'already_processed' };
      }
    }

    await this.prisma.paymentGatewayLog.updateMany({
      where: { external_id: externalId, provider: 'midtrans' },
      data: {
        status: transactionStatus,
        raw_response: JSON.stringify(payload),
      },
    });

    // If settlement, update transaction status
    if (transactionStatus === 'settlement') {
      const log = await this.prisma.paymentGatewayLog.findFirst({
        where: { external_id: externalId, provider: 'midtrans' },
      });
      if (log?.transaction_id) {
        await this.prisma.transaction.update({
          where: { id: log.transaction_id },
          data: { status: 'completed' },
        });
      }
    }

    return { status: 'ok' };
  }

  async webhookXendit(payload: Record<string, unknown>, signature: string) {
    const isValid = this.xendit.verifikasiWebhook(payload, signature);

    if (!isValid) {
      return { status: 'invalid_signature' };
    }

    const externalId = (payload.id as string) ?? '';
    const eventStatus = (payload.status as string) ?? '';

    // Replay protection: skip if already processed as COMPLETED
    if (eventStatus === 'COMPLETED') {
      const existing = await this.prisma.paymentGatewayLog.findFirst({
        where: { external_id: externalId, provider: 'xendit', status: 'COMPLETED' },
      });
      if (existing) {
        return { status: 'already_processed' };
      }
    }

    await this.prisma.paymentGatewayLog.updateMany({
      where: { external_id: externalId, provider: 'xendit' },
      data: {
        status: eventStatus,
        raw_response: JSON.stringify(payload),
      },
    });

    if (eventStatus === 'COMPLETED') {
      const log = await this.prisma.paymentGatewayLog.findFirst({
        where: { external_id: externalId, provider: 'xendit' },
      });
      if (log?.transaction_id) {
        await this.prisma.transaction.update({
          where: { id: log.transaction_id },
          data: { status: 'completed' },
        });
      }
    }

    return { status: 'ok' };
  }

  async webhookDuitku(payload: Record<string, unknown>) {
    const signature = (payload.signature as string) ?? '';
    const isValid = this.duitku.verifikasiWebhook(payload, signature);

    if (!isValid) {
      return { status: 'invalid_signature' };
    }

    const merchantOrderId = (payload.merchantOrderId as string) ?? '';
    const resultCode = (payload.resultCode as string) ?? '';

    // Replay protection: skip jika sudah diproses sebagai settlement
    if (resultCode === '00') {
      const existing = await this.prisma.paymentGatewayLog.findFirst({
        where: { external_id: merchantOrderId, provider: 'duitku', status: 'settlement' },
      });
      if (existing) {
        return { status: 'already_processed' };
      }
    }

    const status = resultCode === '00' ? 'settlement' : 'failed';

    await this.prisma.paymentGatewayLog.updateMany({
      where: { external_id: merchantOrderId, provider: 'duitku' },
      data: {
        status,
        raw_response: JSON.stringify(payload),
      },
    });

    // Jika berhasil, update status transaksi
    if (resultCode === '00') {
      const log = await this.prisma.paymentGatewayLog.findFirst({
        where: { external_id: merchantOrderId, provider: 'duitku' },
      });
      if (log?.transaction_id) {
        await this.prisma.transaction.update({
          where: { id: log.transaction_id },
          data: { status: 'completed' },
        });
      }
    }

    return { status: 'ok' };
  }

  async uploadQrisStatis(tenantId: string, file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('File gambar QR wajib diupload');
    }

    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedMimes.includes(file.mimetype)) {
      // Hapus file yang sudah terupload jika tipe tidak valid
      fs.unlinkSync(file.path);
      throw new BadRequestException('Tipe file tidak valid. Gunakan JPG, PNG, atau WebP');
    }

    const qrisStaticUrl = `/uploads/qris/${file.filename}`;

    // Hapus file lama jika ada
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { qris_static_url: true },
    });

    if (tenant?.qris_static_url) {
      const oldFilePath = path.join(process.cwd(), tenant.qris_static_url);
      if (fs.existsSync(oldFilePath)) {
        fs.unlinkSync(oldFilePath);
      }
    }

    await this.prisma.tenant.update({
      where: { id: tenantId },
      data: { qris_static_url: qrisStaticUrl },
    });

    return {
      pesan: 'QR berhasil diupload',
      qrisStaticUrl,
    };
  }

  async getQrisStatis(tenantId: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { qris_static_url: true },
    });

    return {
      qrisStaticUrl: tenant?.qris_static_url ?? null,
    };
  }

  async hapusQrisStatis(tenantId: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { qris_static_url: true },
    });

    if (tenant?.qris_static_url) {
      const filePath = path.join(process.cwd(), tenant.qris_static_url);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await this.prisma.tenant.update({
      where: { id: tenantId },
      data: { qris_static_url: null },
    });

    return {
      pesan: 'QR berhasil dihapus',
    };
  }
}
