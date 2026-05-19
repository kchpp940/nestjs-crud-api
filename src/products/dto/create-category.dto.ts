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
  @MaxLength(100)
  @MinLength(2)
  @ApiProperty({ description: '分类名称', minLength: 2, maxLength: 100 })
  name: string;

  @IsOptional()
  @IsString({ message: 'description must be a text' })
  @ApiProperty({ description: '分类描述', required: false })
  description: string;
}
