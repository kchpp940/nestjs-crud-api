import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCategoryDto {
  @IsNotEmpty()
  @IsString({ message: 'name must be a text' })
  @MaxLength(255)
  @MinLength(2)
  @ApiProperty()
  name: string;

  @IsOptional()
  @IsString({ message: 'description must be a text' })
  @ApiProperty({ required: false })
  description?: string;
}
