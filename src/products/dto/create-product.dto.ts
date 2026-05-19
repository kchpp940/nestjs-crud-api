import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsString,
  MaxLength,
  Max,
  Min,
  MinLength,
  NotEquals,
  ValidateIf,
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
  @IsNumber()
  @Max(9999999999)
  @Min(0)
  @ApiProperty()
  price: number;

  @IsString({ message: 'description must be a text' })
  @ApiProperty()
  description: string;

  @ValidateIf((_, value) => value !== undefined)
  @NotEquals(null, { message: 'category_id must not be null' })
  @IsInt({ message: 'category_id must be an integer' })
  @Min(1, { message: 'category_id must be a positive integer' })
  @ApiProperty({ required: false, nullable: false, type: 'integer' })
  category_id?: number;
}
