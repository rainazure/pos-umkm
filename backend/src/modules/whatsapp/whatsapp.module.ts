import { Module } from '@nestjs/common';
import { WhatsappController } from './whatsapp.controller';
import { WhatsappService } from './whatsapp.service';
import { KirimProvider } from './providers/kirim.provider';
import { WHATSAPP_PROVIDER } from './providers/whatsapp-provider.interface';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [WhatsappController],
  providers: [
    WhatsappService,
    {
      provide: WHATSAPP_PROVIDER,
      useClass: KirimProvider,
    },
  ],
  exports: [WhatsappService],
})
export class WhatsappModule {}
