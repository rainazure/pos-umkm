import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTenantDto } from './dto/create-tenant.dto';

/**
 * Slug yang tidak boleh digunakan oleh tenant (reserved).
 * Mencegah phishing, kebingungan, dan konflik routing.
 */
const RESERVED_SLUGS = [
  'www', 'app', 'api', 'admin', 'panel', 'dashboard',
  'login', 'register', 'daftar', 'masuk', 'logout',
  'mail', 'email', 'smtp', 'ftp', 'ssh', 'dns',
  'ns1', 'ns2', 'ns3', 'ns4',
  'cdn', 'static', 'assets', 'media', 'img', 'images',
  'help', 'support', 'docs', 'documentation', 'blog',
  'billing', 'payment', 'bayar', 'pembayaran',
  'status', 'health', 'ping', 'monitoring',
  'dev', 'staging', 'test', 'demo', 'sandbox',
  'ruangkasir', 'kasir', 'pos',
  'root', 'system', 'internal', 'private',
  'null', 'undefined', 'true', 'false',
];

@Injectable()
export class TenantsService {
  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {}

  async findById(id: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id },
    });

    if (!tenant) {
      throw new NotFoundException('Tenant tidak ditemukan');
    }

    return tenant;
  }

  async findBySlug(slug: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { slug },
    });

    if (!tenant) {
      throw new NotFoundException('Tenant tidak ditemukan');
    }

    return tenant;
  }

  /**
   * Cek ketersediaan subdomain/slug
   */
  async cekSubdomain(slug: string): Promise<{ tersedia: boolean; subdomain: string }> {
    const appDomain = this.configService.get<string>('app.domain', 'ruangkasir.id');
    const subdomain = `${slug}.${appDomain}`;

    // Validasi format slug
    if (!slug || slug.length < 3 || slug.length > 48) {
      return { tersedia: false, subdomain };
    }

    // Cek apakah slug termasuk reserved
    if (RESERVED_SLUGS.includes(slug.toLowerCase())) {
      return { tersedia: false, subdomain };
    }

    // Cek format valid (hanya huruf kecil, angka, dan dash)
    if (!/^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(slug)) {
      return { tersedia: false, subdomain };
    }

    const existing = await this.prisma.tenant.findUnique({
      where: { slug },
    });

    return {
      tersedia: !existing,
      subdomain,
    };
  }

  /**
   * Cari tenant berdasarkan subdomain/slug untuk halaman publik (login, branding)
   */
  async findBySubdomain(slug: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { slug },
      select: {
        id: true,
        name: true,
        slug: true,
        domain: true,
        logo_url: true,
      },
    });

    if (!tenant) {
      throw new NotFoundException('Tenant tidak ditemukan');
    }

    return tenant;
  }

  async create(dto: CreateTenantDto) {
    const slug = dto.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const appDomain = this.configService.get<string>('app.domain', 'ruangkasir.id');
    const domain = `${slug}.${appDomain}`;

    return this.prisma.tenant.create({
      data: {
        name: dto.name,
        slug,
        domain,
        email: dto.email,
        phone: dto.phone,
        address: dto.address,
      },
    });
  }

  async update(id: string, data: Partial<CreateTenantDto>) {
    return this.prisma.tenant.update({
      where: { id },
      data,
    });
  }
}
