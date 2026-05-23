import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { SENSITIVE_ACTION_KEY } from '../decorators/sensitive-action.decorator';

/**
 * Guard untuk aksi sensitif yang memerlukan re-autentikasi.
 * Memeriksa header `x-confirm-password` dan memvalidasi terhadap password user saat ini.
 *
 * Aksi kritis yang dilindungi:
 * - Refund/void transaksi
 * - Hapus produk
 * - Penyesuaian stok
 * - Transfer uang
 * - Ubah pengaturan kritis
 */
@Injectable()
export class SensitiveActionGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const sensitiveAction = this.reflector.getAllAndOverride<string>(
      SENSITIVE_ACTION_KEY,
      [context.getHandler(), context.getClass()],
    );

    // Jika bukan sensitive action, izinkan
    if (!sensitiveAction) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user?.id) {
      throw new UnauthorizedException('Autentikasi diperlukan');
    }

    const confirmPassword = request.headers['x-confirm-password'];

    if (!confirmPassword) {
      throw new ForbiddenException(
        'Aksi ini memerlukan konfirmasi password. Kirim header x-confirm-password.',
      );
    }

    // Ambil password user dari database
    const dbUser = await this.prisma.user.findUnique({
      where: { id: user.id },
      select: { password: true },
    });

    if (!dbUser) {
      throw new UnauthorizedException('User tidak ditemukan');
    }

    const isValid = await bcrypt.compare(confirmPassword, dbUser.password);

    if (!isValid) {
      console.warn(
        `[KEAMANAN] Konfirmasi password gagal untuk aksi sensitif: user=${user.id}, aksi=${sensitiveAction}`,
      );
      throw new ForbiddenException('Password konfirmasi salah');
    }

    return true;
  }
}
