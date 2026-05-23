import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TransaksiService } from './transaksi.service';
import { CreateTransaksiDto } from './dto/create-transaksi.dto';
import { QueryTransaksiDto } from './dto/query-transaksi.dto';
import { JwtAuthGuard } from '../auth/auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('Transaksi')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
@Controller('transaksi')
export class TransaksiController {
  constructor(private readonly transaksiService: TransaksiService) {}

  @Get()
  @ApiOperation({ summary: 'Daftar semua transaksi' })
  findAll(@TenantId() tenantId: string, @Query() query: QueryTransaksiDto) {
    return this.transaksiService.findAll(tenantId, query);
  }

  @Get('tertahan')
  @ApiOperation({ summary: 'Daftar transaksi tertahan' })
  getTertahan(@TenantId() tenantId: string) {
    return this.transaksiService.getTertahan(tenantId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detail transaksi' })
  findById(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.transaksiService.findById(tenantId, id);
  }

  @Post()
  @Roles('owner', 'manager', 'cashier')
  @ApiOperation({ summary: 'Buat transaksi baru' })
  create(@TenantId() tenantId: string, @Body() dto: CreateTransaksiDto) {
    return this.transaksiService.create(tenantId, dto);
  }

  @Post('tahan')
  @Roles('owner', 'manager', 'cashier')
  @ApiOperation({ summary: 'Tahan transaksi (hold bill)' })
  tahan(@TenantId() tenantId: string, @Body() dto: CreateTransaksiDto) {
    return this.transaksiService.tahan(tenantId, dto);
  }

  @Post(':id/refund')
  @Roles('owner', 'manager')
  @ApiOperation({ summary: 'Refund transaksi' })
  refund(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.transaksiService.refund(tenantId, id);
  }

  @Post(':id/void')
  @Roles('owner', 'manager')
  @ApiOperation({ summary: 'Void transaksi' })
  voidTransaction(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.transaksiService.void(tenantId, id);
  }
}
