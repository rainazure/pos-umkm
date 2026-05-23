import { IsString, IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class KirimInvoiceDto {
  @ApiProperty({ description: 'Nomor WhatsApp tujuan' })
  @IsString()
  nomorTujuan!: string;

  @ApiProperty({ description: 'Nama pelanggan' })
  @IsString()
  namaPelanggan!: string;

  @ApiProperty({ description: 'Nomor invoice' })
  @IsString()
  nomorInvoice!: string;

  @ApiProperty({ description: 'Total tagihan' })
  @IsNumber()
  @Min(0)
  total!: number;

  @ApiProperty({ description: 'Tanggal jatuh tempo' })
  @IsString()
  jatuhTempo!: string;
}
