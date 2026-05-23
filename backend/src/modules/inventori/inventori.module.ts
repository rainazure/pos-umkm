import { Module } from '@nestjs/common';
import { InventoriController } from './inventori.controller';
import { InventoriService } from './inventori.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [InventoriController],
  providers: [InventoriService],
  exports: [InventoriService],
})
export class InventoriModule {}
