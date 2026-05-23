import { IsOptional, IsString, IsNumber, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class QueryProdukDto {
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

  @ApiPropertyOptional({ description: 'Cari berdasarkan nama' })
  @IsOptional()
  @IsString()
  cari?: string;

  @ApiPropertyOptional({ description: 'Filter berdasarkan kategori' })
  @IsOptional()
  @IsString()
  kategoriId?: string;

  @ApiPropertyOptional({ description: 'Cari berdasarkan barcode' })
  @IsOptional()
  @IsString()
  barcode?: string;

  @ApiPropertyOptional({ description: 'Cari berdasarkan SKU' })
  @IsOptional()
  @IsString()
  sku?: string;
}
