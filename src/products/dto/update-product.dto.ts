import { PartialType } from '@nestjs/swagger';
import { CreateProductDto } from './index';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class UpdateProductDto extends PartialType(CreateProductDto) {
  @IsInt()
  @Min(0)
  @ApiPropertyOptional({ description: '商品库存数量', example: 100 })
  stock?: number;
}
