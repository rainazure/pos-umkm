import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdatePlanDto {
  @ApiProperty({ description: 'ID Plan baru' })
  @IsString()
  planId!: string;
}
