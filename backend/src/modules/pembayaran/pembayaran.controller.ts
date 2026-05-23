import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Headers,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Req,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { Throttle, SkipThrottle } from '@nestjs/throttler';
import { Request } from 'express';
import { PembayaranService } from './pembayaran.service';
import { BuatQrisDto } from './dto/buat-qris.dto';
import { JwtAuthGuard } from '../auth/auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { WebhookIpGuard } from '../../common/guards/webhook-ip.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { TenantId } from '../../common/decorators/tenant.decorator';
import { SecurityLoggerService } from '../../common/services/security-logger.service';
import { validateImageFile, validateFilename, scanForEmbeddedScripts } from '../../common/utils/file-validation.util';
import * as crypto from 'crypto';
import * as path from 'path';
import * as fs from 'fs';

@ApiTags('Pembayaran')
@Controller('pembayaran')
export class PembayaranController {
  constructor(
    private readonly pembayaranService: PembayaranService,
    private readonly securityLogger: SecurityLoggerService,
  ) {}

  @Post('qris-statis/upload')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
  @Roles('owner', 'manager')
  @ApiOperation({ summary: 'Upload gambar QRIS statis milik merchant' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        qrImage: {
          type: 'string',
          format: 'binary',
          description: 'File gambar QRIS (JPG, PNG, atau WebP)',
        },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('qrImage', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          const uploadDir = path.join(process.cwd(), 'uploads', 'qris');
          if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
          }
          cb(null, uploadDir);
        },
        filename: (req, file, cb) => {
          const request = req as unknown as { user?: { tenant_id?: string } };
          const tenantId = request.user?.tenant_id ?? 'unknown';
          // Generate random filename (bukan dari user input)
          const randomName = crypto.randomBytes(16).toString('hex');
          const ext = path.extname(file.originalname).toLowerCase();
          cb(null, `${tenantId}-${randomName}${ext}`);
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
      fileFilter: (_req, file, cb) => {
        // Validasi MIME type (pertahanan pertama, magic bytes dicek setelahnya)
        const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
        if (!allowedMimes.includes(file.mimetype)) {
          cb(new BadRequestException('Hanya file gambar (JPEG, PNG, WebP) yang diizinkan'), false);
          return;
        }
        // Validasi nama file
        const filenameCheck = validateFilename(file.originalname);
        if (!filenameCheck.valid) {
          cb(new BadRequestException(filenameCheck.reason), false);
          return;
        }
        cb(null, true);
      },
    }),
  )
  async uploadQrisStatis(
    @TenantId() tenantId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('File gambar QRIS diperlukan');
    }

    // Validasi magic bytes
    const fileBuffer = fs.readFileSync(file.path);
    if (!validateImageFile(fileBuffer)) {
      // Hapus file yang tidak valid
      fs.unlinkSync(file.path);
      throw new BadRequestException('File bukan gambar yang valid (magic bytes tidak sesuai)');
    }

    // Scan untuk embedded scripts
    if (scanForEmbeddedScripts(fileBuffer)) {
      fs.unlinkSync(file.path);
      await this.securityLogger.log({
        event_type: 'upload_ditolak',
        severity: 'critical',
        tenant_id: tenantId,
        details: 'Script berbahaya terdeteksi dalam file upload QRIS',
      });
      throw new BadRequestException('File mengandung konten yang tidak diizinkan');
    }

    return this.pembayaranService.uploadQrisStatis(tenantId, file);
  }

  @Get('qris-statis')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, TenantGuard)
  @ApiOperation({ summary: 'Ambil URL gambar QRIS statis tenant' })
  getQrisStatis(@TenantId() tenantId: string) {
    return this.pembayaranService.getQrisStatis(tenantId);
  }

  @Delete('qris-statis')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
  @Roles('owner', 'manager')
  @ApiOperation({ summary: 'Hapus gambar QRIS statis tenant' })
  hapusQrisStatis(@TenantId() tenantId: string) {
    return this.pembayaranService.hapusQrisStatis(tenantId);
  }

  @Post('qris/buat')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
  @Roles('owner', 'manager', 'cashier')
  @Throttle({ default: { limit: 20, ttl: 60000 } }) // 20 per menit per tenant
  @ApiOperation({ summary: 'Buat QRIS pembayaran' })
  buatQris(@TenantId() tenantId: string, @Body() dto: BuatQrisDto) {
    return this.pembayaranService.buatQris(tenantId, dto);
  }

  @Get(':id/status')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, TenantGuard)
  @ApiOperation({ summary: 'Cek status pembayaran' })
  cekStatus(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.pembayaranService.cekStatus(tenantId, id);
  }

  @Post('webhook/midtrans')
  @SkipThrottle()
  @UseGuards(WebhookIpGuard)
  @ApiOperation({ summary: 'Webhook Midtrans' })
  async webhookMidtrans(@Body() payload: Record<string, unknown>, @Req() req: Request) {
    const ip = req.ip || '';
    const payloadHash = crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');

    await this.securityLogger.logWebhook(true, 'midtrans', ip, `Hash: ${payloadHash}`);

    return this.pembayaranService.webhookMidtrans(payload);
  }

  @Post('webhook/xendit')
  @SkipThrottle()
  @UseGuards(WebhookIpGuard)
  @ApiOperation({ summary: 'Webhook Xendit' })
  async webhookXendit(
    @Body() payload: Record<string, unknown>,
    @Headers('x-callback-token') signature: string,
    @Req() req: Request,
  ) {
    const ip = req.ip || '';
    const payloadHash = crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');

    await this.securityLogger.logWebhook(true, 'xendit', ip, `Hash: ${payloadHash}`);

    return this.pembayaranService.webhookXendit(payload, signature ?? '');
  }

  @Post('webhook/duitku')
  @SkipThrottle()
  @UseGuards(WebhookIpGuard)
  @ApiOperation({ summary: 'Webhook Duitku' })
  async webhookDuitku(@Body() payload: Record<string, unknown>, @Req() req: Request) {
    const ip = req.ip || '';
    const payloadHash = crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');

    await this.securityLogger.logWebhook(true, 'duitku', ip, `Hash: ${payloadHash}`);

    return this.pembayaranService.webhookDuitku(payload);
  }
}
