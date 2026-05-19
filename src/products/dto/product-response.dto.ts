import { ApiProperty } from '@nestjs/swagger';
import { CategoryResponseDto } from './category-response.dto';

export class ProductResponseDto {
  @ApiProperty({ description: '商品ID' })
  product_id: number;

  @ApiProperty({ description: '商品名称' })
  name: string;

  @ApiProperty({ description: '商品价格' })
  price: number;

  @ApiProperty({ description: '商品描述', required: false })
  description?: string;

  @ApiProperty({ description: '分类ID', required: false, nullable: true })
  category_id: number | null;

  @ApiProperty({
    type: () => CategoryResponseDto,
    description: '所属分类信息',
    required: false,
    nullable: true,
  })
  category: CategoryResponseDto | null;

  @ApiProperty({ description: '创建时间' })
  created_at: Date;

  @ApiProperty({ description: '更新时间' })
  updated_at: Date;
}
