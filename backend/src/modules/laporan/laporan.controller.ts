import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { LaporanService } from './laporan.service';
import { QueryLaporanDto } from './dto/query-laporan.dto';
import { JwtAuthGuard } from '../auth/auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('Laporan')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
@Roles('owner', 'manager', 'accountant')
@Controller('laporan')
export class LaporanController {
  constructor(private readonly laporanService: LaporanService) {}

  @Get('ringkasan-penjualan')
  @ApiOperation({ summary: 'Ringkasan penjualan' })
  ringkasanPenjualan(@TenantId() tenantId: string, @Query() query: QueryLaporanDto) {
    return this.laporanService.ringkasanPenjualan(tenantId, query);
  }

  @Get('penjualan-per-produk')
  @ApiOperation({ summary: 'Penjualan per produk' })
  penjualanPerProduk(@TenantId() tenantId: string, @Query() query: QueryLaporanDto) {
    return this.laporanService.penjualanPerProduk(tenantId, query);
  }

  @Get('penjualan-per-kategori')
  @ApiOperation({ summary: 'Penjualan per kategori' })
  penjualanPerKategori(@TenantId() tenantId: string, @Query() query: QueryLaporanDto) {
    return this.laporanService.penjualanPerKategori(tenantId, query);
  }

  @Get('penjualan-per-kasir')
  @ApiOperation({ summary: 'Penjualan per kasir' })
  penjualanPerKasir(@TenantId() tenantId: string, @Query() query: QueryLaporanDto) {
    return this.laporanService.penjualanPerKasir(tenantId, query);
  }

  @Get('metode-pembayaran')
  @ApiOperation({ summary: 'Laporan metode pembayaran' })
  metodePembayaran(@TenantId() tenantId: string, @Query() query: QueryLaporanDto) {
    return this.laporanService.metodePembayaran(tenantId, query);
  }

  @Get('stok-rendah')
  @ApiOperation({ summary: 'Laporan stok rendah' })
  stokRendah(@TenantId() tenantId: string) {
    return this.laporanService.stokRendah(tenantId);
  }

  @Get('inventori')
  @ApiOperation({ summary: 'Laporan inventori' })
  inventori(@TenantId() tenantId: string, @Query() query: QueryLaporanDto) {
    return this.laporanService.inventori(tenantId, query);
  }
}
