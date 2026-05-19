import { ApiProperty } from '@nestjs/swagger';
import { ApiAmountResponseProperty } from '../../common/amount';

export class ProductResponseDto {
  @ApiProperty({ example: 1, description: '商品 ID' })
  product_id: number;

  @ApiProperty({ example: 'Red Pen', description: '商品名称' })
  name: string;

  @ApiAmountResponseProperty({ description: '商品价格' })
  price: string;

  @ApiProperty({ example: 'lorem ipsum dolor sit amet', description: '商品描述' })
  description: string;

  @ApiProperty({ description: '创建时间' })
  created_at: Date;

  @ApiProperty({ description: '更新时间' })
  updated_at: Date;
}
