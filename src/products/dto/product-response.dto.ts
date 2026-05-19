import { ApiProperty } from '@nestjs/swagger';

export class ProductResponseDto {
  @ApiProperty({ example: 1 })
  product_id: number;

  @ApiProperty({ example: 'Red Pen' })
  name: string;

  @ApiProperty({ example: '2.23' })
  price: string;

  @ApiProperty({ example: 'lorem ipsum dolor sit amet' })
  description: string;

  @ApiProperty({ example: '2022-07-06T08:13:25.000Z' })
  created_at: Date;

  @ApiProperty({ example: '2022-07-06T08:13:25.000Z' })
  updated_at: Date;
}
