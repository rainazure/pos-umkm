import { Module } from '@nestjs/common';
import { StrukController } from './struk.controller';
import { StrukService } from './struk.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [StrukController],
  providers: [StrukService],
  exports: [StrukService],
})
export class StrukModule {}
