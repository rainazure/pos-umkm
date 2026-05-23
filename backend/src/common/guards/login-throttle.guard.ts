import {
  Injectable,
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

interface LoginAttempt {
  count: number;
  firstAttempt: number;
  lastAttempt: number;
  lockedUntil: number | null;
  ips: Set<string>;
}

/**
 * Guard untuk proteksi brute-force login.
 * Melacak percobaan login gagal per email di memory (Map dengan TTL).
 *
 * - Setelah 5 percobaan gagal: kunci 15 menit
 * - Setelah 10 percobaan gagal: kunci 1 jam
 * - Log aktivitas mencurigakan (multiple IP mencoba akun yang sama)
 */
@Injectable()
export class LoginThrottleGuard implements CanActivate {
  private attempts = new Map<string, LoginAttempt>();
  private readonly LOCK_THRESHOLD_1 = 5;
  private readonly LOCK_DURATION_1 = 15 * 60 * 1000; // 15 menit
  private readonly LOCK_THRESHOLD_2 = 10;
  private readonly LOCK_DURATION_2 = 60 * 60 * 1000; // 1 jam
  private readonly CLEANUP_INTERVAL = 10 * 60 * 1000; // 10 menit

  constructor() {
    // Bersihkan entri kadaluarsa secara periodik
    setInterval(() => this.cleanup(), this.CLEANUP_INTERVAL);
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const email = request.body?.email?.toLowerCase();

    if (!email) {
      return true;
    }

    const attempt = this.attempts.get(email);

    if (!attempt) {
      return true;
    }

    // Cek apakah akun sedang dikunci
    if (attempt.lockedUntil && Date.now() < attempt.lockedUntil) {
      const sisaWaktu = Math.ceil((attempt.lockedUntil - Date.now()) / 1000 / 60);
      throw new HttpException(
        {
          success: false,
          message: `Akun dikunci sementara. Coba lagi dalam ${sisaWaktu} menit.`,
          sisa_percobaan: 0,
          dikunci_sampai: new Date(attempt.lockedUntil).toISOString(),
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    // Reset jika lock sudah expired
    if (attempt.lockedUntil && Date.now() >= attempt.lockedUntil) {
      this.attempts.delete(email);
      return true;
    }

    return true;
  }

  /**
   * Catat percobaan login gagal
   */
  recordFailedAttempt(email: string, ip: string): { sisaPercobaan: number; dikunci: boolean } {
    const normalizedEmail = email.toLowerCase();
    let attempt = this.attempts.get(normalizedEmail);

    if (!attempt) {
      attempt = {
        count: 0,
        firstAttempt: Date.now(),
        lastAttempt: Date.now(),
        lockedUntil: null,
        ips: new Set<string>(),
      };
      this.attempts.set(normalizedEmail, attempt);
    }

    attempt.count++;
    attempt.lastAttempt = Date.now();
    attempt.ips.add(ip);

    // Log jika ada multiple IP mencoba akun yang sama
    if (attempt.ips.size >= 3) {
      console.warn(
        `[KEAMANAN] Aktivitas mencurigakan: ${attempt.ips.size} IP berbeda mencoba login ke ${normalizedEmail}`,
      );
    }

    // Tentukan apakah perlu dikunci
    if (attempt.count >= this.LOCK_THRESHOLD_2) {
      attempt.lockedUntil = Date.now() + this.LOCK_DURATION_2;
      console.warn(
        `[KEAMANAN] Akun ${normalizedEmail} dikunci 1 jam setelah ${attempt.count} percobaan gagal`,
      );
      return { sisaPercobaan: 0, dikunci: true };
    }

    if (attempt.count >= this.LOCK_THRESHOLD_1) {
      attempt.lockedUntil = Date.now() + this.LOCK_DURATION_1;
      console.warn(
        `[KEAMANAN] Akun ${normalizedEmail} dikunci 15 menit setelah ${attempt.count} percobaan gagal`,
      );
      return { sisaPercobaan: 0, dikunci: true };
    }

    return {
      sisaPercobaan: this.LOCK_THRESHOLD_1 - attempt.count,
      dikunci: false,
    };
  }

  /**
   * Reset counter setelah login berhasil
   */
  resetAttempts(email: string): void {
    this.attempts.delete(email.toLowerCase());
  }

  /**
   * Bersihkan entri yang sudah kadaluarsa
   */
  private cleanup(): void {
    const now = Date.now();
    const maxAge = 2 * 60 * 60 * 1000; // 2 jam

    for (const [email, attempt] of this.attempts.entries()) {
      // Hapus jika lock sudah expired dan sudah cukup lama
      if (attempt.lockedUntil && now > attempt.lockedUntil + maxAge) {
        this.attempts.delete(email);
      }
      // Hapus entri lama tanpa lock
      if (!attempt.lockedUntil && now - attempt.lastAttempt > maxAge) {
        this.attempts.delete(email);
      }
    }
  }
}
