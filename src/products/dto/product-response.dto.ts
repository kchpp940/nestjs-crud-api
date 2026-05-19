import { ApiProperty } from '@nestjs/swagger';

export class ProductResponseDto {
  @ApiProperty({ example: 1, description: '商品ID' })
  product_id: number;

  @ApiProperty({ example: 'Red Pen', description: '商品名称' })
  name: string;

  @ApiProperty({
    example: '99.99',
    description: '商品价格，固定两位小数的字符串格式，范围：0.00 ~ 99999999.99',
    pattern: '^\\d{1,8}\\.\\d{2}$',
    type: 'string',
  })
  price: string;

  @ApiProperty({
    example: 'lorem ipsum dolor sit amet',
    description: '商品描述',
  })
  description: string;

  @ApiProperty({
    example: '2022-07-06T08:13:25.000Z',
    description: '创建时间',
  })
  created_at: Date;

  @ApiProperty({
    example: '2022-07-06T08:13:25.000Z',
    description: '更新时间',
  })
  updated_at: Date;
}
