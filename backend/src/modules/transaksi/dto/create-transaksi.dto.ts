import {
  IsString,
  IsOptional,
  IsNumber,
  IsArray,
  ValidateNested,
  IsEnum,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ItemTransaksiDto {
  @ApiProperty({ description: 'ID Produk' })
  @IsString()
  produkId!: string;

  @ApiProperty({ description: 'Jumlah' })
  @IsNumber()
  @Min(1)
  jumlah!: number;

  @ApiPropertyOptional({ description: 'Diskon per item' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  diskon?: number;
}

export enum MetodePembayaran {
  TUNAI = 'cash',
  QRIS = 'qris',
  TRANSFER_BANK = 'bank_transfer',
  E_WALLET = 'e_wallet',
  KARTU_KREDIT = 'credit_card',
  KARTU_DEBIT = 'debit_card',
}

export class CreateTransaksiDto {
  @ApiProperty({ description: 'ID Outlet' })
  @IsString()
  outletId!: string;

  @ApiPropertyOptional({ description: 'ID Pelanggan' })
  @IsOptional()
  @IsString()
  pelangganId?: string;

  @ApiPropertyOptional({ description: 'ID Shift' })
  @IsOptional()
  @IsString()
  shiftId?: string;

  @ApiProperty({ description: 'Daftar item transaksi', type: [ItemTransaksiDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ItemTransaksiDto)
  items!: ItemTransaksiDto[];

  @ApiProperty({ description: 'Metode pembayaran', enum: MetodePembayaran })
  @IsEnum(MetodePembayaran)
  metodePembayaran!: MetodePembayaran;

  @ApiPropertyOptional({ description: 'Diskon total' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  diskon?: number;

  @ApiPropertyOptional({ description: 'Pajak (persen)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  pajak?: number;

  @ApiProperty({ description: 'Jumlah dibayar' })
  @IsNumber()
  @Min(0)
  jumlahBayar!: number;

  @ApiPropertyOptional({ description: 'Catatan transaksi' })
  @IsOptional()
  @IsString()
  catatan?: string;
}
