import { Module } from '@nestjs/common';
import { PembayaranController } from './pembayaran.controller';
import { PembayaranService } from './pembayaran.service';
import { MidtransProvider } from './providers/midtrans.provider';
import { XenditProvider } from './providers/xendit.provider';
import { DuitkuProvider } from './providers/duitku.provider';
import {
  PAYMENT_PROVIDER_MIDTRANS,
  PAYMENT_PROVIDER_XENDIT,
  PAYMENT_PROVIDER_DUITKU,
} from './providers/payment-provider.interface';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [PembayaranController],
  providers: [
    PembayaranService,
    {
      provide: PAYMENT_PROVIDER_MIDTRANS,
      useClass: MidtransProvider,
    },
    {
      provide: PAYMENT_PROVIDER_XENDIT,
      useClass: XenditProvider,
    },
    {
      provide: PAYMENT_PROVIDER_DUITKU,
      useClass: DuitkuProvider,
    },
  ],
  exports: [PembayaranService],
})
export class PembayaranModule {}
