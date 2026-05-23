import { IsString, IsOptional, IsEmail } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePelangganDto {
  @ApiProperty({ description: 'Nama pelanggan' })
  @IsString()
  nama!: string;

  @ApiPropertyOptional({ description: 'Nomor telepon' })
  @IsOptional()
  @IsString()
  nomorTelepon?: string;

  @ApiPropertyOptional({ description: 'Email pelanggan' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ description: 'Alamat pelanggan' })
  @IsOptional()
  @IsString()
  alamat?: string;

  @ApiPropertyOptional({ description: 'Catatan' })
  @IsOptional()
  @IsString()
  catatan?: string;
}
