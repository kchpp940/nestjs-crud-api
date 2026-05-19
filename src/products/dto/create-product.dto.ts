import {
  IsNotEmpty,
  IsNumber,
  IsString,
  MaxLength,
  Max,
  Min,
  MinLength,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProductDto {
  @IsNotEmpty()
  @IsString({ message: 'name must be a text' })
  @MaxLength(255)
  @MinLength(3)
  @ApiProperty({ description: '商品名称', minLength: 3, maxLength: 255 })
  name: string;

  @IsNotEmpty()
  @IsNumber()
  @Max(9999999999)
  @Min(0)
  @ApiProperty({ description: '商品价格', minimum: 0, maximum: 9999999999 })
  price: number;

  @IsString({ message: 'description must be a text' })
  @ApiProperty({ description: '商品描述', required: false })
  description: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @ApiProperty({ description: '分类ID', required: false, minimum: 1 })
  category_id: number;
}
