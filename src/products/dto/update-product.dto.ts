import {
  IsNumber,
  IsString,
  MaxLength,
  Max,
  Min,
  MinLength,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { StrictNumber } from '../transformers/strict-number.transformer';
import { AtLeastOneField } from '../validators/at-least-one-field.validator';
import { OptionalNotNull } from '../validators/optional-not-null.validator';

@AtLeastOneField()
export class UpdateProductDto {
  @OptionalNotNull()
  @IsString({ message: 'name must be a text' })
  @MaxLength(255)
  @MinLength(3)
  @ApiPropertyOptional()
  name?: string;

  @OptionalNotNull()
  @StrictNumber()
  @IsNumber()
  @Max(9999999999)
  @Min(0)
  @ApiPropertyOptional()
  price?: number;

  @OptionalNotNull()
  @IsString({ message: 'description must be a text' })
  @ApiPropertyOptional()
  description?: string;
}
