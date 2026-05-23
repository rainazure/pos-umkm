import { IsEmail, IsNotEmpty, IsString, MinLength, IsOptional, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsStrongPassword } from '../../../common/validators/password-strength.validator';

export class RegisterDto {
  @ApiProperty({ example: 'John Doe' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'john@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'Password1!' })
  @IsString()
  @IsNotEmpty()
  @MinLength(8, { message: 'Password minimal 8 karakter' })
  @IsStrongPassword({
    message: 'Password harus mengandung huruf besar, huruf kecil, angka, dan karakter spesial (!@#$%^&* dll)',
  })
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
