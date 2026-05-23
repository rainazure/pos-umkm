import { IsString, IsNumber, IsOptional, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PenyesuaianDto {
  @ApiProperty({ description: 'ID Produk' })
  @IsString()
  produkId!: string;

  @ApiPropertyOptional({ description: 'ID Outlet' })
  @IsOptional()
  @IsString()
  outletId?: string;

  @ApiProperty({ description: 'Stok baru (hasil hitung fisik)' })
  @IsNumber()
  @Min(0)
  stokBaru!: number;

  @ApiProperty({ description: 'Alasan penyesuaian' })
  @IsString()
  alasan!: string;

  @ApiPropertyOptional({ description: 'Catatan tambahan' })
  @IsOptional()
  @IsString()
  catatan?: string;
}
