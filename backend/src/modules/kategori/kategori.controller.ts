import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { KategoriService } from './kategori.service';
import { CreateKategoriDto } from './dto/create-kategori.dto';
import { UpdateKategoriDto } from './dto/update-kategori.dto';
import { JwtAuthGuard } from '../auth/auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('Kategori')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
@Controller('kategori')
export class KategoriController {
  constructor(private readonly kategoriService: KategoriService) {}

  @Get()
  @ApiOperation({ summary: 'Daftar semua kategori' })
  findAll(@TenantId() tenantId: string) {
    return this.kategoriService.findAll(tenantId);
  }

  @Post()
  @Roles('owner', 'manager', 'inventory_staff')
  @ApiOperation({ summary: 'Tambah kategori baru' })
  create(@TenantId() tenantId: string, @Body() dto: CreateKategoriDto) {
    return this.kategoriService.create(tenantId, dto);
  }

  @Put(':id')
  @Roles('owner', 'manager', 'inventory_staff')
  @ApiOperation({ summary: 'Update kategori' })
  update(
    @TenantId() tenantId: string,
    @Param('id') id: string,
    @Body() dto: UpdateKategoriDto,
  ) {
    return this.kategoriService.update(tenantId, id, dto);
  }

  @Delete(':id')
  @Roles('owner', 'manager', 'inventory_staff')
  @ApiOperation({ summary: 'Hapus kategori' })
  delete(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.kategoriService.delete(tenantId, id);
  }
}
