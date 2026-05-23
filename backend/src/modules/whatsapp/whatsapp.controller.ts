import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { WhatsappService } from './whatsapp.service';
import { KirimStrukDto } from './dto/kirim-struk.dto';
import { KirimInvoiceDto } from './dto/kirim-invoice.dto';
import { JwtAuthGuard } from '../auth/auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('WhatsApp')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
@Controller('whatsapp')
export class WhatsappController {
  constructor(private readonly whatsappService: WhatsappService) {}

  @Post('kirim-struk')
  @Roles('owner', 'manager', 'cashier')
  @ApiOperation({ summary: 'Kirim struk via WhatsApp' })
  kirimStruk(@TenantId() tenantId: string, @Body() dto: KirimStrukDto) {
    return this.whatsappService.kirimStruk(tenantId, dto);
  }

  @Post('kirim-invoice')
  @Roles('owner', 'manager')
  @ApiOperation({ summary: 'Kirim invoice via WhatsApp' })
  kirimInvoice(@TenantId() tenantId: string, @Body() dto: KirimInvoiceDto) {
    return this.whatsappService.kirimInvoice(tenantId, dto);
  }

  @Get('pesan')
  @ApiOperation({ summary: 'Riwayat pesan WhatsApp' })
  riwayatPesan(@TenantId() tenantId: string) {
    return this.whatsappService.riwayatPesan(tenantId);
  }
}
