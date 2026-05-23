import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Headers,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PembayaranService } from './pembayaran.service';
import { BuatQrisDto } from './dto/buat-qris.dto';
import { JwtAuthGuard } from '../auth/auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('Pembayaran')
@Controller('pembayaran')
export class PembayaranController {
  constructor(private readonly pembayaranService: PembayaranService) {}

  @Post('qris/buat')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
  @Roles('owner', 'manager', 'cashier')
  @ApiOperation({ summary: 'Buat QRIS pembayaran' })
  buatQris(@TenantId() tenantId: string, @Body() dto: BuatQrisDto) {
    return this.pembayaranService.buatQris(tenantId, dto);
  }

  @Get(':id/status')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, TenantGuard)
  @ApiOperation({ summary: 'Cek status pembayaran' })
  cekStatus(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.pembayaranService.cekStatus(tenantId, id);
  }

  @Post('webhook/midtrans')
  @ApiOperation({ summary: 'Webhook Midtrans' })
  webhookMidtrans(@Body() payload: Record<string, unknown>) {
    return this.pembayaranService.webhookMidtrans(payload);
  }

  @Post('webhook/xendit')
  @ApiOperation({ summary: 'Webhook Xendit' })
  webhookXendit(
    @Body() payload: Record<string, unknown>,
    @Headers('x-callback-token') signature: string,
  ) {
    return this.pembayaranService.webhookXendit(payload, signature ?? '');
  }
}
