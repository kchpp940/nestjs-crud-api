import { PartialType, OmitType } from '@nestjs/swagger';
import { IsOptional, IsNumber, Min } from 'class-validator';
import { CreateProductDto } from './create-product.dto';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateProductDto extends PartialType(
  OmitType(CreateProductDto, ['category_id'] as const),
) {
  @IsOptional()
  @IsNumber()
  @Min(1)
  @ApiProperty({
    description: '分类ID，传值则绑定分类，不传则不修改',
    required: false,
    minimum: 1,
  })
  category_id?: number;
}
