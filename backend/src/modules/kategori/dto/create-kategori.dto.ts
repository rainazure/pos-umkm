import { IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateKategoriDto {
  @ApiProperty({ description: 'Nama kategori' })
  @IsString()
  nama!: string;

  @ApiPropertyOptional({ description: 'Deskripsi kategori' })
  @IsOptional()
  @IsString()
  deskripsi?: string;

  @ApiPropertyOptional({ description: 'ID kategori induk (untuk sub-kategori)' })
  @IsOptional()
  @IsString()
  parentId?: string;
}
