import { IsString, IsNumber, IsOptional, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class StokKeluarDto {
  @ApiProperty({ description: 'ID Produk' })
  @IsString()
  produkId!: string;

  @ApiPropertyOptional({ description: 'ID Outlet' })
  @IsOptional()
  @IsString()
  outletId?: string;

  @ApiProperty({ description: 'Jumlah stok keluar' })
  @IsNumber()
  @Min(1)
  jumlah!: number;

  @ApiPropertyOptional({ description: 'Referensi' })
  @IsOptional()
  @IsString()
  referensi?: string;

  @ApiPropertyOptional({ description: 'Catatan' })
  @IsOptional()
  @IsString()
  catatan?: string;
}
