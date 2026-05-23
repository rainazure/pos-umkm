import { IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateOutletDto {
  @ApiProperty({ description: 'Nama outlet' })
  @IsString()
  nama!: string;

  @ApiPropertyOptional({ description: 'Alamat outlet' })
  @IsOptional()
  @IsString()
  alamat?: string;

  @ApiPropertyOptional({ description: 'Nomor telepon outlet' })
  @IsOptional()
  @IsString()
  nomorTelepon?: string;
}
