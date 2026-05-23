import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PelangganService } from './pelanggan.service';
import { CreatePelangganDto } from './dto/create-pelanggan.dto';
import { UpdatePelangganDto } from './dto/update-pelanggan.dto';
import { JwtAuthGuard } from '../auth/auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('Pelanggan')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
@Controller('pelanggan')
export class PelangganController {
  constructor(private readonly pelangganService: PelangganService) {}

  @Get()
  @ApiOperation({ summary: 'Daftar semua pelanggan' })
  findAll(@TenantId() tenantId: string, @Query('cari') cari?: string) {
    return this.pelangganService.findAll(tenantId, cari);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detail pelanggan' })
  findById(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.pelangganService.findById(tenantId, id);
  }

  @Get(':id/riwayat-pembelian')
  @ApiOperation({ summary: 'Riwayat pembelian pelanggan' })
  riwayatPembelian(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.pelangganService.riwayatPembelian(tenantId, id);
  }

  @Post()
  @Roles('owner', 'manager', 'cashier')
  @ApiOperation({ summary: 'Tambah pelanggan baru' })
  create(@TenantId() tenantId: string, @Body() dto: CreatePelangganDto) {
    return this.pelangganService.create(tenantId, dto);
  }

  @Put(':id')
  @Roles('owner', 'manager', 'cashier')
  @ApiOperation({ summary: 'Update pelanggan' })
  update(
    @TenantId() tenantId: string,
    @Param('id') id: string,
    @Body() dto: UpdatePelangganDto,
  ) {
    return this.pelangganService.update(tenantId, id, dto);
  }

  @Delete(':id')
  @Roles('owner', 'manager')
  @ApiOperation({ summary: 'Hapus pelanggan' })
  delete(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.pelangganService.delete(tenantId, id);
  }
}
