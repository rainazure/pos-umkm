import { IsString, IsNumber, IsOptional, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class StokMasukDto {
  @ApiProperty({ description: 'ID Produk' })
  @IsString()
  produkId!: string;

  @ApiPropertyOptional({ description: 'ID Outlet' })
  @IsOptional()
  @IsString()
  outletId?: string;

  @ApiProperty({ description: 'Jumlah stok masuk' })
  @IsNumber()
  @Min(1)
  jumlah!: number;

  @ApiPropertyOptional({ description: 'Referensi (nomor PO, dll)' })
  @IsOptional()
  @IsString()
  referensi?: string;

  @ApiPropertyOptional({ description: 'Catatan' })
  @IsOptional()
  @IsString()
  catatan?: string;
}
