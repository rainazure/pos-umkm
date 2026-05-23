import { Injectable, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { JwtPayload } from './jwt.strategy';
import { LoginThrottleGuard } from '../../common/guards/login-throttle.guard';
import { SecurityLoggerService } from '../../common/services/security-logger.service';

/**
 * Slug yang tidak boleh digunakan (reserved untuk sistem)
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
export class AuthService {
  private loginThrottle: LoginThrottleGuard;

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private securityLogger: SecurityLoggerService,
  ) {
    this.loginThrottle = new LoginThrottleGuard();
  }

  async validateUser(email: string, password: string, ip?: string, userAgent?: string) {
    const user = await this.prisma.user.findFirst({
      where: { email, is_active: true, deleted_at: null },
    });

    if (!user) {
      // Catat percobaan gagal
      const throttleResult = this.loginThrottle.recordFailedAttempt(email, ip || 'unknown');
      await this.securityLogger.logFailedLogin(email, ip, userAgent);

      if (throttleResult.dikunci) {
        await this.securityLogger.logAccountLocked(email, '15-60 menit', ip);
      }

      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      // Catat percobaan gagal
      const throttleResult = this.loginThrottle.recordFailedAttempt(email, ip || 'unknown');
      await this.securityLogger.logFailedLogin(email, ip, userAgent);

      if (throttleResult.dikunci) {
        await this.securityLogger.logAccountLocked(email, '15-60 menit', ip);
      }

      return null;
    }

    // Login berhasil - reset counter
    this.loginThrottle.resetAttempts(email);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { last_login: new Date() },
    });

    await this.securityLogger.log({
      event_type: 'login_berhasil',
      severity: 'info',
      ip_address: ip,
      user_agent: userAgent,
      user_id: user.id,
      tenant_id: user.tenant_id || undefined,
      details: `Email: ${email}`,
    });

    return { id: user.id, email: user.email, tenant_id: user.tenant_id, role: user.role, token_version: user.token_version };
  }

  async login(user: { id: string; email: string; tenant_id: string | null; role: string; token_version?: number }) {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      tenant_id: user.tenant_id,
      role: user.role,
      token_version: user.token_version ?? 0,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        tenant_id: user.tenant_id,
        role: user.role,
      },
    };
  }

  async register(dto: RegisterDto) {
    const existingUser = await this.prisma.user.findFirst({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 12);

    // Generate slug dari nama bisnis atau gunakan slug kustom
    let slug = dto.slug
      ? dto.slug.toLowerCase().replace(/[^a-z0-9-]+/g, '').replace(/^-|-$/g, '')
      : dto.tenant_name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');

    // Cek slug tidak boleh reserved
    if (RESERVED_SLUGS.includes(slug)) {
      throw new BadRequestException('Subdomain tidak tersedia, silakan pilih yang lain');
    }

    // Cek duplikat slug, jika ada tambahkan 4 digit angka random
    const existingTenant = await this.prisma.tenant.findUnique({
      where: { slug },
    });

    if (existingTenant) {
      const randomSuffix = Math.floor(1000 + Math.random() * 9000).toString();
      slug = `${slug}-${randomSuffix}`;
    }

    // Generate domain dari slug + APP_DOMAIN
    const appDomain = this.configService.get<string>('app.domain', 'ruangkasir.id');
    const domain = `${slug}.${appDomain}`;

    const result = await this.prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          name: dto.tenant_name,
          slug,
          domain,
          email: dto.email,
          phone: dto.phone,
        },
      });

      const user = await tx.user.create({
        data: {
          tenant_id: tenant.id,
          email: dto.email,
          password: hashedPassword,
          name: dto.name,
          phone: dto.phone,
          role: 'owner',
          token_version: 0,
        },
      });

      // Create default outlet
      await tx.outlet.create({
        data: {
          tenant_id: tenant.id,
          name: 'Outlet Utama',
        },
      });

      // Assign free subscription plan
      const freePlan = await tx.subscriptionPlan.findFirst({ where: { slug: 'free' } });
      if (freePlan) {
        await tx.tenantSubscription.create({
          data: {
            tenant_id: tenant.id,
            plan_id: freePlan.id,
            status: 'active',
          },
        });
      }

      return { user, tenant };
    });

    return this.login({
      id: result.user.id,
      email: result.user.email,
      tenant_id: result.user.tenant_id!,
      role: result.user.role,
      token_version: result.user.token_version,
    });
  }

  /**
   * Invalidasi semua token user (misal setelah ganti password)
   * dengan menaikkan token_version
   */
  async invalidateAllTokens(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { token_version: { increment: 1 } },
    });
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        avatar_url: true,
        tenant_id: true,
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }

  /**
   * Mendapatkan instance LoginThrottleGuard untuk digunakan di controller
   */
  getLoginThrottle(): LoginThrottleGuard {
    return this.loginThrottle;
  }
}
