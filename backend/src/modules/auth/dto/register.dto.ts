import { IsEmail, IsNotEmpty, IsString, MinLength, IsOptional, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'John Doe' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'john@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: '08123456789', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ example: 'Toko Sejahtera' })
  @IsString()
  @IsNotEmpty()
  tenant_name: string;

  @ApiProperty({ example: 'toko-sejahtera', required: false, description: 'Subdomain kustom (opsional). Jika tidak diisi, akan dibuat otomatis dari nama bisnis.' })
  @IsString()
  @IsOptional()
  @Matches(/^[a-z0-9][a-z0-9-]*[a-z0-9]$/, { message: 'Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung' })
  slug?: string;
}
