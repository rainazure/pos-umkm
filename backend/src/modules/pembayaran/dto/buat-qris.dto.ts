import { IsString, IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class BuatQrisDto {
  @ApiProperty({ description: 'Jumlah pembayaran' })
  @IsNumber()
  @Min(1)
  jumlah!: number;

  @ApiProperty({ description: 'ID Transaksi / Order ID' })
  @IsString()
  orderId!: string;
}
