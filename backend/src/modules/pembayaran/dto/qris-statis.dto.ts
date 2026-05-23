import { ApiProperty } from '@nestjs/swagger';

export class QrisStatisResponseDto {
  @ApiProperty({ description: 'URL gambar QRIS statis', nullable: true })
  qrisStaticUrl!: string | null;
}

export class QrisStatisUploadResponseDto {
  @ApiProperty({ description: 'Pesan sukses' })
  pesan!: string;

  @ApiProperty({ description: 'URL gambar QRIS statis yang diupload' })
  qrisStaticUrl!: string;
}

export class QrisStatisHapusResponseDto {
  @ApiProperty({ description: 'Pesan sukses' })
  pesan!: string;
}
