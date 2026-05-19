import {
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsAmount, ApiAmountProperty } from '../../common/amount';

export class CreateProductDto {
  @IsNotEmpty()
  @IsString({ message: 'name must be a text' })
  @MaxLength(255)
  @MinLength(3)
  @ApiProperty()
  name: string;

  @IsNotEmpty()
  @IsAmount()
  @ApiAmountProperty()
  price: number;

  @IsString({ message: 'description must be a text' })
  @ApiProperty()
  description: string;
}
