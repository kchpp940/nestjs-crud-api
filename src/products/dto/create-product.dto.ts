import {
  IsNotEmpty,
  IsNumber,
  IsString,
  MaxLength,
  Max,
  Min,
  MinLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProductDto {
  @IsNotEmpty()
  @IsString({ message: 'name must be a text' })
  @MaxLength(255)
  @MinLength(3)
  @ApiProperty()
  name: string;

  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Max(99999999.99)
  @Min(0)
  @ApiProperty({
    description: '商品价格，最多保留2位小数，范围：0 ~ 99999999.99',
    example: 99.99,
    type: 'number',
    format: 'float',
    minimum: 0,
    maximum: 99999999.99,
  })
  price: number;

  @IsString({ message: 'description must be a text' })
  @ApiProperty()
  description: string;
}
