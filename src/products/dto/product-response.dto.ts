import { ApiProperty } from '@nestjs/swagger';
import { CategorySummaryDto } from '../../categories/dto/category-summary.dto';

export class ProductResponseDto {
  @ApiProperty({ type: 'integer' })
  product_id: number;

  @ApiProperty()
  name: string;

  @ApiProperty({ type: 'number' })
  price: number;

  @ApiProperty({ required: false })
  description?: string;

  @ApiProperty({ required: false, type: 'integer' })
  category_id?: number;

  @ApiProperty({ required: false, type: CategorySummaryDto })
  category?: CategorySummaryDto;

  @ApiProperty()
  created_at: Date;

  @ApiProperty()
  updated_at: Date;
}
