import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

/**
 * Pola yang mungkin membocorkan struktur database
 */
const SENSITIVE_PATTERNS = [
  /relation|foreign key|constraint|unique/i,
  /table|column|schema|index/i,
  /prisma|postgresql|mysql|sqlite/i,
  /ECONNREFUSED|ETIMEDOUT/i,
];

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Terjadi kesalahan internal';
    let errors: string[] | undefined;

    const isProduction = process.env.APP_ENV === 'production';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object') {
        const resp = exceptionResponse as Record<string, unknown>;
        message = (resp.message as string) || exception.message;
        if (Array.isArray(resp.message)) {
          errors = resp.message;
          message = 'Validasi gagal';
        }
      }

      // Di production, sanitasi pesan yang mungkin membocorkan detail internal
      if (isProduction && status === HttpStatus.INTERNAL_SERVER_ERROR) {
        message = 'Terjadi kesalahan internal';
        errors = undefined;
      }
    } else {
      // Exception bukan HttpException - kemungkinan error internal
      if (!isProduction && exception instanceof Error) {
        // Di development, tampilkan detail error untuk debugging
        message = exception.message;
      }

      // Log error internal
      console.error('[ERROR]', exception);
    }

    // Sanitasi pesan yang mungkin membocorkan struktur database
    if (isProduction && typeof message === 'string') {
      for (const pattern of SENSITIVE_PATTERNS) {
        if (pattern.test(message)) {
          message = 'Terjadi kesalahan saat memproses permintaan';
          errors = undefined;
          break;
        }
      }
    }

    response.status(status).json({
      success: false,
      statusCode: status,
      message,
      errors,
      timestamp: new Date().toISOString(),
    });
  }
}
