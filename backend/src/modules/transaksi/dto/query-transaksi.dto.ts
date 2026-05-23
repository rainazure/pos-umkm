import { IsOptional, IsString, IsNumber, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class QueryTransaksiDto {
  @ApiPropertyOptional({ description: 'Halaman' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  halaman?: number = 1;

  @ApiPropertyOptional({ description: 'Batas per halaman' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  limit?: number = 20;

  @ApiPropertyOptional({ description: 'Filter outlet' })
  @IsOptional()
  @IsString()
  outletId?: string;

  @ApiPropertyOptional({ description: 'Filter shift' })
  @IsOptional()
  @IsString()
  shiftId?: string;

  @ApiPropertyOptional({ description: 'Filter status' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: 'Tanggal dari (ISO)' })
  @IsOptional()
  @IsString()
  dari?: string;

  @ApiPropertyOptional({ description: 'Tanggal sampai (ISO)' })
  @IsOptional()
  @IsString()
  sampai?: string;
}
