import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InventoriService } from './inventori.service';
import { StokMasukDto } from './dto/stok-masuk.dto';
import { StokKeluarDto } from './dto/stok-keluar.dto';
import { PenyesuaianDto } from './dto/penyesuaian.dto';
import { JwtAuthGuard } from '../auth/auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('Inventori')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
@Controller('inventori')
export class InventoriController {
  constructor(private readonly inventoriService: InventoriService) {}

  @Post('masuk')
  @Roles('owner', 'manager', 'inventory_staff')
  @ApiOperation({ summary: 'Catat stok masuk' })
  stokMasuk(
    @TenantId() tenantId: string,
    @Body() dto: StokMasukDto,
    @Request() req: { user: { sub: string } },
  ) {
    return this.inventoriService.stokMasuk(tenantId, req.user.sub, dto);
  }

  @Post('keluar')
  @Roles('owner', 'manager', 'inventory_staff')
  @ApiOperation({ summary: 'Catat stok keluar' })
  stokKeluar(
    @TenantId() tenantId: string,
    @Body() dto: StokKeluarDto,
    @Request() req: { user: { sub: string } },
  ) {
    return this.inventoriService.stokKeluar(tenantId, req.user.sub, dto);
  }

  @Post('penyesuaian')
  @Roles('owner', 'manager', 'inventory_staff')
  @ApiOperation({ summary: 'Penyesuaian stok' })
  penyesuaian(
    @TenantId() tenantId: string,
    @Body() dto: PenyesuaianDto,
    @Request() req: { user: { sub: string } },
  ) {
    return this.inventoriService.penyesuaian(tenantId, req.user.sub, dto);
  }

  @Get('pergerakan')
  @ApiOperation({ summary: 'Riwayat pergerakan stok' })
  pergerakan(
    @TenantId() tenantId: string,
    @Query('produkId') produkId?: string,
    @Query('outletId') outletId?: string,
  ) {
    return this.inventoriService.pergerakan(tenantId, produkId, outletId);
  }

  @Get('stok-rendah')
  @ApiOperation({ summary: 'Daftar produk stok rendah' })
  stokRendah(@TenantId() tenantId: string) {
    return this.inventoriService.getStokRendah(tenantId);
  }
}
