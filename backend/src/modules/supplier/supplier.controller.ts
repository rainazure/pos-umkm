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
import { SupplierService } from './supplier.service';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { JwtAuthGuard } from '../auth/auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('Supplier')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
@Controller('supplier')
export class SupplierController {
  constructor(private readonly supplierService: SupplierService) {}

  @Get()
  @ApiOperation({ summary: 'Daftar semua supplier' })
  findAll(@TenantId() tenantId: string, @Query('cari') cari?: string) {
    return this.supplierService.findAll(tenantId, cari);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detail supplier' })
  findById(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.supplierService.findById(tenantId, id);
  }

  @Post()
  @Roles('owner', 'manager', 'inventory_staff')
  @ApiOperation({ summary: 'Tambah supplier baru' })
  create(@TenantId() tenantId: string, @Body() dto: CreateSupplierDto) {
    return this.supplierService.create(tenantId, dto);
  }

  @Put(':id')
  @Roles('owner', 'manager', 'inventory_staff')
  @ApiOperation({ summary: 'Update supplier' })
  update(
    @TenantId() tenantId: string,
    @Param('id') id: string,
    @Body() dto: UpdateSupplierDto,
  ) {
    return this.supplierService.update(tenantId, id, dto);
  }

  @Delete(':id')
  @Roles('owner', 'manager')
  @ApiOperation({ summary: 'Hapus supplier' })
  delete(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.supplierService.delete(tenantId, id);
  }
}
