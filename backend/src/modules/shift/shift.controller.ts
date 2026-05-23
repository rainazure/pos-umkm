import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ShiftService } from './shift.service';
import { BukaShiftDto } from './dto/buka-shift.dto';
import { TutupShiftDto } from './dto/tutup-shift.dto';
import { JwtAuthGuard } from '../auth/auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('Shift')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
@Controller('shift')
export class ShiftController {
  constructor(private readonly shiftService: ShiftService) {}

  @Get()
  @ApiOperation({ summary: 'Daftar semua shift' })
  findAll(@TenantId() tenantId: string) {
    return this.shiftService.findAll(tenantId);
  }

  @Get(':id/laporan')
  @ApiOperation({ summary: 'Laporan kas shift' })
  laporan(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.shiftService.laporan(tenantId, id);
  }

  @Post('buka')
  @Roles('owner', 'manager', 'cashier')
  @ApiOperation({ summary: 'Buka shift baru' })
  buka(
    @TenantId() tenantId: string,
    @Body() dto: BukaShiftDto,
    @Request() req: { user: { sub: string } },
  ) {
    return this.shiftService.buka(tenantId, req.user.sub, dto);
  }

  @Post('tutup')
  @Roles('owner', 'manager', 'cashier')
  @ApiOperation({ summary: 'Tutup shift' })
  tutup(@TenantId() tenantId: string, @Body() dto: TutupShiftDto) {
    return this.shiftService.tutup(tenantId, dto);
  }
}
