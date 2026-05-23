import { Controller, Get, Param, UseGuards, Request, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TenantsService } from './tenants.service';
import { JwtAuthGuard } from '../auth/auth.guard';

@ApiTags('Tenants')
@Controller('tenants')
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  private validateSlugParam(slug: string): void {
    // Validasi ketat: hanya huruf kecil, angka, dan dash. Max 48 karakter.
    if (!slug || slug.length > 48 || !/^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(slug)) {
      throw new BadRequestException('Format slug tidak valid');
    }
  }

  @Get('cek-subdomain/:slug')
  @ApiOperation({ summary: 'Cek ketersediaan subdomain (publik, tanpa auth)' })
  async cekSubdomain(@Param('slug') slug: string) {
    this.validateSlugParam(slug);
    return this.tenantsService.cekSubdomain(slug);
  }

  @Get('subdomain/:slug')
  @ApiOperation({ summary: 'Ambil info tenant berdasarkan subdomain/slug (publik, untuk branding halaman login)' })
  async getBySubdomain(@Param('slug') slug: string) {
    this.validateSlugParam(slug);
    return this.tenantsService.findBySubdomain(slug);
  }

  @Get('current')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Ambil info tenant yang sedang login' })
  async getCurrentTenant(@Request() req: { user: { tenant_id: string } }) {
    return this.tenantsService.findById(req.user.tenant_id);
  }
}
