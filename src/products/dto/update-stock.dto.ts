import { IsNotEmpty, IsInt, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateStockDto {
  @IsNotEmpty()
  @IsInt()
  @Min(1)
  @ApiProperty({ description: '库存变更数量，必须为正整数', example: 10 })
  quantity: number;
}
