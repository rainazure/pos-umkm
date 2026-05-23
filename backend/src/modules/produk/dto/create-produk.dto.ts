import { IsString, IsOptional, IsNumber, IsBoolean, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProdukDto {
  @ApiProperty({ description: 'Nama produk' })
  @IsString()
  nama!: string;

  @ApiPropertyOptional({ description: 'Deskripsi produk' })
  @IsOptional()
  @IsString()
  deskripsi?: string;

  @ApiProperty({ description: 'SKU produk' })
  @IsString()
  sku!: string;

  @ApiPropertyOptional({ description: 'Barcode produk' })
  @IsOptional()
  @IsString()
  barcode?: string;

  @ApiPropertyOptional({ description: 'ID Kategori' })
  @IsOptional()
  @IsString()
  kategoriId?: string;

  @ApiPropertyOptional({ description: 'ID Satuan' })
  @IsOptional()
  @IsString()
  satuanId?: string;

  @ApiProperty({ description: 'Harga beli' })
  @IsNumber()
  @Min(0)
  hargaBeli!: number;

  @ApiProperty({ description: 'Harga jual' })
  @IsNumber()
  @Min(0)
  hargaJual!: number;

  @ApiPropertyOptional({ description: 'Stok awal' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  stok?: number;

  @ApiPropertyOptional({ description: 'Stok minimum' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  stokMinimum?: number;

  @ApiPropertyOptional({ description: 'Stok maksimum' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  stokMaksimum?: number;

  @ApiPropertyOptional({ description: 'URL gambar produk' })
  @IsOptional()
  @IsString()
  gambarUrl?: string;

  @ApiPropertyOptional({ description: 'Status aktif' })
  @IsOptional()
  @IsBoolean()
  aktif?: boolean;

  @ApiPropertyOptional({ description: 'Lacak stok' })
  @IsOptional()
  @IsBoolean()
  lacakStok?: boolean;
}
