import { IsNotEmpty, IsString, IsOptional, IsEmail } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTenantDto {
  @ApiProperty({ example: 'Toko Sejahtera' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'toko@sejahtera.com', required: false })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ example: '08123456789', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ example: 'Jl. Merdeka No. 1', required: false })
  @IsString()
  @IsOptional()
  address?: string;
}
