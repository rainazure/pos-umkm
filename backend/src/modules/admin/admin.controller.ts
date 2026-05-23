import { Controller, Get, Put, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UpdatePlanDto } from './dto/update-plan.dto';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('super_admin')
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('tenants')
  @ApiOperation({ summary: 'Daftar semua tenant' })
  listTenants() {
    return this.adminService.listTenants();
  }

  @Put('tenants/:id/suspend')
  @ApiOperation({ summary: 'Suspend tenant' })
  suspendTenant(@Param('id') id: string) {
    return this.adminService.suspendTenant(id);
  }

  @Put('tenants/:id/plan')
  @ApiOperation({ summary: 'Update plan tenant' })
  updatePlan(@Param('id') id: string, @Body() dto: UpdatePlanDto) {
    return this.adminService.updatePlan(id, dto.planId);
  }

  @Get('analytics')
  @ApiOperation({ summary: 'Analytics dashboard' })
  analytics() {
    return this.adminService.analytics();
  }
}
