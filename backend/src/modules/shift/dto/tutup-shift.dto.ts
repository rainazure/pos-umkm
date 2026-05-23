import { IsString, IsNumber, IsOptional, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class TutupShiftDto {
  @ApiProperty({ description: 'ID Shift' })
  @IsString()
  shiftId!: string;

  @ApiProperty({ description: 'Kas akhir' })
  @IsNumber()
  @Min(0)
  kasAkhir!: number;

  @ApiPropertyOptional({ description: 'Catatan penutupan shift' })
  @IsOptional()
  @IsString()
  catatan?: string;
}
