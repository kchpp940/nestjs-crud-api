import { ApiProperty } from '@nestjs/swagger';

export class CategorySummaryDto {
  @ApiProperty({ type: 'integer' })
  category_id: number;

  @ApiProperty()
  name: string;
}
