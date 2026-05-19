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
import { PRICE_MIN, PRICE_MAX } from './price.constants';

export class CreateProductDto {
  @IsNotEmpty()
  @IsString({ message: 'name must be a text' })
  @MaxLength(255)
  @MinLength(3)
  @ApiProperty()
  name: string;

  @IsNotEmpty()
  @IsNumber()
  @Min(PRICE_MIN)
  @Max(PRICE_MAX)
  @ApiProperty({ minimum: PRICE_MIN, maximum: PRICE_MAX })
  price: number;

  @IsString({ message: 'description must be a text' })
  @ApiProperty()
  description: string;
}
