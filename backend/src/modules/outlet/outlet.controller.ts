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
import { OutletService } from './outlet.service';
import { CreateOutletDto } from './dto/create-outlet.dto';
import { UpdateOutletDto } from './dto/update-outlet.dto';
import { JwtAuthGuard } from '../auth/auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { FeatureFlagGuard } from '../../common/guards/feature-flag.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RequireFeature } from '../../common/decorators/feature.decorator';
import { TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('Outlet')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
@Controller('outlet')
export class OutletController {
  constructor(private readonly outletService: OutletService) {}

  @Get()
  @ApiOperation({ summary: 'Daftar semua outlet' })
  findAll(@TenantId() tenantId: string) {
    return this.outletService.findAll(tenantId);
  }

  @Post()
  @Roles('owner', 'manager')
  @UseGuards(FeatureFlagGuard)
  @RequireFeature('multi_outlet')
  @ApiOperation({ summary: 'Tambah outlet baru' })
  create(@TenantId() tenantId: string, @Body() dto: CreateOutletDto) {
    return this.outletService.create(tenantId, dto);
  }

  @Put(':id')
  @Roles('owner', 'manager')
  @ApiOperation({ summary: 'Update outlet' })
  update(
    @TenantId() tenantId: string,
    @Param('id') id: string,
    @Body() dto: UpdateOutletDto,
  ) {
    return this.outletService.update(tenantId, id, dto);
  }

  @Delete(':id')
  @Roles('owner')
  @ApiOperation({ summary: 'Hapus outlet' })
  delete(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.outletService.delete(tenantId, id);
  }
}
