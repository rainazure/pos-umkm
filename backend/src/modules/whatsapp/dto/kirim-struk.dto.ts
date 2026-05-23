import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class KirimStrukDto {
  @ApiProperty({ description: 'ID Transaksi' })
  @IsString()
  transaksiId!: string;

  @ApiProperty({ description: 'Nomor WhatsApp tujuan' })
  @IsString()
  nomorTujuan!: string;
}
