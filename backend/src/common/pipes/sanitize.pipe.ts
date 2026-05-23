import { Injectable, PipeTransform, ArgumentMetadata } from '@nestjs/common';

/**
 * Pola SQL injection yang mencurigakan
 */
const SQL_INJECTION_PATTERNS = [
  /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|ALTER|CREATE|EXEC|EXECUTE)\b\s)/i,
  /(--|#|\/\*|\*\/)/,
  /(\bOR\b\s+\d+=\d+)/i,
  /(\bAND\b\s+\d+=\d+)/i,
  /(;\s*(DROP|DELETE|UPDATE|INSERT))/i,
  /(';\s*--)/,
];

/**
 * Pipe untuk sanitasi input secara global.
 * - Strip tag HTML dari string
 * - Trim whitespace
 * - Deteksi pola SQL injection (log sebagai peringatan)
 */
@Injectable()
export class SanitizePipe implements PipeTransform {
  transform(value: unknown, metadata: ArgumentMetadata) {
    // Hanya sanitasi body
    if (metadata.type !== 'body') {
      return value;
    }

    if (value === null || value === undefined) {
      return value;
    }

    return this.sanitize(value);
  }

  private sanitize(value: unknown): unknown {
    if (typeof value === 'string') {
      return this.sanitizeString(value);
    }

    if (Array.isArray(value)) {
      return value.map((item) => this.sanitize(item));
    }

    if (typeof value === 'object' && value !== null) {
      const sanitized: Record<string, unknown> = {};
      for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
        sanitized[key] = this.sanitize(val);
      }
      return sanitized;
    }

    return value;
  }

  private sanitizeString(input: string): string {
    // Trim whitespace
    let sanitized = input.trim();

    // Strip tag HTML
    sanitized = sanitized.replace(/<[^>]*>/g, '');

    // Deteksi pola SQL injection (hanya log, tidak block - karena ada edge cases)
    for (const pattern of SQL_INJECTION_PATTERNS) {
      if (pattern.test(sanitized)) {
        console.warn(
          `[KEAMANAN] Pola SQL injection terdeteksi di input: "${sanitized.substring(0, 100)}"`,
        );
        break;
      }
    }

    return sanitized;
  }
}
