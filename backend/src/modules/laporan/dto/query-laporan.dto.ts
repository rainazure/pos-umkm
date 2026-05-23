import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class QueryLaporanDto {
  @ApiPropertyOptional({ description: 'Tanggal dari (ISO)' })
  @IsOptional()
  @IsString()
  dari?: string;

  @ApiPropertyOptional({ description: 'Tanggal sampai (ISO)' })
  @IsOptional()
  @IsString()
  sampai?: string;

  @ApiPropertyOptional({ description: 'Filter outlet' })
  @IsOptional()
  @IsString()
  outletId?: string;
}
