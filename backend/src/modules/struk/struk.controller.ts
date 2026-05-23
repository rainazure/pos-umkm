import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { StrukService } from './struk.service';
import { JwtAuthGuard } from '../auth/auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('Struk')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard)
@Controller('struk')
export class StrukController {
  constructor(private readonly strukService: StrukService) {}

  @Get(':transaksiId')
  @ApiOperation({ summary: 'Ambil data struk' })
  getStruk(
    @TenantId() tenantId: string,
    @Param('transaksiId') transaksiId: string,
  ) {
    return this.strukService.getStruk(tenantId, transaksiId);
  }

  @Get(':transaksiId/pdf')
  @ApiOperation({ summary: 'Generate data struk format cetak' })
  getStrukPdf(
    @TenantId() tenantId: string,
    @Param('transaksiId') transaksiId: string,
  ) {
    return this.strukService.getStrukCetak(tenantId, transaksiId);
  }
}
