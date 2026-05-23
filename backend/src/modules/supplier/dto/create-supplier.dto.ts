import { IsString, IsOptional, IsEmail } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateSupplierDto {
  @ApiProperty({ description: 'Nama supplier' })
  @IsString()
  nama!: string;

  @ApiPropertyOptional({ description: 'Nama kontak' })
  @IsOptional()
  @IsString()
  namaKontak?: string;

  @ApiPropertyOptional({ description: 'Nomor telepon' })
  @IsOptional()
  @IsString()
  nomorTelepon?: string;

  @ApiPropertyOptional({ description: 'Email supplier' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ description: 'Alamat supplier' })
  @IsOptional()
  @IsString()
  alamat?: string;

  @ApiPropertyOptional({ description: 'Catatan' })
  @IsOptional()
  @IsString()
  catatan?: string;
}
