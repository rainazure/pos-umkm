import { IsString, IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class BukaShiftDto {
  @ApiProperty({ description: 'ID Outlet' })
  @IsString()
  outletId!: string;

  @ApiProperty({ description: 'Kas awal' })
  @IsNumber()
  @Min(0)
  kasAwal!: number;
}
