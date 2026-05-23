import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';

export interface JwtPayload {
  sub: string;
  email: string;
  tenant_id: string | null;
  role: string;
  token_version: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private prisma: PrismaService,
  ) {
    const secret = configService.get<string>('jwt.secret');
    if (!secret || secret === 'default-secret-change-me') {
      throw new Error('JWT_SECRET must be configured - refusing to start with default secret');
    }

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  async validate(payload: JwtPayload) {
    // Validasi token_version: pastikan token belum di-invalidate
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, token_version: true, is_active: true, deleted_at: true },
    });

    if (!user || !user.is_active || user.deleted_at) {
      throw new UnauthorizedException('Token tidak valid atau akun tidak aktif');
    }

    // Jika token_version di JWT tidak cocok dengan di database, token sudah expired
    if (
      payload.token_version !== undefined &&
      payload.token_version !== user.token_version
    ) {
      throw new UnauthorizedException('Sesi telah berakhir. Silakan login kembali.');
    }

    return {
      id: payload.sub,
      email: payload.email,
      tenant_id: payload.tenant_id,
      role: payload.role,
    };
  }
}
