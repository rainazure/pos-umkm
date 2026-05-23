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
import { ProdukService } from './produk.service';
import { CreateProdukDto } from './dto/create-produk.dto';
import { UpdateProdukDto } from './dto/update-produk.dto';
import { QueryProdukDto } from './dto/query-produk.dto';
import { JwtAuthGuard } from '../auth/auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('Produk')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
@Controller('produk')
export class ProdukController {
  constructor(private readonly produkService: ProdukService) {}

  @Get()
  @ApiOperation({ summary: 'Daftar semua produk' })
  findAll(@TenantId() tenantId: string, @Query() query: QueryProdukDto) {
    return this.produkService.findAll(tenantId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detail produk' })
  findById(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.produkService.findById(tenantId, id);
  }

  @Post()
  @Roles('owner', 'manager', 'inventory_staff')
  @ApiOperation({ summary: 'Tambah produk baru' })
  create(@TenantId() tenantId: string, @Body() dto: CreateProdukDto) {
    return this.produkService.create(tenantId, dto);
  }

  @Put(':id')
  @Roles('owner', 'manager', 'inventory_staff')
  @ApiOperation({ summary: 'Update produk' })
  update(
    @TenantId() tenantId: string,
    @Param('id') id: string,
    @Body() dto: UpdateProdukDto,
  ) {
    return this.produkService.update(tenantId, id, dto);
  }

  @Delete(':id')
  @Roles('owner', 'manager', 'inventory_staff')
  @ApiOperation({ summary: 'Hapus produk' })
  delete(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.produkService.delete(tenantId, id);
  }
}
