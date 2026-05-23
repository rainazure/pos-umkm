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
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { PembayaranService } from './pembayaran.service';
import { BuatQrisDto } from './dto/buat-qris.dto';
import { JwtAuthGuard } from '../auth/auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { TenantId } from '../../common/decorators/tenant.decorator';
import * as path from 'path';
import * as fs from 'fs';

@ApiTags('Pembayaran')
@Controller('pembayaran')
export class PembayaranController {
  constructor(private readonly pembayaranService: PembayaranService) {}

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
          const timestamp = Date.now();
          const ext = path.extname(file.originalname).toLowerCase();
          cb(null, `${tenantId}-${timestamp}${ext}`);
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
    }),
  )
  uploadQrisStatis(
    @TenantId() tenantId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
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
  @ApiOperation({ summary: 'Webhook Midtrans' })
  webhookMidtrans(@Body() payload: Record<string, unknown>) {
    return this.pembayaranService.webhookMidtrans(payload);
  }

  @Post('webhook/xendit')
  @ApiOperation({ summary: 'Webhook Xendit' })
  webhookXendit(
    @Body() payload: Record<string, unknown>,
    @Headers('x-callback-token') signature: string,
  ) {
    return this.pembayaranService.webhookXendit(payload, signature ?? '');
  }

  @Post('webhook/duitku')
  @ApiOperation({ summary: 'Webhook Duitku' })
  webhookDuitku(@Body() payload: Record<string, unknown>) {
    return this.pembayaranService.webhookDuitku(payload);
  }
}
